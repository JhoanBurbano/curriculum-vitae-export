import type { Metadata } from "next";
import { Geist, Geist_Mono, Syne } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/theme-provider";
import { ClarityProvider } from "@/providers/clarity-provider";
import { MotionProvider } from "@/providers/motion-provider";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { JsonLdPerson } from "@/components/json-ld";
import { Analytics } from "@vercel/analytics/next";
import { getCv, getSiteUrl } from "@/lib/cv";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export async function generateMetadata(): Promise<Metadata> {
  const c = getCv();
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
      locale: c.seo.locale,
      url: base,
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
    alternates: { canonical: "/" },
    icons: {
      icon: [{ url: "/js-isotype.png", type: "image/png" }],
      apple: [{ url: "/js-isotype.png", type: "image/png" }],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        {/* Sin JS, las entradas animadas de Framer Motion se quedarían en su
            estado inicial (opacity 0). Esto las deja visibles. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <JsonLdPerson />
        <ThemeProvider>
          <MotionProvider>
            <ClarityProvider>
              <SiteNav />
              <main className="flex flex-1 flex-col">{children}</main>
              <SiteFooter />
            </ClarityProvider>
          </MotionProvider>
        </ThemeProvider>
        {/* Vercel Web Analytics: sin cookies ni datos personales, así que cuenta
            todas las visitas (con UTM) aunque el visitante rechace Clarity. */}
        <Analytics />
      </body>
    </html>
  );
}
