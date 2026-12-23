"use client";

import { useDictionary } from "@/providers/locale-provider";

/**
 * Campo trampa para bots (ver `lib/server/guard.ts`).
 *
 * Fuera de pantalla en vez de `display:none`, que algunos bots saben saltarse;
 * `aria-hidden` y `tabIndex=-1` lo sacan de lectores de pantalla y del teclado,
 * y `autoComplete="off"` evita que el navegador lo autocomplete.
 */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useDictionary();
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor="website">{t.form.honeypot}</label>
      <input
        id="website"
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
