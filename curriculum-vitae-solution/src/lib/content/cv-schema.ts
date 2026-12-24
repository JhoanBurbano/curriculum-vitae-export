import { z } from "zod";

/**
 * Esquema de `cv-copy.json`.
 *
 * El JSON se importa con un cast (`raw as CvCopy`): TypeScript no comprueba la
 * forma de un JSON, así que un campo mal escrito o un slug roto llegaban a
 * producción sin aviso. Este esquema valida la estructura que el sitio
 * realmente usa y, sobre todo, la **integridad referencial**: que cada
 * `caseStudySlug` exista, que cada pack apunte a un servicio real y que las
 * imágenes estén en `/public`.
 *
 * Se ejecuta en los tests (`npm test`) y antes de cada build (`prebuild`). No
 * se importa en runtime para no meter Zod en el bundle del cliente.
 */

const image = z.object({
  src: z.string().startsWith("/"),
  alt: z.string().min(3),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const project = z.looseObject({
  slug: z.string().regex(/^[a-z0-9-]+$/, "slug en kebab-case"),
  title: z.string().min(2),
  description: z.string().min(10),
  detailParagraphs: z.array(z.string()),
  stack: z.array(z.string()).min(1),
  year: z.string(),
  webUrl: z.url().optional(),
  appUrl: z.url().optional(),
  repoUrl: z.url().optional(),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  impact: z.array(z.object({ value: z.string().min(1), label: z.string().min(2) })).optional(),
  cover: image.optional(),
  gallery: z.array(image).optional(),
  outcomes: z.array(z.string()).optional(),
});

const service = z.looseObject({
  id: z.string().min(1),
  title: z.string().min(2),
  description: z.string().min(10),
  deliverables: z.array(z.string()),
  caseStudySlug: z.string().optional(),
});

export const cvSchema = z.looseObject({
  seo: z.object({
    title: z.string().min(5),
    description: z.string().min(50).max(300),
    siteUrl: z.url(),
    locale: z.string(),
    keywords: z.array(z.string()),
  }),
  header: z.looseObject({
    nameLine1: z.string(),
    nameLine2: z.string(),
    subtitle: z.string(),
    image: z.string().startsWith("/"),
    contactLinks: z.array(z.object({ label: z.string(), url: z.string() })),
  }),
  professionalSummary: z.string().min(20),
  experience: z.array(
    z.looseObject({
      role: z.string(),
      company: z.string(),
      period: z.string(),
      description: z.string(),
      caseStudySlug: z.string().optional(),
      relatedCaseSlugs: z.array(z.string()).optional(),
      progression: z.array(z.object({ role: z.string().min(2), period: z.string().min(4) })).optional(),
    }),
  ),
  projects: z.object({ web: z.array(project), mobile: z.array(project) }),
  services: z.array(service).min(1),
  servicePacks: z.array(z.looseObject({ title: z.string(), requestServiceId: z.string() })),
  testimonials: z
    .array(z.object({ quote: z.string().min(10), author: z.string(), role: z.string(), url: z.url().optional() }))
    .optional(),
  footerLinks: z.array(z.object({ label: z.string(), url: z.string() })),
  faq: z
    .array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), question: z.string().min(5), answer: z.string().min(10) }))
    .optional(),
});

export type CvIssue = string;

/**
 * Valida forma + referencias. Devuelve la lista de problemas (vacía = OK).
 * `fileExists` se inyecta para poder probarlo sin disco.
 */
export function validateCv(raw: unknown, fileExists: (publicPath: string) => boolean): CvIssue[] {
  const parsed = cvSchema.safeParse(raw);
  if (!parsed.success) {
    return parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
  }
  const cv = parsed.data;
  const issues: CvIssue[] = [];
  const all = [...cv.projects.web, ...cv.projects.mobile];
  const slugs = new Set<string>();

  for (const p of all) {
    if (slugs.has(p.slug)) issues.push(`projects: slug duplicado "${p.slug}"`);
    slugs.add(p.slug);
    for (const img of [p.cover, ...(p.gallery ?? [])]) {
      if (img && !fileExists(img.src)) issues.push(`projects.${p.slug}: no existe public${img.src}`);
    }
  }

  const serviceIds = new Set(cv.services.map((s) => s.id));
  for (const s of cv.services) {
    if (s.caseStudySlug && !slugs.has(s.caseStudySlug)) issues.push(`services.${s.id}: caso inexistente "${s.caseStudySlug}"`);
  }
  for (const e of cv.experience) {
    if (e.caseStudySlug && !slugs.has(e.caseStudySlug)) issues.push(`experience.${e.company}: caso inexistente "${e.caseStudySlug}"`);
    for (const slug of e.relatedCaseSlugs ?? []) {
      if (!slugs.has(slug)) issues.push(`experience.${e.company}: caso relacionado inexistente "${slug}"`);
    }
  }
  for (const pack of cv.servicePacks) {
    if (!serviceIds.has(pack.requestServiceId)) issues.push(`servicePacks.${pack.title}: servicio inexistente "${pack.requestServiceId}"`);
  }
  if (!fileExists(cv.header.image)) issues.push(`header.image: no existe public${cv.header.image}`);

  return issues;
}
