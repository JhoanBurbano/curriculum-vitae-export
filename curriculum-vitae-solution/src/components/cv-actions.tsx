"use client";

import { clarityEvent } from "@/lib/analytics/clarity";
import { useDictionary } from "@/providers/locale-provider";

/** Añade `nocache` = timestamp para saltarse la caché del PDF. */
function withNocache(base: string): string {
  const u = new URL(base, window.location.href);
  u.searchParams.set("nocache", String(Date.now()));
  return u.toString();
}

/**
 * Acciones del CV: imprimir y descargar.
 *
 * Antes solo existía la descarga del PDF. Ver el CV ya era posible —la página lo
 * renderiza entero— pero no había forma de llevárselo sin pasar por un blob
 * externo de 2 MB, y el `@media print` de la hoja de estilos estaba escrito y sin
 * usar. Imprimir usa esa hoja y produce el mismo documento sin depender de que el
 * PDF publicado esté al día.
 *
 * El timestamp anti-caché se calcula **en el click**, no en un efecto de montaje.
 * `Date.now()` difiere entre servidor y cliente y en el href habría causado
 * desajuste de hidratación. Resolverlo en el click da además un valor más fresco:
 * uno por descarga en vez de uno por montaje.
 */
export function CvActions({
  pdfBaseUrl,
  otherPdfUrl,
  otherPdfLabel,
}: {
  pdfBaseUrl: string;
  otherPdfUrl?: string;
  otherPdfLabel?: string;
}) {
  const t = useDictionary().cv;
  return (
    <div className="no-print fixed bottom-6 right-6 z-[200] flex flex-wrap items-center justify-end gap-2">
      {otherPdfUrl && otherPdfLabel ? (
        <a
          href={otherPdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          download
          onClick={(e) => {
            clarityEvent("cv_downloaded");
            e.currentTarget.href = withNocache(otherPdfUrl);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--muted)] shadow-lg transition hover:border-[var(--accent)] hover:text-[var(--fg)]"
        >
          {otherPdfLabel}
        </a>
      ) : null}
      <button
        type="button"
        onClick={() => {
          clarityEvent("cv_print_click");
          window.print();
        }}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--fg)] shadow-lg transition hover:border-[var(--accent)]"
      >
        {t.print}
      </button>

      <a
        href={pdfBaseUrl}
        target="_blank"
        rel="noopener noreferrer"
        download
        onClick={(e) => {
          clarityEvent("cv_downloaded");
          // El navegador lee `href` al ejecutar la acción por defecto, que ocurre
          // después de este handler, así que reescribirlo aquí sí surte efecto.
          e.currentTarget.href = withNocache(pdfBaseUrl);
        }}
        className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--accent)] bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-fg)] shadow-[0_0_24px_rgba(204,255,0,0.35)] transition hover:brightness-110"
      >
        {t.download}
      </a>
    </div>
  );
}
