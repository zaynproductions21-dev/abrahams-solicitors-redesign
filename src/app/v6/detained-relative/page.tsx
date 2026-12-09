import type { Metadata } from "next";
import DetainedRelativePageInner from "./DetainedRelativePageInner";

/**
 * /detained-relative/ — dedicated Meta (Facebook/Instagram) PAID landing page
 * for the detention / removal-defence angle, aimed at the FAMILY MEMBER of a
 * detained person (not the detainee themselves).
 *
 * Council GO-WITH-CHANGES 2026-12-09 (report #20). The approved angle:
 *  - Protagonist = the family member ("has SOMEONE been detained") — a third
 *    party, never the viewer's own immigration status. This is what clears
 *    Meta's personal-attributes policy, which sank earlier immigration creative.
 *  - Promise is RESPONSE only ("a solicitor can call you today"), never outcome.
 *  - Parity line ("No outcome is ever guaranteed") on the page, SRA/ASA safe.
 *  - Plain English (detained, taken by Immigration, removal centre) — no
 *    "removal defence" / "adequate maintenance" jargon.
 *
 * SEPARATE from the organic, indexable detention pages (/immigration-detention/,
 * /removal-directions-urgent/, /is91r-notice-of-detention/, …) which keep their
 * canonicals, schema and rankings. This page is noindex,nofollow, has NO
 * canonical, is NOT in sitemap.ts, and is NOT linked from nav — so it never
 * competes with or dilutes the organic pages. It exists only to receive ad
 * traffic.
 *
 * GATED — do not run the campaign to this page until (1) the DPIA's immigration
 * scope is signed off and (2) a CAPI token exists for the Immigration dataset.
 * The MetaPixel stays inert until NEXT_PUBLIC_META_PIXEL_ID_IMMIGRATION is set
 * in Vercel production.
 */
export const metadata: Metadata = {
  title: "Has a loved one been detained? Speak to an immigration solicitor today | Abrahams",
  description:
    "If a family member has been taken by Immigration or is being held at a removal centre, the first hours matter. Tell us what's happened and a UK immigration solicitor can call you today. SRA-regulated. No outcome is ever guaranteed.",
  // Deliberately NO canonical — noindex keeps it out of search entirely.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    title: "Someone you love has been detained? Here's what to do next.",
    description:
      "A UK immigration solicitor who handles detention cases can call you today. Tell us what's happened. SRA-regulated firm. No outcome is ever guaranteed.",
    type: "website",
    locale: "en_GB",
  },
};

export default function Page() {
  return <DetainedRelativePageInner />;
}
