/**
 * Slug del caso → id de medición de su demo.
 *
 * Módulo sin "use client" a propósito: la página de caso es un server component
 * y necesita saber si hay demo (y su id para el CTA) sin cargar el JS de las
 * demos. `case-demo.tsx` usa el mismo mapa para montar la demo correcta.
 */
export const DEMO_IDS = {
  "mesa-lista": "mesa_lista",
  "tatami-pass": "tatami_pass",
  fintru: "fintru",
  "checkout-riesgo-aplazo": "checkout",
  "cheaf-marketplace-mobile": "checkout",
  "multi-agent-product-system": "agent_trace",
  "academy-manager": "academy",
} as const;

export type DemoSlug = keyof typeof DEMO_IDS;

export function hasDemo(slug: string): slug is DemoSlug {
  return slug in DEMO_IDS;
}
