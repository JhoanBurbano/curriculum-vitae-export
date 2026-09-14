import type { CareerStage } from "@/types/cv";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * Progresión de carrera (§16).
 *
 * El objetivo es que "AI Product Engineer" se lea como la evolución natural de
 * ocho años y no como una etiqueta adoptada el año pasado. Una lista de once
 * empleos no comunica eso: comunica cantidad. Seis etapas sí.
 */
export function CareerProgression({ stages }: { stages?: CareerStage[] }) {
  if (!stages?.length) return null;

  return (
    <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Eyebrow>Progresión</Eyebrow>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
          Cómo se llega hasta aquí
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Ocho años en los que cada etapa se apoya en la anterior. La AI es la capa más
          reciente, no el punto de partida.
        </p>

        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
          {stages.map((s, i) => {
            const isLast = i === stages.length - 1;
            return (
              <li
                key={s.title}
                className={`flex flex-col bg-[var(--bg)] p-6 ${isLast ? "bg-[var(--accent)]/[0.07]" : ""}`}
              >
                <span
                  className={`font-[family-name:var(--font-display)] text-xs font-bold tabular-nums ${
                    isLast ? "text-[var(--accent-ink)]" : "text-[var(--muted)]"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3
                  className={`mt-2 font-[family-name:var(--font-display)] text-lg font-bold leading-tight ${
                    isLast ? "text-[var(--accent-ink)]" : ""
                  }`}
                >
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{s.detail}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
