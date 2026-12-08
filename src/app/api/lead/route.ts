import { NextRequest, NextResponse } from "next/server";
import { isSpamSubmission } from "@/lib/spam";
import { sendEnquiryEmails, sendSyncFailureAlert } from "@/lib/email";
import { appendEnquiry, ENQUIRIES_HOUSING, ENQUIRIES_IMMIGRATION } from "@/lib/publishos-db";
import { MARKETING_OPT_IN_TEXT } from "@/lib/marketing-consent";

const SALESHUB_ENDPOINT = "https://app.saleshubcloud.com/api/webhook/form-submission";

/**
 * Mirror the lead into PublishOS Redis. Housing-disrepair sources go into a
 * SEPARATE collection so the housing offline-conversion pipeline can join
 * GCLIDs → CRM stages without crossing signals with immigration. The two
 * pipelines have different CPAs, different case-fee profiles, and feed
 * different Google Ads conversion actions.
 */
async function saveToPublishOS(
  payload: Record<string, unknown>,
  saleshubLeadId: string | undefined,
  isHousingDisrepair: boolean,
  saleshubSyncContext: {
    synced: boolean;
    status?: number | null;
    error?: string;
  },
): Promise<string> {
  const id = saleshubLeadId && saleshubLeadId.trim()
    ? saleshubLeadId.trim()
    : crypto.randomUUID();
  const collection = isHousingDisrepair ? ENQUIRIES_HOUSING : ENQUIRIES_IMMIGRATION;

  // One POST of one record. This used to GET the whole collection, concat, and
  // POST it back — and because that POST replaces the collection, a read that
  // failed for any reason meant every enquiry the firm had ever received was
  // replaced by this one. See src/lib/publishos-db.ts.
  const result = await appendEnquiry(collection, {
    id,
    submitted_at: new Date().toISOString(),
    ...payload,
    // Audit metadata — added 2026-06-01 after the Daniel Moreschi
    // incident. Makes orphan detection trivial: any mirror row with
    // saleshub_synced === false never reached the CRM.
    saleshub_synced: saleshubSyncContext.synced,
    saleshub_status: saleshubSyncContext.status ?? null,
    ...(saleshubSyncContext.error ? { saleshub_error: saleshubSyncContext.error } : {}),
  });

  // The mirror is not the system of record, so a failure here never fails the
  // submission — but it is not swallowed either. A mirror row that never
  // arrives is a lead the offline-conversion pipelines and the daily
  // health-check will never see, which is worth one line in the log.
  if (!result.ok) {
    console.error(
      "[lead] mirror write to %s failed (status %s): %s — lead id %s",
      collection, result.status ?? "network", result.detail, id,
    );
  }

  // Always return the id we attempted to save under — even if the mirror
  // write itself failed — so the sync-failure alert email can include it
  // for the duty solicitor to look up later.
  return id;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  // Silent spam rejection: return a 200 OK so bots don't know the submission was dropped.
  if (isSpamSubmission(body)) {
    return NextResponse.json({ success: true });
  }

  // Cloudflare Turnstile is rendered on /contact-us/ but NOT on the other v6
  // forms (homepage, free-consultation, the housing/PI/visa qualifiers, the
  // [slug] consultation form). Those forms rely on the honeypot + timestamp
  // spam guard above. So: when a Turnstile token IS provided, verify it; when
  // it is NOT provided, fall through to processing.
  const turnstileToken = body["cf-turnstile-response"];
  if (turnstileToken) {
    try {
      const tsRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: turnstileToken }),
      });
      const tsData = await tsRes.json();
      if (!tsData.success) {
        return NextResponse.json({ success: true }); // Silent reject like spam
      }
    } catch {
      // Verification service unreachable — fail open. Spam guard already passed.
    }
  }

  // Per-source routing: housing-disrepair leads go to a separate org in
  // SalesHub Cloud (so Google Ads Smart Bidding for the housing campaign
  // never crosses signals with the existing immigration campaigns).
  // Sources `housing-disrepair-qualifier` and `housing-disrepair-exit-intent`
  // both route to the housing org via the source prefix check below.
  //
  // ALSO route to housing when the service/serviceLine field is "housing"
  // even if the source string isn't a housing-disrepair-prefixed value —
  // catches the case where someone submits via /contact-us/ (which sends
  // source: "contact-us") and picks "Housing" from the service dropdown.
  // Identified 2026-06-02 from a real lead (Kerry Oliver) who submitted via
  // /housing-disrepair/ correctly on 30 May, then re-submitted via
  // /contact-us/ on 1 June with serviceLine:"housing" — the second
  // submission was mis-routed into the immigration mirror under the old
  // source-only check. Without this addition, every Housing-dropdown lead
  // from contact-us / wizard fallback forms ends up cross-contaminating
  // the immigration mirror.
  const sourceStr = typeof body.source === "string" ? body.source : "";
  const serviceStr = typeof body.service === "string" ? body.service.toLowerCase() : "";
  const serviceLineStr = typeof body.serviceLine === "string" ? body.serviceLine.toLowerCase() : "";
  const isHousingDisrepair =
    sourceStr.startsWith("housing-disrepair")
    || serviceStr === "housing"
    || serviceLineStr === "housing"
    || serviceLineStr.includes("housing disrepair");
  const apiKey = isHousingDisrepair
    ? process.env.SALESHUB_API_KEY_HOUSING
    : process.env.SALESHUB_API_KEY;

  // Click IDs — captured client-side from ?gclid=/?gbraid=/?wbraid= (Google)
  // and ?msclkid= (Bing) on landing and forwarded with each lead. SalesHub
  // admins should create custom lead fields `gclid` and `msclkid` to receive
  // these so offline conversions can be uploaded back to each ad network.
  const gclid = typeof body.gclid === "string" ? body.gclid : "";
  const gbraid = typeof body.gbraid === "string" ? body.gbraid : "";
  const wbraid = typeof body.wbraid === "string" ? body.wbraid : "";
  const msclkid = typeof body.msclkid === "string" ? body.msclkid : "";
  // Meta click ID + assembled fbc. Sent to SalesHub so the Meta Conversions
  // API for CRM sync (PublishOS /api/meta-capi/abrahams-crm/sync) can match a
  // CRM stage change back to the ad click. Leads that came from a Meta LEAD
  // FORM carry a `lead_id` instead — SalesHub stores that at intake, it never
  // reaches this route.
  const fbclid = typeof body.fbclid === "string" ? body.fbclid : "";
  const fbc = typeof body.fbc === "string" ? body.fbc : "";
  const trafficSource = typeof body.traffic_source === "string" ? body.traffic_source : "";
  const utmSource = typeof body.utm_source === "string" ? body.utm_source : "";
  const utmMedium = typeof body.utm_medium === "string" ? body.utm_medium : "";
  const utmCampaign = typeof body.utm_campaign === "string" ? body.utm_campaign : "";
  const utmContent = typeof body.utm_content === "string" ? body.utm_content : "";
  const utmTerm = typeof body.utm_term === "string" ? body.utm_term : "";
  // Wizard-type tag: set by the wizard widgets so the CRM + offline-conversion
  // pipeline can join leads back to the originating wizard (ilr / citizenship /
  // spouse). Whitelist the values so a hostile client can't write arbitrary
  // strings into the CRM column.
  const wizardTypeRaw = typeof body.wizard_type === "string" ? body.wizard_type : "";
  const wizardType = ["ilr", "citizenship", "spouse", "skilled-worker"].includes(wizardTypeRaw)
    ? wizardTypeRaw
    : "";

  // Landlord-type tag: set by the housing-disrepair step-0 qualifier gate
  // (2026-11-24). Only "social" and "unknown" ever reach this endpoint —
  // "private" is short-circuited client-side with a Shelter redirect. The
  // allowlist here is a defensive second line against a hostile client.
  const landlordTypeRaw = typeof body.landlord_type === "string" ? body.landlord_type : "";
  const landlordType = ["social", "unknown"].includes(landlordTypeRaw)
    ? landlordTypeRaw
    : "";

  // Marketing opt-in (2026-12-08). Only recorded when the form showed the box:
  // true = ticked, false = left unticked. Written as fields AND as a line in
  // the enquiry message, so the consent record survives even if the SalesHub
  // webhook ignores fields it does not know.
  const marketingOptIn = typeof body.marketing_opt_in === "boolean" ? body.marketing_opt_in : undefined;
  const consentAt = new Date().toISOString();
  const consentLine =
    marketingOptIn === undefined
      ? ""
      : marketingOptIn
        ? `\n\nMarketing consent: YES. Ticked "${MARKETING_OPT_IN_TEXT}" on ${body.pageUrl ?? "the website"} at ${consentAt}.`
        : `\n\nMarketing consent: NO. The box was shown and left unticked. Do not send marketing.`;

  const saleshubPayload = {
    firstName: body.firstName ?? body.name?.split(" ")[0] ?? "",
    lastName: body.lastName ?? body.name?.split(" ").slice(1).join(" ") ?? "",
    email: body.email ?? "",
    phone: body.phone ?? "",
    source: body.source ?? "website_form",
    subject: body.subject ?? body.service ?? "Website enquiry",
    serviceLine: body.serviceLine ?? body.service ?? "",
    message: ((body.message ?? body.case ?? "") + consentLine).trim(),
    pageUrl: body.pageUrl ?? "",
    // Click IDs sent under both the short legacy name AND the SalesHub Cloud
    // canonical column name (`source_click_id`, `source_traffic_source`) so
    // whichever name the webhook handler reads, the value lands. Avoids the
    // silent-drop bug where GCLIDs were arriving at SalesHub but never being
    // mapped to the `source_click_id` column on the lead row.
    ...(gclid ? { gclid, source_click_id: gclid } : {}),
    ...(gbraid ? { gbraid } : {}),
    ...(wbraid ? { wbraid } : {}),
    ...(msclkid ? { msclkid } : {}),
    // Dual-written under the SalesHub canonical column name too, matching the
    // gclid → source_click_id pattern above.
    ...(fbclid ? { fbclid, source_fbclid: fbclid } : {}),
    ...(fbc ? { fbc } : {}),
    ...(trafficSource ? { traffic_source: trafficSource, source_traffic_source: trafficSource } : {}),
    ...(utmSource ? { utm_source: utmSource } : {}),
    ...(utmMedium ? { utm_medium: utmMedium } : {}),
    ...(utmCampaign ? { utm_campaign: utmCampaign, source_campaign: utmCampaign } : {}),
    ...(utmContent ? { utm_content: utmContent } : {}),
    ...(utmTerm ? { utm_term: utmTerm, source_keyword: utmTerm } : {}),
    // Wizard tag goes under both the short name and a `source_wizard_type`
    // alias, matching the GCLID dual-write pattern — whichever column name
    // the SalesHub webhook handler reads, the value lands.
    ...(wizardType ? { wizard_type: wizardType, source_wizard_type: wizardType } : {}),
    // Landlord tag (housing-disrepair step-0 gate, 2026-11-24). Same
    // dual-write pattern as wizard_type / gclid — short name + a
    // `source_landlord_type` alias so SalesHub routing / reporting can
    // pick up whichever column is wired.
    ...(landlordType ? { landlord_type: landlordType, source_landlord_type: landlordType } : {}),
    ...(marketingOptIn === undefined
      ? {}
      : {
          marketing_opt_in: marketingOptIn,
          source_marketing_opt_in: marketingOptIn,
          ...(marketingOptIn ? { marketing_consent_text: MARKETING_OPT_IN_TEXT, marketing_consent_at: consentAt } : {}),
        }),
  };

  const results = { saleshub: false, backup: false };

  // POST to SalesHub and capture the lead ID it assigns. That ID must end
  // up as the PublishOS mirror's `id` so the offline-conversion pipeline
  // can join the two systems by leadId directly. SalesHub's response shape
  // isn't fixed long-term so we look at several common keys defensively.
  let saleshubLeadId: string | undefined;
  let saleshubDebug: Record<string, unknown> = {};
  if (apiKey) {
    try {
      const res = await fetch(SALESHUB_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": apiKey },
        body: JSON.stringify(saleshubPayload),
      });
      results.saleshub = res.ok;
      saleshubDebug = { status: res.status };
      if (res.ok) {
        try {
          const data = await res.json();
          saleshubDebug = {
            ...saleshubDebug,
            response_keys: data && typeof data === "object" ? Object.keys(data) : null,
            // Echo back the first 250 chars of the response for inspection (safe — webhook returns IDs/status only)
            response_preview: JSON.stringify(data).slice(0, 250),
          };
          // Try common field names — first non-empty wins
          const candidate =
            data?.leadId ?? data?.lead_id ?? data?.enquiryId ?? data?.enquiry_id ??
            data?.id ?? data?.data?.leadId ?? data?.data?.id;
          if (typeof candidate === "string" && candidate.trim()) {
            saleshubLeadId = candidate.trim();
          }
        } catch (e) {
          saleshubDebug = { ...saleshubDebug, json_parse_error: e instanceof Error ? e.message : String(e) };
        }
      }
    } catch (e) {
      saleshubDebug = { fetch_error: e instanceof Error ? e.message : String(e) };
    }
  }

  const saleshubStatus = typeof saleshubDebug.status === "number" ? saleshubDebug.status : null;
  const saleshubError = typeof saleshubDebug.fetch_error === "string"
    ? saleshubDebug.fetch_error
    : (typeof saleshubDebug.json_parse_error === "string" ? saleshubDebug.json_parse_error : undefined);
  const mirrorId = await saveToPublishOS(
    saleshubPayload,
    saleshubLeadId,
    isHousingDisrepair,
    { synced: results.saleshub, status: saleshubStatus, error: saleshubError },
  );
  results.backup = true;

  // Silent-failure safeguard: when an API key WAS configured (so SalesHub
  // was expected to succeed) but the push failed, fire an alert email to
  // the duty solicitor so the lead isn't silently lost. Without this the
  // failure surfaces only when the prospect chases — by which point the
  // "we'll call within the hour" auto-responder is hours old.
  //
  // Added 2026-06-01 after the Daniel Moreschi incident (mirror id
  // 3d0cd7c1-1d04-4568-a3cb-33111d7b15b2 — SalesHub returned non-2xx at
  // 10:58 UTC and the lead was only recovered manually).
  if (apiKey && !results.saleshub) {
    const responsePreview = typeof saleshubDebug.response_preview === "string"
      ? saleshubDebug.response_preview
      : undefined;
    // Log to Vercel function output too — gives a server-side audit trail
    // even if the alert email itself fails to deliver.
    console.error("[lead] SalesHub sync failed", {
      mirrorId,
      saleshubStatus,
      saleshubError,
      source: saleshubPayload.source,
      email: saleshubPayload.email,
    });
    void sendSyncFailureAlert(
      {
        name: body.name ?? `${saleshubPayload.firstName} ${saleshubPayload.lastName}`.trim(),
        email: saleshubPayload.email,
        phone: saleshubPayload.phone,
        service: saleshubPayload.serviceLine || saleshubPayload.subject,
        message: saleshubPayload.message,
        source: saleshubPayload.source,
        pageUrl: saleshubPayload.pageUrl,
      },
      {
        mirrorId,
        saleshubStatus,
        saleshubResponsePreview: responsePreview,
        saleshubError,
      },
    ).catch((err) => {
      console.error("[lead] sendSyncFailureAlert failed", err);
    });
  }

  // Fire notification + auto-responder emails via Brevo in parallel
  // with the response — don't block the user on SMTP.
  const emailPromise = sendEnquiryEmails({
    name: body.name ?? `${saleshubPayload.firstName} ${saleshubPayload.lastName}`.trim(),
    email: saleshubPayload.email,
    phone: saleshubPayload.phone,
    service: saleshubPayload.serviceLine || saleshubPayload.subject,
    message: saleshubPayload.message,
    source: saleshubPayload.source,
    pageUrl: saleshubPayload.pageUrl,
  }).catch(() => ({ internal: false, prospect: false }));

  // Instant speed-to-lead SMS, per paid-landing-page source. Some LPs
  // promise an immediate reply but until this landed the only path to that
  // text was a human watching the SalesHub inbox — exactly the
  // "inconsistent follow-up" failure the Meta tests were built to fix. We
  // fire the SMS through publishos' existing /api/pipeline/sms endpoint
  // (which proxies to the Twilio Messages API with the right auth and logs
  // the body) and override the sending number per-request to +447476548311
  // — the Abrahams-connected SMS-capable Twilio number.
  //
  // Each message is kept to ONE GSM-7 segment (<=160 chars, no em dashes or
  // other UCS-2 characters) so it doesn't fragment, and carries the
  // mandatory STOP opt-out keyword for Ofcom/ICO compliance. Fire-and-forget:
  // the lead is already saved in SalesHub and the internal email went out,
  // so a Twilio hiccup can't block the acknowledgement.
  //
  // NOTE on WhatsApp: the council asked for a warm WhatsApp touch first.
  // Outbound WhatsApp to a COLD lead (who hasn't messaged us in the last
  // 24h) requires a Twilio/Meta-APPROVED template (ContentSid), which does
  // not yet exist for immigration. SMS is the reliable, universal, instantly
  // shippable channel; WhatsApp-first is a gated follow-up once the template
  // is approved. Add new sources to the map below as LPs ship.
  const INSTANT_SMS_BY_SOURCE: Record<string, string> = {
    "housing-disrepair-exit-intent":
      "Abrahams Solicitors: thanks for your enquiry, we'll be in touch shortly. Free 60-sec case check: abrahamssolicitors.co.uk/housing-check Reply STOP",
    // Adequate-maintenance partner-visa Meta LP. Parity promises only: a
    // solicitor WILL call (the firm's commitment), no outcome promised.
    "adequate-maintenance-claim-meta":
      "Abrahams Solicitors: thanks for your partner visa enquiry. A solicitor will call you shortly. Sooner? Call 020 3355 9823. Reply STOP to opt out",
  };
  const SMS_FROM_NUMBER = "+447476548311";
  const ABRAHAMS_CLIENT_ID = "cl_mnxclw6q";
  const instantSmsBody = INSTANT_SMS_BY_SOURCE[sourceStr];
  let smsPromise: Promise<boolean> = Promise.resolve(false);
  if (instantSmsBody && saleshubPayload.phone) {
    // Normalise phone to E.164. Twilio's REST API accepts both national
    // ("07…") and international ("+44…") formats at the request level — it
    // returns a SID either way — but UK carriers routinely drop messages
    // addressed to a non-E.164 recipient. That matches the symptom seen on
    // 2026-10-31 where the internal lead email arrived but the SMS never
    // did, even though publishos' /api/pipeline/sms returned {ok: true, sid}.
    const toE164UK = (raw: string): string => {
      const trimmed = raw.trim();
      if (/^\+\d{10,15}$/.test(trimmed.replace(/\s/g, ""))) {
        return trimmed.replace(/\s/g, "");
      }
      const d = trimmed.replace(/\D/g, "");
      if (!d) return raw;
      if (d.startsWith("44") && d.length >= 11) return "+" + d;
      if (d.startsWith("07") && d.length === 11) return "+44" + d.slice(1);
      if (d.startsWith("0") && d.length >= 10) return "+44" + d.slice(1);
      if (d.length === 10 && d.startsWith("7")) return "+44" + d;
      return raw;
    };
    smsPromise = fetch("https://publishos-eosin.vercel.app/api/pipeline/sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadData: {
          clientId: ABRAHAMS_CLIENT_ID,
          phone: toE164UK(saleshubPayload.phone),
          twilioPhoneNumber: SMS_FROM_NUMBER,
          body: instantSmsBody,
        },
      }),
    })
      .then((r) => r.ok)
      .catch(() => false);
  }

  const [emails, smsSent] = await Promise.all([emailPromise, smsPromise]);
  // Include diagnostic info if ?debug=1 is set so we can see what SalesHub returned.
  const url = new URL(req.url);
  const debug = url.searchParams.get("debug") === "1";
  return NextResponse.json({
    success: results.saleshub || results.backup,
    ...results,
    notify: emails.internal,
    auto_responder: emails.prospect,
    sms: smsSent,
    ...(debug ? {
      _debug: {
        saleshub: saleshubDebug,
        saleshubLeadIdCaptured: saleshubLeadId ?? null,
      },
    } : {}),
  });
}
