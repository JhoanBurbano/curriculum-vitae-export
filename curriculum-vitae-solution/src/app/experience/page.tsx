import type { Metadata } from "next";
import Link from "next/link";
import { PageMotion } from "@/providers/page-motion";
import { EarlierExperience, ExperienceTimeline } from "@/components/experience-timeline";
import { CareerProgression } from "@/components/career-progression";
import { SkillsMatrix } from "@/components/skills-matrix";
import { getCv, getEarlierRoles, getIndependent, getMajorRoles } from "@/lib/cv";
import { getAllProjects } from "@/lib/projects";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = {
  title: "Experiencia",
  description:
    "Ocho años de fundamentos de ingeniería a AI Product Engineering: fintech, mobile en producción y liderazgo técnico, más los productos propios.",
  alternates: { canonical: "/experience" },
};

/** Productos propios que respaldan el bloque de I+D (§18). */
const INDEPENDENT_CASE_SLUGS = ["multi-agent-product-system", "academy-manager", "fintru", "boolgool"];

export default function ExperiencePage() {
  const c = getCv();
  const major = getMajorRoles(c);
  const earlier = getEarlierRoles(c);
  const independent = getIndependent(c);
  const independentCases = getAllProjects(c).filter((p) => INDEPENDENT_CASE_SLUGS.includes(p.slug));

  return (
    <PageMotion>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <Eyebrow>Trayectoria</Eyebrow>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">
          Experiencia
        </h1>
        <p className="mt-4 max-w-2xl text-[var(--muted)]">
          Ocho años en los que cada etapa se apoya en la anterior: fundamentos, fintech,
          delivery senior, liderazgo y, encima de todo eso, AI aplicada a producto.
        </p>
        <Link
          href="/cv"
          className="mt-6 inline-flex rounded-full border border-[var(--accent)]/40 px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
        >
          Ver el CV completo
        </Link>
      </div>

      <CareerProgression stages={c.careerProgression} />

      {/* §18 — Bloque 1: empleo. */}
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Eyebrow>01</Eyebrow>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
          Last Professional Experience
        </h2>
        <div className="mt-12">
          <ExperienceTimeline experience={major} />
        </div>

        {earlier.length > 0 && (
          <div className="mx-auto mt-14 max-w-3xl">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">Earlier experience</h3>
            <p className="mt-2 mb-5 text-sm text-[var(--muted)]">
              Los años de fundamentos. Están aquí porque explican la base, no porque compitan
              por atención con lo de arriba.
            </p>
            <EarlierExperience experience={earlier} />
          </div>
        )}
      </div>

      {/* §18 — Bloque 2: producto propio e I+D. Separado para que no se lea como un
          segundo empleo permanente ni como freelance ambiguo. */}
      {independent.length > 0 && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)]/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <Eyebrow>02</Eyebrow>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
              Independent Products &amp; AI R&amp;D
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              Producto propio: aquí el problema lo elijo yo y las decisiones de producto son
              mías. No es un empleo paralelo.
            </p>
            <div className="mt-12">
              <ExperienceTimeline experience={independent} />
            </div>

            {independentCases.length > 0 && (
              <ul className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-2">
                {independentCases.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/projects/${p.slug}`}
                      className="group block h-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 transition hover:border-[var(--accent)]/50"
                    >
                      <Eyebrow size="sm" tracking="label">
                        {p.category ?? p.kind}
                      </Eyebrow>
                      <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold group-hover:text-[var(--accent-ink)]">
                        {p.title}
                      </p>
                      <p className="mt-2 line-clamp-3 text-sm text-[var(--muted)]">{p.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="border-t border-[var(--border)] pt-16">
          <Eyebrow>03</Eyebrow>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
            Capacidades
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Primero lo que sé hacer; las herramientas concretas van debajo. «Agent
            orchestration» sobrevive a un cambio de proveedor, «Windsurf» no.
          </p>
          <div className="mt-10">
            <SkillsMatrix coreSkills={c.coreSkills} tools={c.tools} />
          </div>
          <div className="mt-14">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">Soft skills</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {c.softSkills.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--muted)]"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PageMotion>
  );
}
