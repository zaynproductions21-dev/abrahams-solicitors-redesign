/**
 * /uk-dependent-parent-visa/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import UkDependentParentVisaPageInner from "./UkDependentParentVisaPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/uk-dependent-parent-visa/";
const TITLE = "UK Dependent Parent Visa (Adult Dependent Relative)";
const DESCRIPTION =
  "Thinking of bringing an elderly parent to the UK? Adult Dependent Relative is the most restrictive family route. Get an honest assessment first.";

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
  return <UkDependentParentVisaPageInner />;
}
