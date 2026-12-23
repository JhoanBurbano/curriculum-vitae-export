import type { Metadata } from "next";
import Link from "next/link";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { PageMotion } from "@/providers/page-motion";
import { ServicePackCard } from "@/components/service-pack-card";
import { getCv } from "@/lib/cv";
import { getAllProjects } from "@/lib/projects";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assertLocale, getDictionary, localizePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).services;
  return pageMetadata(lang, "/services", { title: t.metaTitle, description: t.metaDescription });
}

/**
 * Servicios (§21).
 *
 * El orden es el del plan: AI Product Engineering primero, web tradicional al
 * final. Lo que abre la página decide qué tipo de cliente se queda, y una landing
 * de USD 2k como primera impresión filtra hacia abajo exactamente al comprador
 * que no se busca.
 *
 * Cada servicio sigue la plantilla problema → qué hago → entregables → plazo →
 * rango → caso → CTA, y enlaza a evidencia. Un servicio sin caso que lo respalde
 * es un claim sin prueba (§42).
 */
export default async function ServicesPage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).services;
  const c = getCv(lang);
  const packIds = new Set(c.servicePacks.map((p) => p.requestServiceId));
  const cases = new Map(getAllProjects(c).map((p) => [p.slug, p]));
  const core = c.services.filter((s) => !packIds.has(s.id));

  return (
    <PageMotion>
      <div className="border-b border-[var(--border)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            {t.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            {t.intro}
          </p>
          {c.header.bookingUrl && (
            <ClarityTrackedAnchor
              clarityEventOnClick="services_booking_clicked"
              href={c.header.bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
            >
              {t.booking}
            </ClarityTrackedAnchor>
          )}
          <dl className="mt-10 grid gap-6 border-t border-[var(--border)] pt-10 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{t.modality}</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--fg)]">{t.modalityValue}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{t.communication}</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--fg)]">{t.communicationValue}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{t.stack}</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--fg)]">{t.stackValue}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <ol className="space-y-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)]">
          {core.map((s, i) => {
            const proof = s.caseStudySlug ? cases.get(s.caseStudySlug) : undefined;
            return (
              <li key={s.id} className="bg-[var(--bg)] p-6 sm:p-9">
                <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
                  <div className="min-w-0">
                    <span className="font-[family-name:var(--font-display)] text-xs font-bold tabular-nums text-[var(--muted)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl">
                      {s.title}
                    </h2>
                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--muted)]">{s.description}</p>

                    {s.problem && (
                      <div className="mt-7">
                        <Eyebrow size="sm" weight="bold" tone="muted">{t.problem}</Eyebrow>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{s.problem}</p>
                      </div>
                    )}

                    {s.whatIDo && (
                      <div className="mt-5">
                        <Eyebrow size="sm" weight="bold" tone="muted">{t.whatIDo}</Eyebrow>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{s.whatIDo}</p>
                      </div>
                    )}

                    <div className="mt-5">
                      <Eyebrow size="sm" weight="bold" tone="muted">{t.deliverables}</Eyebrow>
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {s.deliverables.map((dv) => (
                          <li
                            key={dv}
                            className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--fg)]"
                          >
                            {dv}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <aside className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    {s.timeline && (
                      <div>
                        <Eyebrow size="sm" weight="bold" tone="muted">{t.timeline}</Eyebrow>
                        <p className="mt-1.5 text-sm font-medium">{s.timeline}</p>
                      </div>
                    )}
                    {s.priceHint && (
                      <div>
                        <Eyebrow size="sm" weight="bold" tone="muted">{t.from}</Eyebrow>
                        <p className="mt-1.5 text-sm font-bold text-[var(--accent-ink)]">{s.priceHint}</p>
                      </div>
                    )}
                    {proof && (
                      <div>
                        <Eyebrow size="sm" weight="bold" tone="muted">{t.relatedCase}</Eyebrow>
                        <Link
                          href={localizePath(lang, `/projects/${proof.slug}`)}
                          className="mt-1.5 inline-flex text-sm font-semibold underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline"
                        >
                          {proof.title} <span aria-hidden>&nbsp;→</span>
                        </Link>
                      </div>
                    )}
                    <ClarityTrackedLink
                      clarityEventOnClick="service_cta_clicked"
                      href={localizePath(lang, `/request-service?service=${encodeURIComponent(s.id)}&ref=services`)}
                      className="mt-auto inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
                    >
                      {t.request}
                    </ClarityTrackedLink>
                  </aside>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-20 border-t border-[var(--border)] pt-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                {t.packsTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
                {t.packsBody}
              </p>
            </div>
            <Link href={localizePath(lang, "/request-service")} className="text-sm font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline">
              {t.noPack}
            </Link>
          </div>

          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {c.servicePacks.map((pack) => (
              <li key={pack.requestServiceId} className="min-h-0">
                <ServicePackCard pack={pack} lang={lang} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PageMotion>
  );
}
