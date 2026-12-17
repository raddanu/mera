"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUp, Calculator, MessageCircle, Phone, Ruler } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { company as c } from "@/config/company";
import { projects, categories } from "@/config/projects";
import {
  ContactLink,
  Dialog,
  DialogContext,
  Inquiry,
  Logo,
  type Panel,
  usePanel,
} from "./common";
import { Header, Hero, Navigation } from "./Hero";
import { Catalog, Category, Portfolio, Gallery } from "./Projects";
import { LeadForm, Quiz } from "./Forms";
import { Feedback, Materials, Studio } from "./Studio";

function Footer() {
  const open = usePanel();
  return (
    <footer id="contacts">
      <div className="wrap">
        <div className="footer-info">
          <div>
            <Logo />
            <p>{c.region}</p>
            <p>{c.hours}</p>
          </div>
          <Navigation />
          <div className="contacts">
            <ContactLink />
            <a href={"mailto:" + c.email}>{c.email}</a>
            <div className="flex gap-5 flex-wrap">
              <ContactLink wa />
              {c.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {s.label}
                </a>
              ))}
            </div>
            <Inquiry style="textlink" />
          </div>
          <a className="up" aria-label="Наверх" href="#top">
            <ArrowUp />
          </a>
        </div>
        <div className="copy">
          <span>
            © {new Date().getFullYear()} {c.name}
          </span>
          {c.demo && (
            <span>
              Демонстрационный сайт. Контакты, проекты, фотографии и отзывы
              приведены для примера.
            </span>
          )}
          <Link href="/privacy">Политика конфиденциальности</Link>
        </div>
      </div>
      <div className="quick">
        <ContactLink>
          <Phone />
          Звонок
        </ContactLink>
        <ContactLink wa>
          <MessageCircle />
          WhatsApp
        </ContactLink>
        <a href="#calculate">
          <Calculator />
          Расчёт
        </a>
        <button onClick={() => open({ kind: "measure" })}>
          <Ruler />
          Замер
        </button>
      </div>
    </footer>
  );
}
export default function Landing() {
  const [panel, set] = useState<Panel | null>(null);
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        }),
      { rootMargin: "0px 0px 30px" },
    );
    document
      .querySelectorAll(
        ".section-title,.tile,.studio-photo,.studio-detail,.quiz-intro,.stage,.closing .wrap",
      )
      .forEach((el) => {
        el.classList.add("reveal");
        observer.observe(el);
      });
    return () => observer.disconnect();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <DialogContext.Provider value={set}>
        <Header />
        <main>
          <Hero />
          <Catalog />
          <Quiz />
          <Portfolio />
          <Materials />
          <Studio />
          <Feedback />
        </main>
        <Footer />
        {panel && (
          <Dialog
            key={panel.kind}
            wide={panel.kind === "project" || panel.kind === "category"}
            label={
              panel.kind === "project"
                ? projects[panel.index].name
                : panel.kind === "category"
                  ? categories[panel.index].name
                  : "Заявка"
            }
          >
            {panel.kind === "project" ? (
              <Gallery index={panel.index} />
            ) : panel.kind === "category" ? (
              <Category index={panel.index} />
            ) : (
              <LeadForm type={panel.kind} context={panel.context} />
            )}
          </Dialog>
        )}
      </DialogContext.Provider>
    </MotionConfig>
  );
}
