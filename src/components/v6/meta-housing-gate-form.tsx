"use client";

/**
 * MetaHousingGateForm — lead capture for the Meta-visitors landing page
 * (/housing-disrepair-claim/). Paid-social ONLY. Do NOT use on the live
 * /housing-disrepair/ page.
 *
 * This is a deliberate FORK of HousingSimpleForm, not a shared component,
 * so the live organic/Google page is never affected by Meta-specific copy
 * changes. It keeps the exact same lead plumbing (submitEnquiry →
 * /api/lead → SalesHub, honeypot, gclid/msclkid/utm capture, PostHog
 * conversion event) and the same private-landlord hard decline (zero POST).
 *
 * What differs from the live form, per the 2026-12-07 council (9 advisors,
 * APPROVED WITH CHANGES):
 *  - Gate reframed from SCREENING ("who do you pay rent to?") to SERVICE
 *    ("let's make sure you're in the right place") — First Principles + CD.
 *  - Plain-English tenure tiles (council / housing association as separate
 *    plain options) because cold Meta tenants don't know the category —
 *    Outsider.
 *  - "I'm not sure" is a big, equal, friendly option, not a sheepish third
 *    choice — Outsider.
 *  - A "what happens next" line before we ask for a phone number — Outsider.
 *  - Fires the Meta Pixel `Lead` event on SUCCESSFUL gated submit ONLY
 *    (never on gate render) — PPC Performance Lead. Guarded so it is a
 *    no-op until a consent-gated pixel is actually installed (see
 *    trackMetaLead below). Installing + consent-gating the pixel is a
 *    LAUNCH PREREQUISITE, tracked separately.
 *
 * Promises are kept at PARITY with the live page (callback "within the
 * hour", "no win no fee") — never stronger — per the Online Advertising
 * Strategist's ASA/SRA note.
 */

import { useState } from "react";
import { ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, HelpCircle, Home as HomeIcon, Building2, Landmark, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pushFormSubmit } from "@/lib/tracking";
import { useSpamGuard } from "@/lib/spam-client";
import { HoneypotInput } from "@/components/v6/honeypot-input";
import { GclidField, MsclkidField, UtmFields } from "@/components/v6/gclid-field";
import { submitEnquiry } from "@/lib/publishos";
import { captureHousingDisrepairLead } from "@/lib/housing-ab-tracking";

const FORM_SOURCE = "meta-housing-landing";

// "council" and "housing-association" both mean a social tenancy we can
// act on; both map to landlordType "social" on the lead. "unknown" is
// tagged separately so the team can triage on callback. "private" short-
// circuits to the decline screen and never fires a POST.
type GateState = "ask" | "social" | "unknown" | "private";

const CONSENT_KEY = "abrahams-cookie-consent-v1";

function hasCookieConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return false;
    return JSON.parse(raw)?.decision === "accepted";
  } catch {
    return false;
  }
}

/**
 * Fire the Meta "Lead" conversion — client Pixel + server CAPI, de-duplicated
 * by a shared `eventId` (council 2026-12-07: PPC Lead + Ads Strategist).
 * Defensive by design:
 *  - CONSENT-GATED: nothing fires unless the visitor accepted cookies (PECR).
 *    The client Pixel is also a no-op unless `window.fbq` is present (it only
 *    loads post-consent via <MetaPixel/>), so this ships safely before the
 *    pixel env is configured.
 *  - Fires once, only from the successful-submit path, never on render, and
 *    never from the honeypot/decline paths — so the "Lead" event is
 *    qualified-by-construction (private renters are declined, never submit).
 *  - CAPI call is fire-and-forget and no-ops server-side until the firm sets
 *    META_CAPI_ACCESS_TOKEN (DPIA / privacy sign-off is a launch prerequisite).
 */
function trackMetaLead(
  eventId: string,
  pii: { email?: string; phone?: string; firstName?: string; postcode?: string },
) {
  if (typeof window === "undefined") return;
  if (!hasCookieConsent()) return;
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  if (typeof fbq === "function") {
    fbq("track", "Lead", { content_category: "housing-disrepair" }, { eventID: eventId });
  }
  // Server-side CAPI (hashes PII on the server; no-op without a token).
  try {
    void fetch("/api/meta-capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        event_id: eventId,
        event_name: "Lead",
        source_url: window.location.href,
        email: pii.email,
        phone: pii.phone,
        first_name: pii.firstName,
        postcode: pii.postcode,
      }),
    });
  } catch {
    /* fire-and-forget */
  }
}

export function MetaHousingGateForm() {
  const [gate, setGate] = useState<GateState>("ask");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postcode, setPostcode] = useState("");
  const [problem, setProblem] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const spam = useSpamGuard();

  // ─────────────────────────────────────────────────────────────────
  // Step 0 — service-framed gate. Shown first, above the fold, so cold
  // Meta traffic qualifies itself before scrolling. Reframed from
  // screening to help; plain-English tenure tiles; "not sure" is equal.
  // ─────────────────────────────────────────────────────────────────
  if (gate === "ask") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
            Free
          </span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Takes 30 seconds
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Let&rsquo;s make sure you&rsquo;re in the right place
        </h2>
        <p className="mt-1.5 text-sm text-slate-500 leading-snug">
          We act for council and housing association tenants. Just one quick
          question before we go any further &mdash; so we don&rsquo;t ask you to
          fill in a form we can&rsquo;t act on.
        </p>

        <div className="mt-5 space-y-3">
          {/* Council — plain English, proceeds as "social". */}
          <button
            type="button"
            onClick={() => setGate("social")}
            data-landlord-choice="council"
            className="w-full text-left rounded-xl bg-brand-red hover:bg-brand-red-dark text-white px-5 py-4 transition-colors"
          >
            <div className="flex items-start gap-3">
              <Landmark className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-sm font-bold">I rent from the council</div>
                <div className="mt-0.5 text-xs text-white/85 leading-snug">
                  Your local council or town hall
                </div>
              </div>
            </div>
          </button>

          {/* Housing association — plain English, proceeds as "social". */}
          <button
            type="button"
            onClick={() => setGate("social")}
            data-landlord-choice="housing-association"
            className="w-full text-left rounded-xl bg-brand-red hover:bg-brand-red-dark text-white px-5 py-4 transition-colors"
          >
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-sm font-bold">I rent from a housing association</div>
                <div className="mt-0.5 text-xs text-white/85 leading-snug">
                  Peabody, Clarion, Sanctuary, L&amp;Q, a housing trust or ALMO
                </div>
              </div>
            </div>
          </button>

          {/* Not sure — equal weight and friendly, proceeds as "unknown". */}
          <button
            type="button"
            onClick={() => setGate("unknown")}
            data-landlord-choice="unknown"
            className="w-full text-left rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-400 text-slate-800 px-5 py-4 transition-colors"
          >
            <div className="flex items-start gap-3">
              <HelpCircle className="h-5 w-5 shrink-0 mt-0.5 text-slate-500" aria-hidden="true" />
              <div>
                <div className="text-sm font-bold">I&rsquo;m not sure &mdash; it&rsquo;s complicated</div>
                <div className="mt-0.5 text-xs text-slate-500 leading-snug">
                  No problem &mdash; we&rsquo;ll work it out with you on the call
                </div>
              </div>
            </div>
          </button>

          {/* Private landlord — quiet "not us" path, short-circuits to decline. */}
          <button
            type="button"
            onClick={() => setGate("private")}
            data-landlord-choice="private"
            className="w-full text-left rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-slate-700 px-5 py-3.5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <HomeIcon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <div className="text-sm font-semibold">A private landlord or letting agent</div>
            </div>
          </button>
        </div>

        <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-400 leading-snug">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          Abrahams is a law firm regulated by the SRA (#809071). No win, no fee for most clients.
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────
  // Private landlord → decline screen. Zero lead POSTs fire. Copy reused
  // near-verbatim from the live form's council-approved decline (it is
  // redirection, not failure — emerald Shelter accent, not a warning UI).
  // ─────────────────────────────────────────────────────────────────
  if (gate === "private") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7">
        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-snug">
          You deserve help with this &mdash; it&rsquo;s just not us.
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          We only take cases for council and housing association tenants. If
          you&rsquo;re renting privately, these three teams can help &mdash; and
          they&rsquo;re all free.
        </p>

        <a
          href="https://www.shelter.org.uk/get_help"
          target="_blank"
          rel="noopener noreferrer"
          data-decline-resource="shelter"
          className="group mt-4 block rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 transition-colors px-4 py-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-900">Shelter</div>
              <div className="mt-0.5 text-xs text-slate-600 leading-snug">
                Free housing emergency advice, UK-wide
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-emerald-700 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </a>

        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <a
            href="https://www.citizensadvice.org.uk/housing/"
            target="_blank"
            rel="noopener noreferrer"
            data-decline-resource="citizens-advice"
            className="rounded-lg border border-slate-200 bg-white hover:border-slate-400 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
          >
            Citizens Advice &mdash; housing &rarr;
          </a>
          <a
            href="https://www.gov.uk/private-renting-complaints"
            target="_blank"
            rel="noopener noreferrer"
            data-decline-resource="gov-uk"
            className="rounded-lg border border-slate-200 bg-white hover:border-slate-400 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
          >
            Gov.uk &mdash; complain about a landlord &rarr;
          </a>
        </div>

        <button
          type="button"
          onClick={() => setGate("ask")}
          className="mt-5 text-xs font-semibold text-slate-500 hover:text-brand-red underline-offset-2 hover:underline"
        >
          Not right? Change my answer
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 mb-4">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-black text-slate-900 tracking-tight">
          Got it &mdash; a solicitor will call you back today.
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          {name ? `Thanks, ${name.split(" ")[0]}.` : "Thanks."}{" "}
          A housing-disrepair solicitor will review your details and call you
          within the next hour during office hours. No spam, no obligation.
        </p>
        <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          SRA-regulated firm #809071. Conversation is privileged.
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────
  // Form — reached only when gate is "social" or "unknown".
  // ─────────────────────────────────────────────────────────────────
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
          Free
        </span>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          30-second form
        </span>
      </div>
      <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
        Speak to a housing-disrepair solicitor today
      </h2>
      <p className="mt-1.5 text-sm text-slate-500 leading-snug">
        No win, no fee. We&rsquo;ll call you back within the hour.
      </p>

      {/* "What happens next" — set expectations BEFORE asking for a number,
          so the callback is never a surprise (the immigration failure mode). */}
      <div className="mt-3 flex items-start gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 leading-snug">
        <Clock className="h-4 w-4 text-brand-red shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <strong className="text-slate-800">What happens next:</strong> a
          housing-disrepair solicitor reviews your details and calls you back
          within the hour during office hours. No cost, no obligation.
        </span>
      </div>

      {gate === "unknown" ? (
        <p className="mt-2 text-xs text-slate-500 leading-snug">
          Not sure what kind of landlord you have?{" "}
          <button
            type="button"
            onClick={() => setGate("ask")}
            className="font-semibold text-brand-red hover:underline"
          >
            Change answer
          </button>
        </p>
      ) : null}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (submitting) return;
          setError(null);
          setSubmitting(true);
          try {
            pushFormSubmit({ email, phone });
            const caseDetail = [
              postcode ? `Postcode: ${postcode}` : null,
              problem ? `Problem: ${problem}` : null,
              `Landlord type (gate): ${gate}`,
              "Submitted via Meta landing page (/housing-disrepair-claim/)",
            ].filter(Boolean).join("\n");
            const ok = await submitEnquiry(
              {
                source: FORM_SOURCE,
                name,
                email,
                phone,
                service: "housing",
                case: caseDetail,
              },
              spam.payload(),
              undefined,
              { landlordType: gate === "social" ? "social" : "unknown" },
            );
            if (!ok) {
              setError("Could not send — please call us instead on 0203 355 9823.");
              setSubmitting(false);
              return;
            }
            // Conversion signals fire ONLY here, on a real qualified submit —
            // never on gate render, and never from the honeypot/decline paths.
            captureHousingDisrepairLead({
              variant: "meta-landing",
              landlord: null,
              postcode,
              source: "meta-landing",
            });
            const metaEventId =
              typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : `mhl-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            trackMetaLead(metaEventId, {
              email,
              phone,
              firstName: name.trim().split(/\s+/)[0],
              postcode,
            });
            setSubmitted(true);
          } catch {
            setError("Something went wrong — please call us instead on 0203 355 9823.");
            setSubmitting(false);
          }
        }}
        className="mt-5 space-y-3"
      >
        <HoneypotInput value={spam.honeypot} onChange={spam.setHoneypot} />
        <GclidField />
        <MsclkidField />
        <UtmFields />

        <div>
          <label htmlFor="mhg-name" className="sr-only">Your name</label>
          <input
            id="mhg-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
          />
        </div>

        <div>
          <label htmlFor="mhg-email" className="sr-only">Email address</label>
          <input
            id="mhg-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            autoComplete="email"
            inputMode="email"
            className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
          />
        </div>

        <div>
          <label htmlFor="mhg-phone" className="sr-only">Phone number</label>
          <input
            id="mhg-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            autoComplete="tel"
            inputMode="tel"
            className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
          />
        </div>

        <div>
          <label htmlFor="mhg-postcode" className="sr-only">Postcode</label>
          <input
            id="mhg-postcode"
            type="text"
            required
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            placeholder="Postcode (e.g. SW18 4QB)"
            autoComplete="postal-code"
            className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
          />
        </div>

        <div>
          <label htmlFor="mhg-problem" className="sr-only">Brief description of the problem</label>
          <textarea
            id="mhg-problem"
            rows={2}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="What's the problem? e.g. damp / mould / leaks"
            className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 resize-none"
          />
        </div>

        {error ? (
          <div className="flex items-start gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : null}

        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-red hover:bg-brand-red-dark text-white rounded-lg h-12 text-sm font-bold uppercase tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? "Sending…" : (
            <>
              Get my free case check
              <ArrowRight className="h-4 w-4 ml-2" />
            </>
          )}
        </Button>

        <p className="text-[11px] text-slate-400 leading-snug">
          By submitting you consent to a callback. SRA-regulated firm #809071.
          We never share your details.
        </p>
      </form>
    </div>
  );
}
