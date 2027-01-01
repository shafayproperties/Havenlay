import { headers } from "next/headers";

import "./globals.css";
import OrganizationJsonLd from "./components/OrganizationJsonLd";
import SiteChrome from "./components/SiteChrome";

export const metadata = {
  metadataBase: new URL("https://shafayproperties.com"),

  title: {
    default: "Havenlay | Luxury Shortlets & Concierge in Lagos",
    template: "%s | Havenlay",
  },

  description:
    "Discover the Havenlay hospitality experience by Shafay Properties Ltd. Explore luxury shortlet experiences and personalised concierge services in Lagos, Nigeria.",

  applicationName: "Havenlay",

  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://shafayproperties.com",
    siteName: "Havenlay by Shafay Properties Ltd",
    title: "Havenlay | Luxury Shortlets & Concierge in Lagos",
    description:
      "Experience thoughtfully curated stays and personalised concierge services in Lagos.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Havenlay | Luxury Shortlets & Concierge",
    description:
      "Luxury shortlet experiences and concierge services in Lagos.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({ children }) {
  const requestHeaders = await headers();
  const isVendorPortal =
    requestHeaders.get("x-havenlay-vendor-portal") === "true";

  return (
    <html lang="en">
      <body>
        <OrganizationJsonLd />
        <SiteChrome isVendorPortal={isVendorPortal}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}



