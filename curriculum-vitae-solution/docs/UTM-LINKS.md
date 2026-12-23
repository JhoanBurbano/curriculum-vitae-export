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

Cómo leerlo: si muchos llegan a 3 y pocos a 4, la página no convence. Si llegan a 4 y no a 5, el formulario es largo o confuso. Si hay 5 sin 6a, falla la entrega.

### Límite importante

Clarity **solo se carga si el visitante acepta el aviso de analítica** (GDPR y Ley 1581). Quien rechaza o ignora el aviso no aparece en Clarity ni en sus UTM. Las ~18 sesiones al mes son un **mínimo**, no el tráfico real.

Para contar todas las visitas, activa **Vercel Web Analytics**, que funciona sin cookies, junto con el componente `<Analytics />` de `@vercel/analytics`. Vercel también desglosa por `utm_source`, `utm_medium` y `utm_campaign`. Clarity se queda para grabaciones y para el embudo detallado.

## 4. Rutina mensual (15 min)

1. En Clarity, revisa las sesiones del mes por **Fuente** y **Campaña** (UTM): ¿qué canal trae gente que pasa de la home?
2. Revisa el embudo de la sección 3: visitas a `/request-service` → `service_request_started` → `service_request_submitted` → `service_request_success`.
3. Cruza con Calendly (reservas por UTM) y con los leads reales que llegaron al correo.
4. Excluye tus propias visitas: Clarity → *Settings → IP blocking*.
