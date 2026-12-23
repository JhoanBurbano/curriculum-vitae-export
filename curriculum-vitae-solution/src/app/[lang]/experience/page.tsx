import type { Metadata } from "next";
import Link from "next/link";
import { PageMotion } from "@/providers/page-motion";
import { EarlierExperience, ExperienceTimeline } from "@/components/experience-timeline";
import { CareerProgression } from "@/components/career-progression";
import { SkillsMatrix } from "@/components/skills-matrix";
import { getCv, getEarlierRoles, getIndependent, getMajorRoles } from "@/lib/cv";
import { getAllProjects } from "@/lib/projects";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assertLocale, getDictionary, localizePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).experience;
  return pageMetadata(lang, "/experience", { title: t.metaTitle, description: t.metaDescription });
}

/** Productos propios que respaldan el bloque de I+D (§18). */
const INDEPENDENT_CASE_SLUGS = ["multi-agent-product-system", "academy-manager", "fintru", "boolgool"];

export default async function ExperiencePage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).experience;
  const c = getCv(lang);
  const major = getMajorRoles(c);
  const earlier = getEarlierRoles(c);
  const independent = getIndependent(c);
  const independentCases = getAllProjects(c).filter((p) => INDEPENDENT_CASE_SLUGS.includes(p.slug));

  return (
    <PageMotion>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">
          {t.title}
        </h1>
        <p className="mt-4 max-w-2xl text-[var(--muted)]">
          {t.intro}
        </p>
        <Link
          href={localizePath(lang, "/cv")}
          className="mt-6 inline-flex rounded-full border border-[var(--accent)]/40 px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
        >
          {t.viewCv}
        </Link>
      </div>

      <CareerProgression stages={c.careerProgression} lang={lang} />

      {/* §18 — Bloque 1: empleo. */}
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Eyebrow>01</Eyebrow>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
          {t.lastExperience}
        </h2>
        <div className="mt-12">
          <ExperienceTimeline experience={major} lang={lang} />
        </div>

        {earlier.length > 0 && (
          <div className="mx-auto mt-14 max-w-3xl">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">{t.earlier}</h3>
            <p className="mt-2 mb-5 text-sm text-[var(--muted)]">
              {t.earlierBody}
            </p>
            <EarlierExperience experience={earlier} lang={lang} />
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
              {t.independentTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              {t.independentBody}
            </p>
            <div className="mt-12">
              <ExperienceTimeline experience={independent} lang={lang} />
            </div>

            {independentCases.length > 0 && (
              <ul className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-2">
                {independentCases.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={localizePath(lang, `/projects/${p.slug}`)}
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
            {t.capabilities}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {t.capabilitiesBody}
          </p>
          <div className="mt-10">
            <SkillsMatrix coreSkills={c.coreSkills} tools={c.tools} lang={lang} />
          </div>
          <div className="mt-14">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">{t.softSkills}</h3>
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
