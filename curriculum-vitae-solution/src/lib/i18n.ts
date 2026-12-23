import { notFound } from "next/navigation";
import { es, type Dictionary } from "@/i18n/es";
import { en } from "@/i18n/en";

/**
 * Idiomas del sitio.
 *
 * El español es el canónico y vive sin prefijo (`/services`); el inglés vive bajo
 * `/en` (`/en/services`). Internamente todas las páginas cuelgan de `app/[lang]`:
 * `src/proxy.ts` reescribe las rutas sin prefijo a `/es/...` y redirige `/es/...`
 * a la URL sin prefijo, así que `/es` nunca aparece en una URL pública.
 */
export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export type { Dictionary };

/** `og:locale` por idioma. */
export const ogLocales: Record<Locale, string> = { es: "es_CO", en: "en_US" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Valida el segmento `[lang]`: cualquier otro valor es un 404. */
export function assertLocale(value: string): Locale {
  if (!isLocale(value)) notFound();
  return value;
}

const dictionaries: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

/**
 * Ruta pública de `path` en `locale`. `path` empieza por `/` y puede llevar
 * query o hash: `localizePath("en", "/request-service?service=x")` →
 * `/en/request-service?service=x`; `localizePath("en", "/")` → `/en`.
 */
export function localizePath(locale: Locale, path: string): string {
  if (locale === defaultLocale) return path;
  if (path === "/" || path === "") return `/${locale}`;
  if (path.startsWith("/?") || path.startsWith("/#")) return `/${locale}${path.slice(1)}`;
  return `/${locale}${path}`;
}

/**
 * Como `localizePath`, pero para enlaces que llegan de los datos (`cv-copy*.json`):
 * solo localiza rutas internas de página. Externos, `mailto:` y archivos
 * (`/jhoan-burbano-cv.pdf`) se quedan como están.
 */
export function localizeHref(locale: Locale, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const pathOnly = href.split(/[?#]/)[0];
  if (/\.[a-z0-9]+$/i.test(pathOnly)) return href;
  return localizePath(locale, href);
}

/**
 * Separa el idioma de un pathname público o interno:
 * `/en/services` → en + `/services`; `/services` o `/es/services` → es + `/services`.
 * Acepta la forma interna `/es/...` porque en el prerender `usePathname` devuelve
 * la ruta reescrita, y en el cliente la pública.
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  for (const l of locales) {
    if (pathname === `/${l}`) return { locale: l, path: "/" };
    if (pathname.startsWith(`/${l}/`)) return { locale: l, path: pathname.slice(l.length + 1) };
  }
  return { locale: defaultLocale, path: pathname || "/" };
}

/** Sustituye `{clave}` en un texto del diccionario. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/**
 * `alternates` de una página: canonical en su idioma y `hreflang` para ambos.
 * `x-default` apunta al español, que es la versión canónica del sitio.
 */
export function localeAlternates(locale: Locale, path: string) {
  return {
    canonical: localizePath(locale, path),
    languages: {
      es: localizePath("es", path),
      en: localizePath("en", path),
      "x-default": localizePath("es", path),
    },
  };
}
