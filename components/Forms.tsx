"use client";
import Link from "next/link";
import { basePath, staticExport } from "@/config/company";
import { useRef, useState, type FormEvent } from "react";
import {
  Check,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
  MessageCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import {
  choices,
  fields,
  leadTitles,
  questions,
  unknownSize,
  validAnswer,
  validation,
  type LeadType,
} from "@/config/forms";
import { categories } from "@/config/projects";
import { track } from "@/lib/analytics";
import { ContactLink, Photo, num, usePanel } from "./common";

export function LeadForm({
  type,
  context = "",
  answers = [],
  back,
}: {
  type: LeadType;
  context?: string;
  answers?: string[];
  back?: () => void;
}) {
  const [status, set] = useState(""),
    [error, setError] = useState(""),
    open = usePanel();
  const quote = type === "quote",
    busy = status === "busy";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const values = new FormData(e.currentTarget),
      name = String(values.get("name")),
      phone = String(values.get("phone")),
      consent = values.has("consent");
    const issue = validation(name, phone, consent);
    setError(issue);
    if (issue) return;
    set("busy");
    try {
      const r = await fetch(basePath + "/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, context, answers, name, phone, consent }),
        signal: AbortSignal.timeout(15000),
      });
      if (r.ok && (await r.json()).ok === true) {
        set("success");
        if (quote) track("quiz_complete");
        track("lead_submit", { type });
        return;
      }
      setError(
        r.status === 503
          ? "Приём заявок пока не подключён. Данные не отправлены."
          : r.status === 429
            ? "Слишком много запросов. Попробуйте через минуту."
            : "Не удалось подтвердить отправку. Попробуйте позже или свяжитесь по телефону.",
      );
    } catch {
      setError(
        "Нет подтверждения отправки. Проверьте соединение и попробуйте ещё раз.",
      );
    }
    set("");
    track("lead_error", { type });
  }
  if (staticExport) {
    return (
      <div className="lead">
        {!quote && <h2>{leadTitles[type]}</h2>}
        <p>Приём заявок в этой версии сайта отключён.</p>
        {quote && (
          <details>
            <summary>Ваш выбор · {answers[0]}</summary>
            {answers.map((answer, index) => (
              <p key={fields[index]}>
                {fields[index]} — {answer}
              </p>
            ))}
          </details>
        )}
        {back && (
          <div className="form-bottom">
            <button type="button" className="back" onClick={back}>
              <ArrowLeft />
              Назад
            </button>
          </div>
        )}
      </div>
    );
  }
  if (status === "success")
    return (
      <div className="success fade" role="status">
        <Check />
        <h3>Заявка отправлена</h3>
        <p>
          Спасибо! Свяжемся с вами, чтобы{" "}
          {quote
            ? "уточнить детали расчёта."
            : type === "measure"
              ? "согласовать время замера."
              : "обсудить ваш проект."}
        </p>
        {!quote && (
          <button className="textlink" onClick={() => open(null)}>
            Закрыть
          </button>
        )}
      </div>
    );
  return (
    <form noValidate onSubmit={submit} className="lead">
      {!quote && (
        <>
          <div className="eyebrow">Заявка</div>
          <h2>{leadTitles[type]}</h2>
          <p>
            {context && <strong>{context}. </strong>}Оставьте контакты, чтобы{" "}
            {type === "measure"
              ? "согласовать удобное время выезда специалиста."
              : "обсудить ваш проект с дизайнером."}
          </p>
        </>
      )}
      {quote && (
        <details>
          <summary>Ваш выбор · {answers[0]}</summary>
          {answers.map((a, i) => (
            <p key={i}>
              {fields[i]} — {a}
            </p>
          ))}
        </details>
      )}
      <label>
        Ваше имя
        <input
          name="name"
          autoComplete="given-name"
          required
          maxLength={60}
          placeholder="Имя"
        />
      </label>
      <label>
        Телефон
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          maxLength={24}
          placeholder="+7 (___) ___-__-__"
        />
      </label>
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>
          Соглашаюсь на обработку данных согласно{" "}
          <Link href="/privacy" target="_blank">
            политике конфиденциальности
          </Link>
        </span>
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="form-bottom">
        {back && (
          <button type="button" className="back" disabled={busy} onClick={back}>
            <ArrowLeft />
            Назад
          </button>
        )}
        <button type="submit" className="btn dark" disabled={busy}>
          {busy ? (
            <>
              Отправляем <LoaderCircle className="animate-spin" />
            </>
          ) : (
            <>
              {quote ? "Запросить расчёт" : "Отправить заявку"} <ArrowUpRight />
            </>
          )}
        </button>
      </div>
      {!quote && (
        <div className="alt-contact">
          <ContactLink />
          <ContactLink wa />
        </div>
      )}
    </form>
  );
}

const photos = [
  categories.map((c) => c.photo),
  [],
  [],
  ["wood", "mdf", "matte", "gloss", "decor"],
  ["walnut", "oak", "built"],
  [],
];
const plans = [
  "M3 4h34v7H3z",
  "M3 4h34v7H10v18H3z",
  "M3 4h34v25h-7V11H10v18H3z",
  "M3 4h34v7H3z M12 20h16v7H12z",
  "M2 4v20h36V4 M4 10h32v13H4z",
];
export function Quiz() {
  const [step, set] = useState(0),
    [answers, update] = useState<string[]>(Array(6).fill("")),
    [dims, resize] = useState(["", ""]),
    [error, warn] = useState("");
  const ref = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion();
  const choicesHere = choices(answers[0])[step] || [],
    size = step === 2,
    unknown = answers[2] === unknownSize;
  function choose(v: string) {
    if (step === 0 && !answers[0]) track("quiz_start");
    const next = [...answers];
    if (!step && answers[0] !== v) {
      next[1] = "";
      next[2] = "";
      resize(["", ""]);
    }
    next[step] = v;
    update(next);
    warn("");
  }
  function go(by: number) {
    if (by > 0 && !validAnswer(answers, step)) {
      warn(
        size
          ? "Укажите оба размера в сантиметрах (от 1 до 9999) или выберите замер."
          : "Выберите один из вариантов.",
      );
      return;
    }
    track("quiz_step", {
      step: step + 1 + by,
      direction: by > 0 ? "next" : "back",
    });
    warn("");
    set(step + by);
    const el = ref.current!;
    if (el.getBoundingClientRect().top < 70)
      el.scrollIntoView({ block: "start" });
    el.focus({ preventScroll: true });
  }
  return (
    <section className="quiz" id="calculate">
      <div className="wrap quiz-layout">
        <div className="quiz-intro">
          <div className="eyebrow">Расчёт стоимости</div>
          <h2>
            Сколько стоит <br />
            <em>ваш проект?</em>
          </h2>
          <p>
            Расскажите о будущей мебели. Подготовим индивидуальное предложение с
            учётом ваших размеров и материалов.
          </p>
          <div className="quiz-photo">
            <Photo
              name={
                photos[0][categories.findIndex((c) => c.type === answers[0])] ||
                "draft"
              }
              alt="Подготовка проекта мебели"
            />
          </div>
        </div>
        <div className="quiz-panel" ref={ref} tabIndex={-1}>
          <div className="step-count">Шаг {num(step)} из 07</div>
          <div className="line">
            <i style={{ width: ((step + 1) / 7) * 100 + "%" }} />
          </div>
          <motion.div
            key={step}
            initial={reduced || step === 0 ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.32 }}
          >
            <h3 aria-live="polite">{questions[step]}</h3>
            {step === 6 ? (
              <LeadForm type="quote" answers={answers} back={() => go(-1)} />
            ) : (
              <>
                {size ? (
                  <div className="dims">
                    {["Общая ширина, см", "Высота, см"].map((d, i) => (
                      <label key={d}>
                        {d}
                        <input
                          inputMode="numeric"
                          value={dims[i]}
                          maxLength={4}
                          placeholder={i ? "250" : "300"}
                          disabled={unknown}
                          onChange={(e) => {
                            const x = [...dims];
                            x[i] = e.target.value.replace(/\D/g, "");
                            resize(x);
                            choose(x.join(" × ") + " см");
                          }}
                        />
                      </label>
                    ))}
                    <label className="flex gap-3 items-center">
                      <input
                        type="checkbox"
                        checked={unknown}
                        onChange={() =>
                          choose(
                            unknown ? dims.join(" × ") + " см" : unknownSize,
                          )
                        }
                      />
                      Не знаю, нужен замер
                    </label>
                  </div>
                ) : (
                  <div className="options">
                    {choicesHere.map((v, i) => (
                      <button
                        key={v}
                        onClick={() => choose(v)}
                        aria-pressed={answers[step] === v}
                      >
                        {photos[step][i] ? (
                          <span className="option-img">
                            <Photo name={photos[step][i]} sizes="72px" />
                          </span>
                        ) : v === "Нужен совет" ? (
                          <MessageCircle />
                        ) : step === 1 ? (
                          <svg
                            viewBox="0 0 40 32"
                            width="38"
                            fill="none"
                            stroke="currentColor"
                          >
                            <path
                              d={
                                plans[
                                  v === "В нише"
                                    ? 4
                                    : v === "П-образная"
                                      ? 2
                                      : i
                                ]
                              }
                            />
                          </svg>
                        ) : null}
                        <span>{v}</span>
                        {answers[step] === v && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
                {error && <p role="alert">{error}</p>}
                <div className="form-bottom">
                  {step > 0 && (
                    <button onClick={() => go(-1)} className="back">
                      <ArrowLeft />
                      Назад
                    </button>
                  )}
                  <button className="btn dark" onClick={() => go(1)}>
                    Далее <ArrowRight />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
