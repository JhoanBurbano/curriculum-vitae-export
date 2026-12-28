"use client";

import { useEffect, useSyncExternalStore } from "react";
import { clarityEvent } from "@/lib/analytics/clarity";
import { isSoundEnabled, playSound, setSoundEnabled, subscribeSound, type UiSound } from "@/lib/sound";
import { IconButton } from "@/components/ui/icon-button";
import { useDictionary } from "@/providers/locale-provider";

const INTERACTIVE = 'a[href], button, summary, [role="button"], [role="tab"], label, select';

/**
 * Sonido de clic para todo el sitio, con un solo listener.
 *
 * Cualquier enlace o botón suena con `tap`. Un elemento puede pedir otro sonido
 * con `data-sound="open"` (o cualquier `UiSound`), o ninguno con
 * `data-sound="none"` cuando suena por su cuenta (tema, FAQ, formularios).
 */
export function UiSounds() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      if (!target || target.closest('[aria-disabled="true"], :disabled')) return;
      const requested = target.closest("[data-sound]")?.getAttribute("data-sound");
      if (requested === "none") return;
      playSound((requested as UiSound | null) ?? "tap");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

/** Botón del nav para silenciar o activar los sonidos. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const t = useDictionary().nav;
  // En el servidor se asume "activado"; el cliente corrige si estaban silenciados.
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => true);

  return (
    <IconButton
      label={enabled ? t.soundOff : t.soundOn}
      title={enabled ? t.soundOff : t.soundOn}
      aria-pressed={!enabled}
      data-sound="none"
      className={className}
      onClick={() => {
        const next = !enabled;
        setSoundEnabled(next);
        if (next) playSound("toggle-on", { force: true });
        clarityEvent(next ? "sound_enabled" : "sound_muted");
      }}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {enabled ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </>
        ) : (
          <path d="m16 9 5 6m0-6-5 6" />
        )}
      </svg>
    </IconButton>
  );
}
