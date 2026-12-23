import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import type { ServicePack } from "@/types/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getDictionary, localizePath, type Locale } from "@/lib/i18n";

export function RequestServiceAside({ packs, lang }: { packs: ServicePack[]; lang: Locale }) {
  const t = getDictionary(lang).aside;
  return (
    <aside className="flex flex-col gap-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
      <div>
        <Eyebrow>{t.howItWorks}</Eyebrow>
        <ol className="mt-4 space-y-4 text-sm text-[var(--muted)]">
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--accent-fg)]">1</span>
            <span>
              <strong className="text-[var(--fg)]">{t.step1Strong}</strong>
              {t.step1}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-xs font-bold text-[var(--fg)]">2</span>
            <span>
              <strong className="text-[var(--fg)]">{t.step2Strong}</strong>
              {t.step2}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-xs font-bold text-[var(--fg)]">3</span>
            <span>
              <strong className="text-[var(--fg)]">{t.step3Strong}</strong>
              {t.step3Before}{" "}
              <strong className="text-[var(--fg)]">{t.step3Time}</strong>
              {t.step3After}
            </span>
          </li>
        </ol>
      </div>
      <div className="border-t border-[var(--border)] pt-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{t.quickPacks}</p>
        <ul className="mt-3 space-y-2">
          {packs.map((p) => (
            <li key={p.requestServiceId}>
              <ClarityTrackedLink
                href={localizePath(lang, `/request-service?service=${encodeURIComponent(p.requestServiceId)}`)}
                clarityEventOnClick={`aside_pack_link_${p.requestServiceId.replace(/[^a-zA-Z0-9_-]/g, "_")}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm font-medium transition hover:border-[var(--accent)]/50 hover:text-[var(--accent-ink)]"
              >
                <span className="line-clamp-1">{p.title}</span>
                <span aria-hidden className="text-[var(--muted)]">
                  →
                </span>
              </ClarityTrackedLink>
            </li>
          ))}
        </ul>
      </div>
      <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 p-4 text-xs leading-relaxed text-[var(--muted)]">
        {t.disclaimer}
      </p>
      <ClarityTrackedLink
        href={localizePath(lang, "/services")}
        clarityEventOnClick="aside_back_to_services"
        className="text-center text-sm font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline"
      >
        {t.backToServices}
      </ClarityTrackedLink>
    </aside>
  );
}
