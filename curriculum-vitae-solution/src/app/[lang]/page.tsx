import Link from "next/link";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { PageMotion } from "@/providers/page-motion";
import { HeroHome } from "@/components/hero-home";
import { AudienceRoutes } from "@/components/audience-routes";
import { FlagshipCases } from "@/components/flagship-cases";
import { CareerProgression } from "@/components/career-progression";
import { FinalCta } from "@/components/final-cta";
import { PostCard } from "@/components/blog/post-card";
import { Testimonials } from "@/components/testimonials";
import { CareerStats } from "@/components/career-stats";
import { getCv, getSiteSummary } from "@/lib/cv";
import { assertLocale, getDictionary, localizePath } from "@/lib/i18n";
import { getFlagshipProjects } from "@/lib/projects";
import { getAllPosts } from "@/lib/blog";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";

/**
 * Home (§8).
 *
 * El orden responde a una secuencia de preguntas, no a un inventario de
 * secciones: quién es → qué ha entregado → qué busco yo aquí → qué ha construido
 * → de dónde viene → qué escribe → cómo se contrata.
 */
type Props = { params: Promise<{ lang: string }> };

// Metadatos: los del layout, que ya son los de la home (canonical, hreflang y Open Graph por idioma).

export default async function HomePage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang);
  const c = getCv(lang);
  const flagship = getFlagshipProjects(c);
  const latestPosts = getAllPosts(lang).slice(0, 2);
  // Los tres servicios de cabecera; el resto vive en /services.
  const topServices = c.services.slice(0, 3);
  const gateways = c.tools.find((t) => t.category === "Payment gateways")?.items ?? [];

  return (
    <PageMotion>
      <HeroHome data={c} />

      <CareerStats cv={c} lang={lang} />

      <AudienceRoutes routes={c.audienceRoutes} />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>{t.home.featuredEyebrow}</Eyebrow>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              {t.home.featuredBody}
            </p>
          </div>
          <TextLink href={localizePath(lang, "/projects")} arrow>
            {t.home.viewAll}
          </TextLink>
        </div>
        <div className="mt-10">
          <FlagshipCases projects={flagship} lang={lang} />
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <Eyebrow>{t.home.fintechEyebrow}</Eyebrow>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                {t.home.fintechTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--muted)]">
                {t.home.fintechP1}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
                {t.home.fintechP2}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={localizePath(lang, "/projects/checkout-riesgo-aplazo")}
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  {t.home.bnplCase}
                </Link>
                <Link
                  href={localizePath(lang, "/services")}
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  {t.home.fintechServices}
                </Link>
              </div>
            </div>

            {/* Siete pasarelas en una rejilla par deja una celda huérfana que se lee
                como un hueco. La última ocupa la fila entera en su lugar. */}
            <ul className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-3 lg:grid-cols-2">
              {gateways.map((g, i) => (
                <li
                  key={g}
                  className={`bg-[var(--bg)] px-4 py-5 text-center font-[family-name:var(--font-display)] text-sm font-bold text-[var(--muted)] ${
                    i === gateways.length - 1 && gateways.length % 2 === 1
                      ? "col-span-2 sm:col-span-1 lg:col-span-2"
                      : ""
                  }`}
                >
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>


      <CareerProgression stages={c.careerProgression} lang={lang} />

      <section className="mx-auto max-w-6xl space-y-10 border-t border-[var(--border)] px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>{t.home.writingEyebrow}</Eyebrow>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">{t.home.writingTitle}</h2>
          </div>
          <TextLink href={localizePath(lang, "/blog")} arrow>
            {t.home.viewAllPosts}
          </TextLink>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {latestPosts.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>

      <section className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>{t.home.servicesEyebrow}</Eyebrow>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                {t.home.servicesTitle}
              </h2>
            </div>
            <TextLink href={localizePath(lang, "/services")} arrow>
              {t.home.servicesAll}
            </TextLink>
          </div>
          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {topServices.map((s) => (
              <li
                key={s.id}
                className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--accent)]/40"
              >
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">{s.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">{s.description}</p>
                <ClarityTrackedLink
                  clarityEventOnClick="service_cta_clicked"
                  href={localizePath(lang, `/request-service?service=${encodeURIComponent(s.id)}`)}
                  className="mt-5 inline-flex w-fit text-sm font-semibold text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline"
                >
                  {t.home.request} <span aria-hidden>&nbsp;→</span>
                </ClarityTrackedLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <Eyebrow>{t.home.aboutEyebrow}</Eyebrow>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
              {t.home.aboutTitle}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg">{getSiteSummary(c)}</p>
            <TextLink href={localizePath(lang, "/about")} className="mt-6 inline-flex" arrow>
              {t.home.aboutLink}
            </TextLink>
          </div>
        </div>
      </section>

      <Testimonials items={c.testimonials} lang={lang} />

      <FinalCta cta={c.finalCta} bookingUrl={c.header.bookingUrl} />
    </PageMotion>
  );
}
