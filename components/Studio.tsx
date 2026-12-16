"use client";
import { useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import { company } from "@/config/company";
import { steps, benefits, faq, reviews } from "@/config/content";
import { materials } from "@/config/materials";
import { Actions, Arrows, Inquiry, Photo, Title, num } from "./common";

export function Materials() {
  const [i, set] = useState(0),
    [macro, toggle] = useState(false),
    m = materials[i];
  return (
    <section className="materials" id="materials">
      <div className="wrap material-grid">
        <div>
          <Title label="Палитра мастерской">
            Материалы <br />и <em>фактуры</em>
          </Title>
          <div className="swatches">
            {materials.map((x, k) => (
              <button
                aria-label={x.name}
                title={x.name}
                key={x.photo}
                aria-pressed={i === k}
                onClick={() => set(k)}
              >
                <Photo name={x.photo} sizes="72px" />
              </button>
            ))}
          </div>
          <div className="material-text fade" key={i} aria-live="polite">
            <h3>{m.name}</h3>
            <p>{m.text}</p>
          </div>
          <Inquiry context={m.name} style="textlink">
            Подобрать материалы
          </Inquiry>
        </div>
        <button className="material-visual" onClick={() => toggle(!macro)}>
          <div key={m.photo + macro} className="fade absolute inset-0">
            <Photo
              name={(macro ? "" : "room-") + m.photo}
              alt={m.name + (macro ? " крупным планом" : " в интерьере кухни")}
            />
          </div>
          <span>
            <span className="relative">
              <Photo name={(macro ? "room-" : "") + m.photo} sizes="100px" />
            </span>
            {macro ? "В интерьере" : "Смотреть фактуру"}
            <ArrowUpRight />
          </span>
        </button>
      </div>
    </section>
  );
}
function Accordion({
  rows,
  numbered = false,
}: {
  rows: string[][];
  numbered?: boolean;
}) {
  const [active, set] = useState(numbered ? 0 : -1);
  return (
    <div className="accordion">
      {rows.map(([title, body], i) => (
        <div className={active === i ? "expanded" : ""} key={title}>
          <h3>
            <button
              aria-expanded={active === i}
              onClick={() => set(active === i ? -1 : i)}
            >
              {numbered && <small>{num(i)}</small>}
              {title}
              <Plus />
            </button>
          </h3>
          <div className="answer" aria-hidden={active !== i}>
            <div>
              <p>{body}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
export function Studio() {
  const [current, set] = useState(0);
  return (
    <>
      <section className="wrap space split" id="benefits">
        <div>
          <Title label="Наш подход">
            Почему <br />
            выбирают {company.name}
          </Title>
          <div className="detail">
            <Photo name="island" alt="Стык каменных плит на боковине острова" />
          </div>
        </div>
        <Accordion rows={benefits} numbered />
      </section>
      <section className="process" id="process">
        <div className="wrap space">
          <Title label="Этапы работы">От эскиза до установки</Title>
          <div className="stage-tabs">
            {steps.map(([title], i) => (
              <button
                key={title}
                aria-label={title}
                aria-pressed={i === current}
                onClick={() => set(i)}
              >
                {num(i)}
              </button>
            ))}
            <i style={{ width: ((current + 1) * 100) / steps.length + "%" }} />
          </div>
          <div className="stage">
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 fade" key={current}>
                <Photo name={steps[current][2]} alt={steps[current][0]} />
              </div>
            </div>
            <div>
              <div className="fade" key={current} aria-live="polite">
                <h3>{steps[current][0]}</h3>
                <p>{steps[current][1]}</p>
              </div>
              <Arrows
                move={(by) => set((current + by + steps.length) % steps.length)}
              />
            </div>
          </div>
        </div>
      </section>
      <section className="wrap space production" id="production">
        <div>
          <Title label="О производстве">Мастерская {company.name}</Title>
          <p>
            Здесь чертёж становится мебелью. В одном цехе мы подбираем шпон,
            фрезеруем фасады на станке с ЧПУ и вручную шлифуем кромки.
          </p>
          <p>
            Перед упаковкой собираем сложные узлы, проверяем зазоры и ход
            механизмов. Так мастер видит, как детали будут работать вместе у вас
            дома.
          </p>
          <Inquiry style="textlink">Задать вопрос мастеру</Inquiry>
        </div>
        <div className="studio-photo">
          <Photo name="studio" alt="Мастер за верстаком в мебельном цехе" />
        </div>
        <div className="studio-detail">
          <Photo name="sanding" alt="Ручная шлифовка ореховой панели" />
        </div>
      </section>
    </>
  );
}
export function Feedback() {
  const [i, set] = useState(0),
    r = reviews[i];
  return (
    <>
      <section className="reviews">
        <div className="wrap space review-layout">
          <div>
            <Title label={r.example ? "Пример отзыва" : "Отзывы"}>
              Слова клиентов
            </Title>
            <div key={i} className="fade" aria-live="polite">
              <blockquote>«{r.quote}»</blockquote>
              <p>{r.author}</p>
            </div>
            <Arrows
              move={(by) => set((i + by + reviews.length) % reviews.length)}
            />
          </div>
          {r.photo && (
            <div key={i} className="review-photo fade">
              <Photo name={r.photo} alt={r.author} />
            </div>
          )}
        </div>
      </section>
      <section className="wrap space split" id="questions">
        <div>
          <Title label="FAQ">Частые вопросы</Title>
          <Inquiry style="textlink">Задать свой вопрос</Inquiry>
        </div>
        <Accordion rows={faq} />
      </section>
      <section className="closing">
        <Photo
          name="oak"
          alt="Светлая кухня из дуба с обеденным столом"
          sizes="100vw"
        />
        <div className="wrap relative">
          <h2>
            Ваше пространство.
            <br />
            <em>Ваши правила.</em>
          </h2>
          <p>
            Запишитесь на замер или получите индивидуальный расчёт стоимости
            мебели.
          </p>
          <Actions />
        </div>
      </section>
    </>
  );
}
