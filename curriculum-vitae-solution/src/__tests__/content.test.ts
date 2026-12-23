import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import raw from "@/data/cv-copy.json";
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
