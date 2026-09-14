"use client";

import Link from "next/link";
import type { CvCopy } from "@/types/cv";
import { clarityEvent } from "@/lib/analytics/clarity";

/**
 * Cierre de la home (§36).
 *
 * El cierre anterior ("¿Tienes un proyecto?" → Servicios / Solicitar) hablaba de
 * catálogo. Este nombra el tipo de problema que vale la pena traerme, que es lo
 * que cualifica al que escribe.
 */
export function FinalCta({ cta }: { cta?: CvCopy["finalCta"] }) {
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
              href={cta.primary.href}
              onClick={() => clarityEvent("final_cta_primary_clicked")}
              className="inline-flex rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
            >
              {cta.primary.label}
            </Link>
            <Link
              href={cta.secondary.href}
              onClick={() => clarityEvent("final_cta_secondary_clicked")}
              className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-6 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              {cta.secondary.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
