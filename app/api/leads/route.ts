import {
  fields,
  leadTitles,
  type LeadType,
  validAnswer,
  validation,
} from "@/config/forms";
import { company } from "@/config/company";

const error = (status: number) => Response.json({ ok: false }, { status });
const requests = new Map<string, number[]>();
function limited(key: string) {
  const now = Date.now();
  if (requests.size > 5000) requests.clear();
  const recent = (requests.get(key) || []).filter((at) => now - at < 60000);
  if (recent.length >= 6) return true;
  requests.set(key, [...recent, now]);
  return false;
}
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return error(415);
  if (Number(req.headers.get("content-length")) > 8192) return error(413);
  const raw = await req.text();
  if (raw.length > 8192) return error(413);
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return error(400);
  }
  if (!data || typeof data !== "object") return error(400);
  const { name, phone, consent, context = "", answers = [] } = data;
  const type: LeadType = data.type;
  if (
    typeof name !== "string" ||
    typeof phone !== "string" ||
    typeof context !== "string" ||
    context.length > 160 ||
    typeof type !== "string" ||
    !Object.hasOwn(leadTitles, type) ||
    validation(name, phone, consent === true)
  )
    return error(400);
  if (
    !Array.isArray(answers) ||
    answers.length !== (type === "quote" ? fields.length : 0) ||
    answers.some((a, i) => typeof a !== "string" || !validAnswer(answers, i))
  )
    return error(400);
  const {
    LEADS_WEBHOOK_URL: url,
    LEADS_WEBHOOK_TOKEN: secret,
    TELEGRAM_BOT_TOKEN: bot,
    TELEGRAM_CHAT_ID: chat_id,
  } = process.env;
  if (!url && !(bot && chat_id)) return error(503);
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0] || "default"))
    return error(429);
  const lead = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    type,
    name: name.trim(),
    phone,
    context,
    consent,
    answers: Object.fromEntries(answers.map((v, i) => [fields[i], v])),
  };
  const text = [
    company.name + " · " + leadTitles[type],
    lead.name,
    phone,
    context,
    ...answers.map((v, i) => fields[i] + ": " + v),
  ]
    .filter(Boolean)
    .join("\n");
  try {
    const res = await fetch(
      url || "https://api.telegram.org/bot" + bot + "/sendMessage",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(url && secret ? { Authorization: "Bearer " + secret } : {}),
        },
        body: JSON.stringify(url ? lead : { chat_id, text }),
        signal: AbortSignal.timeout(9000),
        redirect: "error",
      },
    );
    if (!res.ok) return error(502);
    if (!url && !(await res.json()).ok) return error(502);
    if (url && res.status !== 204) {
      const result = await res.json();
      if (result?.ok !== true && result?.success !== true) return error(502);
    }
    return Response.json({ ok: true });
  } catch {
    return error(502);
  }
}
