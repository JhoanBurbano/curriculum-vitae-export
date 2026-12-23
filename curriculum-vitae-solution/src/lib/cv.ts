import raw from "@/data/cv-copy.json";
import rawEn from "@/data/cv-copy.en.json";
import type { CvCopy, CvExperienceItem } from "@/types/cv";
import type { Locale } from "@/lib/i18n";

export const cv: CvCopy = raw as CvCopy;
const cvEn: CvCopy = rawEn as CvCopy;

/** Contenido del sitio en `lang`. Sin argumento, el español (idioma canónico). */
export function getCv(lang: Locale = "es"): CvCopy {
  return lang === "en" ? cvEn : cv;
}

/**
 * URL pública del sitio, sin barra final. Una sola fuente para canonical,
 * sitemap, robots, RSS y JSON-LD: `NEXT_PUBLIC_SITE_URL` y, si falta,
 * `seo.siteUrl` del JSON.
 */
export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? cv.seo.siteUrl).replace(/\/$/, "");
}

/**
 * Resumen para el sitio (español) con fallback al del CV (inglés).
 *
 * Son dos textos a propósito: el CV se lee en inglés porque su audiencia es
 * internacional, y el sitio se lee en español. Un solo campo obligaba a que uno
 * de los dos saliera en el idioma equivocado.
 */
export function getSummaryEs(c: CvCopy = cv): string {
  return (c as CvCopy & { professionalSummaryEs?: string }).professionalSummaryEs ?? c.professionalSummary;
}

/**
 * Resumen del sitio en el idioma de `c`. `cv-copy.en.json` tiene la misma forma
 * que el español, así que su `professionalSummaryEs` es el resumen del sitio ya
 * traducido; la lógica es la misma.
 */
export const getSiteSummary = getSummaryEs;

const LAUNCH_IN_PERIOD = /\blaunch\b/i;

/** CV en pantalla: orden del JSON (más reciente primero), sin filas tipo launch en `period`, máximo `limit`. */
export function getCvExperienceForPrint(experience: CvCopy["experience"], limit = 4): CvCopy["experience"] {
  return experience.filter((e) => !LAUNCH_IN_PERIOD.test(e.period)).slice(0, limit);
}

/* --- Experiencia segmentada (§17, §18) ------------------------------------ */

/** Empleos. Se muestran bajo "Professional Experience". */
export function getEmployment(c: CvCopy = cv): CvExperienceItem[] {
  return c.experience.filter((e) => (e.kind ?? "employment") === "employment");
}

/**
 * Producto propio e I+D. Bloque separado para que no parezca un segundo empleo
 * permanente ni una experiencia freelance ambigua.
 */
export function getIndependent(c: CvCopy = cv): CvExperienceItem[] {
  return c.experience.filter((e) => e.kind === "independent");
}

/** Roles con peso: se renderizan completos, con highlights. */
export function getMajorRoles(c: CvCopy = cv): CvExperienceItem[] {
  return getEmployment(c).filter((e) => (e.weight ?? "standard") !== "earlier");
}

/** Roles antiguos: se compactan en una línea cada uno. */
export function getEarlierRoles(c: CvCopy = cv): CvExperienceItem[] {
  return getEmployment(c).filter((e) => e.weight === "earlier");
}
