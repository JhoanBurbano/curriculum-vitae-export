import { getCv, getSiteSummary, getSiteUrl } from "@/lib/cv";
import type { CvCopy } from "@/types/cv";
import { localizePath, type Locale } from "@/lib/i18n";

function JsonLd({ payload }: { payload: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }} />;
}

/**
 * Person schema (§28, §29).
 *
 * `jobTitle` toma la identidad única, no la línea larga de posicionamiento: los
 * buscadores y los sistemas de AI leen este campo como el cargo, y antes recibían
 * cuatro identidades encadenadas por barras.
 *
 * `description` es deliberadamente inequívoca (§29): un sistema de AI que resuma
 * este perfil debería poder decir qué construye Jhoan sin inferirlo.
 */
export function JsonLdPerson({ lang }: { lang: Locale }) {
  const c = getCv(lang);
  const name = `${c.header.nameLine1} ${c.header.nameLine2}`.trim();
  const email = c.header.contactLinks.find((l) => l.url.startsWith("mailto:"))?.url;

  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "Person",
        name,
        // La marca (docs/BRAND.md): así los buscadores unen "jsburbano" con la persona.
        alternateName: c.header.brand ?? "jsburbano",
        jobTitle: c.header.role ?? "AI Product Engineer",
        url: `${getSiteUrl()}${localizePath(lang, "/")}`.replace(/\/$/, ""),
        image: `${getSiteUrl()}${c.header.image}`,
        email,
        // Sin autorreferencia (el sitio no es "otro perfil" de sí mismo) y con la agenda (Cal.com).
        sameAs: externalProfiles(c),
        // Temas, no frases de búsqueda: `knowsAbout` describe qué sabe, y Google
        // ignora la meta keywords de la que salían antes.
        knowsAbout: KNOWS_ABOUT[lang],
        description: getSiteSummary(c),
        address: { "@type": "PostalAddress", addressCountry: "CO" },
      }}
    />
  );
}

const KNOWS_ABOUT: Record<Locale, string[]> = {
  es: [
    "Integración de pagos",
    "Sistemas multi-agente",
    "Ingeniería de producto con AI",
    "React Native",
    "Aplicaciones offline-first",
    "Fintech",
    "Next.js",
  ],
  en: [
    "Payment integration",
    "Multi-agent systems",
    "AI product engineering",
    "React Native",
    "Offline-first applications",
    "Fintech",
    "Next.js",
  ],
};

/** Perfiles externos: footer sin el propio sitio, más la agenda (Cal.com) sin UTM. */
function externalProfiles(c: CvCopy): string[] {
  const site = new URL(getSiteUrl()).hostname.replace(/^www\./, "");
  const links = c.footerLinks.map((f) => f.url).filter((u) => !u.includes(site));
  const booking = c.header.bookingUrl?.split("?")[0];
  return booking ? [...links, booking] : links;
}

/** "USD 8k – 25k por integración" → rango numérico. Sin cifra, no hay precio en el schema. */
export function parsePriceRange(hint?: string): { min: number; max: number } | null {
  const m = hint?.match(/USD\s*([\d.,]+)\s*k\s*[–-]\s*([\d.,]+)\s*k/i);
  if (!m) return null;
  const n = (s: string) => Math.round(parseFloat(s.replace(",", ".")) * 1000);
  return { min: n(m[1]), max: n(m[2]) };
}

/**
 * ProfessionalService con su catálogo (auditoría 2026-12, A5). Solo los
 * servicios con cifra publicada llevan `priceSpecification`: no se inventa un
 * precio para los que se cotizan por alcance.
 */
export function JsonLdProfessionalService({ lang }: { lang: Locale }) {
  const c = getCv(lang);
  const base = getSiteUrl();
  const name = `${c.header.nameLine1} ${c.header.nameLine2}`.trim();
  const url = `${base}${localizePath(lang, "/services")}`;
  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        name: c.header.brand ?? "jsburbano",
        url,
        image: `${base}${c.header.image}`,
        description: c.header.promise ?? getSiteSummary(c),
        founder: { "@type": "Person", name, url: base, jobTitle: c.header.role },
        areaServed: ["US", "Latin America", "Europe"],
        availableLanguage: ["es", "en"],
        address: { "@type": "PostalAddress", addressCountry: "CO" },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: c.header.brand ?? "jsburbano",
          itemListElement: c.services.map((s) => {
            const range = parsePriceRange(s.priceHint);
            return {
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: s.title, description: s.description },
              url: `${base}${localizePath(lang, `/request-service?service=${s.id}`)}`,
              ...(range
                ? {
                    priceSpecification: {
                      "@type": "PriceSpecification",
                      priceCurrency: "USD",
                      minPrice: range.min,
                      maxPrice: range.max,
                    },
                  }
                : {}),
            };
          }),
        },
      }}
    />
  );
}

/** FAQPage con las mismas preguntas que se ven en /services. */
export function JsonLdFaq({ items }: { items: Array<{ question: string; answer: string }> }) {
  if (!items.length) return null;
  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((q) => ({
          "@type": "Question",
          name: q.question,
          acceptedAnswer: { "@type": "Answer", text: q.answer },
        })),
      }}
    />
  );
}

/** Breadcrumb (§28). `items` va de la raíz a la página actual; los `path` ya localizados. */
export function JsonLdBreadcrumb({ items }: { items: Array<{ name: string; path: string }> }) {
  const base = getSiteUrl();
  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((it, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: it.name,
          item: `${base}${it.path}`,
        })),
      }}
    />
  );
}

/** CreativeWork (§29) para cada case study: quién, qué problema, qué stack. */
export function JsonLdCase({
  title,
  description,
  slug,
  stack,
  year,
  lang,
}: {
  title: string;
  description: string;
  slug: string;
  stack: string[];
  year: string;
  lang: Locale;
}) {
  const c = getCv(lang);
  const base = getSiteUrl();
  const name = `${c.header.nameLine1} ${c.header.nameLine2}`.trim();

  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: title,
        description,
        url: `${base}${localizePath(lang, `/projects/${slug}`)}`,
        creator: { "@type": "Person", name, url: base, jobTitle: c.header.role },
        author: { "@type": "Person", name, url: base },
        image: `${base}${localizePath(lang, `/projects/${slug}`)}/opengraph-image`,
        keywords: stack.join(", "),
        dateCreated: year,
        inLanguage: lang,
      }}
    />
  );
}
