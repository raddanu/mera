import { privacyUrl, site } from "@/config/company";
export const dynamic = "force-static";

export default function sitemap() {
  return [{ url: site + "/" }, { url: privacyUrl }];
}
