/**
 * /press-releases/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import PressReleasesPageInner from "./PressReleasesPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/press-releases/";
const TITLE = "Press Releases | Abrahams Solicitors";
const DESCRIPTION =
  "The latest news and announcements from Abrahams Solicitors, a UK immigration and housing law firm regulated by the SRA (firm 809071).";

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
  return <PressReleasesPageInner />;
}
