/**
 * /newsletter/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import NewsletterPageInner from "./NewsletterPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/newsletter/";
const TITLE = "Immigration & Housing Law Newsletter | Abrahams Solicitors";
const DESCRIPTION =
  "A monthly email on UK immigration and housing law: updates, case studies and practical guidance. Browse past issues or subscribe.";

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
  return <NewsletterPageInner />;
}
