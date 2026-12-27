export interface CvSeo {
  title: string;
  description: string;
  siteUrl: string;
  locale: string;
  keywords: string[];
}

/**
 * Diagrama de un caso: arquitectura, modelo de dominio, flujo de producto o
 * progresión de carrera.
 *
 * Se modela como niveles de arriba a abajo, cada uno con uno o varios nodos. Un
 * nivel de un nodo dibuja una cadena; uno de varios dibuja un fan-out. Con esa
 * sola forma se cubren el orchestrator del caso multi-agente, el modelo de
 * dominio de Academy Manager y la cadena Caucana → Academy Manager, y se evita
 * un componente por diagrama.
 *
 * Deliberadamente NO es ASCII en un `<pre>`. El plan pide revisar los diagramas
 * en móvil (§39): un bloque preformateado de 60 columnas obliga a scroll
 * horizontal y se rompe. Esto se renderiza como nodos reales que envuelven.
 */
export interface CaseDiagramNode {
  label: string;
  /** Línea secundaria dentro del nodo (rol, ejemplo, detalle). */
  note?: string;
}

export interface CaseDiagram {
  title: string;
  caption?: string;
  levels: Array<{ nodes: CaseDiagramNode[] }>;
}

export interface CaseImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Portada en video (loop sin audio, 1600×1000); `src` es su póster. */
  video?: string;
  /** La misma portada a 960×600, para las cards. */
  videoSmall?: string;
}

export interface CvProject {
  slug: string;
  title: string;
  description: string;
  /** Párrafos largos para la página de detalle (contexto adicional) */
  detailParagraphs: string[];
  stack: string[];
  /** Sitio público (landing, marketing o producto web) */
  webUrl?: string;
  /** Store, TestFlight, deep link o página de la app */
  appUrl?: string;
  repoUrl?: string;
  year: string;
  highlight?: string;
  /** Rol en el proyecto (product / engineering) */
  role?: string;
  /** Problema de negocio o usuario */
  problem?: string;
  /** Enfoque como product engineer (no solo tech) */
  productApproach?: string;
  /** Cómo se usó AI / agentes / workflows en el delivery */
  aiLeverage?: string;
  /** Resultados o señales de valor */
  outcomes?: string[];
  /** Destacado en el listado */
  featured?: boolean;
  /** Tag de categoría en UI (SaaS, Fintech, Client, Product…) */
  category?: string;
  /**
   * Caso de portada. Solo los `spotlight` se muestran como card completa; el
   * resto pasa a una lista compacta. Once cards sin métricas bajan el promedio
   * en vez de sumar volumen: cinco casos fuertes venden más que once tibios.
   */
  spotlight?: boolean;
  /**
   * Jerarquía del plan (§9). 1 = flagship (multi-agente, Cheaf, Academy
   * Manager, Fintru), 2 = sólido, 3 = secundario. Ordena el listado y decide
   * cuánto peso visual recibe cada caso: no todos valen lo mismo.
   */
  tier?: 1 | 2 | 3;
  /**
   * Cifras del caso. Vacío a propósito: no se inventan métricas de cliente.
   * En cuanto tengas los números reales, esto es lo primero que un comprador lee.
   * Ej.: { value: "-38%", label: "tiempo de onboarding" }
   */
  impact?: { value: string; label: string }[];
  /**
   * Captura principal del caso, servida desde `/public/projects/<slug>/`.
   * Se muestra en la card y como cabecera del detalle. `alt` describe lo que
   * se ve, no repite el título.
   */
  cover?: CaseImage;
  /** Capturas adicionales para el detalle (pantallas clave, mobile, flujos). */
  gallery?: CaseImage[];

  /* --- Plantilla estándar de case study (§23) ---------------------------- */
  /* Ninguno es obligatorio: el renderer omite la sección que no tiene datos,
   * así que un caso menor sigue siendo válido con description + detailParagraphs. */

  /** 01 — Qué es, en una frase, antes de cualquier stack. */
  overview?: string;
  /** 03 — Situación de partida: cliente, mercado, momento. */
  context?: string;
  /** 04 — Para quién se construyó. */
  users?: string[];
  /** 05 — Límites reales: presupuesto, plazo, equipo, normativa, legacy. */
  constraints?: string[];
  /** 07 — Decisiones de producto, incluido qué se decidió NO construir. */
  productDecisions?: string[];
  /** 08 — Arquitectura en prosa; el diagrama va aparte. */
  architecture?: string;
  /** 08 — Diagrama de arquitectura o de orquestación. */
  architectureDiagram?: CaseDiagram;
  /** 04/08 — Modelo de dominio o flujo de producto. */
  domainDiagram?: CaseDiagram;
  /** 10 — Problemas de ingeniería que costó resolver. */
  challenges?: string[];
  /** 13 — Qué aprendiste. Sin esto un caso es un folleto. */
  lessons?: string[];
}

export interface CvService {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  priceHint?: string;
  /**
   * Orden en /services (§21): AI Product Engineering primero, web al final.
   * Menor va antes. Sin esto el orden lo decide el JSON, que es donde se
   * cuelan los servicios por antigüedad en vez de por prioridad comercial.
   */
  order?: number;
  /** Plantilla §21 — el problema del cliente, en su idioma. */
  problem?: string;
  /** Plantilla §21 — qué haces tú, no qué tecnología usas. */
  whatIDo?: string;
  /** Plantilla §21 — plazo típico. */
  timeline?: string;
  /** Plantilla §21 — slug de un caso real que demuestra este servicio. */
  caseStudySlug?: string;
}

/** Pack destacado en /services (precio inicial + disclaimer legal/comercial) */
export interface ServicePack {
  badge?: string;
  title: string;
  description: string;
  includes: string[];
  /** Ej. "USD 4k – 9k". Un rango califica; un "desde" barato atrae al comprador equivocado. */
  startingPrice: string;
  /** Línea bajo el precio (IVA, TRM, etc.) */
  priceNote?: string;
  /** Texto legal/orientativo: sujeto a cotización */
  disclaimer: string;
  /** Debe coincidir con un `services[].id` para /request-service */
  requestServiceId: string;
  ctaLabel?: string;
}

/** Esquina del hero: qué mostrar además de (o en lugar de) años de experiencia */
export type HeroAsideVariant = "years" | "stat" | "rotate" | "projects";

/** Testimonio de cliente. Vacío hasta que existan de verdad: no se inventan. */
export interface CvTestimonial {
  quote: string;
  author: string;
  /** Cargo y empresa. Sin esto el testimonio no tiene fuerza. */
  role: string;
  /** Opcional: enlace a LinkedIn o al proyecto, para que sea verificable. */
  url?: string;
}

export interface HeroAsideConfig {
  variant: HeroAsideVariant;
  /** variant stat — valor grande (ej. "AI", "5+", "100%") */
  statPrimary?: string;
  /** variant stat — etiqueta pequeña debajo */
  statSecondary?: string;
  /** variant rotate — frases cortas que rotan */
  rotateLines?: string[];
  /** ms entre rotaciones (default 3200) */
  rotateIntervalMs?: number;
}

/**
 * Ruta de conversión por intención (§6).
 *
 * El sitio mezclaba búsqueda de empleo, consultoría y producto propio en los
 * mismos CTAs, así que cada audiencia descontaba la señal de la otra. Separar
 * "me contratas" de "construimos algo" deja que cada visitante siga su camino
 * sin leer el del otro.
 */
export interface AudienceRoute {
  id: "hire" | "build";
  eyebrow: string;
  title: string;
  description: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
  ctaLabel: string;
  ctaHref: string;
  ctaExternal?: boolean;
}

/** Etapa de la progresión de carrera (§16). */
export interface CareerStage {
  title: string;
  detail: string;
}

/** Pilar del About (§30). No es una autobiografía: son seis afirmaciones. */
export interface AboutPillar {
  title: string;
  body: string;
}

export type ExperienceKind = "employment" | "independent";

/**
 * Peso visual de un rol (§17).
 *
 * `flagship` se renderiza completo; `earlier` se compacta en una sola línea.
 * Una lista de once roles con el mismo tamaño demuestra cantidad, no progresión.
 */
export type ExperienceWeight = "flagship" | "standard" | "earlier";

export interface CvExperienceItem {
  role: string;
  company: string;
  companyUrl?: string;
  period: string;
  location?: string;
  /** Texto del sitio (español). */
  description: string;
  /**
   * Texto del CV (inglés). El sitio se lee en español y el CV lo lee una
   * audiencia internacional: un solo campo obligaba a que uno de los dos saliera
   * en el idioma equivocado, que es la mezcla arbitraria que señala el §22.
   */
  descriptionEn?: string;
  /** Título del rol en inglés, si difiere del de la web. */
  roleEn?: string;
  /** Empleo vs. producto propio / I+D (§18). Default: employment. */
  kind?: ExperienceKind;
  /** Jerarquía visual (§17). Default: standard. */
  weight?: ExperienceWeight;
  /**
   * Uso real de AI en ese período (§15). Se escribe también cuando la respuesta
   * es "ninguno": conservar "N/A durante este período" en Aplazo demuestra que
   * la AI es una capa sobre ingeniería sólida, no una reescritura de la carrera.
   */
  aiLeverage?: string;
  /** Viñetas de logro para los roles con más peso. */
  highlights?: string[];
  /** Caso relacionado en /projects, para conectar claim con evidencia (§42). */
  caseStudySlug?: string;
  /** Más casos de este mismo rol, enlazados bajo el principal. */
  relatedCaseSlugs?: string[];
  /** Cargos dentro de la misma empresa, del primero al actual. */
  progression?: Array<{ role: string; period: string }>;
}

export interface CvCopy {
  seo: CvSeo;
  /** Si falta, el hero usa variant "years" desde el resumen */
  heroAside?: HeroAsideConfig;
  header: {
    /** Línea de rol. Va al CV, al JSON-LD y al footer: describe QUÉ eres. */
    subtitle: string;
    /**
     * Identidad principal (§3). Una sola. Antes el headline encadenaba cuatro
     * ("AI Product Engineer | Prompt Engineer | Multi-Agent | Fintech") y cuatro
     * identidades compitiendo se leen como ninguna.
     */
    role?: string;
    /** Especialidades secundarias, subordinadas al rol (§3). */
    specialties?: string[];
    /**
     * Promesa comercial del hero: a quién ayudas y a qué resultado. Distinta del
     * `subtitle` a propósito — una lista de etiquetas separadas por barras dice
     * qué eres, no qué problema resuelves, y es lo que decide si un comprador
     * sigue leyendo.
     */
    promise?: string;
    /** Línea de evidencia bajo los CTAs del hero (§4). */
    proofLine?: string;
    nameLine1: string;
    nameLine2: string;
    image: string;
    contactLine: string;
    contactLinks: Array<{ label: string; url: string }>;
    /**
     * Enlace de agenda (Cal.com, Calendly…). Si está vacío, la UI no muestra el
     * botón. Un formulario es el escalón más alto del funnel: agendar convierte
     * mucho mejor porque cuesta 15 segundos.
     */
    bookingUrl?: string;
    /**
     * Nombre de la marca (wordmark junto al isotipo JS). La persona es
     * nameLine1 + nameLine2; la marca es esto. Ver docs/BRAND.md.
     */
    brand?: string;
  };
  professionalSummary: string;
  /** Soft skills (CV y secciones que lean este campo) */
  softSkills: string[];
  /** Versión en inglés para /cv y el PDF. */
  softSkillsEn?: string[];
  /**
   * Capacidades, no marcas (§20). Primero lo que sabes hacer; las herramientas
   * concretas viven en `tools`, debajo. "Agent orchestration" sobrevive a un
   * cambio de proveedor; "Windsurf" no.
   */
  coreSkills: Array<{ category: string; items: string[] }>;
  tools: Array<{ category: string; items: string[] }>;
  experience: CvExperienceItem[];
  /** Progresión de carrera (§16): de fundamentos a AI Product Engineering. */
  careerProgression?: CareerStage[];
  /** Rutas de conversión por intención (§6). */
  audienceRoutes?: AudienceRoute[];
  /** About estructurado (§30) + el diferenciador de dominio (§31). */
  about?: {
    intro: string;
    pillars: AboutPillar[];
    domainNote: string;
  };
  /** Cierre de la home (§36). */
  finalCta?: {
    title: string;
    body: string;
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
  projects: {
    web: CvProject[];
    mobile: CvProject[];
  };
  services: CvService[];
  /** Packs destacados (web, cross-platform, automatización) */
  servicePacks: ServicePack[];
  /** Prueba social. Mientras esté vacío, la sección no se renderiza. */
  testimonials?: CvTestimonial[];
  /** Preguntas frecuentes de /services (y schema FAQPage). */
  faq?: Array<{ id: string; question: string; answer: string }>;
  footerLinks: Array<{ label: string; url: string }>;
  education: string[];
  languages: Array<{ name: string; level: string }>;
  /** PDF oficial (FAB Descargar en /cv); se añade nocache=timestamp en cliente */
  cvPdf: { url: string };
  /**
   * Contenido propio del CV descargable (/cv y su PDF). El resto sale de los
   * mismos campos del sitio, así el CV se actualiza solo cuando cambia el sitio.
   */
  cvDocument?: {
    /** Ubicación y modalidad para la línea de contacto. */
    location: string;
    /** Resumen de CV: más corto y con evidencia, en el idioma del archivo. */
    summary: string;
    /** Casos de /projects que van en "Resultados seleccionados", en orden. */
    selectedCases: string[];
  };
}
