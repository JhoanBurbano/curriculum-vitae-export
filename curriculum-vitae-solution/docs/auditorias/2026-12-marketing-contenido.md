---
fecha: 2026-12-22
alcance: Auditoría de marketing y contenido de jsburbano.dev. Fuentes: repo en la rama feat/growth-i18n-demos y el sitio en vivo (home, /services, /projects, 3 casos, /about, /blog, 1 post, /request-service). Solo lectura.
---

# Auditoría de marketing y contenido: jsburbano.dev

**Alcance:** leí el repo en `feat/growth-i18n-demos` y el sitio en vivo el 22 dic 2026, con curl sobre home, /services, /projects, 3 casos, /about, /blog, 1 post y /request-service. No edité archivos, no hice commits y no envié formularios.

**Archivos fuente:** `docs/BRAND.md`, `docs/UTM-LINKS.md`, `src/data/cv-copy.json` (los números de línea citados son de este archivo salvo que se indique otro), `src/data/posts/*.ts`, `src/app/**`, `src/components/**`.

**Convención:** 🔒 marca lo que necesita un dato que solo tiene el dueño (cifras, testimonios, precios, permisos). No inventé métricas ni nombres.

---

## Resumen ejecutivo (lo que más mueve la aguja)

1. **La mejor prueba está escondida.** Mesa Lista tiene cifras reales: 30–38 pedidos por día, comanda lista en 11 min, pedido tomado en 20 s, 68 % de pagos por Bre-B y $0 de descuadre (L397-402). Pero aparecen en la sección 11 de 13 del caso y no salen en la home.
   - La tarjeta de la home muestra el `problem`, no el resultado.
   - El tipo ya soporta `impact` (`src/types/cv.ts:87`) y lo pinta como cifras grandes. **Ningún proyecto lo usa.**
2. **Hay CTAs de conversión sin medir.** No disparan ningún evento:
   - el Calendly del hero de /services,
   - los "Solicitar" de cada servicio (en /services y en la home),
   - los CTAs del final de cada caso,
   - los CTAs del final de cada post,
   - el "Hablemos" de /about.

   El embudo de `UTM-LINKS.md §3` ve el formulario, pero no sabe qué superficie trajo al lead.
3. **/request-service no tiene Calendly** (0 enlaces en el HTML en vivo) y el estado de éxito no ofrece un siguiente paso. El CTA del final de cada caso no preselecciona el servicio.
4. **Las páginas estáticas comparten mal.** /services, /about, /blog, /projects y /request-service heredan `og:title` = "Jhoan Burbano — AI Product Engineer" y `og:url` = home. Un enlace a /services en LinkedIn se ve igual que la home. Los posts no tienen `og:url`.
5. **El testimonio es el activo nº 1 y está vacío** (`testimonials: []`, L1841). Hay al menos 3 clientes reales a los que pedírselo: Donde Blanca, Caucana y TEAM BLACK 🔒.
6. **La oferta tiene demasiadas puertas.** Hay 7 servicios + 3 packs que se solapan. El `<select>` del formulario lista 10 opciones y no existe una oferta de entrada de bajo riesgo.
7. **Atribución.** El 83 % llega sin referente y el formulario no pregunta "¿cómo llegaste?". Es la forma más barata de saber qué canal funciona.

---

## A. Marketing

### A1. Posicionamiento frente a la competencia

**Con quién compite un AI/fintech/mobile engineer freelance de LATAM que vende a startups:**

| Competidor | Lo que vende | Su debilidad que puedes explotar |
|---|---|---|
| Marketplaces de talento (Toptal, Arc, Upwork, Contra) | Ingeniero verificado por hora, rápido | El cliente compra horas, no resultado. Nadie decide alcance |
| Agencias nearshore LATAM | Equipo completo, PM incluido | Caro, lento y con rotación; el senior vende y el junior construye |
| "Agencias de AI automation" (n8n/Make) | Automatizaciones rápidas, demos vistosos | Se caen en producción: sin evals, sin manejo de fallo, sin pagos |
| Freelancers RN/Next genéricos | Pantallas | Sin criterio de producto ni experiencia con dinero real |

**Tu diferencial real, sostenido por datos del sitio:**

- **Pagos en producción.** 7 pasarelas, entre ellas las LATAM que un freelancer de EE. UU. no conoce: Wompi, PayU, Kushki, Payválida, MercadoPago y Bre-B (que aparece en Mesa Lista).
- **Sistemas que funcionan sin red.** Mesa Lista y Tatami Pass.
- **Agentic con human gate,** contado desde el fallo y no desde la demo.
- **Producto end-to-end.** Discovery, decidir qué no construir y operar en producción.

**Qué falta para venderlo:**

- **Un mensaje por mercado.** Hoy hay un solo mensaje, escrito para LATAM y en español.
  - **EE. UU. / EU:** zona horaria (Colombia = UTC−5, igual a EST en invierno), inglés B2 certificado (BRAND §7) y facturación en USD. Ninguno de estos datos aparece en la home ni en /services.
  - **LATAM:** pasarelas locales, Bre-B y "funciona aunque se caiga internet". Es un dolor muy concreto que los competidores globales no atacan.
- **El H1 es "AI Product Engineer"** (`hero-home.tsx:42-49`), un cargo y no una promesa. La frase de marca existe (L50), pero va debajo como `<p>`. Para SEO y para el visitante frío, la promesa debería ser el H1 y el rol el eyebrow.
  - BRAND §2 pide la frase "en el hero", así que esto cumple la guía y además la refuerza.
- **`proofLine` (L59) no sigue el orden de BRAND §2.** Dice "Mobile · Fintech · Pagos", con Fintech y Pagos duplicados. El orden de marca es Agentic Systems · Fintech & Payments · Mobile · Full-stack.
- **Las cifras del bloque "Experiencia en producción"** (`career-stats.tsx:64-70`) son de inventario y no le importan a un comprador:
  - "11 equipos y productos donde he construido"
  - "4 productos con dominio público"

  Las cifras de resultado reales que ya existen convencen más: 309 credenciales emitidas en un nacional, 30–38 pedidos por día en un piloto con cliente que paga y 7 pasarelas.

### A2. Comunicación de la oferta y los precios

**Estado actual:**

- 7 servicios "core" (L1636-1803) más 3 packs (L1582-1633), que además se duplican como servicios (`automation-pack`, `cross-platform-design-pack`, `landing-leads-pack`).
- Hay solapes claros:
  - `ai-workflows` y `automation-pack`
  - `mobile-product` y `cross-platform-design-pack`
  - `academy-brand-landing`, `landing-leads-pack` y `web-platform`

**Problemas concretos:**

1. **La etiqueta "Desde"** (`services/page.tsx`, bloque `priceHint`) se aplica a textos que no son precio:
   - "Proyecto cerrado o retainer · cotización" (L1650)
   - "Por alcance · cotización" (L1668)
   - "Proyecto / retainer" (L1682)
   - "Workshop + implementación" (L1732)
   - "Por alcance" (L1780)

   Se lee "Desde: Por alcance". O se pone una cifra 🔒 o la etiqueta cambia a "Modalidad".
2. **Tres servicios estrella sin cifra.** Fintech dice "USD 8k – 25k por integración" (L1698), pero AI Product Engineering, MVP y Mobile, que son la oferta principal, no tienen ancla. El comprador ve cifras solo en los packs baratos (USD 2k–4k) y ancla el precio hacia abajo. Eso contradice el comentario de `services/page.tsx:20-22`.
3. **Packs y servicios con rangos incoherentes:**
   - Academias: USD 1.5k–4k (L1719) frente a landing: USD 2k–4k.
   - El pack cross-platform dice 8–14 semanas (L1769), pero su ficha de pack no da plazo.
4. **No hay oferta de entrada.** Todo empieza en "cotización". Para un freelancer sin reputación de marca, un **diagnóstico pagado de precio fijo** reduce el riesgo percibido y es la forma más rápida de convertir. Se presenta en el sitio como "Diagnóstico de producto (1–2 semanas)" 🔒 (precio). Sirve tanto a EE. UU. como a LATAM.
5. **El modelo de trabajo es vago.** "Async + sesiones cortas" no responde lo que pregunta un founder de EE. UU.:
   - horario de solapamiento,
   - quién es dueño del código 🔒,
   - cómo se factura,
   - qué pasa después del lanzamiento.

   Va en una FAQ (ver C).

**Estructura recomendada de /services, en una escalera:**

1. **Diagnóstico** (precio fijo) 🔒
2. **Construcción**, con 4 líneas en el orden de BRAND: AI en producción · Pagos · Mobile · Producto/MVP
3. **Retainer** mensual 🔒
4. Debajo: "Packs de alcance fijo" (los 3 actuales) y la línea de academias como vertical aparte.

### A3. Camino de conversión por página de entrada

| Entrada | Camino hoy | Fallos | Arreglo |
|---|---|---|---|
| **Home** | Hero "Hablemos de tu producto" → /request-service; rutas "Construyamos algo"; final CTA + Calendly | 3 CTAs en el hero, y "Ver CV" compite con el freelance (BRAND §3: freelance primero). Los servicios van debajo del blog. "Solicitar" de servicios sin evento | Dejar 2 CTAs en el hero (Hablemos + Ver casos); el CV vive en la ruta "Contrátame". Subir "Cómo puedo ayudarte" por encima de "Últimas notas" y de "Cómo se llega hasta aquí" |
| **/services** | Calendly arriba, "Solicitar" por servicio, packs | Calendly y "Solicitar" sin evento. 10 opciones. Sin FAQ ni prueba social | Eventos, FAQ, 1 testimonio arriba 🔒 |
| **/projects/[slug]** | CTA final "Solicitar un proyecto similar" → /request-service **sin `?service=`** (`project-detail-view.tsx:311-324`) | Sin evento. Sin preselección. Sin Calendly. Lo primero que se ve es "Abrir producto" (sale del sitio, y en Cheaf/Aplazo lleva a la web de otra empresa) | Preselección por mapa caso→servicio (inverso de `caseStudySlug`), evento y Calendly. Un CTA a mitad de página tras "Resultados" |
| **/blog/[slug]** | Bloque "¿Tienes este problema…?" → /request-service + Calendly | CTA genérico, sin `?service=` y sin evento. El cuerpo no admite enlaces (`BlogBlock` en `src/types/blog.ts` no tiene link; `renderInline` solo hace **negrita** y `código`) | CTA por post (campo `cta`) y soporte de `[texto](/ruta)` |
| **/about** | "Hablemos" → /request-service | Sin evento ni Calendly | Igual |
| **/request-service** | Formulario | Sin Calendly. 10 opciones en el select. Mensaje obligatorio con placeholder largo. Sin "¿cómo llegaste?". El éxito no tiene siguiente paso. No hay prueba al lado del formulario | Ver C (P0) |

### A4. Señales de confianza

**Lo que ya existe y funciona:**

- Clientes reales con nombre: Donde Blanca (cliente que paga soporte), Campeonato Nacional ITF, Caucana.
- Empleadores conocidos: Cheaf y Aplazo, con enlace a la App Store.
- Repos públicos.
- Tiempo de respuesta "24–48 h hábiles" en el aside del formulario.
- Proceso de 3 pasos.
- Aviso de precio "alcance por escrito antes de cobrar".

**Lo que falta, en orden de impacto:**

1. **Testimonios** 🔒. El componente ya está (`testimonials.tsx`). Formato: `quote`, `author`, `role`, `url`. A quién pedírselo:
   - dueño/a de Donde Blanca (Mesa Lista),
   - coordinación del Nacional ITF (Tatami Pass),
   - Caucana,
   - TEAM BLACK,
   - y, con permiso, recomendaciones de LinkedIn de excompañeros de Cheaf, Aplazo o Teamcore.
2. **Cifras en la cabecera de cada caso** (`impact`), con las que ya existen; ver C.
3. **Una fila de logos honesta:** "He construido en equipos de: Cheaf · Aplazo · Teamcore · …". Deben presentarse como empleadores y no como clientes; usar sus logos requiere su permiso 🔒.
4. **Señales para comprador de EE. UU./EU:** UTC−5, inglés B2 certificado (EF SET), facturación en USD. No aparecen fuera del CV.
5. **Disponibilidad:** "Disponible para 1 proyecto nuevo desde [mes]" 🔒. Crea urgencia legítima y responde la primera pregunta del comprador.
6. **Foto del producto en uso.** Mesa Lista en la TV de cocina real (la portada actual es una captura) y la puerta de Tatami Pass 🔒 (fotos y permiso).
7. **Garantías de proceso** (ya están en los packs, pero escondidas): alcance por escrito, handover documentado, ventana de soporte.

### A5. SEO (verificado en el HTML en vivo)

| Hallazgo | Evidencia | Arreglo |
|---|---|---|
| `og:title`/`og:url` heredados en páginas estáticas | /services, /about, /blog, /projects y /request-service muestran `og:title="Jhoan Burbano — AI Product Engineer"` y `og:url="https://www.jsburbano.dev"` | Añadir `openGraph: {title, description, url}` en el `metadata` de cada página |
| Posts sin `og:url` | `blog/[slug]/page.tsx` → `openGraph` sin `url` | Añadir `url: /blog/${slug}` |
| H1 de la home = cargo | `<h1>AI Product Engineer</h1>` | H1 = frase de marca, rol como eyebrow (ver C) |
| /projects sin H2 | Sale de H1 "Proyectos" directo a H3 | La rejilla de tier 1 bajo un H2 "Casos de éxito" y la lista secundaria bajo un H2 "También he construido" (hoy es un Eyebrow) |
| Encabezados en inglés en los casos | "Overview", "AI leverage" en todos los casos | "Resumen", "Cómo usé AI" |
| Schema limitado | Solo `Person` global, `CreativeWork` por caso, `BlogPosting` y `BreadcrumbList` | Añadir `ProfessionalService` con `OfferCatalog` (servicios y packs con `priceSpecification` donde haya cifra), `FAQPage` cuando exista la FAQ y `hasOfferCatalog` en `Person`. `Person.description` está **en inglés** (`professionalSummary`, L62) en un sitio en español: usar `professionalSummaryEs` en la versión ES. Quitar la autorreferencia de `sameAs` (`footerLinks` incluye jsburbano.dev) y añadir Calendly |
| `keywords` de baja calidad | L7-19: "AI Product Engineer Colombia"… Google ignora la meta keywords y `knowsAbout` recibe esas frases | Que `knowsAbout` sean temas: "Integración de pagos", "React Native", "Sistemas multi-agente", "Offline-first" |
| Redirección temporal del apex | `jsburbano.dev` → **307** a www | Cambiar a 308/301 en Vercel → Domains (redirección permanente) |
| `locale: es_CO` y sin hreflang | Normal hasta que exista el bilingüe | Cuando salga i18n: `alternates.languages` es/en + `x-default` |
| Enlazado interno | Posts → 0 enlaces a casos o servicios (no hay soporte de enlaces). Casos → solo 2 relacionados, sin enlace al servicio | Soporte de links en posts. Bloque "Servicio relacionado" en cada caso |
| Títulos sin intención de búsqueda | "Servicios · jsburbano", "Solicitar servicio · jsburbano" | Ver propuestas en C |

**Intención de búsqueda a la que apuntar.** No es tráfico masivo; es la consulta que hace un comprador:

- **ES:** "integrar pasarela de pagos Colombia", "integración Wompi / MercadoPago / Bre-B", "desarrollador React Native freelance Colombia", "POS offline para restaurantes", "sistema de acreditación con QR para eventos".
- **EN:** "freelance React Native developer Latin America", "AI agent developer for startups", "payments integration engineer LATAM".

Los casos Mesa Lista y Tatami Pass pueden rankear por sus nichos. El blog debería atacar las consultas de pagos (ver B5).

### A6. Canales y plan de adquisición de 30 días (freelance solo, LinkedIn primero)

Respeta lo decidido: el postlanzamiento va después y el blog se escribe pero no se publica todavía. El plan usa lo que ya está aprobado (UTM, sitio, LinkedIn).

**Semana 1: base y medición**

- Implementar los P0 de C: eventos, Calendly en el formulario, `impact` en los casos y OG por página.
- Activar Vercel Web Analytics (ya recomendado en UTM-LINKS §3). Bloquear tu IP en Clarity.
- Pedir 4 testimonios 🔒 (Donde Blanca, coordinación ITF, Caucana, TEAM BLACK). Plantilla de pedido de 3 preguntas: ¿qué problema tenías?, ¿qué cambió?, ¿se lo recomendarías a quién?
- LinkedIn:
  - Destacado → caso Mesa Lista con UTM.
  - Botón del perfil → /services con UTM.

**Semana 2: prueba en LinkedIn (2 posts + 10 conversaciones)**

- **Post 1:** "Un POS que vende aunque se caiga internet: 3 decisiones de Mesa Lista". Usa las cifras reales del piloto y enlaza al caso con `utm_campaign=mesa-lista`.
- **Post 2:** "Por qué Tatami Pass valida QR sin red: firma Ed25519 en la puerta". 309 credenciales; enlaza al caso.
- **10 DMs de referidos** a excompañeros y clientes (no venta en frío): "Estoy tomando 1–2 proyectos de producto/pagos/mobile para [mes]; si conoces a alguien con este problema…" con el enlace de UTM-LINKS `utm_source=linkedin&utm_medium=dm&utm_campaign=outreach`.

**Semana 3: comunidades y plataformas**

- Perfil en 1–2 plataformas con UTM (Contra o Malt para EU; Upwork solo si aceptas su modelo), con Mesa Lista y Tatami Pass como portfolio.
- Participar (no hacer spam) en 2 comunidades donde está el comprador. Ejemplos: grupos de founders LATAM en LinkedIn/Slack y foros de React Native/Expo. Responde preguntas de pagos y offline con criterio y enlaza solo cuando aporte.
- **Post 3:** "Checklist: ¿tu agente está listo para producción?". Es el checklist del post `agentic-en-produccion` reformulado para LinkedIn, sin publicar el blog.

**Semana 4: oferta de entrada y revisión**

- **Post 4:** anunciar el "Diagnóstico de producto" 🔒 (precio y cupos) con su CTA.
- Revisión con la rutina de UTM-LINKS §4: qué `utm_campaign` llegó a `service_request_started`, qué superficie disparó `booking_clicked` y qué respondieron en "¿cómo llegaste?".
- Decidir qué formato de post repetir.

**Meta realista a 30 días** (no es una promesa, es un umbral para decidir):

- ≥ 3 conversaciones calificadas (formulario o Calendly);
- ≥ 2 testimonios publicados;
- atribución conocida en ≥ 70 % de los leads.

### A7. Ideas de lead magnet y demos interactivas (artefactos en el sitio)

**Demos como prueba**, que van en el caso correspondiente. Cada una enseña la decisión clave del caso en 30 segundos:

1. **Tatami Pass, verificador de QR offline:** el visitante genera una credencial demo, la "escanea", activa "sin red" y ve que sigue validando. Luego altera un byte y ve el rechazo. Muestra Ed25519 y anti-passback sin explicar código.
2. **Mesa Lista, pedido en 3 toques con corte de internet:** un simulador del flujo mesero→KDS. Un interruptor "Internet: off" demuestra que la venta no se detiene.
3. **Checkout y doble tap (idempotencia):** dos botones "Pagar" lado a lado, uno sin idempotencia (crea 2 órdenes) y otro con ella (1 orden). Es la prueba más clara del servicio de Fintech & pagos y del caso Cheaf, sin datos confidenciales.
4. **Sistema multi-agente, visor de traza:** reproduce una ejecución grabada (intención → orquestador → agentes → human gate) paso a paso, con salidas estructuradas. Hay que anonimizar el contenido.

**Lead magnets**, que captan correo o llevan al formulario:

5. **Estimador de alcance:** 5 preguntas (plataforma, pagos sí/no, AI sí/no, offline sí/no, plazo) que devuelven el pack o servicio sugerido y el rango publicado. Al final: "Recibe el desglose por correo" o "Solicitar con esto prellenado" (`/request-service?service=…`). Usa solo los rangos ya publicados en `servicePacks`.
6. **Checklist "¿Tu agente está listo para producción?"** (scorecard interactivo): sale del post `agentic-en-produccion`. Da una puntuación y un CTA a AI Product Engineering.
7. **Guía de pasarelas de pago en Colombia/LATAM** (comisiones, tiempos de liquidación, Bre-B) 🔒. Las cifras cambian; hay que citar fuentes oficiales y fecharla.
8. **Plantilla de alcance de MVP** ("qué entra / qué queda fuera"). Coherente con el servicio MVP.

---

## B. Contenido

### B1. Casos de estudio

**Estructura común** (`project-detail-view.tsx`): Overview → Problema → Contexto → Usuarios → Restricciones → Enfoque → Decisiones → Arquitectura → AI leverage → Retos → **Resultados (11ª)** → Aprendizajes → Contexto adicional → Capturas → Stack.

- Es completa, pero **pone el resultado al final**. El comprador lee título, primer párrafo y cifras.
- Faltan dos cosas: un bloque "En 20 segundos" (Problema · Qué hice · Resultado) tras el H1, y las cifras de `impact` ahí.
- "Contexto adicional" (`detailParagraphs`) repite el Overview en casi todos los casos. Conviene fundirlo o eliminarlo.
- Los encabezados "Overview" y "AI leverage" están en inglés.

| Caso | Claridad | Resultado verificable | Problemas | Acción |
|---|---|---|---|---|
| **Mesa Lista** (L366-440) | Excelente | Sí: cifras de piloto con fechas (L397-402) | Cifras enterradas. La tarjeta de la home muestra el problema. BRAND §9.4: las cifras son la línea base del piloto | Añadir `impact` (ver C). Etiquetar "piloto 8–10 oct 2026". Actualizar con el CSV 🔒 |
| **Tatami Pass** (L441-516) | Excelente | 309 credenciales con desglose (L474) | "Filas de 30 a 40 minutos el primer día" (L446) es una cifra **sin fuente** de ediciones anteriores; BRAND §9.3 pide confirmar los datos de puerta | Añadir `impact`. Atribuir o quitar el "30–40 min" 🔒. No publicar escaneos hasta confirmar |
| **Multi-agente** (L517-644) | Muy buena; el mejor texto del sitio | Cualitativo: "Academy Manager, Fintru y este sitio construidos con él" | Largo (5 decisiones, 5 retos, 4 lecciones). Sin cifra | Opcional 🔒: nº de ejecuciones o PRs, % aprobados en el gate. Si no hay cifra, la demo de traza la reemplaza |
| **Academy Manager** (L645-765) | Buena | Monorepo, landing y "cliente real en platform.caucanadetaekwondo.com" | "listo para mercado" (L648) y "SaaS ready" son hype frente a BRAND §4 | 🔒 nº de academias o alumnos activos. Si no hay, "en uso por Caucana desde [fecha]" |
| **Fintru** (L766-874) | Buena historia de "qué no construir" | **No**: "Base lista para pricing founder y launch May 2026" (L792) está **vencido** (hoy es dic 2026). "Narrativa clara diferenciada" no es un resultado | 🔒 estado real (¿lanzó?, ¿tamaño de la waitlist?). Si no hay datos, reescribir como caso de decisión y bajar a tier 2. Título mixto "safe daily spend" |
| **Cheaf** (L1448-1550) | Buena | **No**: "Mejor performance de onboarding / Mayor confiabilidad / Patrones reutilizables" (L1472-1474) son vagos; L1480 declara confidencialidad | 🔒 una cifra aprobada por Cheaf. Si no, cambiar resultados por capacidades concretas (ver C). La demo de doble tap sirve de prueba |
| **Checkout BNPL / Aplazo** (L1365-1399) | Débil: es el único tier 2 enlazado desde la home ("Caso BNPL") y no tiene Contexto, Usuarios, Decisiones ni Arquitectura | Vagos (L1387-1389) | Completar al nivel de Cheaf o quitar el botón "Caso BNPL" de la home |
| **Operaciones data-driven** (L1552-1578) | Mínimo | Vagos (L1573-1575) | Mezcla de idiomas ("spreadsheet", "payloads", "review humana") |
| **Boolgool** | Bueno | Modelo de dominio; no se dice si está en uso | 🔒 ¿se usó en algún torneo? |
| **TEAM BLACK** | Muy bueno | Entregables concretos ("14 puntos de salida a WhatsApp") | URL `team-black-mocha.vercel.app` (BRAND §9.5) | Subdominio o dominio del cliente |
| **LingoQuesto** (L1320-1363) | Débil | Vagos | **Nota interna filtrada al público:** "Puente entre experiencia 'MVP launch' del CV y evidencia navegable" (L1326). También "Alineado a rol Product Engineer en experiencia" (L1343) | Reescribir o despublicar el detalle |
| **Sportiva / Movelo** | Landings | "Landing desplegada" | Sportiva L1251 "testimonios estructurales" sugiere testimonios de relleno; hay riesgo de reputación si la landing los muestra. Movelo L1293 "poca control" (error de concordancia), L1280 "platforms caras" | Revisar que esas landings no tengan testimonios inventados; corregir copy |

### B2. Copy de servicios

- **Estructura "El problema / Qué hago / Entregables / Plazo / Desde / Caso":** buena y concreta.
- **Voz incoherente:** "decido con **vosotros**" (L1659) y "**vuestro** stack" (L1735) son español de España. El resto del sitio tutea en español neutro/colombiano. Cambiar a "contigo" / "tu stack".
- **Entregables de una palabra:** "Arquitectura", "CI", "Checkout", "Webhooks", "Edge cases" (L1676-1697). Frente al resto, parecen etiquetas. Proponer frases como en AI PE: "Checkout con estados de fallo explícitos", "Webhooks con reintentos e idempotencia", "Conciliación con la pasarela".
- **Inglés innecesario:** "AI automation & workflows de equipo" (L1725), "Playbooks", "Plantillas", "UI system" (L1762).
- **Packs (L1582-1633):** el `disclaimer` es largo y repetitivo y el `priceNote` es idéntico en los 3. Dejar uno solo a nivel de sección.

### B3. Home

- **El orden actual** (hero → stats → dos caminos → casos → fintech → progresión → notas → servicios → sobre mí → CTA) tiene dos piezas para reclutador (la progresión y el CV en el hero) por encima de los servicios. BRAND §3 dice freelance primero.
- **"Cómo trabajo con equipos"** habla a empleadores. Para founders: "En qué te puedo ayudar".
- **"Casos que sostienen lo que digo":** buen título. Pero las tarjetas muestran `problem` en lugar de resultado.
- **"Experiencia en producción":** ver A1.
- **`header.subtitle`** (L31) repite lo mismo que la promesa ("del problema a producción" y "problemas de producto en sistemas en producción"). Debería decir **para quién** y **dónde** (ver C).
- **Mezcla de idiomas:** "Case studies" (L1881).

### B4. Sobre mí (/about)

- **Buena idea:** "seis cosas que un founder necesita saber" y el Taekwon-Do como origen de producto (L1954). Es diferenciador y auténtico.
- **Títulos en inglés:** Builder, Product, AI, High-stakes systems, Domain-driven products, Leadership (L1930-1951).
- **Falta lo humano y lo práctico:** dónde estás (Popayán, Colombia · UTC−5), idiomas (ES nativo, EN B2, PT B1, ya en BRAND §7) y cómo es trabajar contigo (semana tipo y comunicación).
- **El H1 se repite** con el de la home ("AI Product Engineer"). Proponer "Quién soy y cómo trabajo".
- **CTA "¿Seguimos?":** ofrece primero CV y Experiencia y después "Hablemos". Invertir el orden (freelance primero) y añadir Calendly.

### B5. Blog (4 posts, sin publicar nuevos por decisión)

| Post | Intención | Encaja con el comprador | Nota |
|---|---|---|---|
| `agentic-en-produccion` (4 ago) | Founder o CTO que tiene una demo de AI | **Sí**; es el mejor | Su checklist puede volverse lead magnet. El CTA debería preseleccionar `ai-product-engineering` |
| `expo-sdk-57-nueva-arquitectura` (28 jul) | Equipo con app RN en producción | **Parcial**; dev lead que puede contratar una migración | El CTA debería ser "Auditoría de migración a New Architecture" → `mobile-product` |
| `ios-27-app-intents` (14 jul) | Dev iOS nativo | Bajo; no es tu oferta | Mantener, pero no promocionar |
| `compose-1-11-compose-first` (2 jul) | Dev Android nativo | **No encaja**: no vendes Android nativo | Considerar despublicar o mover a "notas técnicas" |

**Problemas transversales del blog:**

- 3 de 4 posts son **noticias de releases**, que caducan y atraen a desarrolladores, no a compradores.
- El último post es del 4 de agosto, pero el formulario promete "Dos al mes como máximo". El blog luce abandonado en diciembre.
- El cuerpo **no admite enlaces internos**.
- El CTA es igual en todos los posts.

**Temas con intención de compra**, para escribir como borradores sin publicar:

1. "Integrar pagos en Colombia: Wompi, MercadoPago, PayU y Bre-B en un mismo checkout" 🔒 (datos de comisiones con fuente).
2. "Doble tap, dos órdenes: idempotencia en apps que cobran" (Cheaf + demo).
3. "Un POS que vende sin internet: lo que aprendimos en 3 semanas de piloto" (Mesa Lista, cifras reales).
4. "Acreditar a 300 personas sin red: QR firmados en un campeonato nacional" (Tatami Pass).
5. "Qué no construir en tu MVP fintech" (Fintru).
6. "Cuándo un agente necesita un humano: dónde poner el gate" (multi-agente).

### B6. Microcopy

| Lugar | Hoy | Problema | Propuesta |
|---|---|---|---|
| `service-request-form.tsx:126` | "Campos mínimos para responderte con una propuesta o preguntas concretas." | Bien | Mantener |
| Select de servicio (L137-149) | 10 opciones planas, por defecto la primera (AI PE) | Obliga a elegir de un catálogo; un lead de pagos puede enviar como "AI PE" sin darse cuenta | `optgroup` "Servicios" / "Packs de alcance fijo" y opción inicial "No estoy seguro: ayúdame a decidir" |
| Mensaje (L17) | Placeholder de 25 palabras que pide presupuesto de nuevo (ya hay campo) | Redundante | "¿Qué quieres construir o arreglar, y qué pasa si no se hace?" |
| Presupuesto | "Prefiero no decirlo" como opción vacía + "Todavía no lo sé" | Dos opciones con el mismo sentido | Dejar solo "Todavía no lo sé" |
| Consentimiento (L275) | "Al enviar aceptas ser contactado/a…" | Bien, pero sin enlace a privacidad | Añadir "· Cómo uso tus datos" → aviso de privacidad (ya existe el banner de consentimiento) |
| Éxito (L257) | Mensaje bueno | Sin siguiente paso | Añadir "¿Lo hablamos ya? Agenda 30 min →" |
| Error | "Error de red." | Seco | "No pudimos enviar por un problema de conexión. Tu mensaje no se perdió:" + mailto (ya existe) |
| Caso, CTA superior | "Abrir producto", "App / store", "Repositorio" | Saca al usuario del sitio antes de leer; en Cheaf/Aplazo abre la web de otra empresa | Pasar a un bloque "Enlaces" al final, o con estilo secundario. "App / store" → "Ver en App Store" |
| Caso, CTA final | "Solicitar un proyecto similar" | Bien | + `?service=` + "o agenda 30 min" |
| Nav | "Trabajo" / H1 "Proyectos" / breadcrumb "Trabajo"; "Notas" / H1 "Blog" / breadcrumb "Notas" | Tres nombres para lo mismo | Unificar: "Casos" y "Notas" |
| Subscribe (`subscribe-form.tsx`) | "Dos al mes como máximo" | Promesa incumplida | "Solo cuando publique algo útil. Sin promociones." |
| `experience[10].company` (L354) | "JSBurbano" | Viola BRAND §1 | "jsburbano" |

### B7. Coherencia con BRAND.md y mezcla de idiomas

**Cumple:**

- nombre y marca en el footer y en el `<title>` ("· jsburbano"),
- la frase en el hero y el footer,
- orden de especialidades en `header.specialties`,
- sin "apasionado", "ninja" ni "rockstar".

**No cumple:**

- `proofLine` (orden y duplicado).
- "JSBurbano" (L354).
- Hype sin cifra: "listo para mercado" (L648), "presencia digital que convierte" (L994, Caucana, sin dato de conversión), "Story de producto lista para growth loops" (L1254).
- `Person.description` del JSON-LD en inglés.

**Mezcla ES/EN que se ve en la versión ES** (la deben resolver la i18n o la traducción):

- Overview, AI leverage, Case studies.
- Pilares de /about.
- Highlights: "SaaS ready", "Fintech product", "Client delivery", "Product marketing", "Logistics product", "MVP launch".
- "Fintru — safe daily spend", "gap knowing–doing", "overbuild of banking integrations", "boundaries por feature", "reviews", "spreadsheet", "comunidad discovery", "platforms caras".

Los términos técnicos aceptados (React Native, checkout, webhooks, human-in-the-loop) pueden quedarse.

---

## C. Cambios priorizados

Formato: **[Prioridad] Archivo / campo** → cambio → copy propuesto. 🔒 = necesita dato del dueño.

### P0 (esta semana: conversión y medición)

1. **[P0] `src/data/cv-copy.json` → `projects.web[mesa-lista].impact`** (nuevo, tras L402). Datos ya publicados:
   ```json
   "impact": [
     { "value": "30–38", "label": "pedidos cerrados por día de servicio (piloto, oct 2026)" },
     { "value": "11 min", "label": "comanda lista, mediana" },
     { "value": "20 s", "label": "tomar un pedido, mediana" },
     { "value": "$0", "label": "diferencia en los cierres de caja del piloto" }
   ]
   ```
   EN: "orders closed per service day (pilot, Oct 2026)" · "ticket ready, median" · "to take an order, median" · "cash-close difference during the pilot".
2. **[P0] `projects.web[tatami-pass].impact`**, con datos ya publicados:
   ```json
   "impact": [
     { "value": "309", "label": "credenciales emitidas con QR firmado" },
     { "value": "213", "label": "competidores acreditados" },
     { "value": "0", "label": "dependencia de la red en puerta: cada scanner valida solo" }
   ]
   ```
   Ojo: el tercero es una propiedad de diseño y no una métrica; si se prefiere solo cifras medidas, usar "55 coaches · 32 jueces". 🔒 Confirmar o quitar "filas de 30 a 40 minutos" (L446).
3. **[P0] `src/components/flagship-cases.tsx` (L55-59):** mostrar `impact[0..1]` cuando exista, en lugar de `problem`. Así Mesa Lista dice "30–38 pedidos/día" en la home.
4. **[P0] `src/components/project-detail-view.tsx`:**
   - (a) bloque "En 20 segundos" tras la descripción (L114), con `impact` y el primer `outcome`;
   - (b) renombrar L159 "Overview" → "Resumen" y L213 "AI leverage" → "Cómo usé AI";
   - (c) CTA final (L311-324): `href=/request-service?service=<servicio que tiene caseStudySlug = este slug>`, más evento y un tercer enlace a Calendly.

   Copy del bloque de cierre:
   - Título: "¿Tienes un problema parecido?"
   - Texto: "Cuéntame qué quieres construir o arreglar. Te respondo en 24–48 h hábiles con preguntas concretas o una propuesta."
   - Botones: "Solicitar un proyecto similar" · "Agendar 30 min".
   - EN: "Got a similar problem?" / "Tell me what you need to build or fix. I reply within 1–2 business days with specific questions or a proposal."
5. **[P0] `src/app/request-service/page.tsx` y `src/components/service-request-form.tsx`:**
   - Bajo el H1: "¿Prefieres hablarlo? **Agenda 30 min** →" (Calendly con UTM, evento `request_page_booking_clicked`).
   - Campo opcional nuevo "¿Cómo llegaste aquí?": LinkedIn · Recomendación de alguien · Google · GitHub · Notas del blog · Otro. Va en el payload y en `claritySetTag("service_request_source", …)`.
   - Éxito (L257): añadir "¿Lo hablamos ya? Agenda 30 min →" (`success_booking_clicked`).
   - Select (L144): `optgroup` y opción "No estoy seguro: ayúdame a decidir" (id `not-sure`; requiere que la API la acepte).
   - Placeholder del mensaje: "¿Qué quieres construir o arreglar, y qué pasa si no se hace?"
6. **[P0] Eventos en los CTAs sin medir** (ver D):
   - `src/app/services/page.tsx` (Calendly L46-55 y "Solicitar" por servicio),
   - `src/app/page.tsx` ("Solicitar" de topServices),
   - `src/app/blog/[slug]/page.tsx` (L131-157),
   - `src/app/about/page.tsx` (CTA "Hablemos").
7. **[P0] OG por página:** en `services/page.tsx`, `about/page.tsx`, `blog/page.tsx`, `projects/page.tsx` y `request-service/page.tsx`, añadir `openGraph: { title, description, url }`. En `blog/[slug]/page.tsx` añadir `openGraph.url`.
8. **[P0] Testimonios** 🔒: `testimonials` (L1841). Pedir los 4 citados en A4. No publicar ninguno sin nombre, cargo y permiso.
9. **[P0] Correcciones de marca y voz** en `cv-copy.json`:
   - L354 "JSBurbano" → "jsburbano".
   - L1659 "decido con vosotros" → "decido contigo".
   - L1735 "vuestro stack" → "tu stack".
   - L59 `proofLine` → "8+ años entregando producto en producción · Agentic Systems · Fintech & pagos · Mobile · Full-stack".
   - L1326 y L1343 (LingoQuesto): quitar las notas internas. Nuevo `detailParagraphs[2]`: "El alcance del MVP se decidió por lo que demuestra aprendizaje, no por la cantidad de contenido."
10. **[P0] Fintru vencido** (L792) 🔒: reemplazar "Base lista para pricing founder y launch May 2026" por el estado real. Si no hay datos: "Funnel de waitlist en vivo en fintru.co; integraciones bancarias pospuestas a propósito hasta validar el mensaje."

### P1 (2–3 semanas: oferta, SEO y confianza)

11. **[P1] Hero** (`hero-home.tsx:31-49`, `cv-copy.json` L31): el rol pasa a eyebrow y la promesa a H1.
    - H1: "Llevo tu producto del problema a producción: AI, pagos y mobile." (EN: "I take your product from problem to production: AI, payments and mobile.")
    - `subtitle` (L31): "Para startups y empresas en EE. UU., LATAM y Europa que necesitan un producto en producción, no un prototipo. Trabajo en tu zona horaria (UTC−5), en español o inglés."
      - EN: "For startups and companies in the US, LATAM and Europe that need a product in production, not a prototype. I work in your time zone (UTC−5), in English or Spanish."
    - Quitar "Ver CV" del hero; ya está en la ruta "Contrátame" y en el footer.
12. **[P1] `career-stats.tsx`:** sustituir 2 de las 4 cifras de inventario por cifras de resultado ya publicadas:
    - "309 · credenciales emitidas en un campeonato nacional"
    - "30–38 · pedidos por día en un restaurante en producción (piloto)"
    - Mantener "7 pasarelas" y "8+ años".
13. **[P1] /services, escalera de oferta** (`services`, `servicePacks`, `services/page.tsx`):
    - Nuevo primer servicio `product-diagnostic` 🔒 (precio, duración):
      - título: "Diagnóstico de producto"
      - descripción: "Una o dos semanas para revisar tu producto, tu checkout o tu prototipo de AI. Sales con un plan priorizado: qué arreglar, qué no construir y cuánto cuesta lo siguiente."
      - entregables: "Revisión de flujos críticos y código", "Mapa de riesgos (pagos, datos, fallos)", "Plan priorizado con estimación", "Sesión de entrega de 60 min"
      - EN: "Product diagnostic. One to two weeks reviewing your product, checkout or AI prototype. You get a prioritized plan: what to fix, what not to build, and what the next step costs."
    - Etiqueta del aside: "Desde" solo si `priceHint` empieza por "USD"; si no, "Modalidad".
    - Cifra de referencia 🔒 para AI PE, MVP y Mobile (aunque sea "desde USD X").
    - Fusionar `ai-workflows` con `automation-pack`, o explicar en una línea la diferencia ("equipo de desarrollo" frente a "operaciones de negocio").
    - Retitular la sección de packs: "Packs de alcance fijo".
14. **[P1] FAQ** (campo nuevo `faq` en `cv-copy.json`, render en /services y /request-service, y schema `FAQPage`). Borrador con datos ya existentes salvo los 🔒:
    - **¿Trabajas con empresas fuera de Colombia?** Sí. Trabajo en UTC−5, en español o inglés (B2 certificado), y facturo en USD.
    - **¿Cómo cobras?** Proyecto cerrado o retainer acotado. El alcance y la propuesta se firman por escrito antes de cualquier cobro.
    - **¿De quién es el código?** 🔒
    - **¿Qué pasa después del lanzamiento?** Handover documentado y una ventana de soporte acotada. Si hace falta más, retainer.
    - **¿Usas AI para programar?** Sí, para acelerar código, refactor y documentación. Pagos, persistencia y permisos tienen siempre revisión humana.
    - **¿Cuánto tardas en responder?** 24–48 h hábiles, con preguntas concretas o una propuesta.
15. **[P1] Schema** (`src/components/json-ld.tsx`):
    - `ProfessionalService` (`name: "jsburbano"`, `founder: Person`, `areaServed: ["US","LATAM","EU"]`, `availableLanguage: ["es","en"]`, `hasOfferCatalog` con los servicios y su precio cuando sea numérico).
    - En `Person`: `description` = `professionalSummaryEs` en ES; quitar jsburbano.dev de `sameAs`; añadir calendly.com/jsburbano.
16. **[P1] Títulos y descripciones:**
    - Home (`seo.title`, L3): "Jhoan Burbano · AI Product Engineer freelance: AI, pagos y mobile".
    - /services: título "Servicios: AI en producción, pagos y apps React Native"; descripción "Diagnóstico, MVP, integración de pagos, apps React Native y agentes en producción, cada servicio con el caso que lo respalda. Proyecto cerrado o retainer."
    - /request-service: título "Cuéntame tu proyecto"; descripción "Respuesta en 24–48 h hábiles con preguntas concretas o una propuesta. Alcance por escrito antes de cualquier cobro."
    - /about: H1 "Quién soy y cómo trabajo".
17. **[P1] /about** (`about.pillars`, L1928-1953): títulos en ES ("Construyo", "Producto", "AI", "Sistemas donde fallar cuesta", "Productos de dominio", "Liderazgo"). Añadir el bloque "Popayán, Colombia · UTC−5 · Español nativo, inglés B2, portugués B1". CTA: "Hablemos" primero y Calendly.
18. **[P1] Cheaf outcomes** (L1471-1475) 🔒: si no hay cifra autorizada, usar capacidades concretas ya descritas en el caso:
    - "Toda acción con consecuencia económica es idempotente desde el cliente: un doble tap no crea dos órdenes."
    - "Onboarding medido paso a paso antes de rediseñarlo."
    - "Fronteras por feature que permiten al equipo entregar en paralelo."
19. **[P1] Checkout BNPL:** completar Contexto, Decisiones y Arquitectura al nivel de Cheaf, o quitar el botón "Caso BNPL" de la home (`page.tsx`) y dejar solo "Fintech & pagos".
20. **[P1] Blog** (`src/types/blog.ts` + `post-body`):
    - soporte de enlaces `[texto](/ruta)` en `renderInline`;
    - campo opcional `cta: { serviceId, title, body }`;
    - en `agentic-en-produccion`: `serviceId: "ai-product-engineering"`, título "¿Tu demo de AI tiene que llegar a producción?";
    - en `expo-sdk-57…`: `serviceId: "mobile-product"`, título "¿Tu app sigue en SDK 54 o anterior?".
21. **[P1] Apex 307 → 308:** en el panel de Vercel → Domains (acción del dueño).
22. **[P1] Mezcla de idiomas** en `highlight` y títulos (ver B7). Hasta que exista i18n, traducir los highlights: "SaaS ready" → "Listo para operar", "Client delivery" → "Cliente", "Fintech product" → "Producto fintech", "MVP launch" → "MVP lanzado". En `audienceRoutes` L1881, "Case studies" → "Casos".

### P2 (mes siguiente: demos, lead magnets y pulido)

23. **[P2] Demos en los casos:** Tatami Pass QR offline, Mesa Lista sin internet, doble tap en el checkout y traza del multi-agente (ver A7). Componente `<CaseDemo id>` en `project-detail-view.tsx` tras "Decisiones de producto".
24. **[P2] Estimador de alcance** en /services, usando solo los rangos publicados, con salida a `/request-service?service=…`.
25. **[P2] Checklist "¿Tu agente está listo para producción?"** como scorecard (sale del post agentic).
26. **[P2] Logos de empleadores** 🔒 (permiso), con la etiqueta "He construido en equipos de".
27. **[P2] Disponibilidad** 🔒 en el hero o en /services: "Disponible para 1 proyecto nuevo desde [mes]".
28. **[P2] Blog:** despublicar o archivar `compose-1-11-compose-first`. Escribir como borradores los 6 temas de B5. Cambiar la promesa del formulario de suscripción.
29. **[P2] Home:** mover "Cómo se llega hasta aquí" (`CareerProgression`) solo a /about y /experience. Subir servicios por encima de "Últimas notas". Retitular "Cómo trabajo con equipos" → "En qué te puedo ayudar".
30. **[P2] Unificar nombres de navegación:** "Casos" en nav, H1 y breadcrumb; "Notas" en nav, H1 y breadcrumb.
31. **[P2] Higiene de copy:** Movelo L1293 "poca control" → "poco control"; L1280 "platforms caras" → "plataformas caras". Revisar que las landings de Sportiva y Movelo no muestren testimonios ni métricas inventadas (L1251). Caucana L994 "que convierte" → "pensada para inscribir" (sin dato, no se afirma conversión).
32. **[P2] Mesa Lista actualizada** 🔒: exportar el CSV de *Admin → Uso y flujo* (BRAND §9.4) y añadir una fila "Hoy" junto a "Piloto".

---

## D. Eventos y embudos de Clarity

**Reglas para los nombres nuevos:**

- Nombre **fijo** en snake_case y la variable en **etiqueta** (`claritySetTag`). Hoy se generan eventos dinámicos (`project_opened_<slug>`, `pack_cta_<id>`, `route_build_<label>`), que fragmentan el embudo; Clarity no agrupa por prefijo.
- Se mantienen los existentes por continuidad (UTM-LINKS §3) y se añade el nombre canónico en paralelo.
- Recordatorio: Clarity solo mide a quien acepta el aviso. Vercel Web Analytics da el total.

### D1. Eventos nuevos

| Evento | Dónde se dispara | Etiquetas | Embudo |
|---|---|---|---|
| `booking_clicked` | **Todo** enlace a Calendly (hero de services, rutas, CTA final, post, caso, about, request, éxito). Se mantienen `final_cta_booking_clicked` y `calendar_clicked` | `booking_surface` = services_hero / route_build / final_cta / post / case / about / request_page / success | F2 Reserva |
| `services_booking_clicked` | /services, botón "Agendar 30 min para cerrar el rango" (hoy sin evento) | — | F2, F4 |
| `request_page_booking_clicked` | /request-service, enlace a Calendly nuevo | — | F1, F2 |
| `success_booking_clicked` | Mensaje de éxito del formulario | `last_service_id` (ya existe) | F2 |
| `service_cta_clicked` | Botones "Solicitar" de cada servicio en /services y en la home (hoy sin evento) | `service_id`, `cta_surface` = services / home | F4 Servicios→lead |
| `pack_cta_clicked` | Tarjeta de pack (se mantiene `pack_cta_<id>`) | `service_id` | F4 |
| `case_viewed` | Al montar `/projects/[slug]` | `case_slug`, `case_tier` | F3 Caso→lead |
| `case_impact_viewed` | IntersectionObserver en el bloque "En 20 segundos" / `impact` | `case_slug` | F3 |
| `case_outcomes_viewed` | IntersectionObserver en "Resultados" | `case_slug` | F3 |
| `case_cta_request_clicked` | CTA final del caso → /request-service | `case_slug`, `service_id` | F3 |
| `case_external_opened` | "Abrir producto", "App Store" y "Repositorio" (se mantienen `project_detail_*`) | `case_slug`, `link_type` = web / app / repo | F3 (fuga) |
| `post_viewed` | Al montar `/blog/[slug]` | `post_slug` | F5 Blog |
| `post_read_75` | Scroll al 75 % del cuerpo | `post_slug` | F5 |
| `post_cta_request_clicked` | CTA "Solicitar servicio" del post | `post_slug`, `service_id` | F5 |
| `subscribe_started` | Primer foco en el email de suscripción (ya existe `subscribe_success`) | `subscribe_source` | F5 |
| `about_cta_clicked` | CTAs de /about | `cta_target` = request / booking / cv | F1, F7 |
| `service_request_service_changed` | El usuario cambia el servicio preseleccionado | `from_service_id`, `to_service_id` | F1 (calidad de la preselección) |
| `service_request_invalid` | Evento `invalid` del formulario (campo requerido vacío o email inválido) | `invalid_field` | F1 (entre `started` y `submitted`) |
| `service_request_source` *(etiqueta, no evento)* | Al enviar, valor de "¿Cómo llegaste aquí?" | `service_request_source` | F8 Atribución |
| `faq_opened` | Abrir una pregunta de la FAQ | `faq_id` | F4 (objeciones) |
| `demo_opened` | La demo entra en el viewport o se pulsa "Probar" | `demo_id` = qr_verify / offline_pos / checkout_double_tap / agent_trace / scope_estimator | F6 Demos |
| `demo_interacted` | Primera interacción (escanear, apagar red, pulsar pagar…) | `demo_id` | F6 |
| `demo_completed` | Llega al "momento ajá" (rechazo de QR alterado, 1 orden en lugar de 2, gate humano) | `demo_id` | F6 |
| `demo_cta_clicked` | CTA bajo la demo → /request-service o Calendly | `demo_id`, `service_id` | F6 |
| `estimator_completed` | El estimador de alcance devuelve una recomendación | `recommended_service_id`, `est_platform`, `est_payments`, `est_ai` | F6, F4 |
| `leadmagnet_submitted` | Envío de correo del checklist o la guía | `leadmagnet_id` | F5 |
| `testimonial_link_clicked` | Enlace ↗ de un testimonio | `testimonial_author` | Confianza |
| `lang_switched` | Selector ES/EN (i18n en curso) | `lang_to` | Transversal |
| `first_touch` *(etiquetas al aterrizar)* | Primera página vista con `utm_*`, guardada en sessionStorage y reenviada al enviar el formulario | `landing_page`, `first_utm_source`, `first_utm_campaign` | F8 |

Los eventos existentes que se mantienen son los de UTM-LINKS §3: `hero_work_with_me_clicked`, `final_cta_*`, `route_*`, `service_request_started`, `service_request_submitted`, `service_request_success`, `contact_submitted`, `service_request_error`, `service_request_mailto_fallback`, `calendar_clicked`, `cv_downloaded`, `subscribe_success`, `nav_click_*`.

### D2. Embudos en Clarity

| Embudo | Pasos |
|---|---|
| **F1 Formulario** | URL `/request-service` → `service_request_started` → `service_request_submitted` → `service_request_success`. Diagnóstico extra: `service_request_invalid`, `service_request_service_changed`, `service_request_error` |
| **F2 Reserva** | Cualquier página → `booking_clicked` (desglosado por `booking_surface`). Cierre fuera de Clarity: reservas de Calendly con `utm_campaign=agendar` |
| **F3 Caso → lead** | `case_viewed` → `case_impact_viewed` → `case_outcomes_viewed` → `case_cta_request_clicked` → `service_request_success`. Fuga: `case_external_opened` |
| **F4 Servicios → lead** | URL `/services` → `service_cta_clicked` / `pack_cta_clicked` / `services_booking_clicked` → `service_request_started` → `service_request_success` |
| **F5 Blog → relación** | `post_viewed` → `post_read_75` → (`post_cta_request_clicked` → `service_request_success`) o (`subscribe_started` → `subscribe_success`) |
| **F6 Demos** | `demo_opened` → `demo_interacted` → `demo_completed` → `demo_cta_clicked` → `service_request_success` / `booking_clicked` (por `demo_id`) |
| **F7 Reclutador** | `route_hire_cta` / `hero_cv_clicked` / `about_cta_clicked[cv]` → URL `/cv` → `cv_downloaded` |
| **F8 Atribución** | Segmentar F1 y F2 por `first_utm_source` y por `service_request_source`, y cruzar con Calendly (UTM) y con los correos de lead reales (rutina mensual de UTM-LINKS §4) |

### D3. Cómo leer los cambios de C con estos embudos

| Cambio | Qué mirar |
|---|---|
| Cifras `impact` (C1–C4) | Sube la proporción `case_viewed` → `case_cta_request_clicked`, y `case_outcomes_viewed` deja de ser el paso con más caída |
| Calendly en el formulario y en el éxito (C5) | `request_page_booking_clicked` + `success_booking_clicked` frente a solo `service_request_success` |
| Preselección en casos y posts (C4, C20) | Baja `service_request_service_changed` |
| Escalera de oferta y FAQ (C13–C14) | `faq_opened` (qué objeción pesa) y la proporción `services` → `service_cta_clicked` por `service_id` (¿se elige el diagnóstico?) |
| "¿Cómo llegaste?" (C5) | % de leads con fuente conocida; la meta es ≥ 70 % |
