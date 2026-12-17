export const company = {
  name: "MERA",
  city: "Москва",
  inCity: "в Москве",
  region: "Москва и Московская область",
  phone: "+7 (000) 000-00-00",
  whatsapp: "70000000000",
  email: "studio@mera.example",
  hours: "Пн — Сб, 10:00 — 19:00",
  socials: [
    { label: "ВКонтакте", url: "https://vk.com/" },
    { label: "Telegram", url: "https://t.me/" },
  ],
  warranty:
    "Условия и срок гарантии для мебели и фурнитуры фиксируем в договоре. Для обращения свяжитесь с мастерской и укажите номер заказа.",
  timing:
    "Срок зависит от наличия материалов, сложности обработки и загрузки цеха. Назовём его после согласования чертежей и закрепим в договоре.",
  demo: true,
};
export const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const site = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://mera.example"
).replace(/\/$/, "");
export const privacyUrl = site + (staticExport ? "/privacy/" : "/privacy");
export const telephone = "tel:" + company.phone.replace(/[^+\d]/g, "");
export const whatsapp = "https://wa.me/" + company.whatsapp;
