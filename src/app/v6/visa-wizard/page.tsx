/**
 * /visa-wizard/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import VisaWizardPageInner from "./VisaWizardPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/visa-wizard/";
const TITLE = "UK Spouse Visa Wizard: Which Route Fits You? | Abrahams";
const DESCRIPTION =
  "Answer six plain-English questions to see which UK spouse visa route may fit you, with the rule reference. It's free, and we only call if you ask.";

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
  return <VisaWizardPageInner />;
}
