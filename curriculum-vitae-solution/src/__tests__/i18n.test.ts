import { describe, expect, it } from "vitest";
import { getDictionary, localeAlternates, localizeHref, localizePath, splitLocale } from "@/lib/i18n";
import { es } from "@/i18n/es";
import { en } from "@/i18n/en";
import { formatPostDate } from "@/lib/blog-format";
import { formatPeriod } from "@/lib/format";

/** Todas las rutas de claves hoja de un diccionario. */
function keys(o: unknown, prefix = ""): string[] {
  if (typeof o !== "object" || o === null || Array.isArray(o)) return [prefix];
  return Object.entries(o).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

describe("i18n", () => {
  it("localizePath: español sin prefijo, inglés bajo /en", () => {
    expect(localizePath("es", "/services")).toBe("/services");
    expect(localizePath("en", "/services")).toBe("/en/services");
    expect(localizePath("en", "/")).toBe("/en");
    expect(localizePath("en", "/request-service?service=x")).toBe("/en/request-service?service=x");
  });

  it("localizeHref deja intactos externos y archivos", () => {
    expect(localizeHref("en", "https://linkedin.com/in/x")).toBe("https://linkedin.com/in/x");
    expect(localizeHref("en", "/jhoan-burbano-cv.pdf")).toBe("/jhoan-burbano-cv.pdf");
    expect(localizeHref("en", "/cv")).toBe("/en/cv");
  });

  it("splitLocale acepta la ruta pública y la interna", () => {
    expect(splitLocale("/en/projects/x")).toEqual({ locale: "en", path: "/projects/x" });
    expect(splitLocale("/es/projects/x")).toEqual({ locale: "es", path: "/projects/x" });
    expect(splitLocale("/projects/x")).toEqual({ locale: "es", path: "/projects/x" });
    expect(splitLocale("/en")).toEqual({ locale: "en", path: "/" });
  });

  it("alternates: canonical por idioma y x-default en español", () => {
    expect(localeAlternates("en", "/blog")).toEqual({
      canonical: "/en/blog",
      languages: { es: "/blog", en: "/en/blog", "x-default": "/blog" },
    });
  });

  it("el diccionario inglés tiene exactamente las claves del español", () => {
    expect(keys(en).sort()).toEqual(keys(es).sort());
    expect(getDictionary("en").nav.cta).not.toBe(getDictionary("es").nav.cta);
  });

  it("fechas y periodos según idioma", () => {
    expect(formatPostDate("2026-08-04", "es")).toBe("4 ago 2026");
    expect(formatPostDate("2026-08-04", "en")).toBe("Aug 4, 2026");
    expect(formatPeriod("2024 - Present", "es")).toBe("2024 — Actualidad");
    expect(formatPeriod("2024 - Present", "en")).toBe("2024 — Present");
  });
});
