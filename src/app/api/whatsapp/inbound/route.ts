import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

/**
 * Inbound WhatsApp webhook for the Abrahams detention line (+447476548311).
 *
 * WHY THIS EXISTS
 * ---------------
 * The detention Meta campaign gives a worried family member two ways in: the
 * callback FORM (which already creates a SalesHub lead, fires the Meta pixel and
 * feeds CAPI) and a WhatsApp CTA. The WhatsApp message reaches the firm's inbox
 * fine — but until now it created NO CRM record and fired NO conversion signal.
 * So a prospect who chose WhatsApp over the form was invisible to the CRM, to
 * the kill-switch judgement (qualified opportunities are counted in SalesHub),
 * and to Meta's optimisation. This closes that gap: a genuine detention/removal
 * WhatsApp opener now becomes a SalesHub lead via the one lead pipeline, tagged
 * with its own source so it never crosses signals with the form leads.
 *
 * IT REUSES /api/lead. That route is the single source of truth for SalesHub
 * routing (immigration vs housing org), the PublishOS mirror, the sync-failure
 * alert email, and the spam guard. We do NOT re-implement any of that here — we
 * synthesise a lead payload and POST it to /api/lead, exactly as a form would.
 *
 * WHAT IT IS NOT
 * --------------
 * It is not a chatbot and not the agency ops bot (that lives in publishos at
 * /api/webhook/twilio-whatsapp and runs on a separate Twilio sandbox number).
 * It only acts on messages that look like a detention/removal enquiry; anything
 * else gets a bare 200 with no reply and no lead, so the firm's own replies and
 * any stray message are never turned into junk CRM rows.
 *
 * SECURITY (in order)
 * -------------------
 *  1. WHATSAPP_INBOUND_SECRET set  → require ?token=<secret> on the webhook URL.
 *     This is the recommended guard: robust, no URL reconstruction. Set the
 *     Twilio webhook to …/api/whatsapp/inbound?token=<secret> and the env var
 *     to the same value.
 *  2. else TWILIO_AUTH_TOKEN set   → require a valid X-Twilio-Signature.
 *  3. else (neither configured)    → process, but ONLY create leads for messages
 *     matching the detention/removal opener, and log that it is unauthenticated.
 *
 * TWILIO CONSOLE STEP (owner, one-off): point the inbound webhook for the
 * WhatsApp sender +447476548311 at
 *   https://www.abrahamssolicitors.co.uk/api/whatsapp/inbound?token=<secret>
 * (A GET to this route returns ok:true so you can confirm it is reachable.)
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const WA_NUMBER = "447476548311"; // the detention line; matches the LP WhatsApp CTA

type Intent = "detention" | "removal";

/** Classify an inbound body. null = not a prospect enquiry → no lead, no reply. */
function classify(body: string): Intent | null {
  const t = body.toLowerCase();
  // Detention pre-fill: "…A relative has been detained. Best time to call: "
  if (t.includes("detained") || t.includes("detention") || t.includes("removal centre") || t.includes("removal center")) {
    return "detention";
  }
  // Removal-directions pre-fill: "…I've received a letter about leaving the UK…"
  if (t.includes("leaving the uk") || t.includes("removal direction") || t.includes("letter about leaving") || t.includes("deport")) {
    return "removal";
  }
  // Generic opener fallback — the shared stem of both pre-fills.
  if (t.includes("urgent immigration help") || t.includes("immigration help")) {
    return "detention";
  }
  return null;
}

const SOURCE: Record<Intent, string> = {
  detention: "detention-help-meta-whatsapp",
  removal: "removal-directions-meta-whatsapp",
};

const SERVICE: Record<Intent, string> = {
  detention: "[Meta WA] Detention — family enquiry",
  removal: "[Meta WA] Removal directions — enquiry",
};

const CAMPAIGN: Record<Intent, string> = {
  detention: "detention-help-family",
  removal: "removal-directions",
};

/** Twilio's required response format. Empty <Response/> = acknowledge, no reply. */
function twiml(message?: string): Response {
  const inner = message ? `<Message>${escapeXml(message)}</Message>` : "";
  const xml = `<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`;
  return new Response(xml, { status: 200, headers: { "Content-Type": "text/xml" } });
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Validate a Twilio request signature. Twilio signs with HMAC-SHA1 over the
 * full URL it called plus every POST param appended as sorted key+value pairs.
 * The URL must be the one configured in the console; behind a proxy we take it
 * from WHATSAPP_INBOUND_PUBLIC_URL when set, else reconstruct from headers.
 */
function validTwilioSignature(req: NextRequest, params: Record<string, string>, authToken: string): boolean {
  const signature = req.headers.get("x-twilio-signature");
  if (!signature) return false;
  const configured = process.env.WHATSAPP_INBOUND_PUBLIC_URL;
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const reconstructed = `${proto}://${host}${new URL(req.url).pathname}${new URL(req.url).search}`;
  const url = configured || reconstructed;
  const data = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + params[key], url);
  const expected = crypto.createHmac("sha1", authToken).update(Buffer.from(data, "utf-8")).digest("base64");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function GET() {
  // A reachability probe for the Twilio console / health checks. No side effects.
  return NextResponse.json({ ok: true, handler: "whatsapp-inbound", number: WA_NUMBER });
}

export async function POST(req: NextRequest) {
  let params: Record<string, string> = {};
  try {
    const form = await req.formData();
    for (const [k, v] of form.entries()) params[k] = typeof v === "string" ? v : "";
  } catch {
    return twiml(); // not a form post — acknowledge and ignore
  }

  // ── Auth ────────────────────────────────────────────────────────────────
  const inboundSecret = process.env.WHATSAPP_INBOUND_SECRET;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (inboundSecret) {
    const token = new URL(req.url).searchParams.get("token");
    if (token !== inboundSecret) {
      return new Response("forbidden", { status: 403 });
    }
  } else if (authToken) {
    if (!validTwilioSignature(req, params, authToken)) {
      return new Response("forbidden", { status: 403 });
    }
  } else {
    console.warn(
      "[wa-inbound] UNAUTHENTICATED: set WHATSAPP_INBOUND_SECRET (recommended) or TWILIO_AUTH_TOKEN. " +
        "Processing on opener-match only.",
    );
  }

  const from = params.From ?? ""; // "whatsapp:+447…"
  const body = (params.Body ?? "").trim();
  const profileName = (params.ProfileName ?? "").trim();
  const phone = from.replace(/^whatsapp:/, "").trim();

  if (!body || !phone) return twiml();

  const intent = classify(body);
  if (!intent) {
    // Not a recognised detention/removal opener — do not create a lead and do
    // not reply (the firm handles its own conversation on the thread).
    return twiml();
  }

  // ── Create the lead via the one lead pipeline ─────────────────────────────
  // /api/lead owns SalesHub routing + mirror + alerting. We POST to it exactly
  // like a form. `_t` must be a valid timestamp >= 2s old or the server spam
  // guard (isSpamSubmission) silently drops the lead with a 200.
  const origin = new URL(req.url).origin;
  const leadPayload = {
    _t: Date.now() - 3000,
    name: profileName || "WhatsApp enquiry",
    phone,
    source: SOURCE[intent],
    service: SERVICE[intent],
    case:
      `Inbound WhatsApp enquiry to the Abrahams detention line` +
      (profileName ? ` from ${profileName}` : "") +
      `. Their message: "${body}"`,
    traffic_source: "whatsapp",
    utm_source: "meta",
    utm_medium: "whatsapp",
    utm_campaign: CAMPAIGN[intent],
    pageUrl: "whatsapp:inbound",
  };

  let saved = false;
  try {
    const res = await fetch(`${origin}/api/lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadPayload),
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      saved = Boolean(data?.success);
    }
    if (!saved) {
      console.error("[wa-inbound] lead POST did not confirm success", { status: res.status, phone });
    }
  } catch (e) {
    console.error("[wa-inbound] lead POST threw", e instanceof Error ? e.message : String(e));
  }

  // Reply inside the 24h WhatsApp session window (freeform allowed because the
  // user just messaged us). Parity promise only: a solicitor WILL call; no
  // outcome is ever guaranteed.
  const reply =
    intent === "removal"
      ? "Thank you for your message. A solicitor who handles removal cases will see this and call you back today (Monday to Friday). Weekend messages are picked up first thing Monday. No outcome can be guaranteed, but getting advice early matters."
      : "Thank you for your message. A solicitor who handles detention cases will see this and call you back today (Monday to Friday). Weekend messages are picked up first thing Monday. No outcome can be guaranteed, but getting advice early matters.";

  return twiml(reply);
}
