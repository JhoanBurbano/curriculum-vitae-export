"use client";

import Link from "next/link";
import type { CvCopy } from "@/types/cv";
import { clarityEvent, trackEvent } from "@/lib/analytics/clarity";
import { localizeHref } from "@/lib/i18n";
import { bookingHref } from "@/lib/booking";
import { useDictionary, useLocale } from "@/providers/locale-provider";

/**
 * Cierre de la home (§36).
 *
 * El cierre anterior ("¿Tienes un proyecto?" → Servicios / Solicitar) hablaba de
 * catálogo. Este nombra el tipo de problema que vale la pena traerme, que es lo
 * que cualifica al que escribe.
 */
export function FinalCta({
  cta,
  bookingUrl,
  aboutHref,
}: {
  cta?: CvCopy["finalCta"];
  bookingUrl?: string;
  /** Enlace a /about: sustituye al bloque "Quién está detrás" de la home. */
  aboutHref?: string;
}) {
  const locale = useLocale();
  const t = useDictionary().finalCta;
  if (!cta) return null;

  return (
    <section className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            {cta.title}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg">{cta.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={localizeHref(locale, cta.primary.href)}
              onClick={() => clarityEvent("final_cta_primary_clicked")}
              className="inline-flex rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
            >
              {cta.primary.label}
            </Link>
            <Link
              href={localizeHref(locale, cta.secondary.href)}
              onClick={() => clarityEvent("final_cta_secondary_clicked")}
              className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-6 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              {cta.secondary.label}
            </Link>
            {bookingUrl && (
              <a
                href={bookingHref(bookingUrl, "final_cta")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  clarityEvent("final_cta_booking_clicked");
                  trackEvent("booking_clicked", { booking_surface: "final_cta" });
                }}
                className="inline-flex items-center px-2 py-3 text-sm font-semibold text-[var(--fg)] underline decoration-[var(--accent)] underline-offset-4 transition hover:text-[var(--accent-ink)]"
              >
                {t.booking}
              </a>
            )}
          </div>
          {aboutHref && (
            <p className="mt-10 text-sm text-[var(--muted)]">
              {t.aboutLead}{" "}
              <Link href={aboutHref} className="font-semibold text-[var(--fg)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline">
                {t.aboutLink}
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
