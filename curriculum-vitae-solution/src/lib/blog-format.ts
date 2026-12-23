import type { BlogPost } from "@/types/blog";
import type { Locale } from "@/lib/i18n";

/**
 * Utilidades de presentación de posts sin dependencia de los datos: las usan
 * componentes cliente (cards) y no deben arrastrar todos los posts al bundle.
 */

const WORDS_PER_MINUTE = 220;

/** Minutos de lectura estimados a partir del cuerpo real, no de un número a mano. */
export function getReadingMinutes(post: BlogPost): number {
  let words = post.summary.split(/\s+/).length + post.takeaway.split(/\s+/).length;
  for (const b of post.body) {
    if (b.kind === "ul" || b.kind === "ol") words += b.items.join(" ").split(/\s+/).length;
    else if (b.kind === "code") words += b.code.split(/\s+/).length;
    else if (b.kind === "callout") words += `${b.title} ${b.text}`.split(/\s+/).length;
    else if (b.kind === "table") words += [...b.head, ...b.rows.flat()].join(" ").split(/\s+/).length;
    else words += b.text.split(/\s+/).length;
  }
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

const MONTHS: Record<Locale, string[]> = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/**
 * Fecha legible, formateada a mano y no con `toLocaleDateString`: las cards se
 * renderizan en un componente cliente y un formateador dependiente de locale o
 * zona horaria produciría un texto distinto en servidor y en cliente, que es
 * exactamente cómo se rompe la hidratación.
 */
export function formatPostDate(iso: string, lang: Locale = "es"): string {
  const [y, m, d] = iso.split("-");
  const month = MONTHS[lang][Number(m) - 1];
  return lang === "en" ? `${month} ${Number(d)}, ${y}` : `${Number(d)} ${month} ${y}`;
}
