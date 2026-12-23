"use client";

import { useEffect } from "react";
import { clarityEvent, trackEvent } from "@/lib/analytics/clarity";

/**
 * Medición del embudo caso → lead (auditoría 2026-12, D1 / F3).
 *
 * `case_viewed` al montar y, cuando entran en pantalla, `case_impact_viewed`
 * (cifras de cabecera) y `case_outcomes_viewed` (sección Resultados). Nombres
 * fijos con el caso en la etiqueta `case_slug`: Clarity no agrupa por prefijo.
 * Es un componente sin UI para que la página de caso siga siendo de servidor.
 */
export function CaseTracker({ slug, tier }: { slug: string; tier?: number }) {
  useEffect(() => {
    trackEvent("case_viewed", { case_slug: slug, case_tier: String(tier ?? 3) });

    if (typeof IntersectionObserver === "undefined") return;
    const targets: Array<[string, string]> = [
      ["case-impact", "case_impact_viewed"],
      ["outcomes", "case_outcomes_viewed"],
    ];
    const observers = targets.flatMap(([id, event]) => {
      const el = document.getElementById(id);
      if (!el) return [];
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          clarityEvent(event);
          io.disconnect();
        },
        { threshold: 0.5 },
      );
      io.observe(el);
      return [io];
    });
    return () => observers.forEach((io) => io.disconnect());
  }, [slug, tier]);

  return null;
}
