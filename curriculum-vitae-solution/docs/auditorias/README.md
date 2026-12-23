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

## Pendiente: necesita datos o decisiones del dueño 🔒

1. **Testimonios** (Donde Blanca, organización del Nacional ITF, Caucana, TEAM BLACK). Mensajes listos en `docs/linkedin/testimonios.md`.
2. **Cifras actuales de Mesa Lista**: exportar el CSV de *Admin → Uso y flujo* y añadir una fila "Hoy" junto al piloto.
3. **Tatami Pass**: confirmar o quitar "filas de 30 a 40 minutos" de ediciones anteriores, y si hay datos de puerta (escaneos, tiempo de fila).
4. **Precios ancla** para AI Product Engineering, MVP y Mobile, y si se lanza un **Diagnóstico de producto** de precio fijo.
5. **Estado real de Fintru** (¿lanzó?, tamaño de la waitlist).
6. **Propiedad del código** y modelo de facturación para la FAQ.
7. **Disponibilidad** ("1 proyecto nuevo desde [mes]").
8. **Apex 307 → 308** en Vercel → Domains.

## Siguiente ciclo (sin datos del dueño)

- Portadas nuevas para Mesa Lista, Tatami, multi-agente y Cheaf.
- Demos 4–6: traza del sistema multi-agente, checkout con doble tap/idempotencia, mora de Academy Manager.
- Layout del caso en 2 columnas con índice fijo, y CTA fijo en móvil.
- FAQ en /services con schema `FAQPage`; `ProfessionalService` en JSON-LD.
- Enlaces internos en el blog y CTA por post.
- Bajar JS: animaciones a CSS o `LazyMotion`; pasar al hero solo los campos que usa.
