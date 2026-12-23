import Image from "next/image";
import type { CaseImage } from "@/types/cv";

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
}: {
  image: CaseImage;
  sizes: string;
  priority?: boolean;
  className?: string;
  variant?: "frame" | "cover";
}) {
  if (variant === "cover") {
    return (
      <figure className={`relative overflow-hidden bg-black ${className}`}>
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          priority={priority}
          className="h-auto w-full transition duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </figure>
    );
  }
  // Vertical = captura de móvil: marco de teléfono, no de navegador.
  if (image.height > image.width) {
    return (
      <figure
        className={`overflow-hidden rounded-[1.75rem] border-[6px] border-[var(--fg)]/85 bg-[var(--bg)] shadow-form ${className}`}
      >
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} className="h-auto w-full" />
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
        className="h-auto w-full"
      />
    </figure>
  );
}
