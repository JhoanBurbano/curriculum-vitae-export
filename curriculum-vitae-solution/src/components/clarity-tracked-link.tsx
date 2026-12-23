"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackEvent } from "@/lib/analytics/clarity";

type LinkProps = ComponentProps<typeof Link>;

type Props = LinkProps & {
  /** Nombre del evento en Clarity (snake_case recomendado). */
  clarityEventOnClick?: string;
  /** Etiquetas que se fijan justo antes del evento (p. ej. `service_id`). */
  clarityTags?: Record<string, string>;
  /** Nombre antiguo que se sigue disparando por continuidad de los embudos existentes. */
  legacyEvent?: string;
};

export function ClarityTrackedLink({ clarityEventOnClick, clarityTags, legacyEvent, onClick, ...rest }: Props) {
  return (
    <Link
      {...rest}
      onClick={(e) => {
        if (clarityEventOnClick) trackEvent(clarityEventOnClick, clarityTags);
        if (legacyEvent) trackEvent(legacyEvent);
        onClick?.(e);
      }}
    />
  );
}
