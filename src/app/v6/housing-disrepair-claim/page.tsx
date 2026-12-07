/**
 * /housing-disrepair-claim/ — Meta (Facebook/Instagram) paid-traffic
 * landing page for housing disrepair. Server-component shell.
 *
 * SEPARATE from the live /housing-disrepair/ page, which is left untouched
 * so it keeps its Google Quality Score, organic rankings and AI-citation
 * signal. All interactive content lives in MetaHousingPageInner.
 *
 * SEO directive set (per the 2026-12-07 council — SEO Strategist):
 *  - robots: noindex, nofollow — fully removes this page from search.
 *  - NO canonical tag (self or cross). A canonical pointing at a DIFFERENT
 *    URL while noindex is self-contradictory — Google ignores conflicting
 *    canonicals and may read the pairing as manipulation; it transfers no
 *    signal to the live page and risks muddying the live page's own
 *    canonical. noindex alone does the job.
 *  - The route is intentionally NOT in sitemap.ts and NOT linked from nav,
 *    and robots.ts leaves it crawlable (only /api/ and /abrahams/ are
 *    disallowed) so crawlers can actually see the noindex.
 *  - Distinct <title>/<h1> so it never keyword-overlaps the live page.
 *
 * Launch is still gated (see MEMORY / council report): minimum-volume
 * floor + kill-criteria, offline qualified-opportunity conversion feed,
 * and a consent-gated Meta Pixel install. Campaign stays PAUSED until then.
 */

import type { Metadata } from "next";
import MetaHousingPageInner from "./MetaHousingPageInner";

export const metadata: Metadata = {
  title: "Housing Disrepair Claim — Council & Housing Association Tenants | Abrahams",
  description:
    "Council or housing association tenant living with damp, mould, leaks or broken heating your landlord won't fix? We take it up for you and claim compensation. No win, no fee. SRA-regulated firm #809071.",
  // Deliberately NO canonical — see file header. noindex removes it from search.
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
  openGraph: {
    title: "Housing Disrepair Claim — Council & Housing Association Tenants",
    description:
      "Damp, mould, leaks or repairs your council or housing association won't fix? We act for you — no win, no fee.",
    type: "website",
    locale: "en_GB",
  },
};

export default function Page() {
  return <MetaHousingPageInner />;
}
