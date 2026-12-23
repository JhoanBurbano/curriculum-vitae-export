# Plan de correo con dominio propio (`hola@jsburbano.dev`)

> Estado: investigación (22 dic 2026). No se ha cambiado DNS ni creado cuentas.
> Resuelve la deuda n.º 1 de `docs/BRAND.md` → "9. Deuda de marca".
> Los precios vienen de las páginas de cada proveedor y de reseñas de 2026. Confírmalos antes de pagar.

## TL;DR

- **Recomendación:** **Forward Email** (código abierto, sin servidor propio) con el plan *Enhanced Protection* (~3 USD/mes). Recibe `hola@jsburbano.dev` y lo reenvía a tu Gmail. Desde Gmail respondes *como* `hola@jsburbano.dev` usando el SMTP de Forward Email. Si algún día quieres salir de Gmail, el mismo plan ya trae IMAP y webmail.
- **Variante a 0 USD:** Forward Email gratis para recibir y el **SMTP de Resend** para "Enviar como" en Gmail. Funciona, pero el plan gratis publica tu Gmail en un registro TXT del DNS y mezcla tu correo personal con la cuota de Resend de los leads. Úsala solo como puente.
- **Self-hosting (Stalwart, Mailcow…):** no por ahora. Necesita un VPS con el puerto 25 abierto, de 2 a 4 h al mes de mantenimiento y lucha constante por la reputación de la IP. Un freelance solo no gana nada con eso.
- **Medición "tipo Clarity":** mide lo que pasa **en tu sitio** después del correo (UTM en firma, propuestas y Calendly, más eventos de Clarity en `mailto:` y en el formulario). No uses píxeles de apertura en correos 1 a 1: Apple Mail Privacy Protection los falsea y en la UE necesitan consentimiento.
- **Ojo con Gmail:** Gmail eliminó en 2026 la opción "Consultar correo de otras cuentas" (POP) y Gmailify. Ya no puedes "traer" un buzón externo a Gmail. Las opciones viables son **reenvío + Enviar como** o usar otro cliente (IMAP).

---

## 1. Opciones comparadas

Vercel solo da DNS y hosting web: **no puede alojar un servidor de correo** (no expone el puerto 25 ni IMAP). Toda opción vive fuera de Vercel; en Vercel solo se añaden registros DNS.

### 1.1 Reenvío hacia Gmail + "Enviar como" (lo mínimo)

| Opción | Open source | Costo real | Dónde vive | Envío (SMTP para "Enviar como") | IMAP / webmail | Mantenimiento | Notas |
|---|---|---|---|---|---|---|---|
| **Forward Email (gratis)** | ✅ Código público en GitHub | 0 USD | SaaS (EE. UU.) | ❌ El plan gratis no envía | ❌ | Nulo | La configuración va en un TXT **público** del DNS (`forward-email=hola:tu@gmail.com`). Expone el Gmail. |
| **Forward Email Enhanced** | ✅ | ~3 USD/mes (~36 USD/año) | SaaS | ✅ SMTP propio, DKIM con tu dominio | ✅ IMAP, POP3, CalDAV y webmail | Nulo | Alias privados (no salen en el DNS), logs, API. Funciona con cualquier DNS (Vercel incluido). |
| **ImprovMX** | ❌ | Gratis (solo reenvío) · Premium 9 USD/mes con SMTP | SaaS | Solo en planes de pago | ❌ | Nulo | El SMTP es caro para un solo usuario. |
| **Cloudflare Email Routing** | ❌ | 0 USD | Cloudflare | ❌ No envía | ❌ | Nulo | **Exige mover los nameservers a Cloudflare.** Hoy el DNS está en Vercel: descartado salvo que migres el DNS. |
| **Resend como SMTP de "Enviar como"** (complemento) | ❌ (SDKs sí) | 0 USD en el plan gratis (cuota diaria y mensual compartida con el formulario) | SaaS | ✅ `smtp.resend.com` | ❌ | Nulo | El dominio ya está verificado en Resend. Pensado para correo transaccional; si activas open/click tracking en el dominio, tus respuestas 1 a 1 también se rastrearían. |

### 1.2 Proveedores de buzón (sin servidor propio)

| Opción | Open source | Costo real | Dónde vive | IMAP / webmail | Mantenimiento | Entregabilidad | Notas |
|---|---|---|---|---|---|---|---|
| **Forward Email Enhanced** | ✅ Todo el servicio | ~3 USD/mes | SaaS | ✅ / ✅ | Nulo | Buena (IPs compartidas cuidadas) | El único de la lista con el servidor también abierto. |
| **Migadu Micro** | ⚠️ Construido sobre software libre, pero el servicio no es abierto | 19 USD/año | Suiza | ✅ / ✅ | Nulo | Buena | Límite: 20 envíos/día y 200 recepciones/día. Precio por cuenta, no por buzón (dominios y alias ilimitados). |
| **Purelymail** | ❌ | 10 USD/año | EE. UU. | ✅ / ✅ (webmail básico) | Nulo | Buena | El más barato, pero lo opera una sola persona y no es open source. |
| **Proton Mail Plus** | ⚠️ Clientes abiertos, servidor cerrado | ~4 USD/mes (anual) | Suiza | Webmail y apps; IMAP solo con *Proton Bridge* (app de escritorio) | Nulo | Buena | Cifrado E2E. No se integra con Gmail ni con clientes IMAP sin Bridge. |
| **Tuta Revolutionary** | ⚠️ Clientes abiertos (GPL), servidor cerrado | ~3 EUR/mes (anual) | Alemania | Solo sus apps. **Sin IMAP ni SMTP** | Nulo | Buena | No sirve para "Enviar como" desde Gmail ni para un cliente estándar. |

### 1.3 Self-hosted (tu propio servidor de correo)

Todas necesitan un **VPS aparte** (Hetzner, Contabo, OVH, Vultr…) con **puerto 25 de salida abierto**. Varias nubes lo bloquean por defecto (DigitalOcean siempre; Hetzner y Vultr hasta que abres un ticket), y algunas IPs ya vienen en listas negras.

| Opción | Licencia | VPS mínimo realista | Costo real | IMAP / webmail | Mantenimiento | Notas |
|---|---|---|---|---|---|---|
| **Stalwart** | AGPL-3.0 (funciones *enterprise* aparte) | 1–2 GB RAM | ~5–7 USD/mes + backups | ✅ IMAP, JMAP, CalDAV / webmail aparte (p. ej. Roundcube) | Medio | Moderno (Rust), un solo binario, DKIM/DMARC/MTA-STS integrados. El más ligero. |
| **Mailcow** | GPL-3.0 | 6 GB RAM recomendados | ~10–15 USD/mes | ✅ / ✅ SOGo | Medio-alto | Muy completo (antispam, antivirus), pero pesado para una sola persona. |
| **Mail-in-a-Box** | CC0 | 1–2 GB RAM, Ubuntu dedicado | ~5–7 USD/mes | ✅ / ✅ Roundcube | Medio | Quiere ser **el nameserver del dominio**. Con DNS en Vercel tendrías que copiar sus registros a mano. Choca con el setup actual. |
| **Mailu** | MIT | 2–3 GB RAM | ~7–10 USD/mes | ✅ / ✅ | Medio | Docker Compose y configuración guiada. |
| **docker-mailserver** | MIT | 1–2 GB RAM | ~5–7 USD/mes | ✅ / ❌ (sin webmail) | Medio-alto | Solo el servidor; todo se configura a mano con archivos. |

**Costo oculto del self-hosting:** parches de seguridad, backups, monitoreo de listas negras, IP nueva que Microsoft/Outlook bloquea al principio y caídas que significan **leads perdidos**. Para mejorar la entrega, muchos acaban enviando a través de un *relay* (Resend, Forward Email, SMTP2GO…), y entonces el servidor propio solo sirve para recibir. Para un freelance solo, no compensa.

---

## 2. Convivencia DNS en Vercel (sin romper Resend)

### 2.1 Lo que ya existe (no tocar)

| Nombre | Tipo | Valor | Función |
|---|---|---|---|
| `resend._domainkey` | TXT | clave pública DKIM | Firma DKIM de Resend (`d=jsburbano.dev`) |
| `send` | CNAME | `*.forge.rmta.net` | Return-Path/rebotes de Resend (SPF vive en el subdominio) |
| `rsend` | CNAME | `*.forge.rmta.net` | Ídem (seguimiento / ruta de Resend) |
| `_dmarc` | TXT | `v=DMARC1; p=none;` | Política DMARC en modo observación |

**Clave:** el SPF de Resend está en `send.jsburbano.dev` (subdominio), no en la raíz. Por eso la raíz (`@`) tiene **libres el MX y el SPF**, y añadir un proveedor de correo no choca con Resend. DMARC pasa para Resend por DKIM alineado (`d=jsburbano.dev`) y por SPF en alineación relajada (`send.jsburbano.dev` ⊂ `jsburbano.dev`).

### 2.2 Registros que añadiría cada opción

Los valores exactos (claves DKIM, códigos de verificación) los da el panel de cada proveedor. Esta tabla muestra la **forma**.

| Opción | MX en `@` | SPF en `@` (TXT) | DKIM | Otros |
|---|---|---|---|---|
| **Forward Email** | `mx1.forwardemail.net` (10) y `mx2.forwardemail.net` (10) | `v=spf1 include:spf.forwardemail.net -all` | TXT en el selector que te asignen (`<selector>._domainkey`) | TXT de verificación en `@`; CNAME de Return-Path (p. ej. `fe-bounces` → `forwardemail.net`) |
| Forward Email + Gmail enviando con Resend | Igual que arriba | `v=spf1 include:spf.forwardemail.net -all` (Resend no lo necesita en la raíz) | `resend._domainkey` ya existe | — |
| **Migadu** | `aspmx1.migadu.com` (10), `aspmx2.migadu.com` (20) | `v=spf1 include:spf.migadu.com -all` | 3 CNAME: `key1/key2/key3._domainkey` → `*.migadu.com` | TXT de verificación; opcional `autoconfig`/`_autodiscover` |
| **Purelymail** | `mailserver.purelymail.com` (10) | `v=spf1 include:_spf.purelymail.com -all` | 3 CNAME `purelymail1/2/3._domainkey` | TXT de verificación |
| **Proton** | `mail.protonmail.ch` (10), `mailsec.protonmail.ch` (20) | `v=spf1 include:_spf.protonmail.ch -all` | 3 CNAME `protonmail/protonmail2/protonmail3._domainkey` | TXT `protonmail-verification=…` |
| **Self-hosted** | `mail.jsburbano.dev` (10) + registro A/AAAA hacia el VPS | `v=spf1 mx -all` (o `ip4:` del VPS) | TXT con la clave que genere el servidor | **PTR/rDNS** en el panel del VPS (`mail.jsburbano.dev`); opcional MTA-STS y TLS-RPT |

Reglas para no romper nada:

1. **Un solo registro SPF en `@`.** Si un día otro servicio necesita enviar *desde la raíz* (no desde un subdominio), se combina en uno solo: `v=spf1 include:A include:B -all`. Nunca crees dos TXT `v=spf1`.
2. **No borres ni edites** `resend._domainkey`, `send`, `rsend`. Los selectores DKIM de cada proveedor son distintos y conviven sin problema.
3. **Solo un proveedor en el MX.** El MX decide quién recibe; no mezcles dos proveedores.
4. Antes de cambiar el MX, baja el TTL a 300 s; luego vuelve a 3600 s.
5. En Vercel: *Dashboard → Domains → jsburbano.dev → DNS Records* (o `vercel dns add jsburbano.dev @ MX mx1.forwardemail.net 10`).

### 2.3 Endurecer DMARC paso a paso

Hoy está en `p=none` y sin reportes, así que no ves nada. Plan:

| Semana | Registro `_dmarc` | Qué vigilar |
|---|---|---|
| 0 (al activar el correo) | `v=DMARC1; p=none; rua=mailto:dmarc@jsburbano.dev; adkim=r; aspf=r; fo=1` | Crea el alias `dmarc@` → Gmail (o una etiqueta/filtro). Lee los reportes con una herramienta open source como **parsedmarc** o un visor gratis. |
| 2–4 | `p=quarantine; pct=25` (resto igual) | Que todo lo legítimo (Resend, Forward Email, Gmail "Enviar como") salga con `dkim=pass` alineado. |
| 4–6 | `p=quarantine; pct=100` | Sin fuentes legítimas fallando. |
| 6–8 | `p=reject` | Estado final. Opcional: `sp=reject` para subdominios que no envían. |

Extras opcionales: **MTA-STS** y **TLS-RPT** (Forward Email los soporta) y **BIMI** (requiere `p=quarantine` o `p=reject`; para que Gmail muestre el logo hace falta un certificado VMC/CMC de pago, así que no vale la pena ahora).

---

## 3. Medición "así como lo hacemos con Clarity"

Clarity mide comportamiento **en el sitio**. El correo no es una página: lo que sí se puede medir de forma ética es **qué pasa cuando alguien sale del correo hacia tu sitio** y **cuántas conversaciones entran**.

### 3.1 Qué medir (por orden de valor y ética)

| Métrica | Cómo | Herramienta | Ética / fiabilidad |
|---|---|---|---|
| **Clics desde tus correos a tu sitio** | Enlaces con UTM: firma `?utm_source=email&utm_medium=firma&utm_campaign=hola`, propuestas `utm_medium=propuesta&utm_campaign=<cliente>`, seguimiento `utm_medium=seguimiento` | **Clarity** ya filtra por fuente, medio y campaña, y las grabaciones muestran qué hicieron | ✅ Alta. Solo registra a quien hace clic y llega a tu sitio, donde ya rige tu aviso de cookies. |
| **Reservas originadas en correo** | Enlace de Calendly con UTM (`calendly.com/jsburbano/...?utm_source=email&utm_medium=firma`). Calendly guarda los UTM en cada reserva. | Calendly (reporte o export) | ✅ Alta |
| **Clics en `mailto:` y envíos del formulario** | Eventos personalizados de Clarity: `clarity("event", "mailto_click")`, `clarity("event", "lead_submit")`, y una etiqueta con el servicio pedido | Clarity (filtros por evento, embudos, grabaciones) | ✅ Alta. Es la métrica "tipo Clarity" más directa. *(Requiere tocar código: tarea aparte.)* |
| **Leads entrantes y tiempo de respuesta** | Filtro en Gmail: `to:hola@jsburbano.dev` → etiqueta `jsburbano/leads`. Conteo semanal manual o con una hoja. | Gmail + logs de Forward Email (plan de pago) | ✅ Alta, y es la métrica de negocio real. |
| **Entrega del correo del formulario** | Webhooks de Resend: `email.delivered`, `email.bounced`, `email.complained` | Resend | ✅ Útil para detectar si los leads dejan de llegar. |
| **Aperturas / clics de correos automáticos** | Open/click tracking de Resend (`email.opened`, `email.clicked`) con un subdominio de tracking | Resend | ⚠️ Solo para correos masivos o automáticos y con consentimiento. **Desactívalo** para la notificación de leads (te la envías a ti mismo) y para correo transaccional: Resend mismo lo recomienda por entregabilidad. |
| **Newsletter (si algún día la haces)** | **Listmonk** (AGPL, auto-hospedado, Postgres) enviando vía SMTP de Resend o Forward Email | Listmonk | ✅ Con doble opt-in. **Mautic** es demasiado para una persona. |
| **Alternativa a Clarity para UTM** | **Umami** o **Plausible** (open source, sin cookies) | Self-host o cloud | ✅ Solo si quieres salir de Clarity; hoy no es necesario. |

### 3.2 Límites de privacidad (léelos antes de rastrear nada)

- **Apple Mail Privacy Protection** (iOS/macOS, alrededor de la mitad de los lectores de correo) descarga las imágenes por adelantado desde servidores de Apple. Cada correo abierto en Apple Mail cuenta como "abierto", aunque nadie lo haya leído. **Las aperturas no son una métrica fiable.**
- **El proxy de imágenes de Gmail** cachea el píxel: la IP y el dispositivo que ves no son los del lector.
- **Escáneres de seguridad corporativos** (Microsoft Defender, Mimecast…) hacen clic en todos los enlaces para revisarlos. Eso genera **clics falsos**, sobre todo con clientes empresa. Fíate más de las sesiones en Clarity (las de bots se filtran) que del contador de clics.
- **GDPR / ePrivacy (UE):** un píxel de seguimiento en un correo lee información del dispositivo, y las autoridades europeas (p. ej. la CNIL) exigen **consentimiento previo** para fines de medición. No pongas píxeles en correos 1 a 1 a clientes europeos ni uses extensiones tipo "read receipt" (Mailtrack y similares).
- **Colombia (Ley 1581 de 2012, habeas data):** los datos de los leads del formulario necesitan finalidad informada y política de tratamiento. Enlázala desde el formulario y desde la firma.
- **Regla práctica:** mide **destinos** (UTM, eventos en tu sitio, reservas), no **personas leyendo**.

---

## 4. Recomendación para jsburbano

**Forward Email Enhanced (~3 USD/mes) + Gmail como cliente.** Por qué:

1. Es la única opción **100 % open source** que no exige servidor propio (cumple la deuda "open source" sin mantenimiento).
2. Funciona con el **DNS de Vercel** tal como está (Cloudflare Email Routing exigiría migrar los nameservers).
3. **No toca Resend:** solo añade MX, SPF y DKIM en la raíz. Resend sigue enviando los leads desde su subdominio.
4. Separa los dos tipos de correo: **humano** (Forward Email: reputación y sin tracking) y **transaccional** (Resend: formulario, webhooks). Así una cuota o un bloqueo en uno no tumba al otro.
5. Sigues trabajando en Gmail (cero cambio de hábito). Si mañana quieres dejar Gmail, ya tienes **IMAP y webmail** incluidos.
6. Mantenimiento ≈ 0. El costo (~36 USD/año) es menor que una hora facturable.

**Alternativas por si cambias de prioridad:**

- *Más barato y no estrictamente open source:* **Migadu Micro (19 USD/año)**, con buzón real e IMAP. Como Gmail ya no puede traer correo de otras cuentas por POP, tendrías que leerlo en otro cliente (Thunderbird, Apple Mail) o reenviarlo a Gmail.
- *0 USD temporal:* Forward Email gratis + "Enviar como" con el SMTP de Resend. Asume que tu Gmail queda visible en el DNS y que compartes cuota con el formulario.

### 4.1 Pasos ordenados (≈ 1–2 h en total)

1. **Elegir alias.** `hola@jsburbano.dev` como dirección principal (pública). Añade también `dmarc@` (reportes) y un *catch-all* opcional desactivado. Más adelante puedes separar `facturacion@`.
2. **Crear la cuenta en Forward Email** y pagar *Enhanced Protection* (es tu decisión y tu tarjeta). Añade el dominio `jsburbano.dev`.
3. **En Vercel DNS** (bajando antes el TTL a 300 s): TXT de verificación, MX `mx1`/`mx2.forwardemail.net`, SPF `v=spf1 include:spf.forwardemail.net -all` en `@`, el TXT DKIM y el CNAME de Return-Path que muestre el panel. **No toques** los registros de Resend.
4. **Verificar** en el panel de Forward Email que todo está ✅. Desde la terminal: `dig MX jsburbano.dev +short` y `dig TXT jsburbano.dev +short`.
5. **Crear el alias** `hola@` → `joans.burbano@gmail.com` (y `dmarc@` → igual, con filtro en Gmail).
6. **Generar la contraseña SMTP** del alias en Forward Email.
7. **En Gmail:** *Configuración → Cuentas → Enviar como → Añadir otra dirección*: nombre `Jhoan Burbano`, correo `hola@jsburbano.dev`, desmarca "Tratar como alias", SMTP `smtp.forwardemail.net`, puerto 465 (SSL), usuario `hola@jsburbano.dev` y la contraseña del paso 6. Confirma con el código que llega reenviado. Marca "Responder desde la misma dirección a la que se envió el mensaje".
8. **Probar:** envía de una cuenta externa a `hola@` y responde. En el mensaje recibido, *Mostrar original* debe decir `SPF: PASS`, `DKIM: PASS (jsburbano.dev)` y `DMARC: PASS`. Repite con un Outlook/Hotmail. Comprueba también un correo del formulario (Resend) para confirmar que sigue pasando DMARC.
9. **Gmail:** filtro `to:hola@jsburbano.dev` → etiqueta `jsburbano/leads`. Firma con enlace UTM al sitio y a Calendly.
10. **DMARC:** cambia `_dmarc` a `v=DMARC1; p=none; rua=mailto:dmarc@jsburbano.dev; adkim=r; aspf=r; fo=1` y sigue el calendario de la sección 2.3 hasta `p=reject`.
11. **Medición:** UTM en la firma, las propuestas y Calendly (sección 3.1). Como tarea de código aparte: eventos de Clarity en el `mailto:` y en el envío del formulario. Deja el open tracking de Resend **desactivado** para la notificación de leads.
12. **Restaurar el TTL** a 3600 s.

### 4.2 Qué actualizar después (cuando `hola@` ya reciba y envíe bien)

| Dónde | Qué cambiar |
|---|---|
| `src/data/cv-copy.json` | `contactLine` (línea 35): `joans.burbano@gmail.com` → `hola@jsburbano.dev`. El enlace de contacto (líneas 42–43): `label` y `url` → `mailto:hola@jsburbano.dev`. Es el único sitio del código con el Gmail (`grep -rn gmail src public`). |
| Destino de los leads de Resend | Si la variable de entorno del destinatario apunta al Gmail, cámbiala a `hola@jsburbano.dev` (llegarán por el reenvío) o déjala en Gmail para no depender de un salto más. El remitente de Resend puede seguir siendo `…@jsburbano.dev`. |
| CV (PDF) | Regenerar con el nuevo correo (sale de `cv-copy.json`). |
| `docs/BRAND.md` | Tabla de la sección 8 (fila "Correo") y marcar como resuelta la deuda 1 de la sección 9. |
| LinkedIn | *Información de contacto → Correo*: añadir `hola@jsburbano.dev` y hacerlo visible. Puedes dejar el Gmail como correo de inicio de sesión. |
| Calendly | Correo de la cuenta o de notificaciones/"responder a" → `hola@jsburbano.dev`; revisa también el texto de los eventos y de las confirmaciones. Añade UTM a los enlaces que compartas. |
| Opcional | GitHub (correo público del perfil), firmas, facturas, perfiles en plataformas freelance. |

Mantén el Gmail como cuenta de recuperación y no lo publiques más.

---

## Fuentes

- Forward Email: [planes y funciones](https://forwardemail.net/en/startup-company-email-solution) · [código abierto](https://github.com/forwardemail/forwardemail.net)
- [Migadu – precios](https://migadu.com/pricing/) · [Purelymail – precios](https://purelymail.com/pricing) · [ImprovMX – precios](https://improvmx.com/pricing)
- [Tuta – precios](https://tuta.com/pricing) · [Proton – planes](https://proton.me/mail/pricing)
- [Cloudflare Email Routing – requisitos](https://developers.cloudflare.com/email-routing/get-started/enable-email-routing/)
- [Gmail retira POP de otras cuentas y Gmailify](https://support.google.com/mail/answer/16604719) · [The Register, ene 2026](https://www.theregister.com/2026/01/05/gmail_dropping_pop3/)
- Resend: [tracking de aperturas y clics](https://resend.com/docs/dashboard/domains/tracking) · [`email.opened`](https://resend.com/docs/webhooks/emails/opened) · [`email.clicked`](https://resend.com/docs/webhooks/emails/clicked) · [por qué las aperturas no son exactas](https://resend.com/docs/knowledge-base/why-are-my-open-rates-not-accurate)
- Self-hosting: [Stalwart](https://stalw.art) · [Mailcow](https://mailcow.email) · [Mail-in-a-Box](https://mailinabox.email) · [Mailu](https://mailu.io) · [docker-mailserver](https://github.com/docker-mailserver/docker-mailserver)
- Medición: [Listmonk](https://listmonk.app) · [Umami](https://umami.is) · [Plausible](https://plausible.io) · [parsedmarc](https://github.com/domainaware/parsedmarc)
