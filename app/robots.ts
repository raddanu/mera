import { site } from "@/config/company";
export const dynamic = "force-static";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: site + "/sitemap.xml",
  };
}
