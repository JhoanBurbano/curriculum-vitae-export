"use client";

import Link from "next/link";
import type { AudienceRoute } from "@/types/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { clarityEvent } from "@/lib/analytics/clarity";
import { localizeHref } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/providers/locale-provider";

/**
 * Dos rutas de conversión (§6).
 *
 * El sitio mezclaba búsqueda de empleo, consultoría y producto propio en los
 * mismos CTAs, así que cada audiencia descontaba la señal de la otra: un CTO
 * leía "vendo packs" y un founder leía "busco empleo". Separarlas deja que cada
 * visitante siga su camino sin tener que interpretar el del otro — y es lo que
 * permite devolver el CV al primer plano sin que compita con la oferta comercial.
 */
export function AudienceRoutes({ routes }: { routes?: AudienceRoute[] }) {
  const locale = useLocale();
  const t = useDictionary().audience;
  if (!routes?.length) return null;

  return (
    <section className="border-b border-[var(--border)]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
          {t.title}
        </h2>

        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {routes.map((r) => (
            <li
              key={r.id}
              className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--accent)]/40 sm:p-8"
            >
              <Eyebrow size="sm" tone="muted" tracking="label">
                {r.eyebrow}
              </Eyebrow>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
                {r.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">{r.description}</p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {r.links.map((l) =>
                  l.external ? (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => clarityEvent(`route_${r.id}_${slug(l.label)}`)}
                        className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--fg)]"
                      >
                        {l.label}
                      </a>
                    </li>
                  ) : (
                    <li key={l.href}>
                      <Link
                        href={localizeHref(locale, l.href)}
                        onClick={() => clarityEvent(`route_${r.id}_${slug(l.label)}`)}
                        className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--fg)]"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>

              {r.ctaExternal ? (
                <a
                  href={r.ctaHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => clarityEvent(r.id === "hire" ? "route_hire_cta" : "calendar_clicked")}
                  className="mt-7 inline-flex w-fit rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
                >
                  {r.ctaLabel}
                </a>
              ) : (
                <Link
                  href={localizeHref(locale, r.ctaHref)}
                  onClick={() => clarityEvent(`route_${r.id}_cta`)}
                  className="mt-7 inline-flex w-fit rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
                >
                  {r.ctaLabel}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function slug(label: string): string {
  return label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}
