"use client";

import Link from "next/link";
import type { Consent } from "@/lib/analytics/clarity";
import { useDictionary } from "@/providers/locale-provider";

/**
 * Aviso de analítica. Dos botones con el mismo peso visual: rechazar tiene que
 * costar lo mismo que aceptar (GDPR, Ley 1581 de Colombia).
 */
export function ConsentBanner({ onChoose }: { onChoose: (v: Consent) => void }) {
  const t = useDictionary();
  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t.consent.ariaLabel}
      className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-form sm:inset-x-6 sm:bottom-6"
    >
      <p className="text-sm leading-relaxed text-[var(--fg)]">
        {t.consent.text}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onChoose("granted")}
          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
        >
          {t.consent.accept}
        </button>
        <button
          type="button"
          onClick={() => onChoose("denied")}
          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
        >
          {t.consent.reject}
        </button>
        <Link
          href={t.consent.privacyUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-[var(--muted)] underline underline-offset-4"
        >
          {t.consent.privacy}
        </Link>
      </div>
    </div>
  );
}
