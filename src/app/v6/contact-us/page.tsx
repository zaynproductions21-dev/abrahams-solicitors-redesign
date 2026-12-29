/**
 * /contact-us/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import ContactUsPageInner from "./ContactUsPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/contact-us/";
const TITLE = "Contact Us | Bradford & London | Abrahams Solicitors";
const DESCRIPTION =
  "Contact Abrahams Solicitors about immigration, housing or personal injury. Call 0203 355 9823 or send a message. Bradford office, London by appointment.";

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
  return <ContactUsPageInner />;
}
