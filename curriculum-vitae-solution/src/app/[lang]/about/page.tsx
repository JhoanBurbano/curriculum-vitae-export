import type { Metadata } from "next";
import Link from "next/link";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { bookingHref } from "@/lib/booking";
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
 *
 * Auditoría 2026-12: el H1 repetía el de la home; ahora dice qué es la página.
 * Se añade lo práctico (dónde, zona horaria, idiomas, cómo se trabaja) y el CTA
 * final va freelance primero: "Hablemos" y la agenda (Cal.com) antes que CV y trayectoria.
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
            {t.title}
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

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20" aria-labelledby="practical-title">
        <h2 id="practical-title" className="font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
          {t.practicalTitle}
        </h2>
        <dl className="mt-6 grid gap-6 border-t border-[var(--border)] pt-6 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{t.location}</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--fg)]">{t.locationValue}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{t.languages}</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--fg)]">{t.languagesValue}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{t.workWith}</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--fg)]">{t.workWithValue}</dd>
          </div>
        </dl>
      </section>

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
          <div className="flex flex-wrap items-center gap-3">
            <ClarityTrackedLink
              clarityEventOnClick="about_cta_clicked"
              clarityTags={{ cta_target: "request" }}
              href={localizePath(lang, "/request-service?ref=about")}
              className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:brightness-110"
            >
              {t.talk}
            </ClarityTrackedLink>
            {c.header.bookingUrl && (
              <ClarityTrackedAnchor
                href={bookingHref(c.header.bookingUrl, "about")}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick="about_cta_clicked"
                clarityTags={{ cta_target: "booking", booking_surface: "about" }}
                legacyEvent="booking_clicked"
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
              >
                {t.booking}
              </ClarityTrackedAnchor>
            )}
            <ClarityTrackedLink
              clarityEventOnClick="about_cta_clicked"
              clarityTags={{ cta_target: "cv" }}
              href={localizePath(lang, "/cv")}
              className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[var(--muted)] underline-offset-4 hover:text-[var(--fg)] hover:underline"
            >
              {t.viewCv}
            </ClarityTrackedLink>
            <Link
              href={localizePath(lang, "/experience")}
              className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[var(--muted)] underline-offset-4 hover:text-[var(--fg)] hover:underline"
            >
              {t.experience}
            </Link>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
