# Auditorías — diciembre 2026

Dos auditorías completas, hechas el 2026-12-22 sobre el sitio en vivo y el repo:

- [Marketing y contenido](2026-12-marketing-contenido.md): posicionamiento, oferta y precios, conversión por página, confianza, SEO, plan de 30 días, casos, servicios, blog, microcopy, eventos.
- [Producto/UX y diseño](2026-12-producto-diseno.md): arquitectura de información, recorridos, formulario, móvil, accesibilidad, rendimiento, diseño visual, demos interactivas, eventos.

Y dos auditorías UX/UI de los productos de los casos, del 2026-12-23. Se hicieron junto con las portadas en video, que salen de esas mismas pantallas:

- [Productos montados en local](ux-ui-productos.md): Mesa Lista y Tatami Pass, con datos de demostración.
- [Sitios en vivo](ux-ui-sitios.md): Academy Manager, Fintru, Caucana, TEAM BLACK, Sportiva, Movelo, LingoQuesto y este portfolio.

Cada una dice qué hallazgos se ven hoy en el video y cómo regenerarlo después de un arreglo (`scripts/covers/README.md`).

## Qué se hizo en este ciclo (PR `feat/growth-i18n-demos`)

| Hallazgo | Estado |
|---|---|
| Cifras del caso enterradas en "Resultados" | ✅ `impact` en Mesa Lista y Tatami Pass, mostrado bajo el título del caso |
| Casos sin nada que probar | ✅ Demos en el navegador: Mesa Lista (pedido → KDS, sin internet), Tatami Pass (firma Ed25519 real, anti-passback, registro encadenado), Fintru (gasto seguro del día) |
| Cabecera del caso invisible hasta hidratar (`opacity:0`) | ✅ La cabecera ya no anima |
| CTA del caso sin servicio, sin evento, sin Calendly | ✅ `?service=…&ref=case_<slug>`, Calendly y eventos |
| Formulario solo en el cliente (`useSearchParams`) | ✅ `searchParams` en el servidor; el formulario llega en el HTML |
| 422 ofrecía el mailto como si fuera fallo de entrega | ✅ Errores por campo, foco al primero, mailto solo en fallos reales |
| Éxito sin siguiente paso | ✅ Panel de éxito con "Agendar 30 min" |
| 10 servicios planos y preselección sesgada | ✅ `optgroup` Servicios / Packs y opción "No estoy seguro" por defecto |
| Atribución: 83 % sin referente | ✅ "¿Cómo llegaste aquí?" (opcional) + `ref` en el correo del lead + Vercel Web Analytics (sin cookies) |
| Clarity ensuciado por `localhost` | ✅ Clarity no se inicia en hosts locales |
| Nav pensado para reclutador | ✅ Casos · Servicios · Notas · Sobre mí · Experiencia; "Hablemos" visible desde tablet |
| Foco invisible sobre lima | ✅ `:focus-visible` global con `--accent-ink` |
| CTAs sin medir (services, home, blog, about) | ✅ Eventos (ver `docs/UTM-LINKS.md` §3) |
| Copy: "vosotros", "JSBurbano", notas internas de LingoQuesto, Fintru vencido, títulos en inglés, Cheaf vago | ✅ Corregido en `cv-copy.json` |
| Sitio solo en español | ✅ Versión en inglés bajo `/en` con selector ES/EN |

## Qué se hizo en la ronda del 2026-12-23 (PR `claude/ajustes-auditorias-a15c1c`)

Todo lo que se podía cerrar sin datos del dueño. M = marketing y contenido, P = producto y diseño, S8 = `ux-ui-sitios.md` §8 (portfolio).

| Hallazgo | Estado |
|---|---|
| H1 genérico; hero con 3 CTA y chips (M, S8 #2) | ✅ H1 = la promesa; 1 CTA primario y 1 secundario; sin chips ni "Ver CV" |
| "Dos caminos" con 9 botones y chips de 28 px (P, S8 #2 y #5) | ✅ Un CTA por tarjeta y enlaces de texto de ≥40 px; tarjetas alineadas con `mt-auto` |
| Cifras de la home sin respaldo ("roles líder", "productos vivos") (M) | ✅ Las cifras salen del `impact` de los casos (309 credenciales, 30–38 pedidos) y de los años del resumen |
| Servicios enterrados al final de la home; "Quién está detrás" duplicaba /about (M, P) | ✅ Servicios justo después de los casos; bloque quitado y enlazado desde el CTA final |
| Home pasaba todo el CV al cliente: 207 KB de HTML (P) | ✅ `HeroHome` recibe solo `header`, `heroAside`, `professionalSummary` y `projectCount` |
| Título SEO y subtítulo sin público ni zona horaria (M) | ✅ `seo.title` y `header.subtitle` nuevos (EE. UU./LATAM/Europa, UTC−5, ES/EN) |
| Página de caso: una columna larga, sin índice ni CTA intermedio, cabecera con `opacity:0` (P) | ✅ Server component en 2 columnas, índice fijo por actos, caja CTA, CTA tras resultados, barra fija en móvil |
| Casos sin demo: multi-agente, Cheaf/Aplazo, Academy Manager (P) | ✅ Demos de traza multi-agente, checkout con doble tap e idempotencia, y mora/becas de Academy Manager |
| /services sin FAQ ni schema; "Desde" con modalidades sin precio (M, P) | ✅ FAQ de 6 preguntas (sin propiedad del código 🔒), `FAQPage` y `ProfessionalService`; "Modalidad" si no hay USD |
| Entregables en jerga; dos servicios de automatización indistinguibles (M) | ✅ Entregables en frases; "Automatización con AI para equipos de desarrollo" frente a operaciones de negocio |
| Packs: nota de precio repetida, textos de 10 px, `line-clamp` del descargo (P) | ✅ Nota una vez, `text-xs`, descargo completo |
| /about sin datos prácticos (M) | ✅ Bloque "Lo práctico": dónde, idiomas y cómo trabajamos; CTA con Calendly |
| Sin aviso de privacidad (M, P) | ✅ `/privacy` en ES y EN, enlazado desde el banner, el footer y el formulario |
| Banner de consentimiento tapa contenido (S8 #4) | ✅ Barra compacta: abajo en móvil, esquina inferior derecha desde `sm` |
| Footer sin contacto (P) | ✅ Footer en 3 columnas con email, Calendly, Privacidad y Cookies |
| Chip flotante del hero oscuro en tema claro (P §26, S8 #3) | ✅ Variante clara con `--surface` y `--accent-ink`; el blob índigo solo en oscuro |
| Selector ES/EN y botón de tema < 32 px; wordmark oculto a 375 px (P, S8 #5) | ✅ Áreas de 40 px; wordmark visible en todo ancho |
| Anillo de foco lima invisible en claro en los inputs (P) | ✅ `ring-[var(--accent-ink)]` |
| Inglés mezclado en la versión ES (S8 #6) | ✅ "Sistemas agénticos", "aprobación humana", "lista de espera", títulos de LingoQuesto y Sportiva; el rol sigue en inglés |
| Blog sin enlaces internos ni CTA por post (M) | ✅ `[texto](/ruta)` en el renderer; enlaces a casos y CTA propio en los posts de agentic y Expo |
| /cv con dos H1; /projects con H2 saltados (P) | ✅ Un solo H1 y jerarquía corregida |
| `sameAs` incluía el propio sitio; `knowsAbout` con herramientas (M) | ✅ Perfiles externos y temas |
| Reservas de Calendly sin saber de qué botón vienen (M, P) | ✅ `booking_clicked` con `booking_surface` y `utm_content` |
| Eventos de casos, posts, FAQ, filtros, footer y consentimiento (P) | ✅ Ver `docs/UTM-LINKS.md` §3 |
| 404 sin salida (P) | ✅ Ya ofrecía Casos y "Hablemos"; sin cambios |
| Portadas de 360 px y en inglés (S8 #1) | ⏳ Otra sesión las regenera; esta ronda no tocó `cover` ni `gallery` |

## Pendiente: necesita datos o decisiones del dueño 🔒

Cada punto lleva la pregunta que hay que responder para cerrarlo.

1. **Testimonios.** ¿Quién respondió a los mensajes de `docs/linkedin/testimonios.md` (Donde Blanca, organización del Nacional ITF, Caucana, TEAM BLACK), y con qué texto, nombre y cargo se puede publicar?
2. **Cifras actuales de Mesa Lista.** ¿Puedes exportar el CSV de *Admin → Uso y flujo* para añadir una fila "Hoy" junto al piloto (pedidos por servicio, tiempo a cocina)?
3. **Tatami Pass.** ¿Las "filas de 30 a 40 minutos" de ediciones anteriores son un dato que puedes respaldar, o se quita? ¿Hay datos de puerta (escaneos por minuto, tiempo de fila)?
4. **Precios ancla.** ¿Desde cuánto cobras AI Product Engineering, un MVP y Mobile (en USD)? ¿Lanzas un **Diagnóstico de producto** de precio fijo, y a qué precio?
5. **Fintru.** ¿Lanzó? ¿Cuánta gente hay en la lista de espera? (Hoy el caso dice "lista de espera en vivo" sin cifra.)
6. **Propiedad del código y facturación.** ¿El código es del cliente desde el primer pago o al final? ¿Facturas por hito, por mes o por hora, y en qué moneda? (Es la pregunta que falta en la FAQ.)
7. **Disponibilidad.** ¿Desde qué mes puedes tomar un proyecto nuevo, y cuántos a la vez?
8. **Apex 307 → 308.** ¿Cambias en Vercel → Domains la redirección de `jsburbano.dev` a `www` a permanente (308)?
9. **Logos de empleadores.** ¿Tienes permiso para mostrar los logos de Cheaf, Aplazo y los demás en la home?
10. **Post de Compose.** ¿Se archiva `compose-1-11-compose-first` o se actualiza?
11. **Academy Manager.** ¿Cuántas academias lo usan hoy? (El caso dice "un cliente real en producción".)
12. **Boolgool.** ¿Se llegó a usar en un evento real? Si no, se baja de casos a proyectos secundarios.

## Siguiente ciclo (sin datos del dueño)

- Portadas en alta y por idioma (otra sesión, `scripts/covers/`).
- Bajar JS: animaciones a CSS o `LazyMotion` (no se hizo: cambia el arranque de todas las animaciones y merece su propia medición).
- Crear en Clarity los embudos de `docs/UTM-LINKS.md` §3 cuando los eventos nuevos hayan disparado en producción.
