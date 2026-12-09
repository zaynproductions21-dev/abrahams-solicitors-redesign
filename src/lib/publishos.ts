const API_BASE = "https://publishos-eosin.vercel.app/api/db";

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  category?: string;
  published_at: string;
  /** Set by the CMS when a post is edited. Drives `dateModified` in the
   *  BlogPosting schema so freshness is machine-legible to answer engines. */
  updated_at?: string;
  cover_image?: string;
  /** Named solicitor who checked the law in this post, where that is someone
   *  other than the author. On a YMYL page the reviewer is the signal quality
   *  raters and answer engines look hardest at, so it is surfaced on the page
   *  and in schema — never implied. */
  reviewed_by?: string;
  reviewed_at?: string;
  status: "draft" | "published";
};

export type PressRelease = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  published_at: string;
  source?: string;
  status: "draft" | "published";
};

export type NewsletterIssue = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  issue_number?: number;
  published_at: string;
  status: "draft" | "published";
};

export type FaqItem = {
  id: string;
  category: string;
  question: string;
  answer: string;
  order?: number;
  status: "draft" | "published";
};

/**
 * `revalidateSeconds` lets a server-rendered page opt into ISR. The default
 * stays "no-store" so every existing caller keeps its current behaviour — but
 * an explicit no-store overrides a page's `export const revalidate`, so a page
 * that wants to be cached has to say so here.
 */
async function fetchCollection<T>(name: string, revalidateSeconds?: number): Promise<T[]> {
  try {
    const res = await fetch(
      `${API_BASE}/${name}`,
      revalidateSeconds ? { next: { revalidate: revalidateSeconds } } : { cache: "no-store" },
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export const getBlogPosts = () => fetchCollection<BlogPost>("abrahams_blog");

/**
 * Server-side blog read for the blog index and post pages.
 *
 * Both are server components, so the post list and the post body have to be in
 * the HTML a crawler receives — the previous client-side fetch left both
 * invisible to search and answer engines. ISR at five minutes lets a CMS edit
 * appear quickly without calling the API on every request.
 */
export const getBlogPostsCached = () => fetchCollection<BlogPost>("abrahams_blog", 300);

/** Published posts, newest first — the ordering both blog views rely on. */
export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  const all = await getBlogPostsCached();
  return all
    .filter(p => p.status === "published")
    .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
}

export const getPressReleases = () => fetchCollection<PressRelease>("abrahams_press");
export const getNewsletters = () => fetchCollection<NewsletterIssue>("abrahams_newsletters");
export const getFaqs = (revalidateSeconds?: number) =>
  fetchCollection<FaqItem>("abrahams_faqs", revalidateSeconds);

export type Enquiry = {
  id: string;
  source: string;
  name?: string;
  email: string;
  phone?: string;
  service?: string;
  case?: string;
  submitted_at: string;
};

export async function submitEnquiry(
  payload: Omit<Enquiry, "id" | "submitted_at">,
  spam?: { _hp: string; _t: number },
  turnstileToken?: string,
  /**
   * Optional lead metadata forwarded to the SalesHub webhook.
   * - `wizardType` lets the offline-conversion pipeline join wizard
   *   leads back to the right ad campaign.
   * - `landlordType` is set by the housing-disrepair step-0 qualifier
   *   gate (2026-11-24). Only "social" and "unknown" ever reach this
   *   path — "private" is short-circuited client-side with a Shelter/
   *   Citizens Advice/Gov.uk redirect and never POSTs. Promoted to a
   *   top-level field (instead of being packed into `case`) so the CRM
   *   can filter + report on it without parsing free text.
   */
  meta?: {
    wizardType?: "ilr" | "citizenship" | "spouse" | "skilled-worker";
    landlordType?: "social" | "unknown";
    /**
     * Marketing opt-in tick-box (components/v6/marketing-opt-in.tsx).
     * true = ticked, false = shown but left unticked, undefined = the form
     * does not show the box, so nothing is recorded either way.
     */
    marketingOptIn?: boolean;
  },
): Promise<boolean> {
  try {
    // Pull captured click IDs (Google + Bing) so the API route can forward
    // them to SalesHub against this lead for offline conversion upload.
    let gclid = "";
    let gbraid = "";
    let wbraid = "";
    let msclkid = "";
    // Meta click identifiers — the CRM-side counterpart to gclid. Used by the
    // Conversions API for CRM sync to match website leads back to a Meta click
    // when there's no Meta lead_id (which only lead-ad submissions carry).
    let fbclid = "";
    let fbc = "";
    let traffic_source = "direct";
    let utm_source = "", utm_medium = "", utm_campaign = "", utm_content = "", utm_term = "";
    if (typeof window !== "undefined") {
      const { getStoredGclid, getStoredMetaIds, getTrafficSource, getStoredUtms } = await import("@/lib/gclid");
      const ids = getStoredGclid();
      gclid = ids.gclid || "";
      gbraid = ids.gbraid || "";
      wbraid = ids.wbraid || "";
      msclkid = ids.msclkid || "";
      const metaIds = getStoredMetaIds();
      fbclid = metaIds.fbclid || "";
      fbc = metaIds.fbc || "";
      traffic_source = getTrafficSource();
      const utms = getStoredUtms();
      utm_source = utms.utm_source || "";
      utm_medium = utms.utm_medium || "";
      utm_campaign = utms.utm_campaign || "";
      utm_content = utms.utm_content || "";
      utm_term = utms.utm_term || "";
    }

    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        source: payload.source,
        service: payload.service,
        serviceLine: payload.service,
        subject: payload.service ? `Enquiry: ${payload.service}` : "Website enquiry",
        message: payload.case,
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
        ...(gclid ? { gclid } : {}),
        ...(gbraid ? { gbraid } : {}),
        ...(wbraid ? { wbraid } : {}),
        ...(msclkid ? { msclkid } : {}),
        ...(fbclid ? { fbclid } : {}),
        ...(fbc ? { fbc } : {}),
        traffic_source,
        ...(utm_source ? { utm_source } : {}),
        ...(utm_medium ? { utm_medium } : {}),
        ...(utm_campaign ? { utm_campaign } : {}),
        ...(utm_content ? { utm_content } : {}),
        ...(utm_term ? { utm_term } : {}),
        ...(meta?.wizardType ? { wizard_type: meta.wizardType } : {}),
        ...(meta?.landlordType ? { landlord_type: meta.landlordType } : {}),
        ...(typeof meta?.marketingOptIn === "boolean" ? { marketing_opt_in: meta.marketingOptIn } : {}),
        ...(spam ?? {}),
        ...(turnstileToken ? { "cf-turnstile-response": turnstileToken } : {}),
      }),
    });
    // /api/lead always responds HTTP 200 — the real outcome is the `success`
    // flag in the body (`results.saleshub || results.backup`). Checking only
    // res.ok reported every lead as saved even when both the CRM push AND the
    // mirror failed, so callers showed a false "Thanks" screen. Treat a
    // `success: false` body as a failure; tolerate a missing/invalid body.
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return data?.success !== false;
  } catch {
    return false;
  }
}

export async function subscribeToNewsletter(
  email: string,
  opts: { firstName?: string; lastName?: string; _hp?: string; _t?: number } = {}
): Promise<boolean> {
  // Client-side honeypot: pretend success so bots don't retry.
  if (opts._hp && opts._hp.trim().length > 0) return true;
  if (opts._t && Date.now() - opts._t < 2000) return true;

  const orgId = process.env.NEXT_PUBLIC_SALESHUB_NEWSLETTER_ORG_ID;

  // Always keep a backup copy in our own collection so we don't lose signups.
  const mirror = async () => {
    try {
      const existing = await fetchCollection<{ id: string; email: string; subscribed_at: string }>(
        "abrahams_newsletter_subscribers"
      );
      if (existing.some(s => s.email.toLowerCase() === email.toLowerCase())) return;
      const updated = [
        ...existing,
        { id: crypto.randomUUID(), email, subscribed_at: new Date().toISOString(), ...opts },
      ];
      await fetch(`${API_BASE}/abrahams_newsletter_subscribers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
    } catch {}
  };

  if (!orgId) {
    await mirror();
    return true;
  }

  try {
    const res = await fetch(
      `https://app.saleshubcloud.com/api/public/newsletter-signup/${orgId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstName: opts.firstName ?? "", lastName: opts.lastName ?? "" }),
      }
    );
    await mirror();
    return res.ok;
  } catch {
    await mirror();
    return false;
  }
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}
