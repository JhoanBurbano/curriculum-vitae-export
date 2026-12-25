"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Video de portada sobre su póster. El póster (next/image) se pinta primero y es
 * el que cuenta para la carga; el video se funde encima cuando ya reproduce.
 *
 * - Solo reproduce mientras está en pantalla y no descarga nada hasta entonces.
 * - Con `prefers-reduced-motion` no se monta: queda el póster.
 * - `eager` (cabecera del caso) empieza a cargar enseguida.
 */
export function CoverVideo({ src, eager = false, label }: { src: string; eager?: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAllowed(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!allowed || !video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (video.preload === "none") video.preload = "auto";
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [allowed]);

  if (!allowed) return null;
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload={eager ? "auto" : "none"}
      aria-label={label}
      onPlaying={() => setPlaying(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-450 ease-out-expo group-hover:scale-[1.025] motion-reduce:group-hover:scale-100 ${playing ? "opacity-100" : "opacity-0"}`}
    />
  );
}
