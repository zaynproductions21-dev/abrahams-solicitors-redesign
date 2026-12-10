import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,

  // Don't append trailing slashes to the PostHog reverse-proxy paths below.
  skipTrailingSlashRedirect: true,

  // First-party PostHog reverse proxy: analytics route through this site's own
  // /ingest path (no third party in the data path) for this legal site.
  // proxy.ts skips /ingest/* so these rewrites apply.
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },

  // The production deployment is also reachable at abrahams-redesign.vercel.app
  // (and every preview at its own *.vercel.app URL). Those copies are
  // crawlable, and on 2026-12-10 ChatGPT was found citing
  // abrahams-redesign.vercel.app as a source about the firm. Noindex every
  // *.vercel.app host so only www.abrahamssolicitors.co.uk is indexed. The
  // header (not robots.txt) is deliberate: crawlers must still fetch the page
  // to see the noindex, and the HTML's own canonical keeps pointing at www.
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },

  async redirects() {
    return [
      // ---- Legacy WordPress blog posts → new blog slugs ---------------
      { source: "/rising-complaints-about-damp-mould/", destination: "/blog/rising-complaints-about-damp-mould/", permanent: true },
      { source: "/upper-tribunal-safeguards-rights-of-parents-to-british-children-in-landmark-akeju-ruling/", destination: "/blog/upper-tribunal-safeguards-parents-akeju-ruling/", permanent: true },
      { source: "/upper-tribunal-sets-precedent-on-procedural-fairness-overturns-deportation-for-ignored-medical-evidence/", destination: "/blog/deportation-order-quashed-procedural-unfairness/", permanent: true },
      { source: "/94500-awarded-in-neurodiversity-discrimination-tribunal/", destination: "/blog/94500-neurodiversity-discrimination-tribunal/", permanent: true },
      { source: "/high-court-intervenes-in-international-child-abduction-orders-return-of-british-children-from-pakistan/", destination: "/blog/high-court-orders-return-abducted-children/", permanent: true },
      { source: "/senior-nhs-consultant-awarded-180000-in-high-stakes-defamation-battle/", destination: "/blog/nhs-consultant-180000-defamation/", permanent: true },
      { source: "/historic-joint-enterprise-conviction-quashed-in-wake-of-jogee-legal-revolution/", destination: "/blog/joint-enterprise-conviction-jogee/", permanent: true },

      // ---- Renamed practice-area + booking pages ----------------------
      { source: "/immigration-law/", destination: "/immigration/", permanent: true },
      { source: "/british-citizenship/", destination: "/british-citizenship-solicitors/", permanent: true },
      { source: "/make-an-appointment/", destination: "/free-consultation/", permanent: true },

      // ---- Reverse redirect — earlier the bespoke housing page lived at
      // /housing-disrepair-claims/. Now it lives at /housing-disrepair/
      // (matching the live ad URL). Anything still pointing at the old
      // slug bounces to the canonical URL.
      { source: "/housing-disrepair-claims/", destination: "/housing-disrepair/", permanent: true },

      // ---- Duplicate city pages: plural template -> bespoke singular ---
      // Each of these cities had TWO live 200-ing URLs: the bespoke
      // file-tree page (/immigration-solicitor-<city>/) and a KV-template
      // page at the plural slug (/immigration-solicitors-<city>/). The
      // plural pages were canonicalising themselves to the homepage until
      // the metadata fix shipped, so they never competed; now that they
      // self-canonicalise they would compete with the bespoke pages for the
      // same city terms. The bespoke pages hold the nav links, the content
      // and (for Bradford) the Google Business Profile, so the plural slugs
      // fold into them. Council review 2 Oct 2026.
      //
      // London is deliberately NOT here: it has only the plural template
      // page and no bespoke equivalent, so there is nothing to redirect to
      // yet. Building /immigration-solicitor-london/ is blocked on
      // confirming which London address is operationally real — the Google
      // Business Profile and the website disagree.
      { source: "/immigration-solicitors-bradford/", destination: "/immigration-solicitor-bradford/", permanent: true },
      { source: "/immigration-solicitors-manchester/", destination: "/immigration-solicitor-manchester/", permanent: true },

      // ---- Immigration sub-pages with no direct v6 equivalent ---------
      // /uk-dependent-child-visa/ and /uk-dependent-parent-visa/ now have
      // bespoke landing pages — they're served by the v6 file tree directly,
      // no redirect needed.
      { source: "/uk-private-life-visa-ilr/", destination: "/indefinite-leave-to-remain-ilr/", permanent: true },

      // ---- Personal Injury pages ---------------------------------------
      // /personal-injury/ is now a bespoke hub page. All 14 sub-pages from
      // the legacy site (which don't have dedicated v6 equivalents) redirect
      // there for topical relevance + SEO.
      // Note: /personal-injury/ itself is NOT redirected — that's the hub.
      { source: "/accidents-at-work/", destination: "/personal-injury/", permanent: true },
      { source: "/employers-duty-of-care/", destination: "/personal-injury/", permanent: true },
      { source: "/back-injury-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/slips-and-trips/", destination: "/personal-injury/", permanent: true },
      { source: "/fall-from-height-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/car-accidents-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/motorcycle-accident-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/passenger-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/pedestrian-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/serious-injury-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/fatal-accident-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/head-and-brain-injury/", destination: "/personal-injury/", permanent: true },
      { source: "/loss-of-sight-claims/", destination: "/personal-injury/", permanent: true },
      { source: "/spinal-injury-claims/", destination: "/personal-injury/", permanent: true },

      // Core pages and unchanged practice-area slugs are served directly
      // by the proxy + v6 file tree — no redirect entry needed for those
      // (an identity redirect like "/about-us/" → "/about-us/" causes an
      // infinite redirect loop).
    ];
  },
};

export default nextConfig;
