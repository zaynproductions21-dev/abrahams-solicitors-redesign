/**
 * /uk-dependent-child-visa/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import UkDependentChildVisaPageInner from "./UkDependentChildVisaPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/uk-dependent-child-visa/";
const TITLE = "UK Dependent Child Visa Solicitors | Abrahams";
const DESCRIPTION =
  "Bring your child to live with you in the UK. What you'll need to prove on parental relationship, sole responsibility and maintenance. From £900 + VAT.";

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
  return <UkDependentChildVisaPageInner />;
}
