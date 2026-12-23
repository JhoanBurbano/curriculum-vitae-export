import type { Metadata } from "next";
import { getCv } from "@/lib/cv";
import { localeAlternates, localizePath, ogLocales, type Locale } from "@/lib/i18n";

/**
 * Metadatos de una página localizada: canonical + `hreflang` y su propio
 * Open Graph. Antes las páginas estáticas heredaban el Open Graph de la home, así
 * que un link a /services se compartía con el título y la descripción del inicio.
 *
 * `openGraph` de una página sustituye entero al del layout, por eso se repiten
 * `siteName` y `locale`.
 */
export function pageMetadata(
  lang: Locale,
  path: string,
  {
    title,
    description,
    type = "website",
    extra,
  }: {
    title: string;
    description: string;
    type?: "website" | "article";
    extra?: Partial<NonNullable<Metadata["openGraph"]>> & Record<string, unknown>;
  },
): Metadata {
  const brand = getCv(lang).header.brand ?? "jsburbano";
  const url = localizePath(lang, path);
  return {
    title,
    description,
    alternates: localeAlternates(lang, path),
    openGraph: {
      type,
      locale: ogLocales[lang],
      siteName: brand,
      url,
      title: `${title} · ${brand}`,
      description,
      ...extra,
    } as Metadata["openGraph"],
  };
}
