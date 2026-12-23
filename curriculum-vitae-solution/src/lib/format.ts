/**
 * Periodos en las páginas en español.
 *
 * Los datos guardan "Present" y "launch" porque `/cv` (que está en inglés) y el
 * filtro de `getCvExperienceForPrint` los leen tal cual. Las páginas en español
 * los traducen al mostrarlos, para no mezclar idiomas en la misma línea.
 */
export function formatPeriodEs(period: string | undefined): string {
  if (!period) return "";
  return period
    .replace(/\bPresent\b/g, "Actualidad")
    .replace(/\(Platform launch\)/i, "(lanzamiento de la plataforma)")
    .replace(/\(MVP launch\)/i, "(lanzamiento del MVP)")
    .replace(/(\d{4}) - /g, "$1 — ");
}
