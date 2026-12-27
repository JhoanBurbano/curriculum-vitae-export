"use client";

import { useEffect } from "react";
import { clarityUpgrade, trackEvent } from "@/lib/analytics/clarity";

/**
 * `booking_completed`: la reunión de verdad quedó agendada.
 *
 * `booking_clicked` solo dice que alguien abrió la agenda. La herramienta de
 * agenda redirige aquí (en Cal.com, "Redirigir al reservar" es del plan Teams) al confirmar la reserva.
 * Solo se leen las UTM: la agenda puede añadir nombre o email a la URL y esos
 * datos no se envían a la analítica.
 */
export function BookingConfirmedTracker() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tags: Record<string, string> = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
      const value = params.get(key);
      if (value) tags[`booking_${key}`] = value.slice(0, 80);
    }
    trackEvent("booking_completed", tags);
    clarityUpgrade("booking_completed");
  }, []);

  return null;
}
