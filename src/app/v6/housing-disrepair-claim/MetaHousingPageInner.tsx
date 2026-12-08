"use client";

/**
 * MetaHousingPageInner — /housing-disrepair-claim/
 *
 * Dedicated landing page for Meta (Facebook/Instagram) PAID traffic on
 * housing disrepair. Built 2026-12-07 after a 9-advisor council (APPROVED
 * WITH CHANGES). It is a SEPARATE page from the live /housing-disrepair/
 * (which stays untouched and keeps its Google/organic Quality Score and
 * rankings). This page is noindex,nofollow (see page.tsx) so it never
 * competes with or dilutes the live page.
 *
 * Key differences from the live page, per the council:
 *  - GATE-FIRST: the landlord qualifier sits at the top of the hero, so
 *    cold Meta mobile traffic reaches it without scrolling past a gallery.
 *    (The live page's gate sits ~1.5 screens down on mobile — the exact
 *    fold problem this page fixes.)
 *  - Empathy-led hook (the H1) immediately followed by the service-framed
 *    gate — the qualifying question carries the recognition, not a form.
 *  - Outcome proof (won £ amounts) sits BELOW the gate, not above it.
 *  - NO exit-intent / ungated phone-capture popup (it reintroduced the
 *    private-landlord + surprise-callback leak we're paying to avoid).
 *  - Sticky CALL bar kept (live human qualification); "free case check"
 *    scrolls to the gate, it does not open an ungated popup.
 *
 * Promises are at PARITY with the live page — never stronger (ASA/SRA).
 */

import Link from "next/link";
import { DynamicCallLink } from "@/components/v6/dynamic-phone";
import { MetaHousingGateForm } from "@/components/v6/meta-housing-gate-form";
import { MetaPixel } from "@/components/v6/meta-pixel";
import { HousingWinsGrid } from "@/components/v6/housing-hero-variants";
import { TrustBadges } from "@/components/v6/trust-badges";
import { TeamStrip } from "@/components/v6/team-strip";
import { VERIFIED_REVIEWS, GOOGLE_REVIEWS, REVIEWSOLICITORS } from "@/lib/review-stats";
import { Phone, ShieldCheck, FileWarning, Scale, CheckCircle2, Star, ArrowRight } from "lucide-react";

// Real, consented clients — same provenance as the live page (council +
// housing association outcomes only, to match who this page serves).
const TESTIMONIALS = [
  { name: "Aisha R.", location: "Tower Hamlets", text: "Sannah took on my case after the council ignored damp and mould reports for two years. She got the repairs done and £8,400 in compensation. She kept me in the loop the whole way." },
  { name: "Michael O.", location: "Bradford", text: "I'd reported a leaking roof six times to the housing association and nothing happened. Abrahams sent a surveyor, served notice and within four months the roof was fixed and I had £6,200 in damages." },
  { name: "Priya K.", location: "Newham", text: "My daughter's asthma was getting worse from the black mould. Sannah handled everything — surveyor, GP records, Pre-Action Protocol — and we settled for £11,300 plus all repairs." },
];

const STEPS = [
  { icon: FileWarning, title: "You've already reported it", body: "You told the council or housing association about the damp, mould, leak or broken heating — and nothing changed." },
  { icon: Scale, title: "We take it up for you", body: "We put your landlord on formal notice, arrange an independent surveyor, and follow the court process that forces repairs." },
  { icon: CheckCircle2, title: "Repairs done + compensation", body: "Your home gets put right and you claim the compensation you're owed — on a no win, no fee basis, at no cost to you." },
];

export default function MetaHousingPageInner() {
  return (
    <main className="bg-white">
      {/* Consent-gated Meta Pixel — scoped to this Meta landing page only */}
      <MetaPixel />
      {/* ── HERO + GATE (gate-first) ─────────────────────────────── */}
      <section className="relative bg-white border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-4 py-7 lg:py-12">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Empathy hook — short, so the gate sits near the fold on mobile. */}
            <div className="lg:pt-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-red bg-red-50 border border-red-100 rounded-full px-3 py-1">
                Council &amp; housing association tenants
              </div>
              <h1 className="mt-4 text-[26px] leading-[1.15] sm:text-4xl font-black text-slate-900 tracking-tight text-balance">
                You reported the damp and mould months ago. Still nothing.
              </h1>
              <p className="mt-3 text-[15px] sm:text-lg text-slate-600 leading-relaxed">
                If you rent from the council or a housing association and the
                repairs still aren&rsquo;t done, we take it up with your landlord
                and claim the compensation you&rsquo;re owed. No win, no fee.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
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
              {/* Desktop call link — on mobile the sticky bar covers this. */}
              <DynamicCallLink
                className="mt-5 hidden lg:inline-flex items-center gap-2 text-sm font-bold text-brand-red hover:underline"
                showIcon
                iconClassName="h-4 w-4"
              />
            </div>

            {/* The gate — first interactive element, top of the hero. */}
            <div id="gate" className="scroll-mt-20">
              <MetaHousingGateForm />
            </div>
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF (lead with it — cold Meta traffic needs trust) ── */}
      <section className="py-10 lg:py-14 bg-slate-50/60 border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center max-w-2xl mx-auto">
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
              Real tenants. Real outcomes.
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Don&rsquo;t just take our word for it. Most tenants come to us worn
              down after months of being ignored by their landlord. Here&rsquo;s
              how things turned out for them.
            </p>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="rounded-2xl bg-white border border-slate-200 p-5">
                <div className="flex gap-0.5 mb-2" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <blockquote className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.text}&rdquo;</blockquote>
                <figcaption className="mt-3 text-xs font-semibold text-slate-500">
                  {t.name} &middot; {t.location}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center gap-2">
            <p className="text-xs text-slate-400 text-center">
              Verified Reviews {VERIFIED_REVIEWS.rating.toFixed(1)} ({VERIFIED_REVIEWS.count})
              {" · "}Google {GOOGLE_REVIEWS.rating.toFixed(1)} ({GOOGLE_REVIEWS.count})
              {" · "}ReviewSolicitors {REVIEWSOLICITORS.rating.toFixed(1)} ({REVIEWSOLICITORS.count})
            </p>
            <Link
              href="/reviews/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-red hover:underline"
            >
              Read all {VERIFIED_REVIEWS.count} verified reviews
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── THE ONE IDEA: report → we act → fixed + paid ─────────── */}
      <section className="py-10 lg:py-14 bg-slate-50/60 border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-xl sm:text-2xl font-black text-slate-900 tracking-tight text-balance">
            You&rsquo;ve done your part. Now someone deals with the landlord for you.
          </h2>
          <div className="mt-8 grid sm:grid-cols-3 gap-5">
            {STEPS.map((s) => (
              <div key={s.title} className="rounded-2xl bg-white border border-slate-200 p-5">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 text-brand-red mb-3">
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="text-sm font-bold text-slate-900">{s.title}</div>
                <p className="mt-1.5 text-sm text-slate-600 leading-snug">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Everything is handled by a regulated solicitor &mdash; not a call
            centre. No pressure, and nothing to pay unless you win.
          </p>
        </div>
      </section>

      {/* ── OUTCOME PROOF (below the gate) ───────────────────────── */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Recent client outcomes
          </h2>
          <div className="mt-7">
            <HousingWinsGrid />
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">
            Past results do not guarantee future outcomes. Figures are case-specific.
          </p>
        </div>
      </section>

      <TrustBadges />

      <TeamStrip />

      {/* ── CLOSING CTA → back to the gate ───────────────────────── */}
      <section className="bg-brand-navy py-12 lg:py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight text-balance">
            Still living with damp, mould or repairs your landlord won&rsquo;t fix?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
            If you rent from the council or a housing association, we can act.
            Takes 30 seconds — no win, no fee.
          </p>
          <a
            href="#gate"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-red hover:bg-brand-red-dark text-white font-bold uppercase tracking-wide text-sm px-7 h-12 transition-colors"
          >
            Start my free case check
          </a>
        </div>
      </section>

      {/* ── STICKY MOBILE BAR: CALL + scroll-to-gate (no popup) ──── */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-2 gap-2 p-2 bg-white/95 backdrop-blur border-t border-slate-200">
        <DynamicCallLink
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-red text-white font-bold text-sm h-12"
          showText={false}
          ariaLabel="Call a solicitor now"
        >
          <Phone className="h-4 w-4" />
          Call
        </DynamicCallLink>
        <a
          href="#gate"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-brand-red text-brand-red font-bold text-sm h-12"
        >
          Free case check
        </a>
      </div>
      {/* Spacer so the sticky bar never covers the footer CTA on mobile. */}
      <div className="lg:hidden h-16" aria-hidden="true" />
    </main>
  );
}
