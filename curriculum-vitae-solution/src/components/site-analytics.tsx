"use client";

import { Analytics } from "@vercel/analytics/next";
import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics/clarity";
import { isInternal } from "@/lib/analytics/internal";
import { initPostHog } from "@/lib/analytics/posthog";
import { outboundDestination } from "@/lib/analytics/outbound";

/**
 * Analítica que no depende del aviso de cookies:
 * - Vercel Web Analytics (visitas, sin cookies), salvo tráfico interno.
 * - PostHog sin cookies (eventos de toda visita, ver `lib/analytics/posthog.ts`).
 * - `outbound_clicked`: un solo escuchador para todos los enlaces que salen del
 *   sitio (LinkedIn, GitHub, Behance, demos externas, agenda…), con el destino
 *   como etiqueta, en vez de instrumentar cada enlace a mano.
 */
export function SiteAnalytics() {
  useEffect(() => {
    // Guarda o borra la marca de `?interno=1|0` aunque ningún proveedor la
    // consulte en esta visita (p. ej. un bloqueador frena el script de Vercel).
    isInternal();
    initPostHog();

    function onClick(e: MouseEvent) {
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!anchor) return;
      const destination = outboundDestination(anchor.getAttribute("href") ?? "", window.location.host);
      if (!destination) return;
      trackEvent("outbound_clicked", { outbound_destination: destination, outbound_page: window.location.pathname });
    }
    // Fase de captura: se registra aunque el enlace detenga la propagación.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return <Analytics beforeSend={(event) => (isInternal() ? null : event)} />;
}
