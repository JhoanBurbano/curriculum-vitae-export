# Medición del sitio

Qué mide jsburbano.dev, con qué y qué falta configurar.

| Herramienta | Qué mide | Necesita consentimiento | Estado |
|---|---|---|---|
| Vercel Web Analytics | Visitas, páginas, UTM, país, dispositivo | No (sin cookies) | Activo |
| Microsoft Clarity | Grabaciones, mapas de calor, ~35 eventos y embudos | Sí (cookies) | Activo |
| PostHog (modo sin cookies) | Los mismos eventos, de todas las visitas | No | Activo desde 2026-12-27 (organización `jsburbano`, proyecto 848624, región US) |
| Google Search Console | Búsquedas que traen visitas y posición en Google | — | Verificado por DNS; sitemap en `/sitemap.xml` |

`trackEvent()` (`src/lib/analytics/clarity.ts`) envía cada evento a Clarity, si la visita aceptó cookies, y a PostHog siempre.

## Dashboards en PostHog

Proyecto `jsburbano.dev` (848624, región US), organización `jsburbano`:

- [jsburbano · Conversiones](https://us.posthog.com/project/848624/dashboard/2564797): conversiones por día (lead, agenda, CV, suscripción), embudos caso → agenda, formulario de servicio y visita → lead, y decisión de cookies.
- [jsburbano · Tráfico y canales](https://us.posthog.com/project/848624/dashboard/2564798): visitas por día, por `utm_source` y por dominio de referencia, páginas y casos más vistos, y clics hacia afuera por destino.

Las primeras visitas, con `utm_campaign=posthog-check`, fueron pruebas del 2026-12-27.

## MCP de PostHog en Claude Code

`personal-posthog` (alcance de usuario) apunta al MCP oficial `https://mcp.posthog.com/mcp` y se autentica con OAuth: no guarda ninguna clave en la configuración. La primera vez hay que autorizarlo con `/mcp` en Claude Code, entrando con la cuenta personal (no la de Cheaf). Es distinto de `posthog-cheaf`, que apunta al PostHog de Cheaf.

## Tus propias visitas no cuentan

Entra una vez a `https://www.jsburbano.dev/?interno=1` en cada navegador y dispositivo que uses (computador, celular). Desde ahí ese navegador no se mide en Clarity, Vercel ni PostHog. Para volver a medirlo: `?interno=0`.

Las visitas anteriores a la marca siguen en los datos: en Clarity se reconocen porque vienen de un Mac con Chrome en Bogotá.

## Eventos nuevos (2026-12-27)

| Evento | Cuándo | Etiquetas |
|---|---|---|
| `outbound_clicked` | Clic en cualquier enlace que sale del sitio | `outbound_destination` (dominio, `mailto` o `tel`), `outbound_page` |
| `consent_decided` | La visita acepta o rechaza el aviso de cookies | `consent_choice` (`granted` / `denied`). Solo PostHog ve los rechazos |
| `booking_completed` | La visita llega a `/booking-confirmed` después de agendar | `booking_utm_source`, `booking_utm_medium`, `booking_utm_campaign`, `booking_utm_content` (botón que abrió la agenda) |

`booking_clicked` (abrir la agenda) sigue existiendo. `booking_completed` es la reunión ya agendada.

## Pendiente de configurar (lo hace el dueño de las cuentas)

1. **PostHog.** Hecho el 2026-12-27: proyecto propio (no el de Cheaf), modo sin cookies activado en *Settings → Web analytics → Cookieless tracking* y `NEXT_PUBLIC_POSTHOG_KEY` en Vercel (Production). PostHog descarta por diseño las visitas de navegadores automatizados, así que las pruebas con Playwright no aparecen.
2. **Reunión agendada.** Ya no hace falta configurar nada en Cal.com. Los botones de agenda abren Cal.com en un modal dentro del sitio (`src/components/cal-embed.tsx`). Al confirmar la reserva, Cal.com avisa al sitio (`bookingSuccessfulV2`) y el sitio lleva a la visita a `/booking-confirmed` (o `/en/booking-confirmed`) con las UTM del botón, donde se registra `booking_completed`. Así funciona en el plan gratis, que no permite *Redirigir al reservar*. Si el script de Cal.com no carga (bloqueador, red), el botón abre la página de Cal.com como antes y esa reserva solo se ve en Cal.com (*Bookings*).
3. **Search Console.** Ya está verificado. Conviene confirmar que el sitemap aparece enviado en *Sitemaps* y revisar *Rendimiento* una vez al mes.
