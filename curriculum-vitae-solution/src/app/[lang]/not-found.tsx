import type { Metadata } from "next";
import { lang as rootLang } from "next/root-params";
import { NotFoundContent } from "@/components/not-found-content";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";

/** `not-found` no recibe `params`: el idioma sale del segmento raíz `[lang]`. */
async function currentLocale(): Promise<Locale> {
  const value = await rootLang();
  return isLocale(value) ? value : "es";
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await currentLocale();
  return { title: getDictionary(lang).notFound.metaTitle, robots: { index: false, follow: true } };
}

/**
 * 404 de un `notFound()` lanzado dentro de `[lang]`. Las URLs que no coinciden con
 * ninguna ruta (incluidos slugs inexistentes, por `dynamicParams = false`) las
 * sirve `app/global-not-found.tsx`.
 */
export default async function NotFound() {
  return <NotFoundContent lang={await currentLocale()} />;
}
