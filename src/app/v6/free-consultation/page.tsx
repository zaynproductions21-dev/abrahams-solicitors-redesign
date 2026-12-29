/**
 * /free-consultation/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import FreeConsultationPageInner from "./FreeConsultationPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/free-consultation/";
const TITLE = "Free 30-Minute Consultation | Abrahams Solicitors";
const DESCRIPTION =
  "Book a free 30-minute call with a qualified solicitor. We'll explain your options in plain English and send you a written quote, with no obligation.";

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
  return <FreeConsultationPageInner />;
}
