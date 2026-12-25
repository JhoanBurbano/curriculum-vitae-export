"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { clarityEvent, claritySetTag } from "@/lib/analytics/clarity";

export type DemoLang = "es" | "en";

/**
 * Medición común de las demos (embudo "demo" en Clarity):
 *   demo_<id>_viewed   → la demo entra en pantalla (lo dispara la página)
 *   demo_<id>_started  → primera interacción, una vez por visita a la página
 *   demo_<id>_<accion> → hitos propios de cada demo
 * Además etiqueta la sesión con `demo_used=<id>` para segmentar en Clarity
 * "quienes probaron una demo" contra "quienes no".
 */
export function useDemoTracking(id: string) {
  const started = useRef(false);
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    clarityEvent(`demo_${id}_started`);
    claritySetTag("demo_used", id);
  }, [id]);
  const track = useCallback(
    (action: string) => {
      start();
      clarityEvent(`demo_${id}_${action}`);
    },
    [id, start],
  );
  return { start, track };
}

/** Marco de una demo: barra de "app" con su nombre y un aviso honesto de simulación. */
export function DemoFrame({
  title,
  note,
  children,
  toolbar,
}: {
  title: string;
  note: string;
  children: ReactNode;
  toolbar?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-form)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
        <div className="flex items-center gap-2">
          <span aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
          </span>
          <span className="text-sm font-semibold">{title}</span>
        </div>
        {toolbar}
      </div>
      <div className="p-4 sm:p-6">{children}</div>
      <p className="border-t border-[var(--border)] px-4 py-2.5 text-xs text-[var(--muted)]">{note}</p>
    </div>
  );
}

/** Interruptor accesible (role="switch"). */
export function DemoSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold transition hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
    >
      <span
        aria-hidden
        className={`relative h-4 w-7 rounded-full transition ${checked ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}
      >
        <span
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-[var(--fg)] transition-[left] duration-250 ease-out-expo ${checked ? "left-3.5" : "left-0.5"}`}
        />
      </span>
      {label}
    </button>
  );
}

export const demoButton =
  "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-40";
export const demoPrimary = `${demoButton} bg-[var(--accent)] text-[var(--accent-fg)] hover:brightness-110`;
export const demoSecondary = `${demoButton} border border-[var(--border)] hover:border-[var(--accent)]`;
