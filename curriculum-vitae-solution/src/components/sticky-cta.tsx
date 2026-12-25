"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics/clarity";

/**
 * CTA fijo inferior en móvil (auditoría 2026-12, producto A4 / P2 #23).
 *
 * En móvil el "Hablemos" vive dentro del menú, y un caso mide ~6.000 px. La
 * barra aparece tras el primer pantallazo y se esconde cuando el CTA final de
 * la página (`hideWhenVisibleId`) ya está en pantalla, para no duplicarlo.
 * Desde `md` no se pinta: el nav ya muestra el CTA.
 */
export function StickyCta({
  href,
  label,
  surface,
  bookingHref,
  bookingLabel,
  hideWhenVisibleId,
}: {
  href: string;
  label: string;
  /** Etiqueta `cta_surface` del evento (p. ej. `case`, `services`). */
  surface: string;
  bookingHref?: string;
  bookingLabel?: string;
  hideWhenVisibleId?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [endVisible, setEndVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!hideWhenVisibleId || typeof IntersectionObserver === "undefined") return;
    const el = document.getElementById(hideWhenVisibleId);
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setEndVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [hideWhenVisibleId]);

  const visible = scrolled && !endVisible;

  return (
    <div
      aria-hidden={!visible}
      className={`no-print fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--bg)]/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-transform duration-350 ease-out-expo motion-reduce:transition-none md:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="flex items-center gap-2">
        <Link
          href={href}
          tabIndex={visible ? 0 : -1}
          onClick={() => trackEvent("sticky_cta_clicked", { cta_surface: surface })}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)]"
        >
          {label}
        </Link>
        {bookingHref && bookingLabel && (
          <a
            href={bookingHref}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={visible ? 0 : -1}
            onClick={() => trackEvent("booking_clicked", { booking_surface: "sticky" })}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] px-4 text-sm font-semibold"
          >
            {bookingLabel}
          </a>
        )}
      </div>
    </div>
  );
}
