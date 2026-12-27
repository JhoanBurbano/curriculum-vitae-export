# Medición del sitio

Qué mide jsburbano.dev, con qué y qué falta configurar.

| Herramienta | Qué mide | Necesita consentimiento | Estado |
|---|---|---|---|
| Vercel Web Analytics | Visitas, páginas, UTM, país, dispositivo | No (sin cookies) | Activo |
| Microsoft Clarity | Grabaciones, mapas de calor, ~35 eventos y embudos | Sí (cookies) | Activo |
| PostHog (modo sin cookies) | Los mismos eventos, de todas las visitas | No | Listo en el código; falta la clave |
| Google Search Console | Búsquedas que traen visitas y posición en Google | — | Verificado por DNS; sitemap en `/sitemap.xml` |

`trackEvent()` (`src/lib/analytics/clarity.ts`) envía cada evento a Clarity, si la visita aceptó cookies, y a PostHog siempre.

## Tus propias visitas no cuentan

Entra una vez a `https://www.jsburbano.dev/?interno=1` en cada navegador y dispositivo que uses (computador, celular). Desde ahí ese navegador no se mide en Clarity, Vercel ni PostHog. Para volver a medirlo: `?interno=0`.

Las visitas anteriores a la marca siguen en los datos: en Clarity se reconocen porque vienen de un Mac con Chrome en Bogotá.

## Eventos nuevos (2026-12-27)

| Evento | Cuándo | Etiquetas |
|---|---|---|
| `outbound_clicked` | Clic en cualquier enlace que sale del sitio | `outbound_destination` (dominio, `mailto` o `tel`), `outbound_page` |
| `consent_decided` | La visita acepta o rechaza el aviso de cookies | `consent_choice` (`granted` / `denied`). Solo PostHog ve los rechazos |
| `booking_completed` | La visita llega a `/booking-confirmed` después de agendar | `booking_utm_source`, `booking_utm_medium`, `booking_utm_campaign` |

`booking_clicked` (abrir la agenda) sigue existiendo. `booking_completed` es la reunión ya agendada.

## Pendiente de configurar (lo hace el dueño de las cuentas)

1. **PostHog.** Crear un proyecto propio (no el de Cheaf) en posthog.com, plan gratis.
   - En *Project settings → Web analytics / Cookieless*, activar el modo sin cookies. Sin esto PostHog descarta los eventos.
   - En Vercel, añadir `NEXT_PUBLIC_POSTHOG_KEY` (la *Project API key*, es pública) y, si el proyecto está en la región de la UE, `NEXT_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com`. Volver a desplegar.
2. **Reunión agendada.** En la herramienta de agenda, redirigir al confirmar la reserva a:
   - `https://www.jsburbano.dev/booking-confirmed` (español)
   - `https://www.jsburbano.dev/en/booking-confirmed` (inglés)
   En Cal.com, *Redirigir al reservar* (evento → Confirmación) ahora es del plan Teams: en el plan gratis no se puede, así que `booking_completed` queda sin datos hasta que se pague el plan o se integre la agenda embebida, que avisa al sitio al confirmar. Mientras tanto, las reservas se cuentan en Cal.com (*Bookings*). La página no se indexa y no envía a la analítica nada que no sean las UTM.
3. **Search Console.** Ya está verificado. Conviene confirmar que el sitemap aparece enviado en *Sitemaps* y revisar *Rendimiento* una vez al mes.
