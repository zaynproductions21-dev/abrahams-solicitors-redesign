/**
 * /refer-a-friend/ — server shell. The page itself is a client component, which cannot
 * export metadata, so without this it inherited the homepage's title and
 * description and had no canonical.
 */
import type { Metadata } from "next";
import ReferAFriendPageInner from "./ReferAFriendPageInner";

const PAGE_URL = "https://www.abrahamssolicitors.co.uk/refer-a-friend/";
const TITLE = "Refer a Friend | Abrahams Solicitors";
const DESCRIPTION =
  "Know someone who needs legal help? Send them our way. They'll get a free 30-minute consultation with a qualified solicitor and a fixed-fee quote.";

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
  return <ReferAFriendPageInner />;
}
