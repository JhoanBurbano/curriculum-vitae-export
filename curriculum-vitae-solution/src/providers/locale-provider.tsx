"use client";

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { defaultLocale, splitLocale, type Dictionary, type Locale } from "@/lib/i18n";

type LocaleContextValue = { locale: Locale; dict: Dictionary };

const LocaleContext = createContext<LocaleContextValue | null>(null);

/**
 * Idioma y diccionario para los componentes cliente.
 *
 * El layout raíz le pasa el diccionario ya resuelto: así al cliente solo viaja el
 * idioma de la página, no los dos.
 */
export function LocaleProvider({ locale, dict, children }: LocaleContextValue & { children: React.ReactNode }) {
  return <LocaleContext.Provider value={{ locale, dict }}>{children}</LocaleContext.Provider>;
}

function useLocaleContext(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale/useDictionary necesitan <LocaleProvider>");
  return ctx;
}

export function useLocale(): Locale {
  return useLocaleContext().locale ?? defaultLocale;
}

export function useDictionary(): Dictionary {
  return useLocaleContext().dict;
}

/**
 * Pathname público sin el prefijo de idioma (`/en/services` → `/services`).
 *
 * En el prerender `usePathname` devuelve la ruta interna reescrita (`/es/services`)
 * y en el cliente la pública (`/services`); normalizarlas evita un desajuste de
 * hidratación en el pill activo del nav.
 */
export function useUnlocalizedPathname(): string {
  return splitLocale(usePathname() ?? "/").path;
}
