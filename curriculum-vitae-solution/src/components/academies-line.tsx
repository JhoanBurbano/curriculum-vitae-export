import Link from "next/link";
import type { ProjectWithKind } from "@/lib/projects";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * La vertical de academias como línea de trabajo.
 *
 * No es un servicio más del catálogo: son tres encargos entregados en el mismo
 * dominio —Caucana, Academy Manager y TEAM BLACK— y esa repetición es el
 * argumento. Un proveedor que ya resolvió el mismo problema tres veces llega al
 * cuarto cliente con las decisiones hechas.
 *
 * Va en la home junto a la banda de fintech porque cumplen papeles distintos:
 * fintech explica de dónde vengo, esto explica qué se puede contratar hoy.
 */
export function AcademiesLine({ cases }: { cases: ProjectWithKind[] }) {
  if (!cases.length) return null;

  return (
    <section className="border-t border-[var(--border)]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <Eyebrow>Línea de trabajo</Eyebrow>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
            Marca y landing para academias
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted)]">
            Empezó como un encargo suelto y hoy es una vertical con tres entregas: el sitio
            de una academia de Taekwon-Do, el SaaS que salió de operarla y la marca completa
            de un club de boxeo que abría desde cero.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
            Conozco el dominio de primera mano, así que no hay que explicarme cómo funciona
            una academia: qué pregunta un padre antes de pagar, por qué la mora es invisible
            hasta que duele y dónde se cierra de verdad una inscripción.
          </p>
        </div>

        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] md:grid-cols-3">
          {cases.map((p, i) => (
            <li key={p.slug} className="bg-[var(--bg)]">
              <Link href={`/projects/${p.slug}`} className="group flex h-full flex-col p-6">
                <span className="font-[family-name:var(--font-display)] text-xs font-bold tabular-nums text-[var(--muted)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold leading-tight transition group-hover:text-[var(--accent-ink)]">
                  {p.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">{p.description}</p>
                <span className="mt-5 text-sm font-semibold text-[var(--muted)] underline-offset-4 transition group-hover:text-[var(--accent-ink)] group-hover:underline">
                  Ver el caso <span aria-hidden>&nbsp;→</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/request-service?service=academy-brand-landing"
            className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
          >
            Quiero esto para mi academia
          </Link>
          <Link
            href="/services"
            className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
          >
            Ver alcance y rango
          </Link>
        </div>
      </div>
    </section>
  );
}
