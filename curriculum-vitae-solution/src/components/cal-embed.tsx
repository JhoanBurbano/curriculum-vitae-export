"use client";

import { useEffect } from "react";
import { useLocale } from "@/providers/locale-provider";
import { localizePath } from "@/lib/i18n";
import { bookingConfirmedQuery, CAL_EMBED_SRC, CAL_ORIGIN, calModalTarget, type CalModalTarget } from "@/lib/booking-embed";

type CalApi = ((...args: unknown[]) => void) & { q?: unknown[][]; loaded?: boolean; ns?: Record<string, unknown> };

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

/** Tiempo para ver la confirmación de Cal.com antes de ir a `/booking-confirmed`. */
const CONFIRMATION_DELAY_MS = 2500;

/**
 * Cola de comandos de Cal.com, como en su snippet oficial: `Cal(...)` se puede
 * llamar antes de que cargue `embed.js`, que la vacía al iniciar.
 */
function ensureCalQueue(): CalApi {
  if (window.Cal) return window.Cal;
  const cal = function (...args: unknown[]) {
    (cal.q = cal.q || []).push(args);
  } as CalApi;
  cal.ns = {};
  window.Cal = cal;
  return cal;
}

let calRequested = false;
let calReady = false;

/** Carga `embed.js` e inicia Cal.com una sola vez por página. */
function loadCalOnce(cal: CalApi) {
  if (calRequested) return;
  calRequested = true;
  const script = document.createElement("script");
  script.src = CAL_EMBED_SRC;
  script.async = true;
  script.onload = () => {
    calReady = true;
  };
  document.head.appendChild(script);
  cal("init", { origin: CAL_ORIGIN });
  cal("ui", { theme: "dark", hideEventTypeDetails: false, layout: "month_view" });
}

/**
 * Abre la agenda de Cal.com en un modal dentro del sitio.
 *
 * - Un solo escuchador para todos los enlaces a `cal.com/...` (los mismos que
 *   arma `bookingHref`), así ningún botón cambia.
 * - Si el script de Cal.com no cargó (bloqueador, red), el clic no se toca y
 *   el enlace abre la página de reservas como antes.
 * - Ctrl/Cmd/Mayús + clic o clic central siguen abriendo una pestaña nueva.
 * - Al confirmar la reserva (`bookingSuccessfulV2`) lleva a la visita a
 *   `/booking-confirmed` con las UTM del botón, y esa página registra
 *   `booking_completed`. En el plan gratis de Cal.com no se puede redirigir
 *   desde Cal.com, por eso se hace aquí.
 */
export function CalEmbed() {
  const locale = useLocale();

  useEffect(() => {
    let lastTarget: CalModalTarget | null = null;
    const cal = ensureCalQueue();
    loadCalOnce(cal);

    const onBooked = () => {
      const query = bookingConfirmedQuery(lastTarget?.config ?? {});
      window.setTimeout(() => {
        // Navegación completa a propósito: así desaparece el modal de Cal.com,
        // que vive fuera de React y no se cierra con `router.push`.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`${localizePath(locale, "/booking-confirmed")}${query}`);
      }, CONFIRMATION_DELAY_MS);
    };
    cal("on", { action: "bookingSuccessfulV2", callback: onBooked });

    function onClick(e: MouseEvent) {
      if (!calReady || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!anchor) return;
      const target = calModalTarget(anchor.getAttribute("href") ?? "");
      if (!target) return;
      // `preventDefault` no detiene la propagación: los eventos de clic
      // (`booking_clicked`, `outbound_clicked`) se siguen registrando.
      e.preventDefault();
      lastTarget = target;
      cal("modal", { calLink: target.calLink, config: { ...target.config, theme: "dark", layout: "month_view" } });
    }

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cal("off", { action: "bookingSuccessfulV2", callback: onBooked });
    };
  }, [locale]);

  return null;
}
