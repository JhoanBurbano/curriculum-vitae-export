/**
 * Tráfico interno: las visitas del dueño del sitio no cuentan en la analítica.
 *
 * En Clarity, 22 de ~30 sesiones de diciembre de 2026 eran propias y no había
 * forma de separarlas. Entrar una vez con `?interno=1` marca este navegador
 * (localStorage) y desde ahí no se mide nada: ni Clarity, ni Vercel Web
 * Analytics, ni PostHog. `?interno=0` lo desmarca.
 */
const INTERNAL_KEY = "jsb-internal";
const PARAM = "interno";

export function isInternal(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const param = new URLSearchParams(window.location.search).get(PARAM);
    if (param === "1") {
      window.localStorage.setItem(INTERNAL_KEY, "1");
      return true;
    }
    if (param === "0") {
      window.localStorage.removeItem(INTERNAL_KEY);
      return false;
    }
    return window.localStorage.getItem(INTERNAL_KEY) === "1";
  } catch {
    return false;
  }
}
