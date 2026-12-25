import Image from "next/image";
import { ViewTransition } from "react";
import type { CaseImage } from "@/types/cv";
import { CoverVideo } from "./cover-video";

/**
 * Imagen de un caso.
 *
 * `variant="cover"` es la portada compuesta (scripts/covers): ya trae su propio
 * lienzo negro y sus dispositivos, así que va a sangre, sin marco, y solo se
 * acerca un poco al pasar el cursor por la card (`group`).
 *
 * Sin variant: captura dentro de un marco de navegador.
 *
 * El marco dice "esto es un producto en vivo" sin texto: una captura suelta se
 * confunde con una ilustración. `sizes` lo pasa quien la usa porque el ancho
 * real cambia mucho entre la card, la fila flagship y el detalle.
 */
export function CaseImageFrame({
  image,
  sizes,
  priority = false,
  className = "",
  variant = "frame",
  transitionName,
  videoSize = "small",
}: {
  image: CaseImage;
  sizes: string;
  priority?: boolean;
  className?: string;
  variant?: "frame" | "cover";
  /** Nombre de View Transition compartido entre la card y la cabecera del caso. Único por página. */
  transitionName?: string;
  /** Qué versión del video usar: la ligera (cards) o la completa (cabecera del caso). */
  videoSize?: "small" | "large";
}) {
  if (variant === "cover") {
    const figure = (
      <figure className={`shine relative overflow-hidden bg-black ${className}`}>
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          priority={priority}
          quality={90}
          className="h-auto w-full transition duration-450 ease-out-expo group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {image.video && (
          <CoverVideo src={(videoSize === "small" && image.videoSmall) || image.video} eager={priority} label={image.alt} />
        )}
      </figure>
    );
    return transitionName ? (
      <ViewTransition name={transitionName} share="cover-morph" default="none">
        {figure}
      </ViewTransition>
    ) : (
      figure
    );
  }
  // Vertical y angosta (proporción de celular): marco de teléfono.
  if (image.width / image.height < 0.56) {
    return (
      <figure
        className={`overflow-hidden rounded-[1.75rem] border-[6px] border-[var(--fg)]/85 bg-[var(--bg)] shadow-form ${className}`}
      >
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} quality={90} className="h-auto w-full" />
      </figure>
    );
  }
  // Vertical y ancha (una pieza impresa, como una credencial): sin marco de dispositivo.
  if (image.height > image.width) {
    return (
      <figure className={`overflow-hidden rounded-2xl border border-[var(--border)] shadow-form ${className}`}>
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} quality={90} className="h-auto w-full" />
      </figure>
    );
  }
  return (
    <figure className={`overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-[var(--border)] px-3 py-2" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-[var(--border)]" />
        <span className="h-2 w-2 rounded-full bg-[var(--border)]" />
        <span className="h-2 w-2 rounded-full bg-[var(--border)]" />
      </div>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        priority={priority}
        quality={90}
        className="h-auto w-full"
      />
    </figure>
  );
}
