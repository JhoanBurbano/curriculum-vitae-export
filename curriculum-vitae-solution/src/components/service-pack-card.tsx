import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import type { ServicePack } from "@/types/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { fmt, getDictionary, localizePath, type Locale } from "@/lib/i18n";

/** Tarjeta compacta de pack (grid en /services) */
export function ServicePackCard({
  pack,
  lang,
  hidePriceNote = false,
}: {
  pack: ServicePack;
  lang: Locale;
  /** La nota de precio ya se muestra una vez a nivel de sección. */
  hidePriceNote?: boolean;
}) {
  const t = getDictionary(lang).pack;
  const href = localizePath(lang, `/request-service?service=${encodeURIComponent(pack.requestServiceId)}&ref=services_pack`);
  const cta = pack.ctaLabel ?? t.defaultCta;
  const previewIncludes = pack.includes.slice(0, 4);
  const more = pack.includes.length > 4 ? pack.includes.length - 4 : 0;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)] shadow-pack">
      <div className="border-b border-[var(--border)] bg-[var(--bg)]/50 px-5 py-4">
        {pack.badge && (
          <Eyebrow as="span" size="sm" weight="bold">{pack.badge}</Eyebrow>
        )}
        <h2 className={`font-[family-name:var(--font-display)] text-xl font-bold leading-tight tracking-tight ${pack.badge ? "mt-2" : ""}`}>{pack.title}</h2>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">{pack.description}</p>
      </div>
      <div className="flex flex-1 flex-col gap-4 px-5 py-4">
        <ul className="space-y-2">
          {previewIncludes.map((line) => (
            <li key={line} className="flex gap-2 text-xs leading-snug text-[var(--fg)]">
              <span className="shrink-0 text-[var(--accent-ink)]" aria-hidden>
                ✓
              </span>
              <span>{line}</span>
            </li>
          ))}
          {more > 0 && <li className="text-xs italic text-[var(--muted)]">{fmt(t.moreItems, { n: more })}</li>}
        </ul>
        <div className="mt-auto space-y-2 border-t border-[var(--border)] pt-4">
          <Eyebrow size="sm" tone="muted" tracking="label">{t.from}</Eyebrow>
          <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--accent-ink)]">{pack.startingPrice}</p>
          {pack.priceNote && !hidePriceNote && <p className="text-xs leading-snug text-[var(--muted)]">{pack.priceNote}</p>}
        </div>
        <div className="rounded-lg border border-[var(--warning-border)] bg-[var(--warning-bg)] p-3">
          <Eyebrow size="sm" tone="warning" tracking="label">{t.quote}</Eyebrow>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{pack.disclaimer}</p>
        </div>
        <ClarityTrackedLink
          href={href}
          clarityEventOnClick="pack_cta_clicked"
          clarityTags={{ service_id: pack.requestServiceId }}
          legacyEvent={`pack_cta_${pack.requestServiceId.replace(/[^a-zA-Z0-9_-]/g, "_")}`}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--accent)] py-3 text-center text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
        >
          {cta}
        </ClarityTrackedLink>
      </div>
    </article>
  );
}
