"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { clarityEvent } from "@/lib/analytics/clarity";
import type { DemoLang } from "@/components/demos/demo-frame";

/**
 * Demos interactivas por caso. Cada una se carga solo en su página
 * (`ssr: false`: no pesa en el resto del sitio) y reserva altura para no mover
 * el layout mientras llega el JS.
 */
const Skeleton = () => <div className="h-[34rem] animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />;

const DEMOS = {
  "mesa-lista": dynamic(() => import("./mesa-lista-demo").then((m) => m.MesaListaDemo), { ssr: false, loading: Skeleton }),
  "tatami-pass": dynamic(() => import("./tatami-pass-demo").then((m) => m.TatamiPassDemo), { ssr: false, loading: Skeleton }),
  fintru: dynamic(() => import("./fintru-demo").then((m) => m.FintruDemo), { ssr: false, loading: Skeleton }),
} as const;

export type DemoSlug = keyof typeof DEMOS;

export function hasDemo(slug: string): slug is DemoSlug {
  return slug in DEMOS;
}

/** Monta la demo del caso y dispara `demo_<id>_viewed` cuando entra en pantalla. */
export function CaseDemo({ slug, lang = "es" }: { slug: DemoSlug; lang?: DemoLang }) {
  const ref = useRef<HTMLDivElement>(null);
  const Demo = DEMOS[slug];

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          clarityEvent(`demo_${slug.replace(/-/g, "_")}_viewed`);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);

  return (
    <div ref={ref}>
      <Demo lang={lang} />
    </div>
  );
}
