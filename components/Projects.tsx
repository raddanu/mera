"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowUpRight, ChevronDown, Maximize2, Minimize2 } from "lucide-react";
import { categories, projects, type Project } from "@/config/projects";
import { Arrows, Inquiry, num, Photo, Title, usePanel } from "./common";
export function Catalog() {
  const open = usePanel();
  return (
    <section className="wrap space" id="catalog">
      <Title label="Каталог">Что мы создаём</Title>
      <div className="catalog">
        {categories.map((c, i) => (
          <button
            className="tile zoom"
            key={c.slug}
            onClick={() => open({ kind: "category", index: i })}
          >
            <Photo
              name={c.photo}
              alt={c.name}
              sizes={
                i < 2
                  ? "(max-width:760px) 100vw, 55vw"
                  : "(max-width:760px) 100vw, 33vw"
              }
            />
            <h3>{c.name}</h3>
            <ArrowUpRight />
          </button>
        ))}
      </div>
    </section>
  );
}
function ProjectTile({ p }: { p: Project }) {
  const open = usePanel();
  return (
    <button
      className="work"
      onClick={() => open({ kind: "project", index: projects.indexOf(p) })}
    >
      <div className="work-photo zoom">
        <Photo
          name={p.photos[0]}
          alt={categories[p.category].type + " — " + p.materials}
        />
      </div>
      <div className="flex justify-between items-center">
        <h3>{p.name}</h3>
        <ArrowUpRight />
      </div>
      <p>
        {categories[p.category].type} · {p.style}
      </p>
    </button>
  );
}
export function Category({ index }: { index: number }) {
  const [cur, set] = useState(index),
    c = categories[cur];
  return (
    <div className="category-content">
      <div className="eyebrow">Каталог</div>
      <h2>{c.name}</h2>
      {cur > 0 && cur < 4 && (
        <div className="types">
          {categories.slice(1, 4).map((v, i) => (
            <button
              key={v.slug}
              aria-pressed={i + 1 === cur}
              onClick={() => set(i + 1)}
            >
              {v.name}
            </button>
          ))}
        </div>
      )}
      <p>{c.description}</p>
      <div className="samples">
        {projects
          .filter((p) => p.category === cur)
          .map((p) => (
            <ProjectTile p={p} key={p.name} />
          ))}
      </div>
      <Inquiry context={c.name}>Обсудить проект</Inquiry>
    </div>
  );
}
export function Portfolio() {
  const [type, setType] = useState(-1),
    [style, setStyle] = useState("");
  const filtered = projects.filter(
    (p) => (type < 0 || p.category === type) && (!style || style === p.style),
  );
  return (
    <section className="wrap space" id="portfolio">
      <Title label="Портфолио">Наши работы</Title>
      <div className="filters">
        <div className="types">
          {["Все проекты", ...categories.map((c) => c.name)].map((t, i) => (
            <button
              key={t}
              aria-pressed={type === i - 1}
              onClick={() => setType(i - 1)}
            >
              {t}
            </button>
          ))}
        </div>
        <label className="relative">
          <select
            aria-label="Стиль проекта"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
          >
            <option value="">Все стили</option>
            {[...new Set(projects.map((p) => p.style))].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <ChevronDown />
        </label>
      </div>
      <div className="works" key={type + style}>
        {filtered.map((p) => (
          <ProjectTile key={p.name} p={p} />
        ))}
      </div>
      {!filtered.length && (
        <div className="py-14 text-center" role="status">
          Проектов с такими параметрами пока нет.
          <br />
          <button
            className="textlink"
            onClick={() => {
              setType(-1);
              setStyle("");
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
      <div className="text-center mt-14">
        <Inquiry>Обсудить свой проект</Inquiry>
      </div>
    </section>
  );
}
export function Gallery({ index }: { index: number }) {
  const p = projects[index],
    [i, set] = useState(0),
    length = p.photos.length;
  const [full, expand] = useState(false),
    touch = useRef(0);
  function move(by: number) {
    set((k) => (k + by + length) % length);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [length]);
  return (
    <div className={full ? "gallery full" : "gallery"}>
      <div
        className="gallery-image"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = touch.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 64) move(dx > 0 ? 1 : -1);
        }}
      >
        <button
          className="expand"
          aria-label={full ? "Уменьшить фото" : "Увеличить фото"}
          onClick={() => expand(!full)}
        >
          {full ? <Minimize2 /> : <Maximize2 />}
        </button>
        <div className="absolute inset-0 fade" key={i}>
          <Photo
            name={p.photos[i]}
            sizes={full ? "100vw" : "(max-width:760px) 100vw, 65vw"}
            alt={p.name + " — " + (i ? "Детали проекта" : "Общий вид")}
          />
        </div>
        <div className="gallery-controls">
          <span aria-live="polite">
            {num(i)} / {num(length - 1)}
          </span>
          <Arrows move={move} />
        </div>
      </div>
      <div className="gallery-info">
        <div className="eyebrow">{categories[p.category].type}</div>
        <h2>{p.name}</h2>
        <p>{p.feature}</p>
        <dl>
          <dt>Материалы</dt>
          <dd>{p.materials}</dd>
          <dt>Размеры</dt>
          <dd>{p.size}</dd>
          {p.price && (
            <>
              <dt>Стоимость</dt>
              <dd>{p.price}</dd>
            </>
          )}
        </dl>
        <Inquiry context={p.name}>Хочу похожий проект</Inquiry>
      </div>
    </div>
  );
}
