import type { Metadata } from "next";
import Link from "next/link";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { PageMotion } from "@/providers/page-motion";
import { ServicePackCard } from "@/components/service-pack-card";
import { getCv } from "@/lib/cv";
import { getAllProjects } from "@/lib/projects";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "AI Product Engineering, Product Engineering / MVP, mobile, fintech y automatización. Cada servicio enlazado a un caso real. Precios orientativos sujetos a cotización.",
  alternates: { canonical: "/services" },
};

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
export default function ServicesPage() {
  const c = getCv();
  const packIds = new Set(c.servicePacks.map((p) => p.requestServiceId));
  const cases = new Map(getAllProjects(c).map((p) => [p.slug, p]));
  const core = c.services.filter((s) => !packIds.has(s.id));

  return (
    <PageMotion>
      <div className="border-b border-[var(--border)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Eyebrow>Oferta</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Servicios
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            Trabajo donde el producto es difícil: AI en producción, transacciones, sistemas
            móviles y complejidad operativa. Cada servicio enlaza al caso que lo respalda.
          </p>
          {c.header.bookingUrl && (
            <ClarityTrackedAnchor
              clarityEventOnClick="services_booking_clicked"
              href={c.header.bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
            >
              Agendar 30 min para cerrar el rango
            </ClarityTrackedAnchor>
          )}
          <dl className="mt-10 grid gap-6 border-t border-[var(--border)] pt-10 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Modalidad</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--fg)]">Proyecto cerrado o retainer acotado</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Comunicación</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--fg)]">Async + sesiones cortas de alineación</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Stack habitual</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--fg)]">Next.js, React Native, Node, n8n/Make</dd>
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
                        <Eyebrow size="sm" weight="bold" tone="muted">El problema</Eyebrow>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{s.problem}</p>
                      </div>
                    )}

                    {s.whatIDo && (
                      <div className="mt-5">
                        <Eyebrow size="sm" weight="bold" tone="muted">Qué hago</Eyebrow>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{s.whatIDo}</p>
                      </div>
                    )}

                    <div className="mt-5">
                      <Eyebrow size="sm" weight="bold" tone="muted">Entregables</Eyebrow>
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
                        <Eyebrow size="sm" weight="bold" tone="muted">Plazo típico</Eyebrow>
                        <p className="mt-1.5 text-sm font-medium">{s.timeline}</p>
                      </div>
                    )}
                    {s.priceHint && (
                      <div>
                        <Eyebrow size="sm" weight="bold" tone="muted">Desde</Eyebrow>
                        <p className="mt-1.5 text-sm font-bold text-[var(--accent-ink)]">{s.priceHint}</p>
                      </div>
                    )}
                    {proof && (
                      <div>
                        <Eyebrow size="sm" weight="bold" tone="muted">Caso relacionado</Eyebrow>
                        <Link
                          href={`/projects/${proof.slug}`}
                          className="mt-1.5 inline-flex text-sm font-semibold underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline"
                        >
                          {proof.title} <span aria-hidden>&nbsp;→</span>
                        </Link>
                      </div>
                    )}
                    <ClarityTrackedLink
                      clarityEventOnClick="service_cta_clicked"
                      href={`/request-service?service=${encodeURIComponent(s.id)}&ref=services`}
                      className="mt-auto inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
                    >
                      Solicitar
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
                Packs con precio de entrada
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
                Alcance acotado y rango cerrado en la llamada. Cada CTA abre el formulario con
                el servicio ya seleccionado.
              </p>
            </div>
            <Link href="/request-service" className="text-sm font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline">
              Formulario sin pack →
            </Link>
          </div>

          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {c.servicePacks.map((pack) => (
              <li key={pack.requestServiceId} className="min-h-0">
                <ServicePackCard pack={pack} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PageMotion>
  );
}
