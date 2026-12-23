import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import raw from "@/data/cv-copy.json";
import rawEn from "@/data/cv-copy.en.json";
import { validateCv } from "@/lib/content/cv-schema";
import { getAllPosts } from "@/lib/blog";

const inPublic = (p: string) => existsSync(join(process.cwd(), "public", p));

describe("cv-copy.json", () => {
  it("tiene la forma esperada y todas sus referencias existen", () => {
    expect(validateCv(raw, inPublic)).toEqual([]);
  });

  it("detecta un caso roto y una imagen que no existe", () => {
    const broken = structuredClone(raw) as typeof raw & { services: Array<{ caseStudySlug?: string }> };
    broken.services[0].caseStudySlug = "no-existe";
    (broken.projects.web[0] as Record<string, unknown>).cover = {
      src: "/projects/fantasma.webp",
      alt: "nada",
      width: 10,
      height: 10,
    };
    const issues = validateCv(broken, inPublic);
    expect(issues.some((i) => i.includes("no-existe"))).toBe(true);
    expect(issues.some((i) => i.includes("fantasma"))).toBe(true);
  });
});

describe("blog", () => {
  it("cada post tiene slug único y fecha ISO", () => {
    const posts = getAllPosts();
    expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length);
    for (const p of posts) expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("contenido en inglés", () => {
  it("cv-copy.en.json tiene la misma forma y referencias válidas", () => {
    expect(validateCv(rawEn, inPublic)).toEqual([]);
  });

  it("los servicios y proyectos usan los mismos ids que el español", () => {
    expect(rawEn.services.map((s) => s.id)).toEqual(raw.services.map((s) => s.id));
    const slugs = (c: typeof raw) => [...c.projects.web, ...c.projects.mobile].map((p) => p.slug).sort();
    expect(slugs(rawEn as typeof raw)).toEqual(slugs(raw));
  });

  it("cada post existe en los dos idiomas con el mismo slug", () => {
    const es = getAllPosts("es").map((p) => p.slug).sort();
    const en = getAllPosts("en").map((p) => p.slug).sort();
    expect(en).toEqual(es);
  });
});
