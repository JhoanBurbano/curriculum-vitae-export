/**
 * Entrada de página.
 *
 * CSS (`.enter-page` en globals.css), no Framer Motion: arranca con el HTML en
 * vez de esperar a hidratar, así que la página no se pinta desplazada y luego
 * salta. Solo desplaza, nunca parte de `opacity: 0`, para que el HTML del
 * servidor sea visible tal cual llega (LCP, crawlers, sin JS).
 */
export function PageMotion({ children }: { children: React.ReactNode }) {
  return <div className="enter-page">{children}</div>;
}
