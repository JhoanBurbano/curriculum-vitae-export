"use client";

import Link from "next/link";
import type { Consent } from "@/lib/analytics/clarity";
import { localizePath } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/providers/locale-provider";

/**
 * Aviso de analítica. Dos botones con el mismo peso visual: rechazar tiene que
 * costar lo mismo que aceptar (GDPR, Ley 1581 de Colombia).
 *
 * Auditoría 2026-12 (producto A4): en móvil tapaba casi el 40 % del primer
 * viewport, justo cuando llega el tráfico de LinkedIn. Ahora es una barra
 * compacta: texto en dos líneas y botones en fila, en la esquina en escritorio.
 */
export function ConsentBanner({ onChoose }: { onChoose: (v: Consent) => void }) {
  const t = useDictionary();
  const locale = useLocale();
  const button =
    "inline-flex min-h-10 items-center rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-semibold transition hover:border-[var(--accent)]";
  return (
    <div
      role="dialog"
      data-consent-banner
      aria-live="polite"
      aria-label={t.consent.ariaLabel}
      className="no-print fixed inset-x-2 bottom-2 z-50 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-3 shadow-form backdrop-blur-md sm:inset-x-auto sm:bottom-4 sm:right-4 sm:max-w-sm sm:p-4"
    >
      <p className="text-xs leading-relaxed text-[var(--fg)] sm:text-sm">
        {t.consent.text}{" "}
        <Link href={localizePath(locale, "/privacy")} className="text-[var(--muted)] underline underline-offset-4 hover:text-[var(--fg)]">
          {t.consent.privacy}
        </Link>
      </p>
      <div className="mt-2.5 flex items-center gap-2">
        <button type="button" onClick={() => onChoose("granted")} className={button}>
          {t.consent.accept}
        </button>
        <button type="button" onClick={() => onChoose("denied")} className={button}>
          {t.consent.reject}
        </button>
      </div>
    </div>
  );
}
