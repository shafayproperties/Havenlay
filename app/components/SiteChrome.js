"use client";

import Nav from "./Nav";
import Footer from "./Footer";

export default function SiteChrome({ children, isVendorPortal = false }) {
  if (isVendorPortal) {
    return <>{children}</>;
  }

  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
