"use client";

import type { ComponentPropsWithoutRef } from "react";
import { trackEvent } from "@/lib/analytics/clarity";

type AnchorProps = ComponentPropsWithoutRef<"a"> & {
  clarityEventOnClick: string;
  /** Etiquetas que se fijan justo antes del evento (p. ej. `service_id`). */
  clarityTags?: Record<string, string>;
  /** Nombre antiguo que se sigue disparando por continuidad de los embudos existentes. */
  legacyEvent?: string;
};

export function ClarityTrackedAnchor({ clarityEventOnClick, clarityTags, legacyEvent, onClick, ...rest }: AnchorProps) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        trackEvent(clarityEventOnClick, clarityTags);
        if (legacyEvent) trackEvent(legacyEvent);
        onClick?.(e);
      }}
    />
  );
}
