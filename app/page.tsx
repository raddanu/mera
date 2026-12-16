import Landing from "@/components/Landing";
import { company as c, site } from "@/config/company";
export default function Home() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: c.name,
    url: site,
    telephone: c.phone,
    email: c.email,
    image: site + "/images/walnut.webp",
    areaServed: c.region,
    address: {
      "@type": "PostalAddress",
      addressLocality: c.city,
      addressCountry: "RU",
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Landing />
    </>
  );
}
