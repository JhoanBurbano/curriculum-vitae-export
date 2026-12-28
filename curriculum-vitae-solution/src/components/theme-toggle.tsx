"use client";

import { useTheme } from "next-themes";
import { clarityEvent } from "@/lib/analytics/clarity";
import { IconButton } from "@/components/ui/icon-button";
import { useDictionary } from "@/providers/locale-provider";
import { playSound } from "@/lib/sound";

/**
 * Toggle de tema.
 *
 * Ya no usa un flag `mounted` en un efecto. Antes hacía falta porque el glifo
 * dependía de `resolvedTheme`, que en el servidor es `undefined`, y pintarlo
 * distinto en cliente rompía la hidratación. Ahora se renderizan los dos glifos y
 * la clase `.dark` decide cuál se ve: el markup del servidor y del cliente son
 * idénticos, así que desaparecen el estado, el efecto y el parpadeo del
 * placeholder — y con ellos el error de lint por `setState` dentro de un efecto.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useDictionary();

  return (
    <IconButton
      label={t.nav.themeToggle}
      data-sound="none"
      onClick={() => {
        clarityEvent("theme_toggle");
        // Sube al pasar a claro, baja al pasar a oscuro.
        playSound(resolvedTheme === "dark" ? "toggle-on" : "toggle-off");
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
      }}
    >
      <span aria-hidden className="dark:hidden">
        ☾
      </span>
      <span aria-hidden className="hidden dark:inline">
        ☀
      </span>
    </IconButton>
  );
}
