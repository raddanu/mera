import { site } from "@/config/company";
export default function sitemap() {
  return [{ url: site + "/" }, { url: site + "/privacy" }];
}
