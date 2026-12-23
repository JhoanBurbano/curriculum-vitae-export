# Auditoría de producto/UX y diseño visual: jsburbano.dev

**Fecha:** 2026-12-22

**Método:** lectura del código del repo; HTML en vivo revisado con `curl`/`fetch`; capturas con Chrome headless a 1440 px y 390 px; comprobación del móvil real a 375 px y del tema claro en el panel de navegador. No se enviaron formularios.

**Salvedad:** en las capturas móviles headless el texto aparece cortado a la derecha. Es un fallo de la ventana mínima del Chrome headless: a 375 px emulado, `scrollWidth` es 375 en home y en los casos, así que no hay overflow real.

---

## A. Producto / UX

### A1. Arquitectura de información y navegación
- **Nav** (`src/components/site-nav.tsx:31-37`): Trabajo · Experiencia · Notas · Servicios · Sobre mí, más el CTA "Hablemos".
  - Para una audiencia que es primero de clientes freelance, **Servicios va en 4.º lugar, detrás de Experiencia y Notas**. Ese orden habla al reclutador.
  - Orden propuesto: Trabajo · Servicios · Notas · Sobre mí. Experiencia puede quedar dentro de Sobre mí o al final.
- **CTA "Hablemos" en el nav**: solo aparece desde `lg` (`site-nav.tsx:110`, `hidden … lg:inline-flex`). Entre 768 y 1023 px (tablet o laptop pequeña) no hay CTA visible en la barra, y el menú hamburguesa tampoco aparece porque es `md:hidden`. Cambiar a `md:inline-flex`.
- **Orden de la home** (`src/app/page.tsx`): hero → stats → dos caminos → casos → fintech → trayectoria → **notas** → **servicios** → sobre mí → CTA final.
  - Los servicios (lo que se compra) van detrás del blog. Deberían ir justo después de los casos.
  - El bloque "Sobre mí" (`page.tsx:168-181`) repite lo que ya hace `/about`: cortarlo o fusionarlo con el CTA final.
- **Footer** (`src/components/site-footer.tsx`):
  - No incluye correo ni Calendly; un visitante que llega al final no tiene contacto directo.
  - `footerLinks` incluye "Portfolio", que abre el propio sitio en una pestaña nueva (`target="_blank"`).
  - Todos los enlaces miden 20 px de alto (medido), por debajo de 24 px (WCAG 2.5.8) y de los 44 px recomendados en táctil.
- **/cv tiene dos `<h1>`**: `src/app/cv/page.tsx:47` y `src/components/cv-print/cv-print-view.tsx:47`. El de la vista impresa debería ser `<p>` o `<h2>`.

### A2. Recorridos principales
**Cliente que evalúa y luego contacta** (home → caso → /request-service)
1. **El hero funciona.** H1 = rol, la frase de marca y un CTA lima claro.
2. **El caso es el punto débil.**
   - Página de unos 6.400 px en móvil, columna única `max-w-3xl` (`project-detail-view.tsx:92`) con hasta 15 secciones numeradas de texto.
   - **Las cifras aparecen en la sección 11 ("Resultados").** En Mesa Lista (30–38 pedidos/día, 11 min por comanda, 20 s por pedido, 68 % de pagos por Bre-B, $0 de descuadre) están en bullets al final.
   - `impact` es `null` en **todos** los proyectos de `cv-copy.json`, así que las tarjetas de métricas (`project-detail-view.tsx:229-241`) nunca se muestran.
   - No hay CTA a mitad de página ni CTA fijo.
3. **El CTA final del caso pierde contexto.** "Solicitar un proyecto similar" (`project-detail-view.tsx:312-317`) enlaza a `/request-service` sin `?service=` ni referencia, y no dispara evento en Clarity. Se pierde qué caso convirtió.
4. **Mesa Lista, Tatami Pass, multi-agente y Cheaf no tienen nada que probar.** No tienen `webUrl` y no se renderiza "Abrir producto". Es justo el hueco que cubren las demos de la sección C.

**Reclutador que busca el CV**
- Funciona bien: "Ver CV" en el hero, la ruta "Contrátame" y `/cv` con impresión/descarga.
- **Fricción:** el CV está en inglés y el sitio en español (deuda ya registrada en BRAND §9).

### A3. Formulario `/request-service`
Archivos: `src/components/service-request-form.tsx` y `src/app/api/service-request/route.ts`.

| # | Problema | Evidencia | Arreglo |
|---|---|---|---|
| 1 | **El formulario no está en el HTML del servidor.** `useSearchParams` dentro de `<Suspense>` hace que el SSR solo entregue un skeleton que pulsa; el HTML de `/request-service` tiene un único encabezado (el H1). En móvil lento, la página de conversión aparece vacía hasta hidratar. | `request-service/page.tsx:41-43` | Leer `searchParams` en el server component (prop `searchParams` de la página, Next 16) y pasar `defaultService` como prop. Quitar `useSearchParams`. |
| 2 | **Validación cliente/servidor desalineada.** El servidor exige `message.min(10)` y `name.min(2)`, y responde 422 con el texto genérico "Datos inválidos". El cliente solo tiene `required`, así que "Hola" pasa en el cliente y falla en el servidor. Además, ese 422 **ofrece el mailto de respaldo**, como si fuera un fallo de entrega. | `route.ts:30,36,121`; `form.tsx:89-101` | Añadir `minLength={10}` y `minLength={2}`. Mapear `details.fieldErrors` a errores por campo con `aria-invalid` y `aria-describedby`. Mostrar el mailto solo con 5xx o error de red. |
| 3 | **No hay errores por campo**, solo un `Message` global encima del botón. | `form.tsx:256-272` | Error inline debajo de cada input y foco al primer campo inválido. |
| 4 | **El éxito no cierra el ciclo.** El formulario sigue visible y vacío, con un mensaje pequeño. No ofrece el siguiente paso (Calendly) ni mueve el foco. | `form.tsx:103-108,256` | Sustituir el formulario por un panel de éxito ("Recibido. ¿Adelantamos? Agenda 30 min →" con `bookingUrl`) y llevar el foco a su `h2`. |
| 5 | **El selector "Tipo de trabajo" tiene 10 opciones** mezcladas (servicios core, packs y "Marca y landing para academias"). Lo preselecciona `services[0]` ("AI Product Engineering"), lo que sesga el dato cuando el visitante no lo cambia. | `form.tsx:39`; `cv-copy.json services` | Agrupar con `<optgroup>` (Servicios / Packs) y añadir una opción por defecto "No estoy seguro / quiero orientación". |
| 6 | **"Presupuesto: Prefiero no decirlo" está preseleccionado**, lo que invita a no calificar. | `form.tsx:214` | Placeholder "Selecciona…" y la opción "Todavía no lo sé" ya existe. |
| 7 | **No hay CTA alternativo de Calendly** en el aside, y el aside abre con "Packs rápidos", que distraen en plena conversión. | `request-service-aside.tsx` | Añadir "¿Prefieres hablar? Agenda 30 min" con evento. |
| 8 | **Copy de consentimiento sin enlace a política** de tratamiento de datos (Ley 1581). | `form.tsx:275` | Enlazar una página de privacidad. |
| 9 | **La regla `isTooFast` puede rechazar envíos legítimos con autocompletar** con un 429 y el mensaje "demasiado rápido". | `route.ts:113` | Revisar el umbral en `src/lib/server/guard.ts` y tratar ese 429 sin asustar al usuario (reintento automático). |

### A4. UX móvil
- **El banner de consentimiento tapa casi el 40 % del primer viewport** en móvil (verificado a 375×812), justo cuando llega el tráfico de LinkedIn.
  - En `consent-banner.tsx:16`: hacerlo compacto en una línea, con botones en fila, y `max-h` más bajo en móvil.
- **No hay CTA persistente en móvil**: el CTA "Hablemos" vive dentro del menú. Propuesta: barra fija inferior en las páginas de caso y en `/services` ("Hablemos de tu producto"), que se oculte en `/request-service`.
- **Los chips de "Dos caminos"** miden unos 28 px de alto (`audience-routes.tsx:51,61`, `py-1.5 text-xs`): objetivos táctiles pequeños.
- **La foto del hero va después del texto en móvil** (bien). El chip `HeroAsideAccent` se oculta en móvil (`hidden sm:flex`), y está bien así.

### A5. Accesibilidad
- **Filtros de /projects:** `role="tablist"` y `role="tab"` sin `tabpanel` ni flechas de teclado (`projects-showcase.tsx:156-165`). Es un uso incorrecto de ARIA. Usar botones con `aria-pressed`.
- **Focus visible:**
  - Solo el logo tiene anillo `focus-visible` (`site-nav.tsx:70`).
  - Los CTAs pill, los links del nav, las cards de casos, los chips y el footer dependen del outline del navegador, que sobre el lima o con `rounded-full` es casi invisible.
  - Añadir una utilidad global en `globals.css`: `:where(a,button,select,input,textarea):focus-visible{outline:2px solid var(--accent-ink);outline-offset:2px}`.
- **Inputs del formulario:** usan `outline-none` + `focus:ring-2` con `ring-[var(--accent)]` (`form.tsx:142,166…`). En tema claro, el anillo `#bfff00` sobre `#fafafa` da unos 1,15:1 y no se ve. Usar `--accent-ink` para el anillo en claro.
- **`Message` de error** usa `text-red-600` sobre `rgba(239,68,68,.1)`: el contraste es suficiente. Bien.
- **Texto de 10 px** (`text-eyebrow`) usado como texto de lectura: `priceNote` y disclaimer en `service-pack-card.tsx:36,40`. Subir a `text-xs`.
- **Imágenes:** todas tienen `alt` (verificado en el HTML de las 13 páginas) y los alt de las capturas son descriptivos. Bien.
- **Encabezados:** el orden es correcto (H1 → H2 → H3) salvo los dos H1 de `/cv`. En el caso, "Capturas" y "Stack" son eyebrows sin heading.
- **Contraste del lima en claro:** ya está resuelto con `--accent-ink` (`#5c7a00`, 4,75:1). Hay que vigilar que ningún texto use `--accent` en claro.

### A6. Señales de rendimiento
1. **El contenido de los casos depende de la hidratación.**
   - `project-detail-view.tsx` es `"use client"` completo.
   - El encabezado y cada `SectionBlock` arrancan en `opacity:0` (`fadeUp.initial`, líneas 15-17 y 93). El HTML de cada caso tiene **18 `opacity:0` inline** (medido).
   - Hasta que React hidrata, el título y el texto del caso no se ven. La portada sí se ve. En la captura del panel, con ~2 s, la home solo mostraba el H1.
   - Lo mismo pasa en `/projects`: 9 tarjetas en `opacity:0` (`projects-showcase.tsx:45`).
   - **Arreglo:** convertir `ProjectDetailView` en server component y animar solo con CSS, o usar `whileInView` con `initial={false}` en SSR. Nunca partir de opacity 0 en contenido above-the-fold. Es la misma regla que ya aplica `page-motion.tsx`.
2. **El payload de la home es de 207 KB de HTML**, contra unos 65 KB en un caso. `<HeroHome data={c} />` (`page.tsx:34`) es client component y recibe **todo el `cv-copy.json`** serializado en el payload RSC; `CareerStats cv={c}` igual. Pasar solo los campos necesarios (`header`, `heroAside`, `professionalSummary`, `projectCount`).
3. **JS de unos 245 KB comprimidos** en una página de caso (10 chunks, medido con brotli), sobre todo React y framer-motion. Para contenido estático, mover las animaciones a CSS o a `LazyMotion` con `domAnimation` (`src/providers/motion-provider.tsx`).
4. **Imágenes:** las portadas webp pesan entre 19 y 78 KB y usan `next/image` con `sizes` correctos. Bien. La foto `photo.jpg` (85 KB) pasa por `next/image` con `priority`. Bien.
5. **Posible LCP:** H1 en home (sin opacity, bien) y portada en los casos (`priority`, bien), pero el texto del caso tiene el problema del punto 1.

### A7. Estados vacíos y de error
- **Testimonios:** `testimonials: []` y el componente desaparece. Bien, pero es una oportunidad de prueba social que falta.
- **Filtro de /projects sin resultados:** tiene estado vacío. Bien. El contador "7 visibles" no aporta nada y parece un debug: quitarlo.
- **`not-found.tsx`:** existe. Conviene que ofrezca "Ver casos" y "Hablemos".

### A8. Paridad de temas claro/oscuro
- El tema claro se ve correcto: CTAs lima con texto negro y eyebrows en `--accent-ink`.
- **Puntos a revisar:**
  - El chip `HeroAsideAccent` usa un fondo casi negro fijo (excepción documentada en `hero-aside-accent.tsx:3-9`); en claro es un parche oscuro.
  - Los blobs `accent-2` (índigo) de fondo en claro (`hero-home.tsx:27`) ensucian.
  - El marco de teléfono usa `border-[var(--fg)]/85`: negro en claro, casi blanco en oscuro. Es aceptable.

---

## B. Diseño visual

1. **Jerarquía:** el hero es fuerte (Syne uppercase de 7xl). Después todos los H2 de sección miden lo mismo (`text-2xl sm:text-3xl`) y todas las secciones tienen el mismo ritmo `py-16 sm:py-20`, así que la home se lee como una lista plana de 10 bloques del mismo peso. Propuesta: dos niveles de sección, con un "momento" grande para casos y CTA y uno compacto para el resto.
2. **Escala tipográfica:** buen uso de dos familias (Syne + Geist). Las cards de pack mezclan `text-eyebrow` (10 px) con contenido de lectura.
3. **El lima se usa como acento y como relleno de demasiados elementos.**
   - En la home (escritorio, primer scroll) compiten 4 rellenos lima: CTA del nav, CTA del hero, "Agendar 30 min" y "Ver CV completo".
   - Los badges lima ("EN PRODUCCIÓN", "DESTACADO") aparecen en **todas** las cards, así que dejan de destacar.
   - Regla propuesta: relleno lima **solo** para el CTA primario de conversión. "Ver CV completo" (`audience-routes.tsx:84`) pasa a outline. El badge "Destacado" se quita en `/projects`, donde todas las cards son destacadas.
4. **Imágenes de los casos:**
   - La portada de Mesa Lista es una captura de KDS con dos tickets y un 70 % de vacío negro. A 300 px (fila de la home) es ilegible y en el detalle se ve vacía.
   - La de Tatami Pass a 300 px es ruido.
   - **Multi-agente y Cheaf no tienen portada:** en `/projects` la card del multi-agente queda junto a la de Tatami con unos 400 px de hueco vacío (alturas desiguales). En la home, sus filas no tienen columna derecha.
   - **Arreglo:** portadas compuestas (dispositivo + recorte con zoom en la parte interesante + 1 cifra superpuesta). Para multi-agente y Cheaf, usar la demo (sección C) o un diagrama ilustrado como portada. En la grid de `/projects`, `items-start` o una portada placeholder obligatoria.
5. **Layout del caso:**
   - Columna de 768 px en una pantalla de 1440 px, con mucho vacío lateral.
   - Propuesta: hero del caso a ancho completo `max-w-6xl` con cifras en 3 columnas, demo o portada grande, y después el cuerpo en 2 columnas: índice fijo con los 15 bloques y "Hablemos" a la izquierda, texto a la derecha.
   - La numeración "01–15" como eyebrow lima aporta poco. Agrupar en 4 actos: Problema · Decisiones · Arquitectura · Resultados.
6. **Consistencia de idioma:** los títulos de sección del caso mezclan inglés ("Overview", "AI leverage") con español. Lo mismo pasa con "Case studies" en la ruta de clientes (`cv-copy.json audienceRoutes`).
7. **Wordmark e isotipo:**
   - El isotipo va en un cuadrado negro con `ring-white/15` (`site-nav.tsx:72`). En tema claro es un bloque negro, lo cual es aceptable y coherente con BRAND.
   - El wordmark se oculta en móvil (`hidden sm:inline`), así que en móvil solo se ve "JS" y la marca *jsburbano* no aparece en el primer viewport móvil. Mostrarlo también en móvil, a menor tamaño.
8. **Detalles de pulido:**
   - En la home, la card "Construyamos algo" tiene un hueco vertical respecto a "Contrátame" porque esta tiene más chips. Ya usa `flex-1` en la descripción; alinear con `mt-auto` en el bloque de chips.
   - En las stats, "4 productos con dominio público en vivo" es una cifra débil para el segundo bloque de la home. Cambiarla por una métrica de un caso (p. ej. "309 credenciales", "11 min por comanda").
   - La grid de pasarelas con celda `col-span-2` (`page.tsx:97-110`) está bien resuelta.
   - Las flechas "→" se mezclan con y sin `&nbsp;` y con un espacio previo distinto entre componentes.

---

## C. Demos interactivas (sin backend) para las páginas de caso

**Ubicación común:** nuevo componente `src/components/demos/<slug>-demo.tsx` cargado con `next/dynamic` (`ssr:false`, skeleton con altura fija para no generar CLS). Se monta en `project-detail-view.tsx` justo después de la portada (o sustituyéndola), con el título "Pruébalo" y una nota "Simulación en el navegador: datos ficticios". Campo nuevo en el JSON: `demo: "mesa-lista"`.

**Eventos comunes a todas:** `demo_viewed_<slug>` (IntersectionObserver al 50 %), `demo_started_<slug>` (primera interacción), `demo_completed_<slug>` (llega al "aha"), `demo_reset_<slug>`, y `demo_cta_clicked_<slug>` en el CTA posterior "¿Quieres algo así para tu negocio? Hablemos →", que lleva a `/request-service?service=…&ref=demo_<slug>`.

Ranking por impacto para vender a clientes freelance:

### 1. Mesa Lista: "Toma un pedido y mira cómo llega a cocina" (impacto alto · complejidad M, 1,5–2 días)
- **Qué muestra:** el corazón del producto. Pedido en 3 toques → KDS → listo, **aunque no haya internet**.
- **UI:** a la izquierda, un teléfono de mesero (mesas 1–6 → menú del día con 6 platos, cantidades → Enviar). A la derecha, la TV de cocina (columnas Nuevos / Preparando / Listos).
- **Interacciones:**
  - Tocar la mesa, añadir platos y enviar: el ticket aparece en el KDS con un temporizador.
  - Tocar el ticket en el KDS para avanzar de estado; el mesero recibe "Listo, mesa 3".
  - **Interruptor "Cortar internet":** aparece el badge "Sin internet · vendiendo local"; los pedidos siguen fluyendo y un contador "pendientes de sincronizar a la nube: N" se vacía al reconectar.
  - Botón "Cerrar caja": resumen con "$0 de diferencia".
- **Estado:** `useReducer` con `{tables, orders:[{id,table,items,status:'new'|'prep'|'ready'|'served',createdAt}], online:boolean, syncQueue:[]}`. Las acciones son ADD_ITEM, SEND, ADVANCE, TOGGLE_ONLINE y SYNC. Se puede persistir en `sessionStorage`.
- **Eventos:** `demo_mesa_order_sent`, `demo_mesa_ticket_advanced`, `demo_mesa_offline_toggled` (la señal clave del "aha"), `demo_mesa_cash_closed` → `demo_completed_mesa-lista`.
- **Por qué es la primera:** cualquier dueño de restaurante lo entiende en 10 s y demuestra local-first sin explicarlo.

### 2. Tatami Pass: "Valida una credencial en la puerta" (alto · M, 1,5 días)
- **Qué muestra:** QR firmado, validación offline y antipassback.
- **UI:** un mazo de 4–5 credenciales de ejemplo (competidor, coach, juez, una revocada, una falsificada) y un "scanner de puerta" (Puerta A / Puerta B). Arrastrar o tocar la credencial para "escanear".
- **Resultados:**
  - ✅ Válida (verde, foto, rol, zona permitida).
  - ⛔ Revocada.
  - ⚠️ Duplicada / antipassback ("ya entró por la Puerta A hace 2 min").
  - ❌ Firma inválida (QR alterado: el usuario puede "editar" un carácter del payload y ver fallar la firma).
- **Firma real:** se puede firmar con Ed25519 en el navegador mediante `crypto.subtle` (Ed25519 tiene soporte amplio en 2026); si no, un HMAC simulado. El interruptor "sin red" confirma que valida igual.
- **Estado:** `{credentials:[{id,role,zones,revoked,payload,sig}], scans:[{credId,gate,at,result}], online}`. La tabla de escaneos es append-only y muestra el hash encadenado (refuerza la decisión de producto).
- **Eventos:** `demo_tatami_scan` (+ tag `demo_tatami_result` = valid/revoked/duplicate/forged), `demo_tatami_tamper_tried`, `demo_completed_tatami-pass` cuando se han visto 3 resultados distintos.

### 3. Sistema multi-agente: "De la spec al PR" (alto para la audiencia AI · M–L, 2–3 días)
- **Qué muestra:** orquestador → agentes por rol → gate humano. Resuelve además la falta de portada del caso.
- **UI:**
  - El usuario elige 1 de 3 peticiones ("Añadir login con magic link", "Arreglar doble cobro", "Pequeño cambio de copy").
  - Un timeline animado muestra el routing: la petición pequeña salta roles, lo que ilustra la decisión "una petición pequeña no paga el coste de todos los roles".
  - Cada agente emite un JSON estructurado visible (spec, diseño, plan, diff, QA). Un reintento acotado falla una vez y luego pasa.
  - Al final, **gate humano**: botones "Aprobar a producción" / "Rechazar con comentario".
- **Implementación:** guion determinista precalculado, sin LLM real.
- **Estado:** máquina de estados `{scenario, step, agentOutputs[], retries, gate:'pending'|'approved'|'rejected'}`.
- **Eventos:** `demo_agents_scenario_<id>`, `demo_agents_output_expanded`, `demo_agents_gate_approved` / `_rejected` → `demo_completed_multi-agent-product-system`.

### 4. Fintru: "Tu número de gasto seguro de hoy" (medio-alto · S, 0,5–1 día)
- **UI:** ingresos del mes, gastos fijos, meta de ahorro y días hasta el próximo pago, con sliders en moneda local (COP/MXN/USD). Muestra **un solo número grande**: "Hoy puedes gastar $X". Opción de registrar "gasté $Y hoy" para ver cómo se ajusta el de mañana.
- **Estado:** fórmula pura `(ingreso − fijos − meta − gastado) / díasRestantes` en un hook. Es la mejor relación impacto/esfuerzo.
- **Eventos:** `demo_fintru_input_changed` (con debounce), `demo_fintru_spent_logged`, `demo_completed_fintru` y `demo_fintru_waitlist_clicked` (salida a fintru.co con UTM).

### 5. Checkout / BNPL con riesgo (medio · M, 1–1,5 días; caso `checkout-riesgo-aplazo`)
- **UI:** un checkout con 3 planes de pago a plazos. Un panel de "señales de riesgo" (monto, historial, dispositivo nuevo) decide aprobar, pedir verificación o rechazar.
- **Botones de "romper el camino feliz":** doble clic en Pagar, timeout de la pasarela, webhook duplicado. Muestra idempotencia y estados ambiguos resueltos.
- Encaja con la frase de la home "el producto son los estados de fallo". Sirve también para Cheaf (doble tap que duplica la orden).
- **Eventos:** `demo_checkout_plan_selected`, `demo_checkout_failure_injected` (+ tag del tipo), `demo_completed_checkout-riesgo-aplazo`.

### 6. Academy Manager: "Simula la mora de tu academia" (medio · S–M, 1 día)
- **UI:** una tabla de 8 alumnos con mensualidad, beca (%) y fecha de pago. Un slider "día del mes" hace aparecer la mora según las reglas (gracia, recargo). Un KPI muestra "cashflow en riesgo: $X" y hay un botón "Enviar recordatorio" (simulado).
- **Estado:** reglas de dominio puras, que son reutilizables y se pueden testear con Vitest.
- **Eventos:** `demo_academy_day_changed`, `demo_academy_scholarship_applied`, `demo_completed_academy-manager`.

**Escaparate en la home:** "Prueba 3 productos en 30 segundos", con tabs Mesa Lista / Tatami / Fintru en versión compacta. Evento `home_demo_tab_<slug>`.

---

## D. Lista priorizada de arreglos

### P0: bloquean la conversión o la medición
1. **Cifras al principio del caso.**
   - Rellenar `impact` en `src/data/cv-copy.json` para Mesa Lista (`30–38` pedidos/día · `11 min` por comanda · `20 s` por pedido), Tatami (`309` credenciales · `213` competidores · `32` jueces) y multi-agente (sin cifras, `impact` vacío).
   - En `project-detail-view.tsx`, mover el `<dl>` de impacto de "Resultados" (l. 229) al hero del caso, después de la descripción (l. 114).
2. **CTA del caso con contexto y evento.** En `project-detail-view.tsx:312`, cambiar el enlace a `href={\`/request-service?service=${project.serviceId ?? ""}&ref=case_${project.slug}\`}` usando `ClarityTrackedLink` con `case_cta_request_<slug>`. Añadir un CTA de Calendly al lado.
3. **SSR del formulario.**
   - En `src/app/request-service/page.tsx`, aceptar `searchParams` y pasar `defaultService` y `ref` como props.
   - En `service-request-form.tsx`, quitar `useSearchParams` y el `Suspense`.
4. **Validación alineada y errores por campo.** En `service-request-form.tsx`: `minLength` 2 en el nombre y 10 en el mensaje, render de `details.fieldErrors` del 422, y mailto solo con 5xx o error de red.
5. **Pantalla de éxito con siguiente paso.** En `service-request-form.tsx:256`: reemplazar el formulario por un panel con foco, CTA "Agenda 30 min" (`bookingUrl`) y evento `post_submit_booking_clicked`.
6. **Contenido del caso visible sin JS.**
   - `project-detail-view.tsx`: quitar `opacity:0` del bloque de cabecera (l. 93) y de los `SectionBlock` (l. 33-35); usar `whileInView` + `initial={false}`, o CSS.
   - Lo mismo en `projects-showcase.tsx:45`.
7. **Clarity sin consentimiento = sin funnel.** Con tráfico mínimo y opt-in, el embudo no tendrá datos.
   - Activar `@vercel/analytics` (`<Analytics/>` en `src/app/layout.tsx`, sin cookies) con `track()` para los mismos eventos de conversión, como ya propone `docs/UTM-LINKS.md §3`.
   - Opcional, con revisión legal: inicializar Clarity en modo sin cookies (`consentV2` denegado) y pasar a pleno al aceptar.

### P1
8. **Nav:** reordenar los links (Servicios en 2.º lugar) y mostrar "Hablemos" desde `md` (`site-nav.tsx:31-37,110`). Mostrar el wordmark en móvil (l. 75).
9. **Home:** mover el bloque Servicios (`page.tsx:135-166`) justo después de Casos y eliminar o fusionar "Quién está detrás" (l. 168-181). Añadir un evento en "Solicitar" de los servicios (l. 156).
10. **Pasar al HeroHome solo lo que necesita** (`page.tsx:34`, `hero-home.tsx:20`), con `CareerStats` igual, para bajar los 207 KB de HTML.
11. **Portadas:**
    - Crear portadas para `multi-agent-product-system` y `cheaf-marketplace-mobile` en `public/projects/<slug>/cover.webp`.
    - Rehacer la de Mesa Lista (recorte del KDS con tickets llenos + teléfono) y la de Tatami.
    - En `projects-showcase.tsx:183`, `items-start` o placeholder para evitar cards huecas.
12. **Focus visible global** en `globals.css`, y anillo de inputs con `--accent-ink` en claro (`service-request-form.tsx` inputs).
13. **Filtros de /projects:** `aria-pressed` en lugar de tablist (`projects-showcase.tsx:156-165`), evento `projects_filter_<id>`, `project_opened_<slug>` en las cards de `/projects` (l. 58), y quitar "N visibles" (l. 150-153).
14. **Banner de consentimiento** compacto en móvil (`consent-banner.tsx:16`).
15. **Selector de servicio** con `<optgroup>` y opción neutra por defecto. Presupuesto sin "Prefiero no decirlo" preseleccionado (`service-request-form.tsx:39,137-149,214`).
16. **Copy del caso en español:** "Overview" → "Resumen", "AI leverage" → "Cómo usé AI" (`project-detail-view.tsx:159,213`). "Case studies" → "Casos" en `audienceRoutes`.
17. **Contenido desactualizado o vago que contradice BRAND §4:**
    - Fintru: "Base lista para pricing founder y launch May 2026"; hoy es diciembre de 2026.
    - Cheaf: "Mejor performance de onboarding", "Mayor confiabilidad", sin cifras.
    - Corregir o quitar ambos en `cv-copy.json`.

### P2
18. **`/cv`:** un solo H1 (`cv-print-view.tsx:47` → `<p>`).
19. **Footer** (`site-footer.tsx`): añadir correo y "Agenda 30 min", quitar "Portfolio" (es el propio sitio), objetivos táctiles de 44 px (`py-3`).
20. **Texto de 10 px a `text-xs`** en `service-pack-card.tsx:36,40`.
21. **Lima:**
    - "Ver CV completo" pasa a outline (`audience-routes.tsx:84`; la ruta "hire" no es el CTA principal).
    - Badge "Destacado" fuera de `/projects` (`projects-showcase.tsx:82-86`).
22. **Layout de caso de 2 columnas** con índice fijo y CTA (rediseño de `project-detail-view.tsx`). Agrupar las 15 secciones en 4 actos.
23. **CTA fijo inferior en móvil** en casos y servicios (nuevo `src/components/sticky-cta.tsx`).
24. **Animaciones de framer-motion a CSS o `LazyMotion`** para bajar los ~245 KB de JS (`src/providers/motion-provider.tsx`).
25. **Sección de testimonios:** conseguir 2 citas (Donde Blanca, la organización del Nacional ITF) para `testimonials` en el JSON.
26. **`HeroAsideAccent` en tema claro:** variante clara o una base que no dependa del tema.
27. **Página de privacidad** enlazada desde el formulario y el banner.

---

## E. Eventos y funnels de Clarity necesarios

Eventos que ya existen (UTM-LINKS §3): `hero_*`, `final_cta_*`, `pack_cta_*`, `route_*`, `calendar_clicked`, `service_request_{started,submitted,success,error,mailto_fallback}`, `contact_submitted`, `nav_click_*`, `project_opened_<slug>` (solo en la home), `project_detail_{web,app,repo}_<slug>`, `cv_downloaded`, `cv_print_click`, `subscribe_*` y `blog_filter_*`.

Eventos que faltan:

| Evento | Dónde se dispara | Archivo |
|---|---|---|
| `lead_source` (tag) = valor de `?ref=` | Al montar el formulario y al hacer submit, como `claritySetTag("lead_source", ref)` | `service-request-form.tsx` |
| `case_viewed_<slug>` + tag `case_slug` | Al montar el detalle | `project-detail-view.tsx` |
| `case_scroll_50_<slug>` / `case_scroll_100_<slug>` | IntersectionObserver en "Decisiones" y "Resultados" | idem |
| `case_cta_request_<slug>` / `case_cta_booking_<slug>` | CTAs finales y fijos del caso | idem (l. 312) |
| `case_related_clicked_<slug>` | Cards de "También mira" | idem (l. 297) |
| `projects_filter_<id>` | Filtros de /projects | `projects-showcase.tsx:165` |
| `project_opened_<slug>` (en /projects) | Cards | `projects-showcase.tsx:58` |
| `home_service_request_<id>` | "Solicitar" de los servicios de la home | `app/page.tsx:156` |
| `services_request_<id>` / `services_booking_clicked` | /services: botón por servicio y "Agendar 30 min" | `app/services/page.tsx:47,142` |
| `home_fintech_case_clicked` / `home_fintech_services_clicked` | Bloque fintech de la home | `app/page.tsx:80-91` |
| `form_field_error_<campo>` | Error de validación inline | `service-request-form.tsx` |
| `form_abandoned` + tag `last_field` | `visibilitychange`/`pagehide` con started y sin submitted | idem |
| `service_changed_in_form` | onChange del select de servicio | idem (l. 141) |
| `post_submit_booking_clicked` | CTA de Calendly en la pantalla de éxito | idem |
| `request_aside_booking_clicked` | Calendly en el aside | `request-service-aside.tsx` |
| `demo_viewed_<slug>`, `demo_started_<slug>`, `demo_completed_<slug>`, `demo_reset_<slug>`, `demo_cta_clicked_<slug>` + los específicos de C | Componentes de demo | `src/components/demos/*` |
| `consent_granted` / `consent_denied` | Banner (para estimar el sesgo de la muestra con Vercel Analytics) | `clarity-provider.tsx:57` (`consent_granted` tras init; `consent_denied` solo en Vercel `track`) |
| `footer_email_clicked` / `footer_booking_clicked` | Footer nuevo | `site-footer.tsx` |

**Funnels a configurar en Clarity**, y replicados en Vercel Analytics por el sesgo de consentimiento:
1. **Cliente vía caso:** `case_viewed_*` → `case_scroll_50_*` → `case_cta_request_*` → `service_request_started` → `service_request_submitted` → `contact_submitted`.
2. **Cliente vía demo:** `demo_viewed_*` → `demo_started_*` → `demo_completed_*` → `demo_cta_clicked_*` → `contact_submitted` (filtrado por `lead_source=demo_*`).
3. **Oferta:** `/services` → `services_request_*` | `pack_cta_*` → `service_request_started` → `contact_submitted`.
4. **Reserva:** cualquier `*_booking_clicked` | `calendar_clicked` (embudo paralelo; Calendly no devuelve la conversión al sitio, así que conviene el `utm_content` por origen en `bookingUrl`).
5. **Fricción del formulario:** `service_request_started` → `form_field_error_*` → `form_abandoned` frente a `submitted`.
6. **Reclutador:** `hero_cv_clicked` | `route_hire_*` → `/cv` → `cv_downloaded`.

**Segmentos útiles (tags):** `lead_source`, `case_slug`, `service_request_service_id`, `screen` (ya existe) y `utm_source` (Clarity lo toma de la URL).
