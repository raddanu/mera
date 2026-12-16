import { categories } from "./projects";
export const leadTitles = {
  measure: "Записаться на замер",
  consult: "Консультация",
  quote: "Расчёт стоимости",
};
export type LeadType = keyof typeof leadTitles;
export const questions = [
  "Какая мебель вам нужна?",
  "Какая планировка подойдёт?",
  "Примерные размеры",
  "Материал фасадов",
  "Какой стиль вам ближе?",
  "Планируемый бюджет",
  "Получите индивидуальный расчёт",
];
export const fields = [
  "Мебель",
  "Планировка",
  "Размеры",
  "Фасады",
  "Стиль",
  "Бюджет",
];
export const unknownSize = "Нужен замер";
export function choices(category: string) {
  const kitchen = category === categories[0].type;
  return [
    categories.map((c) => c.type),
    kitchen
      ? ["Прямая", "Угловая", "П-образная", "С островом", "Нужен совет"]
      : ["Вдоль стены", "Угловая", "В нише", "П-образная", "Нужен совет"],
    [],
    [
      "Дерево и шпон",
      "МДФ в эмали",
      "Матовые",
      "Глянцевые",
      "Рельефные",
      "Нужен совет",
    ],
    ["Минимализм", "Джапанди", "Современный", "Нужен совет"],
    [
      "До 200 000 ₽",
      "200 000 – 400 000 ₽",
      "400 000 – 700 000 ₽",
      "От 700 000 ₽",
      "Пока не определён",
    ],
  ];
}
export function validAnswer(input: string[], i: number) {
  if (i === 2)
    return (
      input[i] === unknownSize ||
      /^([1-9]\d{0,3}) × ([1-9]\d{0,3}) см$/.test(input[i])
    );
  return choices(input[0])[i]?.includes(input[i]);
}
export function validation(name: string, phone: string, consent: boolean) {
  if (
    (name.match(/\p{L}/gu) || []).length < 2 ||
    !/^[\p{L}][\p{L} .'-]{1,59}$/u.test(name.trim())
  )
    return "Укажите имя, минимум две буквы.";
  if (
    !/^[+\d() -]{10,24}$/.test(phone) ||
    !/^([78]?\d{10})$/.test(phone.replace(/\D/g, ""))
  )
    return "Укажите номер телефона с кодом города или оператора, например +7 (999) 123-45-67.";
  if (!consent) return "Подтвердите согласие на обработку данных.";
  return "";
}
