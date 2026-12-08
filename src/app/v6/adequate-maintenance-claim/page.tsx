import type { Metadata } from "next";
import AdequateMaintenanceClaimPageInner from "./AdequateMaintenanceClaimPageInner";

/**
 * /adequate-maintenance-claim/ — dedicated Meta (Facebook/Instagram) PAID
 * landing page for the spouse/partner-visa "adequate maintenance" angle,
 * aimed at UK sponsors on PIP / DLA / Carer's Allowance etc.
 *
 * SEPARATE from the live organic /adequate-maintenance-calculator/ (which
 * keeps its canonical, schema and rankings). This page is noindex,nofollow,
 * has NO canonical, is NOT in sitemap.ts, and is NOT linked from nav — so it
 * never competes with or dilutes the organic page in search. It exists only
 * to receive ad traffic.
 *
 * GATED — do not run the campaign to this page until: (1) the DPIA's
 * immigration scope is signed off, and (2) a CAPI token exists for the
 * Immigration dataset (1796719927955579). The MetaPixel stays inert until
 * NEXT_PUBLIC_META_PIXEL_ID_IMMIGRATION is set in Vercel production.
 */
export const metadata: Metadata = {
  title: "Partner Visa on PIP, DLA or Carer's Allowance — Free Eligibility Check | Abrahams",
  description:
    "On PIP, DLA, Attendance Allowance or Carer's Allowance? The £29,000 spouse-visa income requirement may not apply to you. Check the adequate-maintenance route in 60 seconds. SRA-regulated solicitors.",
  // Deliberately NO canonical — noindex keeps it out of search entirely.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    title: "Partner Visa on PIP, DLA or Carer's Allowance? You may still qualify.",
    description:
      "If your UK sponsor receives a qualifying benefit, the £29,000 minimum income requirement may not apply. Free eligibility check with an SRA-regulated firm.",
    type: "website",
    locale: "en_GB",
  },
};

export default function Page() {
  return <AdequateMaintenanceClaimPageInner />;
}
