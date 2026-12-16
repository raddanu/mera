import { site } from "@/config/company";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: site + "/sitemap.xml",
  };
}
