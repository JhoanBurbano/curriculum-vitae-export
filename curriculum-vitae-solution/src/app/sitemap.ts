import type { MetadataRoute } from "next";
import { getCv, getSiteUrl } from "@/lib/cv";
import { getProjectSlugs } from "@/lib/projects";
import { getAllPosts } from "@/lib/blog";

/**
 * `lastModified` solo donde hay una fecha real (los posts). Antes todas las
 * páginas declaraban la fecha del build, así que cada deploy le decía a Google
 * que todo había cambiado y la señal dejaba de valer. Sin fecha conocida, mejor
 * no declarar ninguna.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const c = getCv();
  const base = getSiteUrl();
  const staticPaths = ["", "/projects", "/experience", "/about", "/blog", "/services", "/request-service", "/cv"];
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p || "/"}`,
    changeFrequency: p === "" ? "weekly" : "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
  const projectEntries: MetadataRoute.Sitemap = getProjectSlugs(c).map((slug) => ({
    url: `${base}/projects/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  const postEntries: MetadataRoute.Sitemap = getAllPosts().map((p) => ({
    url: `${base}/blog/${p.slug}`,
    lastModified: new Date(`${p.updated ?? p.date}T12:00:00Z`),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...staticEntries, ...projectEntries, ...postEntries];
}
