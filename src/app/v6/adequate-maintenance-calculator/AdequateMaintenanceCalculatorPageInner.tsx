"use client";

/**
 * Adequate maintenance calculator — organic page (indexed, canonical).
 *
 * The calculator engine, rates, qualifying-benefit list, FAQ content and
 * lead capture now live in the shared widget:
 *   src/components/v6/adequate-maintenance-calculator.tsx
 * This page owns only its SEO presentation (schema, hero, marketing
 * sections). The noindex Meta variant (/adequate-maintenance-claim/) shares
 * the same widget so the YMYL maths never drifts between the two.
 */

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TrustBadges } from "@/components/v6/trust-badges";
import { TeamStrip } from "@/components/v6/team-strip";
import {
  JsonLd, faqPageSchema, breadcrumbSchema, speakableSchema, personSchema,
  legalServiceWithCatalogSchema,
} from "@/components/v6/jsonld";
import { DynamicCallLink, DynamicPhoneText } from "@/components/v6/dynamic-phone";
import {
  Phone, ChevronRight, ShieldCheck, CheckCircle2, Calendar, Scale,
} from "lucide-react";
import {
  AdequateMaintenanceCalculatorWidget,
  FaqAccordion,
  IS_RATES,
  QUALIFYING_BENEFITS,
  FAQS,
  RATES_AS_OF,
  LAST_REVIEWED,
  AUTHOR,
  moneyGbp,
} from "@/components/v6/adequate-maintenance-calculator";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/adequate-maintenance-calculator/";

export default function AdequateMaintenanceCalculatorPageInner() {
  return (
    <>
      {/* ─── Schema ─── */}
      <JsonLd
        data={legalServiceWithCatalogSchema({
          name: "Adequate Maintenance Calculator — UK Spouse Visa",
          description:
            "Calculator and explainer for the UK adequate maintenance test under Appendix FM. Alternative to the £29,000 minimum income requirement for sponsors who receive qualifying disability benefits or war pensions. SRA-regulated firm #809071.",
          slug: "adequate-maintenance-calculator",
          author: { name: AUTHOR.name, sraUrl: AUTHOR.sraUrl },
          catalog: [
            { name: "Spouse / partner visa under adequate maintenance route", description: "Entry clearance and FLR(M) extensions where the UK sponsor receives PIP, DLA, Carer's Allowance or other qualifying benefit." },
            { name: "Adult Dependent Relative applications", description: "Cases turning on the adequate maintenance test rather than the standard financial requirement." },
            { name: "Third-party support arguments", description: "Where weekly income falls short and a credit-worthy third party undertakes to support the household." },
            { name: "Marginal-case strategy", description: "Where figures sit within £10 of the threshold either side — evidence strategy and budgeting arguments." },
          ],
        })}
      />
      <JsonLd
        data={personSchema({
          name: AUTHOR.name,
          jobTitle: AUTHOR.role,
          sraNumber: AUTHOR.sraNumber,
          sraUrl: AUTHOR.sraUrl,
          bio: AUTHOR.short,
          slug: AUTHOR.slug,
        })}
      />
      <JsonLd data={faqPageSchema(FAQS)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "https://www.abrahamssolicitors.co.uk/" },
          { name: "Immigration", url: "https://www.abrahamssolicitors.co.uk/immigration/" },
          { name: "Adequate Maintenance Calculator" },
        ])}
      />
      <JsonLd data={speakableSchema(["#hero-lead", "#what-is-am", ".speakable-faq-answer"])} />

      {/* ─── Breadcrumb ─── */}
      <section className="bg-slate-50/60 border-b border-slate-100">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 py-3 lg:py-4">
          <nav className="flex items-center gap-1 text-xs sm:text-sm text-slate-400">
            <Link href="/" className="hover:text-brand-red transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/immigration/" className="hover:text-brand-red transition-colors">Immigration</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-600 font-medium">Adequate Maintenance Calculator</span>
          </nav>
        </div>
      </section>

      {/* ─── Hero ─── */}
      <section className="relative bg-white border-b border-slate-100 overflow-hidden">
        <div className="relative max-w-[1200px] mx-auto px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
            {/* Left */}
            <div className="lg:col-span-3 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="text-xs font-bold text-brand-red uppercase tracking-widest">Spouse Visa — Financial Requirement</span>
                <span className="text-xs font-bold text-white bg-brand-red px-3 py-1 rounded-full">Free Calculator</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
                  <ShieldCheck className="h-3 w-3" /> SRA #809071
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl font-black text-slate-900 leading-[1.05] tracking-tight">
                Can someone on PIP, DLA or Carer&rsquo;s Allowance sponsor a UK spouse visa?
              </h1>
              <p id="hero-lead" className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                <strong className="text-slate-900">Yes &mdash; in most cases.</strong> If your UK
                sponsor receives Personal Independence Payment, Disability Living Allowance,
                Attendance Allowance, Carer&rsquo;s Allowance, AFIP or a War Disablement Pension,
                the £29,000 minimum income requirement <strong className="text-slate-900">does not
                apply</strong>. Instead, the lower <em>adequate maintenance</em> test does. This
                free calculator checks whether your household meets it.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="bg-brand-red hover:bg-brand-red-dark text-white rounded-lg text-sm font-bold uppercase tracking-wide px-6 h-12">
                  <a href="#calculator">Open Calculator</a>
                </Button>
                <DynamicCallLink className="inline-flex items-center justify-center rounded-lg text-sm font-semibold h-12 px-5 border border-slate-300 text-slate-800 hover:border-brand-red hover:text-brand-red bg-transparent">
                  <Phone className="h-4 w-4 mr-2" />
                  <DynamicPhoneText />
                </DynamicCallLink>
              </div>

              {/* Author byline */}
              <div className="mt-6 flex items-center gap-3 pt-5 border-t border-slate-100">
                <div className="w-10 h-10 rounded-full bg-brand-navy text-white flex items-center justify-center font-bold text-sm">HA</div>
                <div>
                  <p className="text-sm text-slate-700">
                    Reviewed by{" "}
                    <Link href="/our-team/" className="font-semibold text-slate-900 hover:text-brand-red">{AUTHOR.name}</Link>
                    {" "}&mdash; {AUTHOR.role.toLowerCase()}.
                  </p>
                  <p className="text-xs text-slate-400">
                    SRA #{AUTHOR.sraNumber} &middot; Admitted {AUTHOR.admittedYear} &middot;{" "}
                    <a href={AUTHOR.sraUrl} target="_blank" rel="noopener noreferrer" className="hover:text-brand-red underline-offset-2 hover:underline">
                      Verify on SRA register
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Right — quick lookup table */}
            <div className="lg:col-span-2 min-w-0">
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6">
                <p className="text-xs font-bold text-brand-red uppercase tracking-widest mb-3">Quick reference</p>
                <p className="text-sm font-bold text-slate-900 mb-1">Weekly adequate-maintenance thresholds</p>
                <p className="text-xs text-slate-500 mb-3">Income Support rates &mdash; effective from 6 April {RATES_AS_OF.split(" ")[1]}.</p>
                <ul className="space-y-1.5 text-sm">
                  {Object.values(IS_RATES).map((r) => (
                    <li key={r.label} className="flex items-baseline justify-between gap-3 text-slate-700">
                      <span className="leading-snug min-w-0">{r.label}</span>
                      <span className="font-bold text-slate-900 tabular-nums shrink-0">{moneyGbp(r.weekly)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[11px] text-slate-500 leading-snug">
                  Income Support is closed to new claimants since UC migration, but its rates remain
                  the legal benchmark for the adequate-maintenance test under{" "}
                  <em>KA (Pakistan) [2006]</em>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TrustBadges />

      {/* ─── Calculator (shared widget) ─── */}
      <AdequateMaintenanceCalculatorWidget />

      {/* ─── What is adequate maintenance ─── */}
      <section className="py-10 lg:py-14">
        <div className="max-w-[920px] mx-auto px-6 lg:px-8">
          <p className="text-xs font-bold text-brand-red uppercase tracking-widest mb-3">The basics</p>
          <h2 id="what-is-am" className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight tracking-tight">
            What is the adequate maintenance test?
          </h2>
          <div className="mt-5 space-y-4 text-base text-slate-600 leading-relaxed">
            <p>
              The default financial test for a UK spouse or partner visa under Appendix FM is the{" "}
              <strong className="text-slate-900">£29,000 minimum income requirement</strong>{" "}
              (raised from £18,600 in April 2024). The sponsor must show this from employment,
              self-employment, or a combination of income and £88,500+ in cash savings.
            </p>
            <p>
              The adequate maintenance route is the alternative when the UK sponsor is on certain
              benefits and the £29,000 figure would unfairly exclude families where one partner
              cannot work, or works limited hours, because of disability or caring responsibilities.
              The test was settled in <em>KA (Pakistan) [2006]</em> and <em>AM (Ethiopia) [2008]</em>{" "}
              and is now baked into Appendix FM-SE.
            </p>
            <p>
              The maths are:
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 sm:p-5">
              <p className="text-sm font-mono text-slate-700">
                weekly net income &minus; weekly housing costs &nbsp;&ge;&nbsp; Income Support rate
                for the household
              </p>
            </div>
            <p>
              If the result clears the Income Support line for that household composition, the test
              is met. If not, the application is usually refused on financial grounds &mdash; but
              that&rsquo;s not the end. Third-party support, additional benefits the sponsor may be
              entitled to but not yet claiming, and savings drawdown can often bridge the gap.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Qualifying benefits list ─── */}
      <section className="py-10 lg:py-14 bg-slate-50/60 border-y border-slate-100">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-8">
          <p className="text-xs font-bold text-brand-red uppercase tracking-widest mb-3">Eligibility</p>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight tracking-tight">
            Which benefits qualify the sponsor for this route
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
            The sponsor must be in receipt of at least one of these on the date of application.
            The applicant doesn&rsquo;t need a qualifying benefit &mdash; only the UK sponsor.
          </p>
          <div className="mt-6 grid sm:grid-cols-2 gap-3">
            {QUALIFYING_BENEFITS.map((b) => (
              <div key={b} className="bg-white rounded-xl border border-slate-100 p-4 flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-brand-red shrink-0 mt-0.5" />
                <p className="text-sm text-slate-700">{b}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 sm:p-5 rounded-xl bg-white border border-slate-200 text-sm text-slate-600 leading-relaxed flex items-start gap-3">
            <Scale className="h-4 w-4 shrink-0 mt-0.5 text-brand-red" />
            <span>
              Statutory authority: Appendix FM, paragraph E-ECP.3.3 of the Immigration Rules
              (and the equivalent provisions for in-country extension and ILR). Case law: <em>KA
              and Others (adequacy of maintenance) Pakistan [2006] UKAIT 00065</em> and <em>AM
              (3rd party support) Ethiopia [2008] UKAIT 00058</em>.
            </span>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-10 lg:py-14">
        <div className="max-w-[920px] mx-auto px-6 lg:px-8">
          <p className="text-xs font-bold text-brand-red uppercase tracking-widest mb-3">FAQ</p>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-6">
            <FaqAccordion />
          </div>
        </div>
      </section>

      <TeamStrip />

      {/* ─── Final CTA ─── */}
      <section className="py-12 lg:py-16 bg-brand-navy">
        <div className="max-w-[920px] mx-auto px-6 lg:px-8 text-center">
          <p className="text-xs font-bold text-brand-gold uppercase tracking-widest mb-3">Ready when you are</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
            Want a solicitor to double-check your figures?
          </h2>
          <p className="mt-3 text-base text-white/80 leading-relaxed">
            The calculator is indicative. A 15-minute call with {AUTHOR.name} will confirm whether the adequate maintenance
            route applies to your case and what evidence to put together. No obligation.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-stretch justify-center gap-3">
            <Button asChild size="lg" className="bg-brand-red hover:bg-brand-red-dark text-white rounded-lg text-sm font-bold uppercase tracking-wide px-6 h-12">
              <a href="#calculator">Run the Calculator</a>
            </Button>
            <DynamicCallLink className="inline-flex items-center justify-center rounded-lg text-sm font-bold uppercase tracking-wide h-12 px-6 bg-white text-brand-navy hover:bg-slate-100">
              <Phone className="h-4 w-4 mr-2" />
              <DynamicPhoneText />
            </DynamicCallLink>
          </div>
          <p className="mt-6 text-xs text-white/60 leading-relaxed flex items-center justify-center gap-1.5">
            <Calendar className="h-3 w-3" /> Last reviewed: {LAST_REVIEWED} by {AUTHOR.name} (SRA #{AUTHOR.sraNumber}). Income Support rates as of {RATES_AS_OF}. Page URL: {PAGE_URL}.
          </p>
        </div>
      </section>
    </>
  );
}
