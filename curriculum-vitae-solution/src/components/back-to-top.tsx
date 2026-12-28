"use client";

import { useEffect, useState } from "react";
import { clarityEvent } from "@/lib/analytics/clarity";
import { useDictionary } from "@/providers/locale-provider";

/**
 * FAB "volver arriba". Aparece después del primer pantallazo y sube al inicio
 * (suave salvo que la persona pida menos movimiento: lo decide `scroll-behavior`
 * en globals.css). En móvil va más arriba para no tapar la barra fija de CTA.
 */
export function BackToTop() {
  const t = useDictionary().nav;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={t.backToTop}
      title={t.backToTop}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      data-sound="rise"
      onClick={() => {
        clarityEvent("back_to_top_clicked");
        window.scrollTo({ top: 0 });
      }}
      className={`back-to-top no-print fixed bottom-24 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] ring-1 ring-black/10 outline-none transition duration-250 ease-out-expo hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] motion-reduce:transition-none md:bottom-8 md:right-8 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
