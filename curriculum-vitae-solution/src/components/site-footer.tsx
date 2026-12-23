import Link from "next/link";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { getCv } from "@/lib/cv";
import { ConsentReopenButton } from "@/components/consent-reopen-button";

export function SiteFooter() {
  const c = getCv();
  return (
    <footer className="no-print mt-auto border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-bold">
            {c.header.brand ?? "jsburbano"}
            <span className="font-medium text-[var(--muted)]"> · {c.header.nameLine1.charAt(0)}{c.header.nameLine1.slice(1).toLowerCase()} {c.header.nameLine2.charAt(0)}{c.header.nameLine2.slice(1).toLowerCase()}</span>
          </p>
          <p className="mt-1 max-w-md text-sm text-[var(--muted)]">{c.header.promise ?? c.header.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {/* El CV vive aquí, no en el nav: sigue accesible sin competir con la oferta. */}
          <Link href="/cv" className="text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline">
            CV
          </Link>
          {c.footerLinks.map((f) => (
            <ClarityTrackedLink
              key={f.url}
              href={f.url}
              target="_blank"
              rel="noreferrer"
              clarityEventOnClick={`${f.label.replace(/\s+/g, "_").toLowerCase()}_clicked`}
              className="text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline"
            >
              {f.label}
            </ClarityTrackedLink>
          ))}
          <ConsentReopenButton className="text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline" />
        </div>
      </div>
    </footer>
  );
}
