import { ViewTransition } from "react";
import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { ThemeProvider } from "@/providers/theme-provider";
import { ClarityProvider } from "@/providers/clarity-provider";
import { SiteAnalytics } from "@/components/site-analytics";
import { CalEmbed } from "@/components/cal-embed";
import { BackToTop } from "@/components/back-to-top";
import { MotionProvider } from "@/providers/motion-provider";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { JsonLdPerson } from "@/components/json-ld";
import { getCv, getSiteUrl } from "@/lib/cv";
import { assertLocale, getDictionary, localeAlternates, locales, ogLocales, localizePath } from "@/lib/i18n";
import { LocaleProvider } from "@/providers/locale-provider";
import { UiSounds } from "@/components/ui-sounds";

type LayoutParams = { params: Promise<{ lang: string }> };

/**
 * Los dos idiomas se prerenderizan. Cualquier otro valor de `[lang]` es un 404
 * por `assertLocale` (y el proxy nunca enruta otro). No se usa
 * `dynamicParams = false` aquí: se hereda a los segmentos hijos y un slug
 * inexistente (`/projects/nada`) daría el 404 a nivel de router, fuera de
 * `[lang]/not-found.tsx`, sin nav ni idioma.
 */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutParams): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const c = getCv(lang);
  const base = getSiteUrl();
  return {
    metadataBase: new URL(base),
    title: {
      default: c.seo.title,
      // La marca firma cada página; la persona va en el título por defecto (docs/BRAND.md).
      template: `%s · ${c.header.brand ?? "jsburbano"}`,
    },
    description: c.seo.description,
    keywords: c.seo.keywords,
    authors: [{ name: c.seo.title.split(" — ")[0] }],
    openGraph: {
      type: "website",
      locale: ogLocales[lang],
      url: `${base}${localizePath(lang, "/")}`.replace(/\/$/, ""),
      siteName: c.header.brand ?? "jsburbano",
      title: c.seo.title,
      description: c.seo.description,
    },
    twitter: {
      card: "summary_large_image",
      title: c.seo.title,
      description: c.seo.description,
    },
    robots: { index: true, follow: true },
    alternates: localeAlternates(lang, "/"),
    icons: {
      icon: [{ url: "/js-isotype.png", type: "image/png" }],
      apple: [{ url: "/js-isotype.png", type: "image/png" }],
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const lang = assertLocale((await params).lang);
  return (
    <html lang={lang} suppressHydrationWarning className={`${fontVariables} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        {/* Sin JS, las entradas animadas de Framer Motion se quedarían en su
            estado inicial (opacity 0). Esto las deja visibles. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <JsonLdPerson lang={lang} />
        <LocaleProvider locale={lang} dict={getDictionary(lang)}>
          <ThemeProvider>
            <MotionProvider>
              <ClarityProvider>
                <SiteNav />
                {/* Fundido corto entre páginas (ver globals.css). */}
                <ViewTransition>
                  <main className="flex flex-1 flex-col">{children}</main>
                </ViewTransition>
                <SiteFooter lang={lang} />
                <BackToTop />
                {/* Sonidos de interfaz: un solo listener de clics (ver lib/sound.ts). */}
                <UiSounds />
                {/* Los botones de agenda abren Cal.com en un modal dentro del sitio. */}
                <CalEmbed />
              </ClarityProvider>
            </MotionProvider>
          </ThemeProvider>
        </LocaleProvider>
        {/* Sin cookies, así que no dependen del aviso: Vercel Web Analytics cuenta
            todas las visitas (con UTM) y PostHog los eventos. Ver SiteAnalytics. */}
        <SiteAnalytics />
      </body>
    </html>
  );
}
