/**
 * Movimiento del design system JSB.
 *
 * Espejo en TypeScript de los tokens `--ease-*`, `--dur-*` y `--stagger`.
 * Framer Motion necesita arrays y números, no custom properties de CSS, así que
 * los valores viven aquí en vez de en globals.css — pero son los mismos y este
 * archivo es el único sitio donde se escriben.
 *
 * Regla del sistema: nada se mueve más de 16px ni dura más de 0.5s.
 * Excepciones a propósito, porque no mueven contenido: el brillo de las
 * portadas (luz que cruza, 1.1s), el fondo ambiental (30s) y el carrusel de
 * marcas (bucle lento con pausa).
 *
 * En CSS los mismos valores son `--dur-*` y `--ease-*` (globals.css), y
 * Tailwind expone las curvas como `ease-out-expo` y `ease-inout-quint`.
 */

/** Entradas de contenido: cards, secciones, transición de página. */
export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/** Aperturas envolventes: solo el overlay del menú móvil. */
export const EASE_INOUT_QUINT = [0.76, 0, 0.24, 1] as const;

/** 0.25s — cambios cortos dentro de un componente (texto que rota, flechas). */
export const DUR_SHORT = 0.25;

/** 0.35s — entradas de contenido. */
export const DUR_FAST = 0.35;

/** 0.45s — el hero y el overlay del menú. */
export const DUR_BASE = 0.45;

/** Retardo por índice en grids y listas. */
export const STAGGER = 0.06;

/** Desplazamiento máximo de una entrada (px). */
export const SHIFT = 16;

/** Único resorte del sistema: píldoras activas (nav, filtros). */
export const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;
