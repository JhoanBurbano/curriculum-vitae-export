import Link from "next/link";
import type { CvExperienceItem } from "@/types/cv";
import { formatPeriod } from "@/lib/format";
import { getDictionary, localizePath, type Locale } from "@/lib/i18n";
import { getCv } from "@/lib/cv";
import { getProjectBySlug } from "@/lib/projects";

/**
 * Timeline de experiencia (§17).
 *
 * Los roles con peso se renderizan completos, con highlights y AI leverage; los
 * antiguos se compactan en `EarlierExperience`. Una lista de once entradas del
 * mismo tamaño demuestra cantidad, no progresión — y entierra Cheaf y Aplazo
 * entre prácticas de bootcamp.
 */
export function ExperienceTimeline({ experience, lang }: { experience: CvExperienceItem[]; lang: Locale }) {
  const t = getDictionary(lang).experience;
  const c = getCv(lang);
  return (
    <ol className="relative mx-auto max-w-3xl border-l border-[var(--border)] pl-8">
      {experience.map((job, i) => (
        <li key={`${job.company}-${job.period}`} className="mb-12 last:mb-0">
          <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--bg)]" />
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-ink)]">{formatPeriod(job.period, lang)}</p>
          <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold">{job.role}</h3>
          <p className="text-sm font-medium text-[var(--muted)]">{job.company}</p>
          {job.progression && job.progression.length > 1 && (
            <ol aria-label={t.progression} className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)]">
              {job.progression.map((step, k) => (
                <li key={step.role} className="flex items-center gap-2">
                  {k > 0 && <span aria-hidden>→</span>}
                  <span className={k === job.progression!.length - 1 ? "font-semibold text-[var(--fg)]" : undefined}>{step.role}</span>
                  <span className="opacity-70">{formatPeriod(step.period, lang)}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{job.description}</p>

          {job.highlights && job.highlights.length > 0 && (
            <ul className="mt-4 space-y-2">
              {job.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-sm leading-relaxed text-[var(--muted)]">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}

          {/* §15: el AI leverage se declara también cuando es "ninguno". Conservar
              "N/A en este período" en Aplazo demuestra que la AI es una capa sobre
              ingeniería sólida, no una reescritura retroactiva de la carrera. */}
          {job.aiLeverage && (
            <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">
              <span className="font-semibold uppercase tracking-field text-[var(--muted)]">{t.aiLeverage}</span>{" "}
              {job.aiLeverage}
            </p>
          )}

          {job.caseStudySlug && (
            <Link
              href={localizePath(lang, `/projects/${job.caseStudySlug}`)}
              className="mt-4 inline-flex text-sm font-semibold text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline"
            >
              {t.viewCase} <span aria-hidden>&nbsp;→</span>
            </Link>
          )}

          {job.relatedCaseSlugs && job.relatedCaseSlugs.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-field text-[var(--muted)]">{t.relatedCases}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {job.relatedCaseSlugs.map((slug) => {
                  const p = getProjectBySlug(c, slug);
                  if (!p) return null;
                  return (
                    <li key={slug}>
                      <Link
                        href={localizePath(lang, `/projects/${slug}`)}
                        className="inline-flex rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                      >
                        {p.title.replace(/^Cheaf — /, "")}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {i < experience.length - 1 && (
            <div className="mt-8 h-px w-full bg-gradient-to-r from-[var(--border)] to-transparent" />
          )}
        </li>
      ))}
    </ol>
  );
}

/**
 * Experiencia anterior compactada (§17).
 *
 * Sigue estando —quitarla dejaría un hueco de años sin explicar—, pero ocupa una
 * línea cada una en lugar de un bloque.
 */
export function EarlierExperience({ experience, lang }: { experience: CvExperienceItem[]; lang: Locale }) {
  if (!experience.length) return null;

  return (
    <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {experience.map((job) => (
        <li key={`${job.company}-${job.period}`} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6">
          <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] sm:w-32">
            {formatPeriod(job.period, lang)}
          </span>
          <span className="flex-1">
            <span className="font-[family-name:var(--font-display)] text-base font-bold">{job.role}</span>
            <span className="text-sm text-[var(--muted)]"> · {job.company}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
