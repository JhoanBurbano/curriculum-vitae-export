import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content-Security-Policy sin nonces.
 *
 * Con nonce cada página pasaría a renderizarse por petición, y el sitio es
 * estático a propósito. `'unsafe-inline'` en scripts lo exige el runtime de
 * Next (scripts de hidratación y el JSON-LD). Lo que sí se cierra: orígenes de
 * terceros, frames, `object`, `base-uri` y destinos de formularios.
 *
 * Terceros: Clarity carga su script desde clarity.ms y envía los eventos a
 * *.clarity.ms y c.bing.com. PostHog va empaquetado con el sitio y solo envía
 * eventos a su host de ingesta (*.i.posthog.com).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.clarity.ms https://*.clarity.ms https://app.cal.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://*.clarity.ms https://c.bing.com",
  "font-src 'self'",
  `connect-src 'self' https://*.clarity.ms https://c.bing.com https://*.i.posthog.com https://app.cal.com${isDev ? " ws:" : ""}`,
  // La agenda de Cal.com se abre en un iframe (modal) dentro del sitio.
  "frame-src https://app.cal.com https://cal.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  images: {
    // 90 para las portadas y la galería de los casos (capturas con texto fino,
    // que a 75 se ven sucias); 75 para el resto. AVIF primero: pesa menos.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
  // La raíz de la app es `app/[lang]` (dos idiomas): no hay un layout raíz único
  // con el que componer el 404 de URLs que no coinciden con nada.
  experimental: {
    globalNotFound: true,
    // El CSS va en `<style>` dentro del HTML, no en un `<link>` a un archivo
    // con hash. Así las grabaciones de Clarity guardan los estilos con la
    // página: antes, cada despliegue borraba el CSS del anterior y las
    // grabaciones viejas se reproducían sin estilos (404). Con Tailwind son
    // ~10 KB comprimidos por página; además quita una petición que bloquea el
    // render (mejor FCP/LCP para visitantes nuevos, casi todo el tráfico).
    inlineCss: true,
  },
  turbopack: {
    root: process.cwd(),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Million salió del portfolio (docs/BRAND.md): su backend de demo dejó de
      // responder y usaba una marca ajena. Sus URLs llevan al listado.
      {
        source: "/projects/plataforma-growth-inmobiliario",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/projects/million-real-estate",
        destination: "/projects",
        permanent: true,
      },
      // El caso de Cheaf dejó de titularse de forma anónima (§14). La URL antigua
      // sigue indexada y enlazada desde fuera: se redirige en vez de romperse.
      {
        source: "/projects/app-transaccional-delivery",
        destination: "/projects/cheaf-marketplace-mobile",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
