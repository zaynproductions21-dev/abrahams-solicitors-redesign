/**
 * /careers/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import CareersPageInner from "./CareersPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/careers/";
const TITLE = "Careers | Abrahams Solicitors";
const DESCRIPTION =
  "Interested in working with us in immigration, housing or personal injury law? See open roles or send a speculative CV, training contracts included.";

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
  return <CareersPageInner />;
}
