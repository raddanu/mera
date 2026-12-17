"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { basePath, company, telephone, whatsapp } from "@/config/company";
import { track } from "@/lib/analytics";

export type Panel =
  | { kind: "project"; index: number }
  | { kind: "category"; index: number }
  | { kind: "measure" | "consult"; context?: string };
export const DialogContext = createContext<(panel: Panel | null) => void>(
  () => {},
);
export function usePanel() {
  return useContext(DialogContext);
}
export const num = (i: number) => String(i + 1).padStart(2, "0");
export function Photo({
  name,
  alt = "",
  sizes = "(max-width: 760px) 100vw, 50vw",
}: {
  name: string;
  alt?: string;
  sizes?: string;
}) {
  return (
    <Image
      src={basePath + "/images/" + name + ".webp"}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover"
    />
  );
}
export function Logo() {
  return (
    <a className="logo" href="#top" aria-label={company.name + " — на главную"}>
      <svg
        viewBox="0 0 43 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        aria-hidden="true"
      >
        <path d="M2 38V12L18 2V38M10 38V15L30 2V38M23 38V15L41 3V38" />
      </svg>
      {company.name}
    </a>
  );
}
export function ContactLink({
  wa = false,
  children,
}: {
  wa?: boolean;
  children?: ReactNode;
}) {
  return (
    <a
      href={wa ? whatsapp : telephone}
      onClick={() => track(wa ? "whatsapp_click" : "phone_click")}
      target={wa ? "_blank" : undefined}
      rel="noopener noreferrer"
    >
      {children || (wa ? "WhatsApp" : company.phone)}
    </a>
  );
}
export function Title({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="section-title">
      <div className="eyebrow">{label}</div>
      <h2 className="mask">
        <span>{children}</span>
      </h2>
    </div>
  );
}
export function Inquiry({
  measure = false,
  children,
  context,
  style = "btn dark",
}: {
  measure?: boolean;
  children?: ReactNode;
  context?: string;
  style?: string;
}) {
  const open = usePanel();
  return (
    <button
      className={style}
      onClick={() => open({ kind: measure ? "measure" : "consult", context })}
    >
      {children || (measure ? "Записаться на замер" : "Получить консультацию")}{" "}
      <ArrowUpRight />
    </button>
  );
}
export function Actions() {
  return (
    <div className="actions">
      <a href="#calculate" className="btn light">
        Рассчитать стоимость <ArrowUpRight />
      </a>
      <button className="btn outline" onClick={useMeasure()}>
        Записаться на замер
      </button>
    </div>
  );
}
function useMeasure() {
  const open = usePanel();
  return () => open({ kind: "measure" });
}
export function Arrows({ move }: { move: (by: number) => void }) {
  return (
    <div className="arrows">
      <button aria-label="Назад" onClick={() => move(-1)}>
        <ArrowLeft />
      </button>
      <button aria-label="Вперёд" onClick={() => move(1)}>
        <ArrowRight />
      </button>
    </div>
  );
}
export function Dialog({
  children,
  label,
  wide,
}: {
  children: ReactNode;
  label: string;
  wide: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    open = usePanel();
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label={label}
      ref={ref}
      className={wide ? "wide" : ""}
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) open(null);
      }}
    >
      <div className="panel">
        <button
          className="close"
          aria-label="Закрыть"
          onClick={() => open(null)}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
