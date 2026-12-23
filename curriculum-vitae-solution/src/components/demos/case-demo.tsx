"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { clarityEvent } from "@/lib/analytics/clarity";
import type { DemoLang } from "@/components/demos/demo-frame";
import { DEMO_IDS, type DemoSlug } from "@/components/demos/registry";

/**
 * Demos interactivas por caso. Cada una se carga solo en su página
 * (`ssr: false`: no pesa en el resto del sitio) y reserva altura para no mover
 * el layout mientras llega el JS.
 */
const Skeleton = () => <div className="h-[34rem] animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />;

const load = {
  mesaLista: dynamic(() => import("./mesa-lista-demo").then((m) => m.MesaListaDemo), { ssr: false, loading: Skeleton }),
  tatamiPass: dynamic(() => import("./tatami-pass-demo").then((m) => m.TatamiPassDemo), { ssr: false, loading: Skeleton }),
  fintru: dynamic(() => import("./fintru-demo").then((m) => m.FintruDemo), { ssr: false, loading: Skeleton }),
  checkout: dynamic(() => import("./checkout-demo").then((m) => m.CheckoutDemo), { ssr: false, loading: Skeleton }),
  agentTrace: dynamic(() => import("./agent-trace-demo").then((m) => m.AgentTraceDemo), { ssr: false, loading: Skeleton }),
  academy: dynamic(() => import("./academy-demo").then((m) => m.AcademyDemo), { ssr: false, loading: Skeleton }),
};

/** Slug del caso → componente. El id de medición vive en `registry.ts`. */
const DEMOS: Record<DemoSlug, { Demo: (typeof load)[keyof typeof load]; id: string }> = {
  "mesa-lista": { Demo: load.mesaLista, id: DEMO_IDS["mesa-lista"] },
  "tatami-pass": { Demo: load.tatamiPass, id: DEMO_IDS["tatami-pass"] },
  fintru: { Demo: load.fintru, id: DEMO_IDS.fintru },
  "checkout-riesgo-aplazo": { Demo: load.checkout, id: DEMO_IDS["checkout-riesgo-aplazo"] },
  "cheaf-marketplace-mobile": { Demo: load.checkout, id: DEMO_IDS["cheaf-marketplace-mobile"] },
  "multi-agent-product-system": { Demo: load.agentTrace, id: DEMO_IDS["multi-agent-product-system"] },
  "academy-manager": { Demo: load.academy, id: DEMO_IDS["academy-manager"] },
};

/** Monta la demo del caso y dispara `demo_<id>_viewed` cuando entra en pantalla. */
export function CaseDemo({ slug, lang = "es" }: { slug: DemoSlug; lang?: DemoLang }) {
  const ref = useRef<HTMLDivElement>(null);
  const { Demo, id } = DEMOS[slug];

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          clarityEvent(`demo_${id}_viewed`);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id]);

  return (
    <div ref={ref}>
      <Demo lang={lang} />
    </div>
  );
}
