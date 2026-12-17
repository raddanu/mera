"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, Menu, Plus, X, Phone } from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { basePath, company } from "@/config/company";
import { projects, slides } from "@/config/projects";
import {
  Actions,
  Arrows,
  ContactLink,
  Inquiry,
  Logo,
  num,
  Photo,
  usePanel,
} from "./common";

export function Navigation({ close }: { close?: () => void }) {
  const open = usePanel();
  return (
    <nav onClick={close}>
      <button onClick={() => open({ kind: "category", index: 0 })}>
        Кухни
      </button>
      <button onClick={() => open({ kind: "category", index: 1 })}>
        Шкафы
      </button>
      <a href="#portfolio">Наши работы</a>
      <a href="#production">О производстве</a>
      <a href="#contacts">Контакты</a>
    </nav>
  );
}
export function Header() {
  const [small, setSmall] = useState(false),
    [menu, setMenu] = useState(false);
  useEffect(() => {
    function scroll() {
      setSmall(window.scrollY > 60);
    }
    function dismiss(e: PointerEvent) {
      if (!(e.target as Element).closest("header")) setMenu(false);
    }
    document.addEventListener("pointerdown", dismiss);
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    scroll();
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <header className={(small ? "compact " : "") + (menu ? "opened" : "")}>
      <div
        className="wrap bar"
        onClick={(e) => {
          if ((e.target as Element).closest(".logo,.btn")) setMenu(false);
        }}
      >
        <Logo />
        <Navigation close={() => setMenu(false)} />
        <Inquiry measure style="btn outline">
          Заказать замер
        </Inquiry>
        <div className="mobile-menu">
          <ContactLink>
            <Phone aria-label="Позвонить" />
          </ContactLink>
          <button
            aria-label={menu ? "Закрыть меню" : "Меню"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Hero() {
  const [slide, setSlide] = useState(0),
    [hot, setHot] = useState(-1);
  const item = slides[slide],
    project = projects[item.id],
    open = usePanel();
  const ref = useRef<HTMLElement>(null),
    touch = useRef(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const reduced = useReducedMotion();
  function move(by: number) {
    setHot(-1);
    setSlide((s) => (s + by + slides.length) % slides.length);
  }
  return (
    <section
      className="hero"
      ref={ref}
      id="top"
      aria-label="Мебель на заказ"
      onClick={() => setHot(-1)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setHot(-1);
      }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = touch.current - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 75) move(dx > 0 ? 1 : -1);
      }}
    >
      <motion.div className="hero-bg" style={{ y: reduced ? 0 : y }}>
        <div className="absolute inset-0 cinematic" key={item.id}>
          {slide === 0 ? (
            <picture>
              <source
                media="(max-width: 760px)"
                srcSet={basePath + "/images/portrait.webp"}
              />
              <img
                className="absolute inset-0 w-full h-full object-cover"
                src={basePath + "/images/walnut.webp"}
                alt={project.name + " — " + project.materials}
                fetchPriority="high"
                width={1668}
                height={937}
              />
            </picture>
          ) : (
            <Photo
              name={project.photos[0]}
              alt={project.name + " — " + project.materials}
              sizes="(max-width:760px) 180vw, 100vw"
            />
          )}
        </div>
      </motion.div>
      <div className={"shade shade-" + slide} />
      <div className="wrap hero-content">
        <div className="eyebrow">Мебель на заказ {company.inCity}</div>
        <h1>
          <span className="mask">
            <span>Мебель, созданная</span>
          </span>{" "}
          <span className="mask">
            <span>
              под ваше <em>пространство</em>
            </span>
          </span>
        </h1>
        <p>
          Проектируем и изготавливаем кухни и шкафы по&nbsp;индивидуальным
          размерам — от первой идеи до&nbsp;установки.
        </p>
        <Actions />
      </div>
      {item.marks.map((mark, i) => (
        <div
          className={"point " + (hot === i ? "active" : "")}
          key={mark.name}
          style={{ left: mark.x + "%", top: mark.y + "%" }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="plus"
            aria-label={mark.name}
            aria-expanded={hot === i}
            onClick={() => setHot(hot === i ? -1 : i)}
          >
            <Plus />
          </button>
          {hot === i && (
            <button
              className="hint"
              onClick={() => open({ kind: "project", index: item.id })}
            >
              <strong>{mark.name} ↗</strong>
              {mark.info}
            </button>
          )}
        </div>
      ))}
      <div className="wrap hero-foot">
        <a className="down" href="#catalog">
          <ArrowDown />
          Листайте вниз
        </a>
        <div className="flex items-center slider">
          <div className="counter" aria-live="polite">
            <span className="sr-only">{project.name}</span>
            {num(slide)}
            <div>
              <i style={{ transform: "translateX(" + slide * 100 + "%)" }} />
            </div>
            <span>0{slides.length}</span>
          </div>
          <Arrows move={move} />
        </div>
      </div>
    </section>
  );
}
