import type { Metadata } from "next";
import Link from "next/link";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { PageMotion } from "@/providers/page-motion";
import { CareerProgression } from "@/components/career-progression";
import { getCv, getSiteSummary } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assertLocale, getDictionary, localizePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).about;
  return pageMetadata(lang, "/about", { title: t.metaTitle, description: t.metaDescription });
}

/**
 * About (§30) + Taekwon-Do como diferenciador (§31).
 *
 * No es una biografía genérica: son seis pilares que un equipo o un founder
 * necesita antes de decidir. Y el Taekwon-Do no aparece como afición al final,
 * sino como lo que explica de dónde salen Caucana, Academy Manager y Boolgool.
 */
export default async function AboutPage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).about;
  const c = getCv(lang);
  const about = c.about;

  return (
    <PageMotion>
      <div className="border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            {c.header.role ?? "AI Product Engineer"}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {getSiteSummary(c)}
          </p>
          {about?.intro && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{about.intro}</p>
          )}
        </div>
      </div>

      {about?.pillars && about.pillars.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] md:grid-cols-2">
            {about.pillars.map((p) => (
              <li key={p.title} className="flex flex-col bg-[var(--bg)] p-6 sm:p-8">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--accent-ink)]">
                  {p.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {about?.domainNote && (
        <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-3xl">
              <Eyebrow>{t.domainEyebrow}</Eyebrow>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                {t.domainTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg">{about.domainNote}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={localizePath(lang, "/projects/caucana-taekwondo")}
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Caucana
                </Link>
                <Link
                  href={localizePath(lang, "/projects/academy-manager")}
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Academy Manager
                </Link>
                <Link
                  href={localizePath(lang, "/projects/boolgool")}
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Boolgool
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <CareerProgression stages={c.careerProgression} lang={lang} />

      <section className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-16">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">{t.nextTitle}</h2>
            <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
              {t.nextBody}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={localizePath(lang, "/cv")}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
            >
              {t.viewCv}
            </Link>
            <Link
              href={localizePath(lang, "/experience")}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
            >
              {t.experience}
            </Link>
            <ClarityTrackedLink
              clarityEventOnClick="about_cta_clicked"
              href={localizePath(lang, "/request-service?ref=about")}
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:brightness-110"
            >
              {t.talk}
            </ClarityTrackedLink>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
