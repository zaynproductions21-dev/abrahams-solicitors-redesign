/**
 * /visit-visa-refusal/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import VisitVisaRefusalPageInner from "./VisitVisaRefusalPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/visit-visa-refusal/";
const TITLE = "UK Visit Visa Refused? What to Do Next | Abrahams";
const DESCRIPTION =
  "UK visit visa refused? Answer five questions to see which next step may fit: a fresh application, a Pre-Action Protocol challenge or specialist advice.";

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
  return <VisitVisaRefusalPageInner />;
}
