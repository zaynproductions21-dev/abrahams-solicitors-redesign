"use client";

/**
 * DetainedRelativePageInner — /detained-relative/
 *
 * Dedicated Meta (Facebook/Instagram) PAID landing page for the detention /
 * removal angle. Council GO-WITH-CHANGES 2026-12-09 (report #20).
 *
 * The protagonist is the FAMILY MEMBER of a detained person — never the viewer's
 * own immigration status. Emotional beat order: terror → recognition → relief.
 * Every promise is a RESPONSE promise ("a solicitor can call you today"), never
 * an outcome; the parity line ("No outcome is ever guaranteed") sits on the page.
 *
 * The lead form captures submitEnquiry's boolean and only shows the confirmation
 * on a real save — the silent-success defect fixed across the site in Dec 2026
 * is never reintroduced here.
 *
 * SEO: noindex,nofollow + NO canonical (see page.tsx). NOT in sitemap, NOT linked
 * from nav, so it never competes with the organic /immigration-detention/ page.
 */

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DynamicCallLink, DynamicPhoneText } from "@/components/v6/dynamic-phone";
import { MetaPixel, metaTrack } from "@/components/v6/meta-pixel";
import { EmergencyWhatsAppCTA } from "@/components/v6/emergency-whatsapp-cta";
import { TrustBadges } from "@/components/v6/trust-badges";
import { TeamStrip } from "@/components/v6/team-strip";
import { HoneypotInput } from "@/components/v6/honeypot-input";
import { GclidField, MsclkidField, UtmFields } from "@/components/v6/gclid-field";
import { MarketingOptIn } from "@/components/v6/marketing-opt-in";
import { pushFormSubmit } from "@/lib/tracking";
import { useSpamGuard } from "@/lib/spam-client";
import { submitEnquiry } from "@/lib/publishos";
import { VERIFIED_REVIEWS, GOOGLE_REVIEWS, REVIEWSOLICITORS } from "@/lib/review-stats";
import { Phone, ShieldCheck, Star, Clock, PhoneCall, MessageSquareText, CheckCircle2 } from "lucide-react";

// Immigration dataset via env. Inert until set in Vercel production — gated on
// the DPIA immigration scope + CAPI token.
const IMMIGRATION_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID_IMMIGRATION || "";

// CRM source tag — lets SalesHub / speed-to-lead route and attribute these
// detention leads separately from organic and from the partner-visa Meta LP.
const META_SOURCE = "detention-help-meta";
const LEAD_SERVICE = "[Meta LP] Detention — family enquiry";

const STEPS = [
  {
    icon: MessageSquareText,
    title: "Tell us what's happened",
    body: "A short form — about two minutes. No account, no jargon, just what you know so far.",
  },
  {
    icon: PhoneCall,
    title: "A solicitor calls you today",
    body: "Your details go to a solicitor who handles detention cases — not a call centre — and they call you back today.",
  },
  {
    icon: CheckCircle2,
    title: "You understand your options",
    body: "We explain, in plain English, what can be done next and what to expect — with no pressure.",
  },
];

function DetentionCallbackForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const spam = useSpamGuard();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !phone) return;
    setSubmitError(false);
    setSubmitting(true);
    pushFormSubmit({ email, phone });
    const ok = await submitEnquiry(
      {
        source: META_SOURCE,
        name,
        email,
        phone,
        service: LEAD_SERVICE,
        case:
          "Family member of a detained person requesting an urgent callback from a detention solicitor. What's happened: " +
          (details.trim() || "(not provided)"),
      },
      spam.payload(),
      undefined,
      { marketingOptIn },
    );
    // Only confirm on a real save — never show success on a dropped lead.
    if (!ok) {
      setSubmitting(false);
      setSubmitError(true);
      return;
    }
    // Fire the Meta Lead event after a genuine submit (no-op until consent +
    // pixel are live). Best-effort — a tracking error must not block the screen.
    try {
      metaTrack("Lead");
    } catch {
      /* best-effort */
    }
    setSubmitting(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="bg-white rounded-2xl border-2 border-emerald-200 p-6 sm:p-7 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-xl font-black text-slate-900 tracking-tight">
          Thank you{name ? `, ${name.split(" ")[0]}` : ""}.
        </h3>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          We&rsquo;ve received your request. A solicitor who handles detention cases will call you
          back today (Mon&ndash;Fri). Weekend requests are picked up first thing Monday.
        </p>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          If you need to speak to someone right now, call <DynamicPhoneText className="font-semibold text-brand-red" />.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 sm:p-6 shadow-xl">
      <div className="flex items-center gap-2 mb-1">
        <Clock className="h-4 w-4 text-brand-red" />
        <p className="text-xs font-bold text-brand-red uppercase tracking-widest">
          Request a callback today
        </p>
      </div>
      <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
        Tell us what&rsquo;s happened.
      </h3>
      <p className="mt-2 text-xs text-slate-500 leading-relaxed">
        A solicitor who handles detention cases will call you back. No obligation.
      </p>
      <form onSubmit={onSubmit} className="mt-4 space-y-2">
        <HoneypotInput value={spam.honeypot} onChange={spam.setHoneypot} />
        <GclidField />
        <MsclkidField />
        <UtmFields />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          required
          className="w-full px-3 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          placeholder="Your phone number"
          required
          className="w-full px-3 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="Email (optional)"
          className="w-full px-3 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red"
        />
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Briefly, what's happened? (optional — e.g. where they're being held, if you know)"
          rows={3}
          className="w-full px-3 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-brand-red resize-none"
        />
        <MarketingOptIn checked={marketingOptIn} onChange={setMarketingOptIn} />
        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-red hover:bg-brand-red-dark text-white rounded-lg h-12 text-sm font-bold uppercase tracking-wide disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Request a callback today"}
        </Button>
        {submitError && (
          <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            Sorry — something went wrong and your details weren&rsquo;t saved. Please try again, or
            call us on <DynamicPhoneText className="font-semibold underline" /> and we&rsquo;ll help
            straight away.
          </p>
        )}
        <p className="text-[11px] text-slate-400 leading-snug">
          Your details go straight to a solicitor, not a call centre. We&rsquo;ll only use them to
          help with your enquiry.
        </p>
      </form>
    </div>
  );
}

export default function DetainedRelativePageInner() {
  return (
    <main className="bg-white">
      {/* Consent-gated Meta Pixel → Immigration dataset, this page only. */}
      <MetaPixel pixelId={IMMIGRATION_PIXEL_ID} />

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative bg-white border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Left: message */}
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-red bg-red-50 border border-red-100 rounded-full px-3 py-1">
                UK immigration solicitors · detention cases
              </div>
              <h1 className="mt-4 text-[26px] leading-[1.14] sm:text-4xl lg:text-[2.75rem] font-black text-slate-900 tracking-tight text-balance">
                Someone you love has been detained. Here&rsquo;s what to do next.
              </h1>
              <p className="mt-4 text-[15px] sm:text-lg text-slate-600 leading-relaxed">
                If a family member has been taken by Immigration or is being held at a removal
                centre, the first hours matter. Abrahams Solicitors handle UK detention cases. Tell
                us what&rsquo;s happened and a solicitor can call you today.
              </p>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                No outcome is ever guaranteed &mdash; but getting advice early is the most important
                step you can take right now.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="inline-flex items-center gap-1.5">
                  <span className="flex" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                    ))}
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    {VERIFIED_REVIEWS.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-500">
                    from {VERIFIED_REVIEWS.count} verified reviews
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  SRA-regulated law firm #809071
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#callback"
                  className="inline-flex items-center justify-center rounded-lg bg-brand-red hover:bg-brand-red-dark text-white font-bold uppercase tracking-wide text-sm px-7 h-12 transition-colors"
                >
                  Request a callback
                </a>
                <DynamicCallLink
                  className="hidden sm:inline-flex items-center gap-2 text-sm font-bold text-brand-red hover:underline"
                  showIcon
                  iconClassName="h-4 w-4"
                />
              </div>

              {/* WhatsApp handoff — compliant detention pre-fill, reused component. */}
              <div className="mt-5 max-w-sm">
                <EmergencyWhatsAppCTA situation="detention" />
              </div>
            </div>

            {/* Right: callback form */}
            <div id="callback" className="scroll-mt-20">
              <DetentionCallbackForm />
            </div>
          </div>
        </div>
      </section>

      {/* ── WHAT HAPPENS NEXT (reduces friction) ─────────────────── */}
      <section className="py-10 lg:py-12 bg-slate-50/60 border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight text-center">
            What happens when you get in touch
          </h2>
          <div className="mt-6 grid sm:grid-cols-3 gap-5">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-2xl bg-white border border-slate-200 p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 text-brand-red">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-black text-slate-300">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">{s.title}</div>
                <p className="mt-1.5 text-sm text-slate-600 leading-snug">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REASSURANCE / SOCIAL PROOF (real aggregate stats only) ── */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="inline-flex items-center gap-2">
            <span className="flex" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-5 w-5 text-amber-400 fill-amber-400" />
              ))}
            </span>
            <span className="text-lg font-black text-slate-900">
              {VERIFIED_REVIEWS.rating.toFixed(1)}
            </span>
            <span className="text-sm text-slate-500">
              from {VERIFIED_REVIEWS.count} verified client reviews
            </span>
          </div>
          <h2 className="mt-3 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            An SRA-regulated firm, not a call centre
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Abrahams Solicitors is authorised and regulated by the Solicitors Regulation Authority
            (#809071). When someone is detained it&rsquo;s the whole family that suffers &mdash;
            frightened, confused, and unsure where to turn. A qualified immigration solicitor will
            speak to you directly, in plain English, and tell you honestly where you stand.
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

      {/* ── CLOSING CTA ──────────────────────────────────────────── */}
      <section className="bg-brand-navy py-12 lg:py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight text-balance">
            You don&rsquo;t have to face this alone.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
            Tell us what&rsquo;s happened and a solicitor who handles detention cases can call you
            today. No outcome is ever guaranteed &mdash; but getting advice early matters.
          </p>
          <a
            href="#callback"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-red hover:bg-brand-red-dark text-white font-bold uppercase tracking-wide text-sm px-7 h-12 transition-colors"
          >
            Request a callback
          </a>
        </div>
      </section>

      {/* ── STICKY MOBILE BAR: CALL + scroll-to-form ─────────────── */}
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
          href="#callback"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-brand-red text-brand-red font-bold text-sm h-12"
        >
          Request callback
        </a>
      </div>
      {/* Spacer so the sticky bar never covers the footer CTA on mobile. */}
      <div className="lg:hidden h-16" aria-hidden="true" />
    </main>
  );
}
