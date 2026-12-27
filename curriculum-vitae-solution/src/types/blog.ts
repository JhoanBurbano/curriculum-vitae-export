/**
 * Modelo del blog.
 *
 * Los posts son módulos TypeScript, no MDX: el repo ya trata el contenido como
 * datos tipados (`cv-copy.json` + `lib/`), y así el contenido se valida en
 * compilación y se renderiza con los tokens del design system sin arrastrar un
 * pipeline de markdown ni dependencias nuevas.
 *
 * En los textos se permiten tres marcas inline, resueltas por `renderInline`:
 *   **negrita**,   `código`   y   [texto](/ruta)
 * Las rutas internas se escriben sin idioma (`/projects/mesa-lista`): el
 * renderer las localiza. Enlazar a casos y servicios es la forma de que una
 * nota lleve a quien la lee hacia algo que puede contratar.
 */

export type BlogTopic = "agentic" | "mobile" | "ios" | "android" | "producto" | "fintech";

export const TOPIC_LABELS: Record<BlogTopic, string> = {
  agentic: "Agentic",
  mobile: "Mobile",
  ios: "iOS",
  android: "Android",
  producto: "Producto",
  fintech: "Fintech",
};

export type BlogBlock =
  | { kind: "h2"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "code"; lang: string; code: string }
  | { kind: "callout"; tone: "note" | "warning"; title: string; text: string }
  | { kind: "quote"; text: string }
  | { kind: "table"; head: string[]; rows: string[][] };

export type BlogSource = { label: string; url: string };

export type BlogPost = {
  slug: string;
  title: string;
  /** Una línea. Se usa en cards, metadatos, Open Graph y RSS. */
  summary: string;
  /** ISO-8601 (YYYY-MM-DD). */
  date: string;
  /** ISO-8601. Solo si el post se revisó después de publicarse. */
  updated?: string;
  topics: BlogTopic[];
  /**
   * Qué hacer con esto si construyes producto. Se muestra destacado arriba del
   * cuerpo: si un post no puede responderlo en dos frases, no está listo.
   */
  takeaway: string;
  body: BlogBlock[];
  /** Obligatorio en posts sobre releases de terceros: el lector debe poder verificar. */
  sources?: BlogSource[];
  featured?: boolean;
  /**
   * CTA propio del post: preselecciona el servicio en el formulario y cambia el
   * texto genérico por uno que nombra el problema del lector.
   */
  cta?: { serviceId: string; title: string; body: string };
};
