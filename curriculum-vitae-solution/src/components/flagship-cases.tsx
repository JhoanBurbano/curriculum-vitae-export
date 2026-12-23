import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import type { ProjectWithKind } from "@/lib/projects";
import { Eyebrow } from "@/components/ui/eyebrow";
import { CaseImageFrame } from "@/components/case-image";
import { formatPeriod } from "@/lib/format";
import { getDictionary, localizePath, type Locale } from "@/lib/i18n";

/**
 * Casos flagship en la home (§8, §24).
 *
 * Cada uno ocupa una fila completa en lugar de una card de rejilla: el plan pide
 * que un visitante entienda ~70 % de la historia recorriendo la página en 20-30
 * segundos, y para eso el caso tiene que poder decir problema y decisión, no solo
 * título y tagline.
 *
 * Los cuatro tier 1 —el sistema multi-agente, Cheaf, Academy Manager y Fintru—
 * son exactamente las cuatro afirmaciones del posicionamiento: AI aplicada,
 * mobile en producción, SaaS de dominio y producto fintech. La evidencia va en el
 * mismo orden que el claim.
 */
export function FlagshipCases({ projects, lang }: { projects: ProjectWithKind[]; lang: Locale }) {
  if (!projects.length) return null;
  const t = getDictionary(lang);

  return (
    <ol className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {projects.map((p, i) => (
        <li key={p.slug}>
          <ClarityTrackedLink
            href={localizePath(lang, `/projects/${p.slug}`)}
            clarityEventOnClick={`project_opened_${p.slug}`}
            className={`group grid gap-4 py-8 transition sm:gap-8 sm:py-10 ${p.cover ? "sm:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_360px]" : "sm:grid-cols-[auto_1fr]"}`}
          >
            <span className="font-[family-name:var(--font-display)] text-sm font-bold tabular-nums text-[var(--muted)] sm:pt-1">
              {String(i + 1).padStart(2, "0")}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Eyebrow size="sm" tracking="label">
                  {p.category ?? p.kind}
                </Eyebrow>
                {p.highlight && (
                  <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-eyebrow font-bold uppercase tracking-label text-[var(--accent-ink)]">
                    {p.highlight}
                  </span>
                )}
                <span className="text-xs text-[var(--muted)]">{formatPeriod(p.year, lang)}</span>
              </div>

              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight tracking-tight transition group-hover:text-[var(--accent-ink)] sm:text-3xl">
                {p.title}
              </h3>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--muted)]">{p.description}</p>

              {p.problem && (
                <p className="mt-4 max-w-2xl border-l-2 border-[var(--border)] pl-4 text-sm leading-relaxed text-[var(--muted)]">
                  {p.problem}
                </p>
              )}

              <ul className="mt-5 flex flex-wrap gap-1.5">
                {p.stack.slice(0, 5).map((s) => (
                  <li
                    key={s}
                    className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]"
                  >
                    {s}
                  </li>
                ))}
              </ul>

              <span className="mt-5 inline-flex text-sm font-semibold text-[var(--fg)] underline-offset-4 transition group-hover:text-[var(--accent-ink)] group-hover:underline">
                {t.flagship.viewCase} <span aria-hidden>&nbsp;→</span>
              </span>
            </div>

            {p.cover && (
              <CaseImageFrame
                variant="cover"
                transitionName={`cover-${p.slug}`}
                image={p.cover}
                sizes="(min-width: 1024px) 360px, 100vw"
                className="hidden self-center rounded-2xl border border-[var(--border)] lg:block"
              />
            )}
          </ClarityTrackedLink>
        </li>
      ))}
    </ol>
  );
}
