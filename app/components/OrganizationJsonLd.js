export default function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Shafay Properties Ltd",
    alternateName: "Havenlay",
    url: "https://shafayproperties.com",
    description:
      "Shafay Properties Ltd operates Havenlay, a hospitality brand offering shortlet experiences and personalised concierge services in Lagos, Nigeria.",
    telephone: "+2349045788664",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lagos",
      addressCountry: "NG",
    },
    brand: {
      "@type": "Brand",
      name: "Havenlay",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
