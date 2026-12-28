# Changelog

## 2026-12-28 — Sonidos de interfaz

- **Sonidos sutiles** que acompañan lo que hace la persona: un toque suave en enlaces y botones, dos notas al cambiar el tema (suben a claro, bajan a oscuro), un barrido al abrir y cerrar la FAQ y el menú móvil, un arpegio corto al enviar bien un formulario, dos notas graves cuando hay un error y un barrido ascendente en "volver arriba".
- **Sin archivos de audio:** se sintetizan con Web Audio en `src/lib/sound.ts` (menos de 200 ms cada uno, volumen bajo). Solo suenan tras una acción; nunca al cargar, al hacer scroll ni con la pestaña oculta.
- **Botón para silenciar** en el nav (escritorio y móvil), en español e inglés. La preferencia queda en `localStorage` (`jsb.sound`) y se mide con los eventos `sound_muted` y `sound_enabled`.
- Un solo listener global (`UiSounds`); un elemento pide otro sonido con `data-sound="…"` o ninguno con `data-sound="none"`. 3 tests nuevos en `src/__tests__/sound.test.ts`.

## 2026-12-27 — Caso Zari

- **Nuevo caso «Zari — qué comer y cómo moverte hoy»** en `/projects/zari` y `/en/projects/zari`, después de Chispa. App de cocina y movimiento instalable desde el navegador, en producción en zari.jsburbano.dev.
- **Portada en video y galería** con capturas reales de producción (portada en el portátil; Hoy, receta, mercado y despensa en el celular), sin cuenta ni datos de nadie. Nueva entrada `zari` en `capture-local.mjs`, `render.mjs` y `gallery.mjs`.
- **Sin cifras inventadas:** la app aún no mide uso, así que el caso solo cita lo verificable (Lighthouse en móvil: rendimiento 97–98, accesibilidad 100, SEO 100). El repositorio es privado y no se enlaza.

## 2026-12-27 — Navegación, hero y tema

- Las 8 notas nuevas del blog tienen fechas escalonadas entre octubre y diciembre, según cuándo pasó cada cosa.
- El logo del nav sube al inicio cuando ya estás en la home.
- Nuevo FAB "Volver arriba": aparece tras el primer pantallazo, sube por encima del aviso de cookies y en móvil queda sobre la barra fija.
- Hero y entrada de página con animaciones CSS en vez de Framer Motion: arrancan con el HTML, no esperan a hidratar, así que ya no se ven cortadas ni saltan.
- Cambiar de idioma en modo oscuro ya no pasa un segundo por el tema claro: el selector hace una carga completa porque `[lang]` es el layout raíz.

## 2026-12-27 — 8 notas nuevas en el blog

- 4 noticias de la industria, cada una con fuentes: asistentes de IA fuera de la API de WhatsApp Business, el primer año de Bre-B, la carta por estándares abiertos de agentes y Expo SDK 58.
- 4 notas de trabajo propio: Mesa Lista, Tatami Pass, Tarjetero (en pruebas, no está a la venta) y el MCP gobernado de Cheaf. Solo cifras ya publicadas en los casos.
- Español e inglés, con CTA a un servicio en cada nota. Nuevo tema "Fintech".
- Las cifras que no se pudieron verificar en la fuente quedaron fuera.

## 2026-12-27 — CV listo para enviar, en español e inglés

- **Dos CV completos.** `/cv` es la hoja de vida en español (`/jhoan-burbano-cv-es.pdf`) y `/en/cv` el CV en inglés (`/jhoan-burbano-cv.pdf`, misma URL de siempre). Cada página ofrece también el PDF del otro idioma.
- **Hoja clara de 2 páginas.** Se imprime sin gastar tinta y los ATS la leen como texto. La marca va en la tipografía (Syne y Geist) y en el lima como subrayado de títulos, nunca como color de texto.
- **Evidencia primero.** Perfil reescrito con la frase de marca, "Resultados seleccionados" con cifras reales de los casos (Mesa Lista, Tatami Pass, Cheaf, sistema multi-agente), viñetas de logro por rol, roles antiguos en una línea, y Agenda 30 min y GitHub en el contacto.
- **Se actualiza con el sitio.** Roles, casos, cifras y capacidades salen de `cv-copy*.json`; solo el perfil, la ubicación y la lista de casos destacados viven en `cvDocument`. Los periodos se muestran en el idioma del CV (`formatPeriod`).
- **`npm run cv:pdf`** regenera los dos PDF desde las páginas (ver `docs/CV.md`).

## 2026-12-27 — Agenda dentro del sitio y reunión agendada medida

- **Modal de Cal.com.** Los botones "Agendar 30 min" abren la agenda en un modal dentro del sitio, en tema oscuro, con las mismas UTM y `utm_content` (`src/components/cal-embed.tsx`, `src/lib/booking-embed.ts`). Los enlaces no cambian: sin JS, con un bloqueador o con Ctrl/Cmd + clic abren `cal.com` como antes.
- **`booking_completed` con datos.** Al confirmar la reserva, Cal.com avisa al sitio (`bookingSuccessfulV2`) y la visita llega a `/booking-confirmed` con las UTM del botón. La página registra `booking_completed`, ahora también con `booking_utm_content`.
- **CSP:** `script-src` y `connect-src` permiten `https://app.cal.com`, y `frame-src` permite `app.cal.com` y `cal.com` para el iframe del modal.
- **Pruebas:** 3 tests nuevos para convertir el enlace en `calLink` + UTM y para que a `/booking-confirmed` solo viajen las UTM.

## 2026-12-27 — Agenda en Cal.com

- **Enlace de agenda.** Todos los botones "Agendar 30 min" del sitio (ES/EN), el JSON-LD y el correo de confirmación del lead apuntan a `https://cal.com/jsburbano/30min` en vez de Calendly. Se conservan las UTM (`utm_source=jsburbano.dev&utm_medium=web&utm_campaign=agendar`) y `utm_content` con la superficie del clic.
- **Cal.com con la marca.** Usuario `jsburbano`, foto en blanco y negro del sitio, bio con la frase de marca, Popayán (Colombia), enlaces al sitio, LinkedIn y GitHub, y página de reservas en tema oscuro. El evento de 30 min se llama "Hablemos de tu producto · 30 min".
- **Firma de Gmail** (`jsburbano`): enlace "Agenda 30 min" a Cal.com con `utm_medium=firma`, UTM en el enlace al sitio y GitHub corregido a `github.com/JhoanBurbano`.
- **Pendiente:** en el plan gratis de Cal.com no se puede redirigir a `/booking-confirmed` al reservar (ver `docs/MEDICION.md`), y el calendario de Google conectado a Cal.com tiene el permiso vencido: hay que reinstalarlo en Cal.com para que respete tu disponibilidad real.

## 2026-12-27 — Medición completa: tráfico interno, eventos sin cookies y reunión agendada

Clarity solo mide a quien acepta cookies, y de ~30 sesiones de diciembre 22 eran del dueño del sitio. Detalle y pasos pendientes en `docs/MEDICION.md`.

- **Tráfico interno.** `?interno=1` marca el navegador y desde ahí no se mide en Clarity, Vercel Web Analytics ni PostHog (`src/lib/analytics/internal.ts`). `?interno=0` lo desmarca.
- **PostHog sin cookies.** `trackEvent()` envía ahora cada evento también a PostHog en `cookieless_mode: "always"`: sin cookies ni almacenamiento, sin grabaciones ni autocapture. Así se ven las conversiones de quien no acepta cookies. Queda inactivo hasta configurar `NEXT_PUBLIC_POSTHOG_KEY`. La CSP permite `*.i.posthog.com`.
- **Decisión de cookies.** Nuevo `consent_decided` con `consent_choice`; antes solo se registraba la aceptación.
- **Clics hacia afuera.** Un escuchador registra `outbound_clicked` con el dominio de destino para cualquier enlace externo.
- **Reunión agendada.** Nueva página `/booking-confirmed` (ES/EN, `noindex`) que registra `booking_completed`. La agenda tiene que redirigir ahí al confirmar.
- **Privacidad.** El aviso menciona PostHog en ES y EN.
- **Search Console.** Ya estaba verificado por DNS y el sitemap se publica en `/sitemap.xml`: sin cambios.

## 2026-12-25 — Auditoría de movimiento: un solo sistema de tiempos y curvas

Se revisaron todas las animaciones, transiciones y efectos del sitio contra la regla del design system ("nada se mueve más de 16 px ni dura más de 0.5 s").

**Hallazgos y cambios**
- **Tokens que no existían en CSS.** `src/lib/motion.ts` decía tener espejo en CSS, pero no lo había. Ahora `globals.css` define `--dur-micro` (150 ms), `--dur-short` (250 ms), `--dur-fast` (350 ms), `--dur-base` (450 ms), y Tailwind expone las curvas `ease-out-expo` y `ease-inout-quint`.
- **Duraciones sueltas (300, 500, 520, 700, 850 ms).** Hover de las cards, brillo de borde, zoom de portadas y transición de portada entre páginas pasan a 450 ms con `ease-out-expo`. La barra fija de móvil, a 350 ms. El contador del chip del hero, a 450 ms.
- **Animaciones sin curva ni duración.** El hero y el chip usaban los valores por defecto de Framer Motion con retardos escritos a mano. Ahora entran escalonados con `STAGGER`, `DUR_FAST`/`DUR_BASE` y `EASE_OUT_EXPO`, igual que el resto del sitio.
- **Desplazamientos de más de 16 px.** Las cards de casos entraban desde 28 px y los enlaces del menú móvil desde 40 px. Ambos usan ahora `SHIFT` (16 px).
- **Tres resortes distintos** (400/30, 380/32, 400/22). Queda uno solo, `SPRING`, en las píldoras del menú y de los filtros.
- **Código muerto.** La flecha "Ver caso" tenía un resorte sin animación: ahora se desplaza 4 px al pasar el mouse. Dos párrafos del hero animaban de opacidad 1 a 1: ya no son `motion.p`.
- **Huecos en "reducir movimiento".** El scroll suave, el zoom del video de portada, la barra fija de móvil, el contador del chip y el texto que rota ignoraban la preferencia. Ahora no se mueven: el contador muestra el número final y el chip deja su primera línea.
- **Excepciones documentadas**, porque no mueven contenido: el brillo de las portadas (1.1 s), el fondo ambiental (30 s) y el carrusel de marcas.

**Pruebas:** tipos, lint, 45 tests y build. En local, con y sin "reducir movimiento": scroll `smooth`/`auto`, cards a 0.45 s con la curva del sistema, y el chip rota tres líneas o se queda en una.

## 2026-12-25 — La franja de marcas pasa a carrusel

- **Qué cambia:** cada grupo ("He construido producto para" y "Clientes freelance") es ahora un carrusel horizontal en bucle, lento (44 s y 36 s por vuelta) y en sentidos opuestos, con bordes que se desvanecen. Lo hace `src/components/brand-marquee.tsx`; los datos siguen en `brand-strip.tsx`.
- **Accesibilidad:** se pausa al pasar el mouse, al enfocarlo con teclado y con un botón de pausa (WCAG 2.2.2). Las copias del bucle son decorativas: no se leen ni reciben foco, así que cada marca se enfoca una sola vez. Con "reducir movimiento" no se mueve y queda una lista fija.
- **Logos:** monocromos, pintados con el color del texto mediante máscara. Por ahora solo LingoQuesto (`public/brands/lingoquesto.svg`, sacado de su propio repo). Cheaf (empleo actual) y Aplazo (caso confidencial) siguen en texto; Teamcore y Somos Inmobiliarios, en texto hasta tener su SVG; los clientes freelance, en texto hasta que den permiso. Para añadir uno basta un SVG de una tinta en `public/brands/<id>.svg` y el campo `logo` de la marca.
- **Medición:** sin cambios, cada clic sigue disparando `brand_clicked`.

## 2026-12-24 — Franja de marcas en la home y en servicios

Rama `feat/franja-marcas`. Pedido de Jhoan: mostrar las marcas con las que ha trabajado como prueba social.

- **Dos grupos honestos, no un "confían en mí":**
  - "He construido producto para": Cheaf, Aplazo, Teamcore, Somos Inmobiliarios y LingoQuesto. Fueron empleos, así que no se presentan como clientes.
  - "Clientes freelance": Donde Blanca, Academia Caucana de Taekwondo y el Campeonato Nacional ITF 2026.
- **Nombres en texto monocromo, sin logos:** un logo puede leerse como respaldo de la marca, y la UI de Cheaf y Aplazo ya se trata como confidencial. Un logo real entra solo con permiso de su dueño.
- **Dónde:** en la home justo debajo del hero y en `/services` debajo de su cabecera, en español e inglés (`brands` en los diccionarios).
- **Enlaces y medición:** cada nombre con caso lleva a ese caso y dispara `brand_clicked` en Clarity con `brand_id` y `brand_surface` (`home` o `services`). Somos Inmobiliarios no tiene caso y va sin enlace.
- Fuera de la franja quedan SIA, e-volution, Henry e Iuvity: siguen en la experiencia.
- Componente: `src/components/brand-strip.tsx`.

## 2026-12-24 — Portadas con UX real: de esquemas a recreaciones de alta fidelidad

Rama `feat/portadas-ux-real`. Pedido de Jhoan: los prototipos tenían que verse como un caso de uso real, no como cajas grises.

- **Ocho portadas pasan de esquema a pantallas de producto**, con estados de carga, éxito y error:
  - Marketplace móvil.
  - Checkout BNPL con riesgo.
  - Tienda online con entrega programada.
  - PWA de comercios.
  - Wrapped 2026.
  - QR Orders.
  - MCP de datos.
  - Sistema multi-agente.
- **Cada caso suma una galería de 3 o 4 pantallas.**
- **Confidencialidad:** son recreaciones originales.
  - Las marcas son ficticias: «Bocado», «Quince», «Casa Nómada» y «Café Altamira».
  - Las personas y las cifras también son ficticias.
  - No usan la UI, los logos ni la paleta de Cheaf o Aplazo.
  - Los textos alternativos dicen «Recreación ilustrativa».
- **`scripts/covers/mockups.mjs`** captura las pantallas HTML de `scripts/covers/mockups/`. Usa un sistema de diseño común (`base.css`) y QR que no codifican nada (`kit.js`).
- **`render.mjs`:** las escenas esquemáticas (`schemePhone`, `skel`, `node`, `lines`, `qr`) se van. Esos casos usan `app()` como los productos reales.
- **README de portadas:** la regla 1 pasa a ser «pantallas reales o recreación ilustrativa de alta fidelidad, sin la UI real».

## 2026-12-24 — Casos de los últimos años: Cheaf y productos propios

Rama `feat/casos-recientes`. Ocho casos nuevos en ES y EN, sacados de los repos (solo lectura) y confirmados con Jhoan. No hay cifras de uso ni de negocio: no las hay confirmadas.

- **Cheaf, en esquema** (interfaz confidencial, sin datos internos):
  - Tienda Cheaf Online: entrega programada en todo el stack.
  - PWA de comercios: paridad con la app nativa para poder reemplazarla.
  - cheaf-mcp: acceso gobernado de los agentes a la analítica.
  - Cheaf Wrapped 2026: del RFC al pasaporte para compartir.
- **Productos propios:**
  - Chispa: en vivo, con un perfil ficticio.
  - SupportMind AI: seed del repo.
  - Explorador: cuenta de prueba local.
  - QR Orders: en esquema, porque no tiene build público.
- **Experiencia en Cheaf:** cargo actual AI Product Engineer (Team Lead), con la progresión Developer (feb 2024–2025) → Software Engineer (2026) → AI Product Engineer (nov 2026–hoy). Highlights nuevos y enlaces a los cinco casos de Cheaf.
  - `experience[].progression` y `experience[].relatedCaseSlugs` son campos nuevos: el esquema los valida y el timeline los muestra.
- **Freelance:** el highlight de productos propios suma Chispa, SupportMind, Explorador y QR Orders.
- **Teamcore:** sin cambios, por decisión de Jhoan.
- **Scripts:**
  - `scripts/covers/capture-local.mjs`: captura pantallas concretas de productos montados en local.
  - `render.mjs` tiene ayudas para escenas esquemáticas: `schemePhone` y un QR que no codifica nada.
  - Cómo montar cada producto está en `scripts/covers/README.md`.

## 2026-12-23 — Portadas regrabadas tras el pulido de cada producto

Rama `feat/portadas-v3`. Cada producto pasó por su auditoría UX/UI en su propio repo; las portadas y galerías se regrabaron con esas versiones.

- **Sitios en vivo** (Academy Manager, Fintru, Caucana, TEAM BLACK, Sportiva, Movelo y este portfolio): recapturados con `?demo`, que oculta el aviso de consentimiento y los flotantes.
- **Mesa Lista:** grabada desde `npm run demo` de `mesa-lista-pos`, con el restaurante ficticio «Fonda de Ejemplo». Ya no lleva la marca de Donde Blanca, así que la portada y la galería suman el panel del dueño, que se marca como datos de demostración.
- **Tatami Pass:** grabado desde su modo demo (2.000 personas inventadas). El teléfono recorre los cuatro estados del scanner: válido, anti-passback, anulada y firma alterada. La credencial impresa sale de la galería hasta grabar la plantilla nueva.
- **LingoQuesto:** su backend ya no existe; la portada y la galería son del modo demo (panel del profesor, práctica oral y logros).
- `capture.mjs`, `render.mjs` y `gallery.mjs` actualizados; cómo regrabar cada producto en `scripts/covers/README.md`.
- **Nitidez:** la escena se renderiza a 2x (3200×2000) y se reduce con lanczos. Video grande 2560×1600 (CRF 19), video de tarjeta 1600×1000 (CRF 21), póster WebP 2560×1600 (q92). Antes salía a 1x, 1600×1000 y 960×600 (CRF 25), y el texto de las pantallas se veía pixelado.
- **Lista de casos:** la tarjeta destacada ocupa dos columnas, así que ahora reproduce el video grande y pide la imagen a 1200 px. Antes estiraba el video de tarjeta pequeña al doble de su ancho.

## 2026-12-23 — Hallazgos de las auditorías sin datos del dueño

Rama `claude/ajustes-auditorias-a15c1c`. Detalle por hallazgo en [auditorias/README.md](auditorias/README.md).

- **Home:** H1 con la promesa, un CTA primario y uno secundario, cifras sacadas de los casos, servicios justo después de los casos, sin el bloque duplicado de /about. El hero recibe solo los campos que usa.
- **Caso:** server component en dos columnas con índice por actos, caja CTA, CTA tras resultados y barra fija en móvil. Tres demos nuevas: traza multi-agente, checkout idempotente y mora de Academy Manager.
- **Servicios:** FAQ con `FAQPage`, `ProfessionalService` en JSON-LD, entregables en frases y packs más legibles.
- **Confianza:** aviso de privacidad en `/privacy`, footer con contacto, banner de consentimiento compacto, bloque "Lo práctico" en /about.
- **Blog:** enlaces internos `[texto](/ruta)` y CTA por post con el servicio preseleccionado.
- **Accesibilidad y móvil:** áreas táctiles de 40 px, wordmark visible a 375 px, anillo de foco legible en claro, un solo H1 por página, chip del hero con variante clara.
- **Copy ES/EN:** título SEO y subtítulo con público y zona horaria, menos inglés en la versión en español, casos de Sportiva, Movelo, LingoQuesto, Cheaf y Fintru reescritos. Sin cifras, clientes ni precios nuevos.
- **Medición:** `trackEvent` con etiquetas; `booking_clicked` con `booking_surface` y `utm_content`; eventos de caso, post, FAQ, filtros, footer y consentimiento (`docs/UTM-LINKS.md` §3).

## 2026-12-23 — Portadas en video y galerías en alta

Rama `feat/case-videos`.

- **Una portada en video por caso:** loop de 12 s sin audio, listo para marketing, renderizado cuadro a cuadro desde capturas reales en alta (escritorio a 2x, celular a 3x).
  - Sitios en vivo: la página se desplaza dentro del MacBook y del teléfono, con pausas en las secciones clave.
  - Mesa Lista y Tatami Pass: se montaron en local con datos de demostración, y sus pantallas se funden entre estados.
  - Multi-agente, Cheaf y checkout BNPL: el esquema del sistema, con los trazos fluyendo y los nodos activos latiendo.
  - Cámara con respiración lenta, un destello por vuelta y cierre del loop sin salto.
- **En el sitio:**
  - Primero se pinta el póster; el video se funde encima cuando ya reproduce.
  - En las cards se usa la versión de 960×600 y solo se reproduce mientras está en pantalla.
  - En la cabecera del caso se usa la de 1600×1000.
  - Con movimiento reducido queda el póster.
- **Galerías nuevas** desde las mismas capturas, a calidad 90 y en AVIF o WebP. Reemplazan las capturas viejas de baja resolución. Las de escritorio van a todo el ancho y los celulares en fila.
- **Sin cifras del restaurante:** el panel de admin de Mesa Lista no aparece ni en el video ni en la galería. Con la marca del restaurante, sus ventas de demo se leerían como reales.
- **Auditorías UX/UI:**
  - [productos montados en local](auditorias/ux-ui-productos.md) y [sitios en vivo](auditorias/ux-ui-sitios.md);
  - incluyen qué hallazgos se ven hoy en los videos y cómo regenerarlos tras un arreglo.
- **Scripts** en `scripts/covers/`:
  - `capture.mjs` (sitios en vivo);
  - `render.mjs` (video, póster y URLs en el contenido);
  - `gallery.mjs` (galerías).
  - Las capturas no van al repo: pesan y se regeneran.

## 2026-12-23 — Portadas de los casos y acabado premium

Rama `feat/case-covers`.

- **Portadas nuevas para los 13 casos con imagen** (`public/projects/<slug>/cover-<hash>.webp`, 1600×1000). Todas siguen las mismas reglas: el negro del sitio, una sola luz lima, pantallas reales en un MacBook y un teléfono apoyados sobre la misma línea de suelo, con sombra de contacto, y ningún texto de marketing. La marca se reconoce sin nombrarla.
- Los casos sin capturas públicas (multi-agente, Cheaf, checkout BNPL) llevan un esquema del sistema en el mismo lenguaje visual. En Cheaf la app aparece como esqueleto, porque su interfaz es confidencial.
- **Generador reproducible:** `node scripts/covers/render.mjs [slug…]` compone cada escena en `scripts/covers/template.html` con las pantallas de `scripts/covers/sources/`. Usa Chrome con `playwright-core` (dependencia de desarrollo).
- **El nombre lleva el hash del contenido** y el script actualiza `cover.src` en los dos archivos de contenido. El optimizador de imágenes cachea por URL: con un nombre fijo seguía sirviendo la portada vieja.
- **Cards:** la portada va a sangre arriba, sin marco de navegador, y se acerca un poco al pasar el cursor. Lo mismo en la cabecera del caso y en la home.
- **Acabado del sitio** (todo se apaga con `prefers-reduced-motion`):
  - la portada viaja de la card a la cabecera del caso al navegar (View Transitions de React, nombre `cover-<slug>`);
  - fundido corto entre páginas;
  - luz ambiental lima y violeta que deriva despacio detrás del contenido, bajo el grano;
  - destello que cruza la portada y el botón "Hablemos" al pasar el cursor;
  - las cards suben un poco, ganan sombra y una línea lima en el borde superior.
- **Galería del caso:** la captura de escritorio original pasa a la galería (`screen.webp`) y se muestra ancha. Tatami Pass suma el scanner en verde.

## 2026-12-22 — Sitio bilingüe, demos interactivas y auditorías

Rama `feat/growth-i18n-demos`. Auditorías y estado en [auditorias/README.md](auditorias/README.md).

### Medición
- **Vercel Web Analytics** activado en el proyecto y `<Analytics />` en el layout: cuenta todas las visitas y sus UTM, sin cookies, aunque el visitante rechace Clarity.
- Clarity ya no se inicia en `localhost` (las pruebas locales aparecían en el proyecto real).
- Nuevos eventos en CTAs de casos, servicios, blog, about, Calendly, formulario y demos. Lista y embudos en [UTM-LINKS.md](UTM-LINKS.md) §3.
- Enlaces con UTM en el perfil: sitio web de LinkedIn (antes apuntaba al Framer viejo), sitio web de GitHub y Mesa Lista en Destacado de LinkedIn.

### Demos en los casos
- **Mesa Lista:** el visitante toma un pedido en el "celular del mesero", lo ve llegar a la TV de cocina y lo mueve por el KDS; con el interruptor de internet apagado sigue vendiendo y sincroniza al volver.
- **Tatami Pass:** credenciales firmadas con **Ed25519 real** en el navegador. El scanner valida solo con la clave pública y muestra válida, anti-passback, revocada y firma alterada, con un registro encadenado por SHA-256.
- **Fintru:** calculadora del gasto seguro del día.
- Se cargan solo en su caso (`next/dynamic`, sin SSR) y están en `src/components/demos/`.

### Casos y conversión
- Cifras (`impact`) bajo el título de Mesa Lista y Tatami Pass, con datos ya publicados.
- La cabecera del caso ya no arranca en `opacity: 0` (se veía en blanco hasta hidratar).
- CTA final del caso: preselecciona el servicio, guarda `ref=case_<slug>` y ofrece Calendly.
- **Formulario:** llega completo en el HTML (lee `searchParams` en el servidor), errores por campo con foco, opción "No estoy seguro", campo "¿Cómo llegaste aquí?", y panel de éxito con "Agendar 30 min". La API acepta `source`, `ref` y `not-sure`, y el correo del lead muestra "Llegó por".
- Navegación: Casos · Servicios · Notas · Sobre mí · Experiencia. "Hablemos" visible desde tablet y la marca visible en móvil.
- Foco visible global (`:focus-visible` con `--accent-ink`).

### Contenido
- Correcciones de las auditorías en `cv-copy.json`: voz (sin "vosotros"), marca ("jsburbano"), `proofLine` en el orden de BRAND, notas internas de LingoQuesto fuera, Fintru sin la fecha vencida, Cheaf con capacidades concretas en vez de resultados vagos, títulos en español en /about y en los casos.
- Borradores para LinkedIn (sin publicar): [linkedin/posts-blog.md](linkedin/posts-blog.md) y pedidos de testimonios en [linkedin/testimonios.md](linkedin/testimonios.md).

### Sitio bilingüe
- Español sin prefijo (las URLs no cambian) e inglés bajo `/en`, con selector ES/EN en el menú.
- Contenido en inglés en `src/data/cv-copy.en.json` y `src/data/posts/en/`; textos de interfaz en `src/i18n/`.
- `hreflang` (`es`, `en`, `x-default`) en cada página y sitemap con ambos idiomas.

## 2026-12-22 — Leads por email con marca, embudo y UTM

Rama `feat/lead-emails`.

### Leads y suscripciones (Resend)
- Dominio `jsburbano.dev` verificado en Resend (región São Paulo). En el DNS de Vercel: DKIM `resend._domainkey`, CNAME `send` y `rsend`, y `_dmarc` con `p=none`. El MX de la raíz queda libre para el futuro buzón (ver [EMAIL-PLAN.md](EMAIL-PLAN.md)).
- Variables en producción: `RESEND_API_KEY` (solo envío), `LEADS_TO_EMAIL` y `LEADS_FROM_EMAIL` (`jsburbano <leads@jsburbano.dev>`).
- **Confirmación al cliente** con la marca jsburbano, el resumen de su mensaje y el botón para agendar 30 min. Sus respuestas llegan a Jhoan.
- **Aviso a Jhoan en HTML** con los datos del lead, la hora en Colombia y un botón para responder.
- **Bienvenida al suscriptor del blog.** Con `RESEND_CONTACTS_API_KEY` (key con Full access) también se guarda en Resend Contacts, y con `RESEND_SEGMENT_ID` se añade a un segmento.
- El aviso a Jhoan es la entrega: si falla, la API responde 502. La confirmación, la bienvenida y el contacto no bloquean.
- Plantillas en `src/lib/server/lead-emails.ts`: tablas y estilos en línea, colores en hex (los clientes de correo no leen `var(--token)`).

### Embudo y UTM
- Eventos de Clarity `service_request_started` y `service_request_submitted` en el formulario.
- UTM en el enlace del CV en PDF (`utm_source=cv`) y en Calendly (`utm_source=jsburbano.dev`). PDF regenerado.
- Enlaces listos para perfiles y firma en [UTM-LINKS.md](UTM-LINKS.md).

## 2026-12-22 — Marca jsburbano unificada

Rama `feat/brand-consistency`. Las decisiones y el checklist por canal están en [BRAND.md](BRAND.md).

### Marca
- Wordmark `jsburbano` junto al isotipo en el nav, y "jsburbano · Jhoan Burbano" en el pie.
- Títulos de página firmados con la marca (`Proyectos · jsburbano`); `siteName` de Open Graph y `alternateName` en el JSON-LD.
- Frase de marca en el hero y el pie: "Llevo tu producto del problema a producción: AI, pagos y mobile."
- Nuevo campo opcional `header.brand` en `CvCopy`.

### Audiencia: clientes freelance primero
- CTA principal del hero: "Hablemos de tu producto" (`/request-service`); "Ver casos" y "Ver CV" después.
- El botón del nav pasa a "Hablemos". La ruta "Construyamos algo" va antes que "Contrátame".

### Casos
- Nuevos casos de éxito: **Mesa Lista** (POS offline-first, en producción en Donde Blanca) y **Tatami Pass** (acreditación del Campeonato Nacional ITF 2026), con capturas reales.
- Million sale del portfolio (backend de demo caído y marca ajena). Sus URLs redirigen a `/projects`, y el servicio "Plataformas web" apunta a Academy Manager.
- Caucana Taekwon-Do y TEAM BLACK pasan a "También he construido". La sección de academias sale de la home.

### Idiomas
- Inglés B2 (EF SET, certificado) y portugués B1 en el CV y el PDF regenerado.

## 2026-12-22 — Mejoras de conversión, rendimiento, seguridad y mantenimiento

Rama `feat/portfolio-improvements`.

### Casos de estudio
- Capturas reales (escritorio + móvil) de 8 casos con sitio en vivo, en `public/projects/<slug>/`.
  Se muestran en las cards de `/projects`, en los casos destacados de la home y en el detalle.
  Las capturas verticales usan marco de teléfono; las horizontales, de navegador (`case-image.tsx`).
- Nuevos campos `cover` y `gallery` en `CvProject`.
- Imagen OG propia por caso (`/projects/[slug]/opengraph-image`), con la primera cifra de `impact` si existe.
- Sportiva apunta a `sportiva-landing.vercel.app` en vez de a una preview de rama.

### Rendimiento y accesibilidad
- El HTML del servidor ya no llega con `opacity:0`: la entrada de página y el h1 del hero solo se desplazan.
  Antes el LCP esperaba a hidratar y sin JS la página se veía vacía.
- `<noscript>` que deja visibles las animaciones si no hay JavaScript.
- `MotionConfig reducedMotion="user"`: se respeta `prefers-reduced-motion`.

### Seguridad
- Cabeceras globales en `next.config.ts`: CSP (sin nonce para no perder el render estático),
  `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- Formularios (`/api/service-request`, `/api/subscribe`), en `lib/server/guard.ts`:
  - honeypot `website`: el bot recibe 200 y no se entrega nada;
  - envío en menos de 3 s: 429 `too_fast` (no se descarta en silencio; el form ofrece reintentar o mailto);
  - rate limit por IP en memoria (5 solicitudes / 3 suscripciones cada 10 min, por instancia);
  - `fetch` a Resend/webhook con timeout de 8 s.

### Privacidad
- Clarity solo se carga con consentimiento explícito (banner con Aceptar/Rechazar del mismo peso).
  La elección se guarda en `localStorage` y se puede cambiar desde "Cookies" en el footer.
  `ad_Storage` queda denegado siempre.

### SEO
- Una sola fuente para la URL del sitio: `getSiteUrl()` (`NEXT_PUBLIC_SITE_URL` → `seo.siteUrl`).
- El sitemap solo declara `lastModified` donde hay fecha real (posts).
- JSON-LD de casos con `author` e `image`.
- Textos de interfaz unificados en español ("Casos destacados", "Escritos", "Destacado"…).

### Mantenimiento
- `src/lib/content/cv-schema.ts`: esquema Zod de `cv-copy.json` + integridad referencial
  (slugs únicos, `caseStudySlug` y `requestServiceId` válidos, imágenes existentes).
  Corre en `npm test` y en `prebuild`.
- Vitest con 19 tests: contenido, anti-spam y APIs (con `fetch` mockeado).
- Dependencias: Next 16.5.3, React 19.3.1, Zod 4.6, Tailwind 4.3, framer-motion 12.43.
- README reescrito; `*.tsbuildinfo` fuera de git.

### Pendiente (requiere material o decisión)
- Cifras reales en `impact` y `testimonials` (no se inventan).
- Capturas de Cheaf, Aplazo, sistema multi-agente, Boolgool y operaciones data-driven.
- `real-state.jsburbano.dev` (Million) muestra "Something went wrong" en producción.
- Producción no tiene `RESEND_API_KEY` ni `LEADS_WEBHOOK_URL`: los leads caen al mailto.
- Versión en inglés (i18n) y rate limit global (Upstash) si llega spam real.

## 2026-12-22 — Consistencia con LinkedIn y CV

- El link de GitHub del sitio y del PDF apuntaba a `github.com/jsburbano` (otra cuenta); ahora a `github.com/JhoanBurbano`.
- El CV en PDF se genera desde `/cv` y se sirve desde el sitio (`/jhoan-burbano-cv.pdf`), así no se desincroniza
  del contenido. Las soft skills tienen versión en inglés (`softSkillsEn`) para el CV.
- Páginas en español: "Present" → "Actualidad", "launch" traducido (`lib/format.ts`), separador de fechas unificado,
  etapas de carrera en español.
- Los títulos de los packs coinciden entre el formulario y las tarjetas de `/services`.
- Million Real Estate: sin link a la demo, que está caída.
- CTA final de la home con enlace a Calendly; `/cv` indica que el CV está en inglés.
- El banner de cookies no se imprime.
