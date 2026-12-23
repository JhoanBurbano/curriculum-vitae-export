# jsburbano.dev — portfolio de Jhoan Burbano

Sitio personal (portfolio, casos, blog, servicios y CV imprimible) en **Next.js 16 (App Router)**, React 19, Tailwind 4 y Framer Motion. Se despliega en Vercel desde esta carpeta.

## Puesta en marcha

```bash
npm install
cp .env.example .env   # rellena lo que necesites (ver abajo)
npm run dev            # http://localhost:3000
```

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Valida `cv-copy.json` (prebuild) y compila |
| `npm test` | Tests de contenido, anti-spam y APIs (Vitest) |
| `npm run typecheck` / `npm run lint` | TypeScript y ESLint |

## Dónde vive cada cosa

```
src/
  app/                 rutas (home, projects, blog, services, request-service, cv, about, experience)
    api/service-request  recibe el formulario de servicios → Resend o webhook
    api/subscribe        suscripción al blog → Resend o webhook
  components/          UI del sitio (case-image, consent-banner, flagship-cases…)
  data/cv-copy.json    TODO el contenido: perfil, experiencia, casos, servicios
  data/posts/          un archivo .ts por post del blog
  lib/content/         esquema Zod que valida cv-copy.json y sus referencias
  lib/server/guard.ts  honeypot, tiempo mínimo, rate limit y fetch con timeout
public/projects/<slug>/ capturas de cada caso (cover.webp, mobile.webp)
```

## Contenido

**Añadir o editar un caso:** en `src/data/cv-copy.json` → `projects.web` o `projects.mobile`.
Campos clave: `slug`, `title`, `description`, `tier` (1 = flagship), `spotlight`, `outcomes`,
`impact` (cifras reales: `{ "value": "-38%", "label": "tiempo de onboarding" }`),
`cover` y `gallery` (`{ src, alt, width, height }`, con la imagen en `public/projects/<slug>/`).
Cada caso genera su página, su tarjeta OG y su entrada en el sitemap.

**Testimonios:** `testimonials` en el mismo JSON (`quote`, `author`, `role`, `url`). La sección
aparece sola en cuanto hay al menos uno.

**Nuevo post:** crea `src/data/posts/<slug>.ts` siguiendo uno existente y regístralo en `src/data/posts/index.ts`.

`npm test` y `npm run build` fallan si un slug está duplicado, si un `caseStudySlug` apunta a un
caso que no existe o si falta una imagen en `public/`.

Historial de cambios en [`docs/CHANGELOG.md`](docs/CHANGELOG.md).

## Variables de entorno

| Variable | Para qué |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL canónica (canonical, sitemap, RSS, JSON-LD). Default: `seo.siteUrl` |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID` | Microsoft Clarity. Solo se carga si el visitante acepta el banner |
| `RESEND_API_KEY`, `LEADS_TO_EMAIL`, `LEADS_FROM_EMAIL` | Entrega de leads por email (opción A) |
| `LEADS_WEBHOOK_URL` | Entrega de leads por webhook (opción B) |
| `SUBSCRIBE_WEBHOOK_URL` | Suscripciones al blog (si falta, usa `LEADS_WEBHOOK_URL`) |

Sin canal de entrega configurado, el formulario no pierde el lead: ofrece un `mailto` ya redactado.

## Seguridad y privacidad

- Cabeceras en `next.config.ts`: CSP (sin nonce, para mantener el sitio estático), `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`, `nosniff`.
- Formularios: honeypot, tiempo mínimo de relleno y rate limit por IP (en memoria, por instancia).
- Clarity solo se activa con consentimiento; se puede cambiar desde "Cookies" en el footer.
