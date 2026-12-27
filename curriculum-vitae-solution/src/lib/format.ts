import type { Locale } from "@/lib/i18n";

/**
 * Periodos en las páginas del sitio.
 *
 * Los datos guardan "Present" y "launch" en inglés, y cada página los muestra en
 * su idioma, incluido el CV de `/cv` (español) y `/en/cv` (inglés), para no
 * mezclar idiomas en la misma línea; en inglés solo se normaliza el guion.
 */
export function formatPeriod(period: string | undefined, lang: Locale = "es"): string {
  if (!period) return "";
  if (lang === "en") return period.replace(/(\d{4}) - /g, "$1 — ");
  return period
    .replace(/\bPresent\b/g, "Actualidad")
    .replace(/\(Platform launch\)/i, "(lanzamiento de la plataforma)")
    .replace(/\(MVP launch\)/i, "(lanzamiento del MVP)")
    .replace(/(\d{4}) - /g, "$1 — ");
}

/** Alias histórico: periodo en español. */
export function formatPeriodEs(period: string | undefined): string {
  return formatPeriod(period, "es");
}
