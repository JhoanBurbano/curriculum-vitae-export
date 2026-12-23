"use client";

import Link from "next/link";
import type { Consent } from "@/lib/analytics/clarity";

/**
 * Aviso de analítica. Dos botones con el mismo peso visual: rechazar tiene que
 * costar lo mismo que aceptar (GDPR, Ley 1581 de Colombia).
 */
export function ConsentBanner({ onChoose }: { onChoose: (v: Consent) => void }) {
  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Preferencias de analítica"
      className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-form sm:inset-x-6 sm:bottom-6"
    >
      <p className="text-sm leading-relaxed text-[var(--fg)]">
        Uso Microsoft Clarity para entender cómo se navega el sitio (clics, scroll, grabaciones anónimas). Solo se
        activa si aceptas. Los campos de los formularios se enmascaran.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onChoose("granted")}
          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
        >
          Aceptar
        </button>
        <button
          type="button"
          onClick={() => onChoose("denied")}
          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
        >
          Rechazar
        </button>
        <Link
          href="https://privacy.microsoft.com/es-es/privacystatement"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-[var(--muted)] underline underline-offset-4"
        >
          Privacidad de Microsoft
        </Link>
      </div>
    </div>
  );
}
