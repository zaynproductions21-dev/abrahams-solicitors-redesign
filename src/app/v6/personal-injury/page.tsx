/**
 * /personal-injury/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import PersonalInjuryPageInner from "./PersonalInjuryPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/personal-injury/";
const TITLE = "Personal Injury Solicitors | No Win No Fee | Abrahams";
const DESCRIPTION =
  "Hurt at work, on the road or somewhere else? Most claims run on No Win, No Fee and usually have a three-year time limit. Check yours in 60 seconds.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    type: "website",
    locale: "en_GB",
    siteName: "Abrahams Solicitors",
    images: [{ url: "/abrahams-logo.png", width: 1024, height: 1024, alt: "Abrahams Solicitors" }],
  },
};

export default function Page() {
  return <PersonalInjuryPageInner />;
}
