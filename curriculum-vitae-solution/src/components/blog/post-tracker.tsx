"use client";

import { useEffect } from "react";
import { claritySetTag, trackEvent } from "@/lib/analytics/clarity";

/**
 * Mide si un post se lee: `post_viewed` al abrirlo y `post_read_75` cuando el
 * 75 % del cuerpo pasó por la pantalla. Sin el segundo no hay forma de saber
 * si una nota funciona o solo atrae clics.
 */
export function PostTracker({ slug }: { slug: string }) {
  useEffect(() => {
    claritySetTag("post_slug", slug);
    trackEvent("post_viewed", { post_slug: slug });

    const body = document.getElementById("post-body");
    if (!body) return;
    let sent = false;
    const onScroll = () => {
      if (sent) return;
      const rect = body.getBoundingClientRect();
      const read = (window.innerHeight - rect.top) / rect.height;
      if (read >= 0.75) {
        sent = true;
        trackEvent("post_read_75", { post_slug: slug });
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  return null;
}
