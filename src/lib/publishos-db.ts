/**
 * This site's writer for the PublishOS enquiry mirror.
 *
 * WHY THIS EXISTS
 * ---------------
 * Three route handlers here talk to `/api/db/abrahams_enquiries` and
 * `/api/db/abrahams_housing_enquiries`, and all three did it the same unsafe
 * way: GET the whole collection, concat one record, POST the lot back. Because
 * `POST` on that route REPLACES the collection, a read that failed for any
 * reason — a timeout, a bad gateway, a 401 from a gate — was read as "the
 * collection is empty", and the write that followed replaced every enquiry the
 * firm had ever received with the one being submitted. Silently, with the
 * enquirer seeing a success page. Two forms submitted at once lost one of them
 * for the same reason in miniature.
 *
 * PublishOS now accepts a single object on `POST` and appends it under a lock
 * (publishos: src/app/api/db/[collection]/route.ts), so this site no longer
 * reads a collection in order to add to it. Nothing here has to know how many
 * records exist, which is the only safe arrangement when the writer is a
 * different deployment from the store.
 *
 * THE MIRROR IS NOT THE SYSTEM OF RECORD. SalesHub is. The mirror exists so the
 * Google Ads and Meta offline-conversion pipelines can join a click id to a CRM
 * stage, and so the daily health-check can spot a lead that never reached the
 * CRM. A failed mirror write therefore must not fail the submission — but it
 * must not be swallowed either, which is why every function here reports what
 * happened instead of returning a bare boolean.
 *
 * POS_INTERNAL_SECRET
 * -------------------
 * Set it in this project's Vercel environment to the same value PublishOS holds
 * and every call below authenticates as an internal caller. It is optional only
 * while PublishOS still allows anonymous writes to these two collections; once
 * it is set there and here, those collections leave the public allowlist and
 * this is the credential that keeps the mirror working. Nothing here falls back
 * to a literal: with no secret, calls go out unauthenticated exactly as today.
 */

const API_BASE = "https://publishos-eosin.vercel.app/api/db";

export const ENQUIRIES_IMMIGRATION = "abrahams_enquiries";
export const ENQUIRIES_HOUSING = "abrahams_housing_enquiries";

/** JSON headers for any PublishOS call, with the internal secret when it is set. */
export function publishosHeaders(): Record<string, string> {
  const secret = process.env.POS_INTERNAL_SECRET;
  return {
    "Content-Type": "application/json",
    ...(secret ? { "x-pos-internal-secret": secret } : {}),
  };
}

export type AppendResult =
  | { ok: true; count?: number }
  | { ok: false; status: number | null; detail: string };

/**
 * Add one record to a collection.
 *
 * Sends the record as a single object, which PublishOS appends. It never reads
 * the collection, so it cannot overwrite it.
 *
 * `legacyFallback` is transitional: until the PublishOS deployment carrying the
 * append is live, a single object comes back as 400 ("body must be an array"),
 * and without the fallback every mirror row in that window would be lost. The
 * fallback is the old read-modify-write, and it is now safe to use because
 * PublishOS refuses an anonymous replace that would shrink these collections
 * (409 would_delete_records) — so the worst case is a lost row, never a wiped
 * collection. DELETE THIS, and the fallback, once the append is deployed.
 */
export async function appendEnquiry(
  collection: string,
  record: Record<string, unknown>,
  opts: { legacyFallback?: boolean } = { legacyFallback: true },
): Promise<AppendResult> {
  const url = `${API_BASE}/${collection}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: publishosHeaders(),
      body: JSON.stringify(record),
      cache: "no-store",
    });
    if (res.ok) {
      const body = await res.json().catch(() => ({}));
      return { ok: true, count: typeof body?.count === "number" ? body.count : undefined };
    }
    if (res.status === 400 && opts.legacyFallback) {
      return appendViaReplace(url, record);
    }
    return {
      ok: false,
      status: res.status,
      detail: await res.text().then(t => t.slice(0, 300)).catch(() => "no body"),
    };
  } catch (err) {
    return { ok: false, status: null, detail: err instanceof Error ? err.message : String(err) };
  }
}

/** The old path. Transitional only — see appendEnquiry. */
async function appendViaReplace(
  url: string,
  record: Record<string, unknown>,
): Promise<AppendResult> {
  try {
    const existingRes = await fetch(url, { cache: "no-store", headers: publishosHeaders() });
    // A failed read must NOT become an empty collection here. Give up instead:
    // PublishOS would refuse the shrinking write anyway, and reporting the
    // failure is more use than a 409 in a log nobody reads.
    if (!existingRes.ok) {
      return {
        ok: false,
        status: existingRes.status,
        detail: "could not read the collection to append to it; refusing to replace it",
      };
    }
    const existing = await existingRes.json();
    const updated = [...(Array.isArray(existing) ? existing : []), record];
    const res = await fetch(url, {
      method: "POST",
      headers: publishosHeaders(),
      body: JSON.stringify(updated),
      cache: "no-store",
    });
    return res.ok
      ? { ok: true, count: updated.length }
      : { ok: false, status: res.status, detail: await res.text().then(t => t.slice(0, 300)).catch(() => "no body") };
  } catch (err) {
    return { ok: false, status: null, detail: err instanceof Error ? err.message : String(err) };
  }
}

export type ReadResult<T> =
  | { ok: true; rows: T[] }
  | { ok: false; status: number | null; detail: string };

/**
 * Read a whole collection, saying so when it cannot.
 *
 * The health-check used to swallow every failure into `[]`, so a collection it
 * could not reach reported as "no enquiries in the last 24 hours — all
 * healthy". That is the same shape of failure the check exists to catch: the
 * 29 November CRM outage went unnoticed for ten days because a 401 was logged
 * as something benign. A caller that cannot read must say which, not report
 * zero.
 */
export async function readCollection<T>(collection: string): Promise<ReadResult<T>> {
  try {
    const res = await fetch(`${API_BASE}/${collection}`, { cache: "no-store", headers: publishosHeaders() });
    if (!res.ok) {
      const hint = res.status === 401 || res.status === 403
        ? "PublishOS refused the read. Set POS_INTERNAL_SECRET in this project to the value PublishOS holds."
        : "PublishOS returned an error for this collection.";
      return { ok: false, status: res.status, detail: hint };
    }
    const data = await res.json();
    return { ok: true, rows: Array.isArray(data) ? (data as T[]) : [] };
  } catch (err) {
    return { ok: false, status: null, detail: err instanceof Error ? err.message : String(err) };
  }
}
