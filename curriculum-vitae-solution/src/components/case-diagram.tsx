import type { CaseDiagram } from "@/types/cv";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * Diagrama de un caso: arquitectura, dominio o flujo de producto.
 *
 * Se dibuja con nodos reales en flex, no con ASCII en un `<pre>`. El plan pide
 * revisar los diagramas en móvil (§39) y un bloque preformateado de 60 columnas
 * obliga a scroll horizontal en un teléfono, que es desde donde llega la mayoría
 * del tráfico de LinkedIn. Aquí los niveles se apilan y los nodos de un mismo
 * nivel envuelven.
 *
 * Un nivel de un nodo dibuja una cadena; uno de varios, un fan-out. Con esa sola
 * forma se cubren el orquestador del caso multi-agente, el modelo de dominio de
 * Academy Manager y la cadena Caucana → Academy Manager.
 */
export function CaseDiagramView({ diagram }: { diagram: CaseDiagram }) {
  return (
    <figure className="my-2">
      <Eyebrow size="sm" weight="bold" as="figcaption">
        {diagram.title}
      </Eyebrow>

      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
        <ol className="flex flex-col items-stretch gap-0">
          {diagram.levels.map((level, i) => (
            <li key={i} className="flex flex-col items-center">
              <div className="flex w-full flex-wrap justify-center gap-3">
                {level.nodes.map((n) => (
                  <div
                    key={n.label}
                    className="min-w-0 flex-1 basis-48 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-center"
                  >
                    <p className="font-[family-name:var(--font-display)] text-sm font-bold leading-tight text-[var(--fg)]">
                      {n.label}
                    </p>
                    {n.note && <p className="mt-1.5 text-xs leading-snug text-[var(--muted)]">{n.note}</p>}
                  </div>
                ))}
              </div>

              {/* Conector. `aria-hidden` porque la lista ordenada ya comunica la
                  secuencia a un lector de pantalla; la flecha es decorativa. */}
              {i < diagram.levels.length - 1 && (
                <span
                  aria-hidden
                  className="my-2 h-5 w-px bg-gradient-to-b from-[var(--accent)]/60 to-[var(--border)]"
                />
              )}
            </li>
          ))}
        </ol>
      </div>

      {diagram.caption && (
        <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{diagram.caption}</p>
      )}
    </figure>
  );
}
