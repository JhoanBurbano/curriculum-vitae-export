# Enlaces con UTM y embudo de contacto

> Creado el 22 dic 2026. Línea base en Clarity ("Portfolio Web"): ~18 sesiones/mes entre jun y dic de 2026. El 83 % llega **sin referente**, así que hoy no se sabe qué canal funciona. Este documento corrige eso.

## 1. Convención

- Todo en minúsculas, sin espacios ni tildes.
- `utm_source` = **dónde** está el enlace (`linkedin`, `instagram`, `github`, `cv`, `email`, `whatsapp`).
- `utm_medium` = **qué tipo** de enlace es (`perfil`, `destacado`, `post`, `dm`, `firma`, `propuesta`, `pdf`, `bio`).
- `utm_campaign` = **para qué** (`perfil` para enlaces fijos, el tema del post o `<cliente>` en propuestas).
- No pongas UTM en enlaces **internos** del sitio: abrirían una sesión nueva en la analítica y borrarían el origen real.

## 2. Enlaces listos para copiar

| Dónde ponerlo | Enlace |
|---|---|
| LinkedIn → *Información de contacto → Sitio web* | `https://www.jsburbano.dev/?utm_source=linkedin&utm_medium=perfil&utm_campaign=perfil` |
| LinkedIn → *Destacado* | `https://www.jsburbano.dev/?utm_source=linkedin&utm_medium=destacado&utm_campaign=perfil` |
| LinkedIn → enlace personalizado del perfil (botón bajo el titular) | `https://www.jsburbano.dev/services?utm_source=linkedin&utm_medium=boton&utm_campaign=perfil` |
| LinkedIn → cada post | `https://www.jsburbano.dev/<ruta>?utm_source=linkedin&utm_medium=post&utm_campaign=<tema-del-post>` |
| LinkedIn → mensajes directos | `https://www.jsburbano.dev/services?utm_source=linkedin&utm_medium=dm&utm_campaign=outreach` |
| Instagram → bio | `https://www.jsburbano.dev/?utm_source=instagram&utm_medium=bio&utm_campaign=perfil` |
| GitHub → perfil (campo *Website*) | `https://www.jsburbano.dev/?utm_source=github&utm_medium=perfil&utm_campaign=perfil` |
| Firma de correo | `https://www.jsburbano.dev/?utm_source=email&utm_medium=firma&utm_campaign=firma` |
| Propuesta a un cliente | `https://www.jsburbano.dev/projects/<caso>?utm_source=email&utm_medium=propuesta&utm_campaign=<cliente>` |
| WhatsApp / referidos | `https://www.jsburbano.dev/?utm_source=whatsapp&utm_medium=dm&utm_campaign=referido` |
| Plataformas freelance (Workana, Upwork, Malt…) | `https://www.jsburbano.dev/?utm_source=<plataforma>&utm_medium=perfil&utm_campaign=perfil` |
| **CV en PDF** (ya aplicado en `cv-copy.json`) | `https://www.jsburbano.dev/?utm_source=cv&utm_medium=pdf&utm_campaign=cv` |
| **Calendly desde el sitio** (ya aplicado) | `https://calendly.com/jsburbano/30min?utm_source=jsburbano.dev&utm_medium=web&utm_campaign=agendar` |

Calendly guarda los UTM en cada reserva (*Meetings → detalle* o export CSV). Así ves qué reservas vinieron del sitio y cuáles de un enlace directo.

Tras cambiar `cv-copy.json`, **regenera el PDF del CV** para que el enlace nuevo quede en el archivo que envías.

## 3. Embudo de contacto en Clarity

Eventos personalizados que dispara el sitio (Clarity → *Filtros → Eventos personalizados*, o *Dashboard → Smart events*):

| Paso | Evento | Dónde |
|---|---|---|
| 1. Ve la oferta | URL `/services` | Página |
| 2. Clic en una CTA | `hero_work_with_me_clicked`, `final_cta_*`, `pack_cta_*`, `route_*` | Home y servicios |
| 3. Abre el formulario | URL `/request-service` | Página |
| 4. **Empieza a llenarlo** | `service_request_started` *(nuevo)* | Primer foco en cualquier campo |
| 5. **Intenta enviarlo** | `service_request_submitted` *(nuevo)* + etiquetas `service_request_service_id`, `service_request_budget`, `service_request_timeline` | Al pulsar "Enviar" |
| 6a. Enviado | `service_request_success` / `contact_submitted` | Respuesta 200 |
| 6b. Falló | `service_request_error` (+ etiqueta del código HTTP, sesión marcada como prioritaria) | Respuesta ≠ 200 o error de red |
| 6c. Usó el correo de respaldo | `service_request_mailto_fallback` | Clic en el `mailto` |
| Reserva | `final_cta_booking_clicked`, `calendar_clicked` | Clic hacia Calendly |

#### Eventos añadidos en diciembre 2026

| Evento | Dónde |
|---|---|
| `case_cta_request_clicked` | CTA final del caso → formulario (`?service=…&ref=case_<slug>`) |
| `booking_clicked` | Cualquier clic a Calendly desde caso, post o éxito del formulario |
| `services_booking_clicked` · `request_page_booking_clicked` · `success_booking_clicked` | Calendly en /services, en /request-service y en el panel de éxito |
| `service_cta_clicked` | "Solicitar" de cada servicio (home y /services) |
| `post_cta_request_clicked` · `about_cta_clicked` | CTA del final de cada post y de /about |
| `service_request_invalid` (+ etiqueta `invalid_field`) | El formulario rechaza un campo |
| `service_request_service_changed` | El visitante cambia el servicio preseleccionado |
| Etiquetas `lead_source` y `service_request_source` | `?ref=` de la superficie y respuesta a "¿Cómo llegaste aquí?" |
| `demo_<id>_viewed` → `demo_<id>_started` → hitos → `demo_<id>_cta_clicked` | Demos de Mesa Lista (`mesa_lista`), Tatami Pass (`tatami_pass`) y Fintru (`fintru`); etiqueta de sesión `demo_used` |
| `lang_switched` (+ etiqueta `lang`) | Selector ES/EN |

Hitos de cada demo: Mesa Lista `order_sent`, `order_sent_offline`, `went_offline`, `back_online`, `kds_*`; Tatami Pass `scan_valid`, `scan_passback`, `scan_revoked`, `scan_forged`, `exit`; Fintru `input_changed`, `spend_logged`.

#### Eventos añadidos en la ronda de auditorías (2026-12-23)

**Convención nueva.** El nombre del evento es fijo y en `snake_case`; lo que varía (qué caso, qué servicio, qué superficie) va en **etiquetas** de Clarity con `trackEvent(nombre, etiquetas)` (`src/lib/analytics/clarity.ts`). Así un solo evento sirve para filtrar y para embudos, en vez de un evento por botón. Los nombres antiguos siguen disparándose como `legacyEvent`, para no romper filtros ya guardados.

| Evento | Etiquetas | Dónde |
|---|---|---|
| `booking_clicked` | `booking_surface`: `final_cta`, `route_build`, `services_hero`, `case`, `case_sticky`, `sticky`, `post`, `about`, `request_page`, `success`, `footer` | Todo clic a Calendly. La misma superficie viaja en la URL como `utm_content` (`src/lib/booking.ts`), así que las reservas de Calendly se pueden cruzar por botón |
| `case_viewed` | `case_slug`, `case_tier` | Al abrir un caso |
| `case_impact_viewed` · `case_outcomes_viewed` | `case_slug` | La franja de cifras y la sección de resultados entran en pantalla |
| `case_external_opened` | `link_type` (`product`, `store`, `repo`…), `case_slug` | Enlaces externos del caso (antes `project_detail_*`, que siguen como legacy) |
| `case_related_clicked` | `case_slug`, `related_slug` | Casos relacionados al pie |
| `case_cta_request_clicked` | `case_slug`, `cta_position`: `aside`, `mid`, `end` | Caja lateral, CTA a mitad tras resultados y CTA final |
| `sticky_cta_clicked` | `cta_surface`: `case`, `services` | Barra fija inferior en móvil |
| `service_cta_clicked` | `service_id`, `cta_surface`: `home`, `services` | "Solicitar" de cada servicio |
| `pack_cta_clicked` | `service_id` | Packs de alcance fijo (antes `pack_cta_<id>`, sigue como legacy) |
| `faq_opened` | `faq_id` | Preguntas frecuentes de /services |
| `projects_filter_changed` | `filter_id` | Filtros de /projects |
| `project_opened` | `case_slug`, `project_surface` | Cards de /projects |
| `home_fintech_case_clicked` · `home_fintech_services_clicked` | — | Bloque fintech de la home |
| `about_cta_clicked` | `cta_target`: `request`, `booking`, `cv` | CTA final de /about |
| `footer_email_clicked` · `footer_booking_clicked` | — | Contacto del footer (`footer_booking_clicked` además dispara `booking_clicked` con `booking_surface=footer`) |
| `consent_granted` | — | Primer evento tras aceptar el aviso de analítica |
| `post_viewed` · `post_read_75` | `post_slug` | Al abrir un post y cuando el 75 % del cuerpo pasó por pantalla |
| `post_cta_request_clicked` | `post_slug`, `service_id` (si el post tiene CTA propio) | CTA del final del post |
| `subscribe_started` | `subscribe_source` | Primer foco en el email de la suscripción |
| `demo_checkout_*` | — | Demo de checkout (Cheaf y Aplazo): `viewed`, `started`, `double_tap`, `timeout_injected`, `webhook_duplicated`, `reset`, `cta_clicked` |
| `demo_agent_trace_*` | — | Demo del sistema multi-agente: `viewed`, `started`, `scenario_magic_link`, `scenario_double_charge`, `scenario_copy`, `output_expanded`, `retry_shown`, `gate_approved`, `gate_rejected`, `cta_clicked` |
| `demo_academy_*` | — | Demo de Academy Manager: `viewed`, `started`, `day_changed`, `scholarship_applied`, `reminder_sent`, `cta_clicked` |

#### Embudos a configurar en Clarity

Clarity solo permite usar en un embudo los eventos que ya recibió al menos una vez, así que se crean después de que cada evento dispare en producción.

1. **Formulario:** URL `/request-service` → `service_request_started` → `service_request_submitted` → `service_request_success`.
2. **Caso → lead:** URL `/projects/*` → `case_cta_request_clicked` → `service_request_started` → `service_request_success`.
3. **Demo → lead:** `demo_*_started` → `demo_*_cta_clicked` → `service_request_success` (segmentar por `demo_used`).
4. **Servicios → lead:** URL `/services` → `service_cta_clicked` → `service_request_started` → `service_request_success`.
5. **Reserva:** `booking_clicked`, segmentado por `booking_surface` (Calendly no devuelve la conversión: crúzalo con sus reservas por `utm_content`).
6. **Caso leído → lead:** `case_viewed` → `case_outcomes_viewed` → `case_cta_request_clicked` → `service_request_success`.
7. **Post → lead:** `post_viewed` → `post_read_75` → `post_cta_request_clicked` o `subscribe_started`.

Cómo leerlo: si muchos llegan a 3 y pocos a 4, la página no convence. Si llegan a 4 y no a 5, el formulario es largo o confuso. Si hay 5 sin 6a, falla la entrega.

### Límite importante

Clarity **solo se carga si el visitante acepta el aviso de analítica** (GDPR y Ley 1581). Quien rechaza o ignora el aviso no aparece en Clarity ni en sus UTM. Las ~18 sesiones al mes son un **mínimo**, no el tráfico real.

Para contar todas las visitas está **Vercel Web Analytics** (activo desde el 2026-12-22, sin cookies, componente `<Analytics />` en el layout). Vercel también desglosa por `utm_source`, `utm_medium` y `utm_campaign`. Clarity se queda para grabaciones y para el embudo detallado.

## 4. Rutina mensual (15 min)

1. En Clarity, revisa las sesiones del mes por **Fuente** y **Campaña** (UTM): ¿qué canal trae gente que pasa de la home?
2. Revisa el embudo de la sección 3: visitas a `/request-service` → `service_request_started` → `service_request_submitted` → `service_request_success`.
3. Cruza con Calendly (reservas por UTM) y con los leads reales que llegaron al correo.
4. Excluye tus propias visitas: Clarity → *Settings → IP blocking*.
