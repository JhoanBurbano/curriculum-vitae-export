import type { MetadataRoute } from "next";
import { getCv, getSiteUrl } from "@/lib/cv";
import { getProjectSlugs } from "@/lib/projects";
import { getAllPosts } from "@/lib/blog";
import { locales, localizePath } from "@/lib/i18n";

/**
 * Cada página aparece una vez por idioma, con sus alternativas `hreflang`.
 *
 * `lastModified` solo donde hay una fecha real (los posts). Antes todas las
 * páginas declaraban la fecha del build, así que cada deploy le decía a Google
 * que todo había cambiado y la señal dejaba de valer. Sin fecha conocida, mejor
 * no declarar ninguna.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const c = getCv();
  const base = getSiteUrl();
  const url = (lang: (typeof locales)[number], path: string) => `${base}${localizePath(lang, path)}`;

  type Page = Omit<MetadataRoute.Sitemap[number], "url" | "alternates"> & { path: string };

  const staticPaths = ["/", "/projects", "/experience", "/about", "/blog", "/services", "/request-service", "/cv", "/privacy"];
  const pages: Page[] = [
    ...staticPaths.map((p) => ({
      path: p,
      changeFrequency: (p === "/" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: p === "/" ? 1 : 0.7,
    })),
    ...getProjectSlugs(c).map((slug) => ({
      path: `/projects/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...getAllPosts().map((p) => ({
      path: `/blog/${p.slug}`,
      lastModified: new Date(`${p.updated ?? p.date}T12:00:00Z`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];

  return pages.flatMap(({ path, ...rest }) =>
    locales.map((lang) => ({
      url: url(lang, path),
      ...rest,
      alternates: {
        languages: { es: url("es", path), en: url("en", path), "x-default": url("es", path) },
      },
    })),
  );
}
