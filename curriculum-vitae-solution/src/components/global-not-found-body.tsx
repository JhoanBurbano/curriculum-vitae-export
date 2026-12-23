"use client";

import { useEffect, useState } from "react";
import { NotFoundContent } from "@/components/not-found-content";
import { splitLocale, type Locale } from "@/lib/i18n";

/**
 * Cuerpo del 404 global. `global-not-found` no recibe la ruta, así que el HTML
 * sale en español (idioma canónico) y, si la URL era `/en/...`, cambia a inglés
 * al montar — en un efecto, para no provocar un desajuste de hidratación.
 */
export function GlobalNotFoundBody() {
  const [lang, setLang] = useState<Locale>("es");
  useEffect(() => {
    const { locale } = splitLocale(window.location.pathname);
    if (locale === "es") return;
    document.documentElement.lang = locale;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la ruta solo se conoce en el cliente
    setLang(locale);
  }, []);
  return <NotFoundContent lang={lang} />;
}
