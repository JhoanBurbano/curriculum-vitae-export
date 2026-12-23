"use client";

import { motion } from "framer-motion";
import { DUR_FAST, EASE_OUT_EXPO } from "@/lib/motion";

/**
 * Entrada de página.
 *
 * Solo desplaza, no parte de `opacity: 0`: el HTML del servidor tiene que ser
 * visible tal cual llega. Antes toda la página salía con `opacity:0` inline y el
 * LCP esperaba a que hidratara React; sin JS (crawlers, lectores de AI, redes
 * lentas) se veía en blanco.
 */
export function PageMotion({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ y: 12 }} animate={{ y: 0 }} transition={{ duration: DUR_FAST, ease: EASE_OUT_EXPO }}>
      {children}
    </motion.div>
  );
}
