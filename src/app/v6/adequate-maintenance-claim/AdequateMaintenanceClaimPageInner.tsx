"use client";

/**
 * AdequateMaintenanceClaimPageInner — /adequate-maintenance-claim/
 *
 * Dedicated Meta (Facebook/Instagram) PAID landing page for the spouse/
 * partner-visa "adequate maintenance" angle. Built 2026-12-08 after the
 * 8-advisor council (APPROVED WITH CHANGES) on the spouse-visa Meta test.
 *
 * WHY THIS ANGLE (the audience–product fix):
 *  The prior spouse-visa campaign drew the Facebook benefit-recipient
 *  demographic (PIP / Carer's Allowance) and the firm couldn't reach them.
 *  That demographic is a MISMATCH for the standard £29,000 route — but a
 *  MATCH for the adequate-maintenance route, where a UK sponsor on a
 *  qualifying benefit is exempt from the £29,000 minimum income
 *  requirement. So the page leads with recognition of that exact situation
 *  and uses the firm's existing adequate-maintenance calculator as the gate.
 *
 * Key council-driven choices:
 *  - GATE-FIRST intent: the hero CTA drops straight into the calculator,
 *    whose Step 1 is the sponsor-benefit qualifier. Cold Meta traffic self-
 *    sorts before it ever reaches a form.
 *  - Optimise to a MID-FUNNEL PROXY event (CalculatorStart) so Meta's
 *    learning phase has volume to steer on; the qualified Lead is the
 *    reporting/kill metric, NOT the bid target.
 *  - Promises at PARITY with the organic page — never stronger (SRA/ASA).
 *  - NO fabricated testimonials. Only real, aggregate verified-review stats.
 *
 * SEO: noindex,nofollow + NO canonical (see page.tsx). Shares the calculator
 * widget with the organic page so the YMYL maths/rates never drift.
 */

import Link from "next/link";
import { DynamicCallLink } from "@/components/v6/dynamic-phone";
import { MetaPixel, metaTrack, metaTrackCustom } from "@/components/v6/meta-pixel";
import { TrustBadges } from "@/components/v6/trust-badges";
import { TeamStrip } from "@/components/v6/team-strip";
import {
  AdequateMaintenanceCalculatorWidget,
  AUTHOR,
} from "@/components/v6/adequate-maintenance-calculator";
import { VERIFIED_REVIEWS, GOOGLE_REVIEWS, REVIEWSOLICITORS } from "@/lib/review-stats";
import { Phone, ShieldCheck, Star, Scale, CheckCircle2, HeartHandshake } from "lucide-react";

// Immigration dataset (1796719927955579) via env. Inert until set in Vercel
// production — which is gated on the DPIA immigration scope + CAPI token.
const IMMIGRATION_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID_IMMIGRATION || "";

// CRM source tag — lets SalesHub / speed-to-lead distinguish Meta immigration
// leads from the organic calculator's leads for routing and attribution.
const META_SOURCE = "adequate-maintenance-claim-meta";
const LEAD_SERVICE = "[Meta LP] Adequate Maintenance — Partner Visa";

const REASSURANCE = [
  {
    icon: HeartHandshake,
    title: "Built for families on a qualifying benefit",
    body: "If your UK sponsor receives PIP, DLA, Attendance Allowance, Carer's Allowance, AFIP or a War Disablement Pension, the £29,000 income rule may not apply to you.",
  },
  {
    icon: Scale,
    title: "A real route in the Immigration Rules",
    body: "Adequate maintenance is settled law — KA (Pakistan) [2006] and AM (Ethiopia) [2008], applied through Appendix FM. It is not a loophole.",
  },
  {
    icon: CheckCircle2,
    title: "Checked by a named solicitor",
    body: `Your figures are reviewed by ${AUTHOR.name} (SRA #${AUTHOR.sraNumber}) — not a call centre. The free 15-minute call carries no obligation.`,
  },
];

export default function AdequateMaintenanceClaimPageInner() {
  return (
    <main className="bg-white">
      {/* Consent-gated Meta Pixel → Immigration dataset, this page only. */}
      <MetaPixel pixelId={IMMIGRATION_PIXEL_ID} />

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative bg-white border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4 py-8 lg:py-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-red bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Spouse / Partner Visa — financial requirement
            </div>
            <h1 className="mt-4 text-[26px] leading-[1.14] sm:text-4xl lg:text-[2.9rem] font-black text-slate-900 tracking-tight text-balance">
              On PIP or Carer&rsquo;s Allowance? You may still be able to bring your partner to the UK.
            </h1>
            <p className="mt-4 text-[15px] sm:text-lg text-slate-600 leading-relaxed">
              Many families assume the <strong className="text-slate-900">£29,000</strong> spouse-visa
              income requirement rules them out. But if the UK sponsor receives a qualifying
              disability or carer&rsquo;s benefit, a lower test &mdash;{" "}
              <em>adequate maintenance</em> &mdash; applies instead. Check where your household
              stands in about 60 seconds.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="inline-flex items-center gap-1.5">
                <span className="flex" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                  ))}
                </span>
                <span className="text-sm font-bold text-slate-800">{VERIFIED_REVIEWS.rating.toFixed(1)}</span>
                <span className="text-xs text-slate-500">from {VERIFIED_REVIEWS.count} verified reviews</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                SRA-regulated law firm #809071
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#calculator"
                onClick={() => metaTrackCustom("CalculatorCtaClick")}
                className="inline-flex items-center justify-center rounded-lg bg-brand-red hover:bg-brand-red-dark text-white font-bold uppercase tracking-wide text-sm px-7 h-12 transition-colors"
              >
                Check my eligibility free
              </a>
              <DynamicCallLink
                className="hidden sm:inline-flex items-center gap-2 text-sm font-bold text-brand-red hover:underline"
                showIcon
                iconClassName="h-4 w-4"
              />
            </div>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Indicative eligibility check, not legal advice. No win is ever guaranteed &mdash; every
              case turns on its evidence.
            </p>
          </div>
        </div>
      </section>

      {/* ── WHY THIS APPLIES TO YOU (recognition, not sales) ─────── */}
      <section className="py-10 lg:py-12 bg-slate-50/60 border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4">
          <div className="grid sm:grid-cols-3 gap-5">
            {REASSURANCE.map((r) => (
              <div key={r.title} className="rounded-2xl bg-white border border-slate-200 p-5">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 text-brand-red mb-3">
                  <r.icon className="h-5 w-5" />
                </div>
                <div className="text-sm font-bold text-slate-900">{r.title}</div>
                <p className="mt-1.5 text-sm text-slate-600 leading-snug">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CALCULATOR (shared widget = the gate) ────────────────── */}
      <AdequateMaintenanceCalculatorWidget
        source={META_SOURCE}
        leadService={LEAD_SERVICE}
        onCalculatorStart={() => metaTrackCustom("CalculatorStart")}
        onLead={() => metaTrack("Lead")}
      />

      {/* ── SOCIAL PROOF (real aggregate stats only) ─────────────── */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="inline-flex items-center gap-2">
            <span className="flex" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-5 w-5 text-amber-400 fill-amber-400" />
              ))}
            </span>
            <span className="text-lg font-black text-slate-900">{VERIFIED_REVIEWS.rating.toFixed(1)}</span>
            <span className="text-sm text-slate-500">from {VERIFIED_REVIEWS.count} verified client reviews</span>
          </div>
          <h2 className="mt-3 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            An SRA-regulated firm, not a visa agent
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Abrahams Solicitors is authorised and regulated by the Solicitors Regulation Authority
            (#809071). Your enquiry is handled by a qualified immigration solicitor who will tell you
            honestly whether the adequate-maintenance route fits your case.
          </p>
          <p className="mt-5 text-xs text-slate-400 leading-relaxed">
            Verified Reviews {VERIFIED_REVIEWS.rating.toFixed(1)} ({VERIFIED_REVIEWS.count})
            {" · "}Google {GOOGLE_REVIEWS.rating.toFixed(1)} ({GOOGLE_REVIEWS.count})
            {" · "}ReviewSolicitors {REVIEWSOLICITORS.rating.toFixed(1)} ({REVIEWSOLICITORS.count})
          </p>
          <Link
            href="/reviews/"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brand-red hover:underline"
          >
            Read our verified reviews
          </Link>
        </div>
      </section>

      <TrustBadges />

      <TeamStrip />

      {/* ── CLOSING CTA → back to the calculator ─────────────────── */}
      <section className="bg-brand-navy py-12 lg:py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight text-balance">
            Don&rsquo;t rule yourself out of a partner visa.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
            If your UK sponsor is on a qualifying benefit, the £29,000 rule may not apply. Check in
            60 seconds, then speak to a named solicitor &mdash; no obligation.
          </p>
          <a
            href="#calculator"
            onClick={() => metaTrackCustom("CalculatorCtaClick")}
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-red hover:bg-brand-red-dark text-white font-bold uppercase tracking-wide text-sm px-7 h-12 transition-colors"
          >
            Check my eligibility free
          </a>
        </div>
      </section>

      {/* ── STICKY MOBILE BAR: CALL + scroll-to-calculator ───────── */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-2 gap-2 p-2 bg-white/95 backdrop-blur border-t border-slate-200">
        <DynamicCallLink
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-red text-white font-bold text-sm h-12"
          showText={false}
          ariaLabel="Call an immigration solicitor now"
        >
          <Phone className="h-4 w-4" />
          Call
        </DynamicCallLink>
        <a
          href="#calculator"
          onClick={() => metaTrackCustom("CalculatorCtaClick")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-brand-red text-brand-red font-bold text-sm h-12"
        >
          Check eligibility
        </a>
      </div>
      {/* Spacer so the sticky bar never covers the footer CTA on mobile. */}
      <div className="lg:hidden h-16" aria-hidden="true" />
    </main>
  );
}
