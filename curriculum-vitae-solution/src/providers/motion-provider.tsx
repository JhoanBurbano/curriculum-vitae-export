"use client";

import { MotionConfig } from "framer-motion";

/**
 * Respeta `prefers-reduced-motion`: con la preferencia activa, Framer Motion
 * desactiva desplazamientos y escalas y deja solo cambios de opacidad.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
