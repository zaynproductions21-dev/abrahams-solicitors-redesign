/**
 * /ilr-wizard/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import IlrWizardPageInner from "./IlrWizardPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/ilr-wizard/";
const TITLE = "ILR Wizard: Which UK Settlement Route Fits You?";
const DESCRIPTION =
  "Answer a few plain-English questions to see which indefinite leave to remain route may fit you, with the rule reference. Free, and no automatic call.";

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
  return <IlrWizardPageInner />;
}
