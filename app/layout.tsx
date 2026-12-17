import type { Metadata } from "next";
import { company as c, site } from "@/config/company";
import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./globals.css";
const title = "Кухни и шкафы на заказ " + c.inCity + " | " + c.name;
const description =
  "Изготовление мебели на заказ по индивидуальным размерам. Кухни, встроенные шкафы и гардеробные. Проектирование, замер, доставка и монтаж. " +
  c.region +
  ".";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  alternates: { canonical: site + "/" },
  openGraph: {
    title,
    description,
    url: site + "/",
    siteName: c.name,
    type: "website",
    locale: "ru_RU",
    images: [
      {
        url: site + "/images/walnut.webp",
        alt: "Кухня с островом из травертина",
      },
    ],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
