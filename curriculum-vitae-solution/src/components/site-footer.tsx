import Link from "next/link";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { getCv, getSiteUrl } from "@/lib/cv";
import { bookingHref } from "@/lib/booking";
import { ConsentReopenButton } from "@/components/consent-reopen-button";
import { getDictionary, localizePath, type Locale } from "@/lib/i18n";

/**
 * Footer.
 *
 * Auditoría 2026-12 (producto A1 / P2 #19): quien llega al final no tenía
 * contacto directo. Ahora lleva correo y la agenda (Cal.com), sin el enlace "Portfolio"
 * (abría este mismo sitio en otra pestaña), y cada enlace tiene 44 px de área
 * táctil.
 */
export function SiteFooter({ lang }: { lang: Locale }) {
  const c = getCv(lang);
  const t = getDictionary(lang);
  const site = new URL(getSiteUrl()).hostname.replace(/^www\./, "");
  const external = c.footerLinks.filter((f) => !f.url.includes(site));
  const email = c.header.contactLinks.find((l) => l.url.startsWith("mailto:"));
  const link = "inline-flex min-h-11 items-center text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline";

  return (
    <footer className="no-print mt-auto border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-bold">
            {c.header.brand ?? "jsburbano"}
            <span className="font-medium text-[var(--muted)]"> · {c.header.nameLine1.charAt(0)}{c.header.nameLine1.slice(1).toLowerCase()} {c.header.nameLine2.charAt(0)}{c.header.nameLine2.slice(1).toLowerCase()}</span>
          </p>
          <p className="mt-1 max-w-md text-sm text-[var(--muted)]">{c.header.promise ?? c.header.subtitle}</p>
        </div>

        <div>
          <p className="text-eyebrow font-bold uppercase tracking-label text-[var(--muted)]">{t.footer.contact}</p>
          <ul className="mt-1 text-sm">
            {email && (
              <li>
                <ClarityTrackedAnchor href={email.url} clarityEventOnClick="footer_email_clicked" className={link}>
                  {email.label}
                </ClarityTrackedAnchor>
              </li>
            )}
            {c.header.bookingUrl && (
              <li>
                <ClarityTrackedAnchor
                  href={bookingHref(c.header.bookingUrl, "footer")}
                  target="_blank"
                  rel="noopener noreferrer"
                  clarityEventOnClick="booking_clicked"
                  clarityTags={{ booking_surface: "footer" }}
                  legacyEvent="footer_booking_clicked"
                  className={link}
                >
                  {t.footer.booking} <span aria-hidden>&nbsp;↗</span>
                </ClarityTrackedAnchor>
              </li>
            )}
          </ul>
        </div>

        <div>
          <p className="text-eyebrow font-bold uppercase tracking-label text-[var(--muted)]">{t.footer.links}</p>
          <ul className="mt-1 flex flex-wrap gap-x-5 text-sm md:flex-col md:gap-x-0">
            {/* El CV vive aquí, no en el nav: sigue accesible sin competir con la oferta. */}
            <li>
              <Link href={localizePath(lang, "/cv")} className={link}>
                {t.footer.cv}
              </Link>
            </li>
            {external.map((f) => (
              <li key={f.url}>
                <ClarityTrackedLink
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  clarityEventOnClick={`${f.label.replace(/\s+/g, "_").toLowerCase()}_clicked`}
                  className={link}
                >
                  {f.label}
                </ClarityTrackedLink>
              </li>
            ))}
            <li>
              <Link href={localizePath(lang, "/privacy")} className={link}>
                {t.footer.privacy}
              </Link>
            </li>
            <li>
              <ConsentReopenButton className={`${link} cursor-pointer`} />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
