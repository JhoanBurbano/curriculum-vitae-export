import { getCv } from "@/lib/cv";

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
export function JsonLdPerson() {
  const c = getCv();
  const name = `${c.header.nameLine1} ${c.header.nameLine2}`.trim();
  const email = c.header.contactLinks.find((l) => l.url.startsWith("mailto:"))?.url;

  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "Person",
        name,
        jobTitle: c.header.role ?? "AI Product Engineer",
        url: c.seo.siteUrl,
        image: `${c.seo.siteUrl.replace(/\/$/, "")}${c.header.image}`,
        email,
        sameAs: c.footerLinks.map((f) => f.url),
        knowsAbout: c.seo.keywords,
        description: c.professionalSummary,
        address: { "@type": "PostalAddress", addressCountry: "CO" },
      }}
    />
  );
}

/** Breadcrumb (§28). `items` va de la raíz a la página actual. */
export function JsonLdBreadcrumb({ items }: { items: Array<{ name: string; path: string }> }) {
  const base = getCv().seo.siteUrl.replace(/\/$/, "");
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

/** Article (§28) para las notas del blog. */
export function JsonLdArticle({
  title,
  description,
  slug,
  datePublished,
  dateModified,
}: {
  title: string;
  description: string;
  slug: string;
  datePublished: string;
  dateModified?: string;
}) {
  const c = getCv();
  const base = c.seo.siteUrl.replace(/\/$/, "");
  const name = `${c.header.nameLine1} ${c.header.nameLine2}`.trim();

  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: title,
        description,
        url: `${base}/blog/${slug}`,
        mainEntityOfPage: `${base}/blog/${slug}`,
        datePublished,
        dateModified: dateModified ?? datePublished,
        inLanguage: "es",
        author: { "@type": "Person", name, url: base },
        publisher: { "@type": "Person", name, url: base },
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
}: {
  title: string;
  description: string;
  slug: string;
  stack: string[];
  year: string;
}) {
  const c = getCv();
  const base = c.seo.siteUrl.replace(/\/$/, "");
  const name = `${c.header.nameLine1} ${c.header.nameLine2}`.trim();

  return (
    <JsonLd
      payload={{
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: title,
        description,
        url: `${base}/projects/${slug}`,
        creator: { "@type": "Person", name, url: base, jobTitle: c.header.role },
        keywords: stack.join(", "),
        dateCreated: year,
        inLanguage: "es",
      }}
    />
  );
}
