# Auditoría UX/UI de los 8 productos en vivo

**Fecha:** 23 de diciembre de 2026
**Alcance:** home o pantalla de entrada de cada producto, en desktop (1440 px) y en teléfono (390 px).
**Método:** capturas de alta resolución (1440 px @2x y 390 px @3x), recorrido con scroll real en Chrome (Playwright) y lectura del DOM: imágenes rotas o pequeñas, enlaces vacíos, `lang`, `og:image`, menú móvil y errores de consola. Solo lectura: no se envió ningún formulario ni se inició sesión.

Esto guía los arreglos y también las portadas en video, que se graban sobre estas mismas pantallas. Por eso cada producto tiene notas **Para el video**: lo que se vería mal frente a la cámara en las primeras ~5 pantallas de scroll.

**Lo que no es:** no hay métricas de uso ni de conversión, porque no se midieron. Los contrastes que se citan se calcularon sobre el color del texto contra su fondo sólido. Donde el fondo es una imagen o un degradado no se dio una cifra.

**Severidad:** **alta** = rompe la confianza, la marca o la conversión, o se ve roto en cámara. **Media** = resta claridad o calidad de forma visible. **Baja** = pulido.

---

## Resumen

| Producto | Alta | Media | Baja | Lo primero que arreglaría |
|---|:-:|:-:|:-:|---|
| academy-manager | 2 | 3 | 3 | Quitar el texto de desarrollo «conectá la API para precios en vivo» de la sección de precios |
| fintru | 2 | 4 | 2 | Cambiar «Lanzamiento mayo 2026» y los «te avisamos en mayo»: la fecha ya pasó |
| caucana-taekwondo | 1 | 3 | 3 | Cambiar el carrusel del hero por un fondo fijo de taekwondo, sin texto incrustado en la foto |
| team-black | 1 | 3 | 3 | Volver a exportar las fotos al doble de resolución: hoy se ven escaladas y borrosas |
| sportiva | 2 | 3 | 2 | Arreglar las 4 imágenes rotas (el mockup del hero sale vacío) |
| movelo | 2 | 3 | 2 | Rehacer el logo: el SVG no dice «Movelo» |
| lingoquesto-case | 0 | 4 | 3 | Hacer de «Usar credenciales de prueba» el camino evidente, y que no parezca deshabilitado |
| portfolio-cv-next | 1 | 3 | 2 | Desplegar portadas de los casos en ≥1440 px y en español |
| **Total** | **11** | **26** | **20** | |

**Patrones que se repiten**

1. **Imágenes de baja resolución.** Varias se sirven con menos píxeles de los que ocupan en una pantalla retina: el portafolio, Team Black y el dashboard de Academy Manager. Es la queja de calidad más visible y la más barata de arreglar.
2. **Animaciones de entrada al hacer scroll.** Las secciones arrancan con opacidad 0 en Movelo y Sportiva, y en menor grado en Fintru. Al grabar o al hacer scroll rápido quedan bandas vacías.
3. **Hero con media pantalla vacía en desktop.** Academy Manager y Fintru tienen solo texto a la izquierda y un fondo oscuro a la derecha, sin producto.
4. **Promesas sin respaldo.** Enlaces a `#` (tiendas de apps, páginas legales), métricas y testimonios sin fuente, y fechas vencidas.

---

## 1. academy-manager — Mi Academia

https://academy-manager.jsburbano.dev

Landing de un SaaS para academias deportivas: estudiantes, cobros, asistencia, eventos y portal del alumno.

**Fortalezas**
- El H1 («El sistema operativo de tu academia») y el subtítulo dicen qué es y para quién, sin jerga.
- Las pestañas «Panel staff / Portal alumno / Kiosko» muestran que es un producto real con tres interfaces, no una promesa.
- Los precios son transparentes: en COP, con plan recomendado y referencia anual. El testimonio viene de un cliente real (Academia Caucana), marcado como verificado.

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | alta | copy / conversión | En «Planes transparentes» se ve en naranja «Mostrando planes de referencia — conectá la API para precios en vivo.» Es un mensaje para el desarrollador, expuesto al cliente. | Mostrarlo solo en desarrollo (`NODE_ENV !== 'production'`). En producción basta con «Precios de referencia en COP / mes». |
| 2 | alta | jerarquía / conversión | En desktop el hero solo tiene un botón, secundario y con borde («Ver planes»). La mitad derecha es fondo oscuro: el mockup del dashboard sí aparece en teléfono, pero no en desktop. | Poner el dashboard a la derecha del hero en desktop. Agregar un CTA primario relleno en rojo («Agenda una demo», que lleve a #contacto) y dejar «Ver planes» como secundario. |
| 3 | media | copy / consistencia | Se mezcla el voseo («Centralizá», «Confirmá», «conectá», «activás», también en la meta description) con el tuteo («tu academia», «¿Te suena familiar?»). El nombre también duda: el header dice «Mi Academia» y debajo «ACADEMY MANAGER». | Tutear en todo, que es lo natural para Colombia. Elegir un nombre público (Mi Academia) y dejar Academy Manager como nombre interno. |
| 4 | media | rendimiento percibido | `staff-dashboard.png` mide 720 px y se muestra a ~500 px CSS, así que en retina queda escalado. El texto del mockup sale a ~10 px y no se lee. | Exportar el dashboard a ≥1600 px de ancho. Para la landing, recortar una zona del panel (KPIs y gráfico) en vez de reducir la pantalla entera. |
| 5 | media | contraste / accesibilidad | El texto gris de 10–12 px queda en ~4,1:1 sobre el fondo: etiquetas de las métricas, «Por academia · facturación mensual o anual», «/ mes». No llega al 4,5:1 de AA. | Aclarar ese gris un paso (p. ej. `zinc-400` → `zinc-300`) o subirlo a 14 px. |
| 6 | baja | copy | Las métricas «1 Plataforma unificada», «0 Excels dispersos» y «24/7 Portal del alumno» no son métricas y le restan credibilidad a «7+ módulos». | Cambiarlas por datos reales del cliente en producción, si los hay, o quitar la franja. |
| 7 | baja | consistencia | Los planes usan el mismo ✓ verde para lo incluido y para lo excluido («Sin módulo de eventos», «Sin correo masivo»). | Poner un guion o una ✕ en gris para lo que el plan no incluye. |
| 8 | baja | jerarquía | En la grilla de funcionalidades, «Contenido público» queda sola en la última fila. Los cuatro planes tienen el mismo botón «Consultar», también el recomendado. El logo del header es un enlace sin `href`. | Reacomodar la grilla (3+3+1 → 4+3, o una tarjeta ancha). Que el plan Pro tenga un CTA relleno. Que el logo lleve a `/`. |

**Para el video**
- Quitar el mensaje del hallazgo 1 antes de grabar: se lee en cámara.
- En desktop el primer frame es texto a la izquierda y vacío a la derecha. Hasta resolver el hallazgo 2, abrir con el teléfono o con la pestaña «Panel staff».
- El mockup del dashboard se ve borroso en zoom. Si el video hace acercamiento, usar una captura nueva en alta resolución.

---

## 2. fintru

https://www.fintru.co

Waitlist de una app fintech que te da un solo número: cuánto puedes gastar hoy sin comprometer el mes.

**Fortalezas**
- El H1 provoca y se recuerda («Tu dinero se mueve. ¿Tú lo controlas o él te controla?»).
- «$213.333 · Tu gasto seguro de hoy» explica el producto en un segundo. Es el mejor momento de la página.
- Las tarjetas «Tu banco / Las apps de pago / Tu tarjeta» contra «Fintru» muestran el valor con ejemplos concretos. Los formularios tienen label y hay ES/EN y tema claro/oscuro.

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | alta | copy | El badge dice «Lanzamiento mayo 2026», el texto bajo el email «Te avisamos en mayo cuando esté listo» y el cierre «cuando lance en mayo». Hoy es diciembre de 2026: la página parece abandonada. | Quitar la fecha («Acceso anticipado · lista de espera abierta») o poner una nueva que se pueda cumplir. Revisar también la versión en inglés («Launching May 2026»). |
| 2 | alta | conversión / confianza | En el footer, «Privacidad», «Términos» y «Seguridad» apuntan a `#`. Es una fintech que pide emails. | Publicar al menos la política de privacidad y tratamiento de datos (Ley 1581) y enlazarla desde la microcopia del formulario. |
| 3 | media | jerarquía | En desktop el hero ocupa ~55 % a la izquierda y el resto es negro. No hay ninguna pantalla de la app en toda la página. | Poner a la derecha del hero un mockup de teléfono con la pantalla del número diario. Es el activo visual que le falta a la marca. |
| 4 | media | rendimiento percibido | Hay tramos largos de negro sin contenido: entre la tarjeta del número y los beneficios, y después de «Esto no es otro Excel». Al hacer scroll parece que no cargó. | Bajar el padding vertical de las secciones (~30–40 %) o anclar cada tramo con un elemento visual: una línea, un número, una captura. |
| 5 | media | contraste / accesibilidad | Las etiquetas naranjas de 12 px con tracking («LANZAMIENTO MAYO 2026», «LA REALIDAD», «ASÍ DE SIMPLE») quedan en ~3,9:1. | Usar un naranja más claro para texto pequeño, o subir a 14 px semibold. |
| 6 | media | copy | En precios aparece «precio de creyente», calco de «believer pricing», y en el mismo bloque «Precio de fundador». | Unificar en «precio de fundador». |
| 7 | baja | conversión | No hay `og:image`: si se comparte la waitlist por WhatsApp o LinkedIn no sale vista previa, y una waitlist vive de que la compartan. | Agregar una imagen OG con el número «$213.333 · tu gasto seguro de hoy». |
| 8 | baja | legibilidad | La microcopia bajo el email («Sin spam. Solo el aviso.») está en ~11 px gris. | Subirla a 13 px. |

**Para el video**
- La fecha vencida se ve en el primer frame. Corregirla antes de grabar.
- El idioma depende del navegador (sin preferencia salió en inglés) y el tema del sistema (salió en claro). Fijar ES y tema oscuro al grabar.
- Recortar los tramos negros del hallazgo 4: en video se leen como pantallas vacías.

---

## 3. caucana-taekwondo — Academia Caucana de Taekwon-Do ITF

https://www.caucanadetaekwondo.com

Sitio de una academia de taekwondo ITF, kickboxing y acondicionamiento en Popayán.

**Fortalezas**
- Fotografía real del dojang, del director y de los podios. Es lo que más confianza genera de todo el set.
- CTA principal claro («Reserva tu clase gratis») con WhatsApp como respaldo, y toda la información práctica: horarios, planes, uniforme, cómo llegar, FAQ.
- Buena base de accesibilidad: enlace «Saltar al contenido», formularios con label, carruseles con botón de pausa y la historia colapsada en «Ver toda la historia».

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | alta | jerarquía / consistencia | Las fotos del hero traen texto y logo incrustados: el sello de la academia, la columna «DISCIPLINA · FUERZA · RESISTENCIA · CONFIANZA · AUTOCONTROL…», el «Kick Boxing» en pincel y «MENTE CUERPO DISCIPLINA RESULTADOS». Compiten con el H1 y el párrafo HTML, y en desktop «AUTOCONTROL / ESPÍRITU INDOMABLE» queda detrás del texto. | Usar en el hero fotos limpias, sin texto. Dejar las piezas con lettering para redes. |
| 2 | media | jerarquía | El hero es un carrusel automático (Taekwondo / Kickboxing / Acondicionamiento). Según el momento, el primer mensaje de una academia de taekwondo es «KICKBOXING». | Hacer el hero fijo en Taekwondo ITF, con el sello «Academia Revelación ITF 2025». Las otras disciplinas ya están en «Tres caminos». |
| 3 | media | consistencia | Las tarjetas de «Tres caminos» repiten esos flyers con texto, recortados en 16:9: el lettering queda cortado («Más que un deporte») y la tarjeta se ve cargada. | Usar fotos limpias por disciplina, con el mismo tratamiento de color. |
| 4 | media | responsive | En teléfono la página mide ~18.300 px (unas 22 pantallas). En el hero, las 4 métricas en tarjetas de 2×2 ocupan media pantalla debajo de los dos botones apilados. | En móvil, mostrar las métricas en una fila compacta, o moverlas debajo del hero. |
| 5 | baja | copy | Se alternan «Taekwon-Do» y «Taekwondo» (en el `<title>`, el H1 oculto y los títulos de logros). | Elegir una forma, la oficial ITF «Taekwon-Do», y usarla en todo el sitio. |
| 6 | baja | consistencia | El ícono de comillas de la cita del director se monta sobre el final del texto («…competidores,»). | Darle a la cita un `padding-right` del ancho del ícono, o mover el ícono arriba a la izquierda. |
| 7 | baja | jerarquía | El menú tiene 8 entradas más el CTA, y «Uniforme» está al mismo nivel que «Programas». El botón flotante de WhatsApp tapa la esquina de las tarjetas en desktop. | Mover «Uniforme» dentro de «Planes» o del FAQ. Que el botón de WhatsApp aparezca después del hero y deje margen inferior. |

**Para el video**
- El carrusel cambia de slide durante la toma. Pausarlo o grabar con un slide fijo, idealmente Taekwondo.
- El texto incrustado del hero (hallazgo 1) se ve en el primer frame junto al H1 y se duplica.
- La burbuja verde de WhatsApp sale en todos los frames: ocultarla al grabar.

---

## 4. team-black — Team Black The Boxing Club

https://team-black-mocha.vercel.app

Landing de un club de boxeo en Popayán.

**Fortalezas**
- Es la identidad visual más fuerte del set: negro y dorado, tipografía condensada y el mismo sistema aplicado de punta a punta.
- El copy tiene voz propia y es concreto («Aquí no se viene a hacer bulto», «Rondas, no rutinas», «12 máx. alumnos por grupo»).
- La oferta es clara: primera clase gratis, programas con nivel y duración, horarios por franja en pestañas y un formulario con placeholders amables.

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | alta | rendimiento percibido | Las fotos tienen menos resolución de la que ocupan. `hero.jpg` mide 1440 px y se muestra a ~1575 px CSS: escalada incluso en pantalla normal. Las fotos de programas y coaches miden 475 px y se muestran a ~409 px CSS, así que se ven blandas en retina. | Exportar el hero a ≥2880 px y las tarjetas a ≥960 px, en WebP/AVIF. Revisar `sizes` en `next/image`. |
| 2 | media | consistencia | La fotografía es una mezcla: color con guantes rojos, coaches en blanco y negro, «Kids & Teens» en B/N recortada al torso (sin cara). Se lee como stock genérico. | Un solo tratamiento (p. ej. B/N con realce dorado) y recortar «Kids & Teens» para que se vea la cara. Si hay fotos reales del club, usarlas. |
| 3 | media | jerarquía | El overlay del hero es tan oscuro que la figura del fondo casi no se ve. El hero se lee como texto sobre negro. | Bajar la opacidad del overlay en la zona derecha para que se vea el boxeador. |
| 4 | media | jerarquía | Los 5 programas van en una grilla de 3 columnas y dejan un hueco vacío en la segunda fila. | Hacer «Personalizado 1:1» una tarjeta ancha (2 columnas) o pasar a 3+2 centrado. |
| 5 | baja | consistencia | El botón flotante de WhatsApp es verde y choca con la paleta negro/dorado. Además tapa tarjetas en desktop. | Ponerlo en negro con borde dorado, o mostrarlo solo después del hero. |
| 6 | baja | copy | El «12» se repite (franja del hero y tarjeta flotante sobre la foto del manifiesto). El FAQ dice «El 80 % de quienes llegan… nunca se habían puesto un guante» de un club fundado en 2026. | Cambiar el duplicado por otra prueba (credenciales del head coach). Usar el porcentaje solo si es un dato real; si no, «la mayoría». |
| 7 | baja | accesibilidad | El botón del menú móvil no expone `aria-expanded`. Hay ~26 elementos interactivos de menos de 32 px de alto en desktop (nav de 13 px, chips). | Agregar `aria-expanded`/`aria-controls`. Llevar los objetivos táctiles a ≥40 px de alto en móvil. |

**Para el video**
- Con el overlay actual, los primeros segundos son casi negros. Aclararlo (hallazgo 3) o empezar en la sección «El club», con el boxeador de guantes rojos.
- Las fotos escaladas se notan en cámara si hay zoom (hallazgo 1).
- Ocultar la burbuja de WhatsApp al grabar.

---

## 5. sportiva

https://sportiva-landing.vercel.app

Landing de una app social para organizar partidos amateur y encontrar rivales y comunidad.

**Fortalezas**
- El H1 es claro («La app que conecta tu deporte») y el subtítulo concreto («Juega más, organiza menos»).
- Estructura de landing completa: problema → solución → beneficios → cómo funciona → testimonios → descarga.
- La paleta cian/lima neón es propia y se distingue del resto del portafolio.

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | alta | rendimiento percibido | Hay 4 imágenes rotas: `app-mockup.png`, `app-screens.png`, `app-flow.png` y `app-logo-3d.png` devuelven **400** desde `/_next/image`. El teléfono del hero sale vacío con el texto alternativo «Sportiva App», y lo mismo pasa en «Solución», «Cómo funciona» y «Descarga». | Verificar que los archivos existan en `/public` y en el build; si son remotos, configurar `images.remotePatterns`. Volver a desplegar y revisar que la consola quede limpia. |
| 2 | alta | conversión | «App Store», «Google Play» y el logo apuntan a `#`. Hay 4 íconos sociales sin `href` ni nombre accesible. La página pide descargar una app que no se puede descargar. | Cambiar la sección de descarga por una lista de espera con email, o poner «Próximamente» sin enlace. Quitar o completar los íconos sociales. |
| 3 | media | responsive | En teléfono el nav se oculta (`hidden md:flex`) y no hay botón de menú. Tampoco queda el CTA del header: solo se navega haciendo scroll. | Agregar un menú hamburguesa o un CTA fijo abajo («Únete a la lista»). |
| 4 | media | contraste / legibilidad | Los títulos tienen un glow neón (`text-shadow` amplio) que desenfoca el borde de las letras. El texto gris de cuerpo sobre gris muy oscuro se lee apagado. | Reducir el glow a un halo sutil, solo en la palabra destacada. Aclarar el texto de cuerpo. |
| 5 | media | copy | Los testimonios usan iniciales como avatar y cifras («ha crecido un 40 %») para una app sin lanzar. | Quitar las cifras, o presentarlos como escenarios de uso («Así lo usaría un organizador de torneos»). |
| 6 | baja | accesibilidad | El `<html lang="en">` tiene contenido en español, e «Inicio» apunta a `#`. | `lang="es"` y que «Inicio» lleve a `#top` o `/`. |
| 7 | baja | jerarquía | En el hero, «Descarga la app» (cian) y «Cómo funciona» (lima) están los dos rellenos y compiten como primarios. | Dejar «Cómo funciona» como botón con borde. |

**Para el video**
- **No se puede grabar hasta arreglar el hallazgo 1:** el primer frame muestra un teléfono vacío con texto alternativo.
- Las secciones entran con animación al hacer scroll. En el recorrido quedaron bandas oscuras vacías (después de «Beneficios clave») mientras no se activaban. Grabar con scroll lento o bajar el umbral de las animaciones.

---

## 6. movelo

https://movelo-landing.vercel.app

Landing de una plataforma que conecta comercios pequeños con repartidores cercanos y optimiza rutas.

**Fortalezas**
- La propuesta de valor es clara y corta («Entregas más rápidas, negocios más libres»).
- La paleta azul/amarillo es fuerte y legible, y los CTA se ven («Empieza gratis»).
- El cierre separa dos caminos (negocio o inversionista) y da contacto directo por WhatsApp y email.

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | alta | consistencia / marca | `/logo.svg` (alt «Movelo Logo») no dice «Movelo». Sus trazos dibujan otras letras (se lee algo como «ROAN…»), en amarillo y azul, y es lo primero que se ve en el header. | Rehacer el wordmark «Movelo» como SVG desde la tipografía de la marca y revisarlo en header y footer. |
| 2 | alta | rendimiento percibido | El contenido entra con animaciones de scroll que empiezan en opacidad 0. En la primera pasada, «¿Qué es Movelo?» sale lavado y las columnas de texto y beneficios vacías; hay pantallas enteras en blanco o en gris claro. | Animar solo el desplazamiento, no la opacidad desde 0. Bajar el umbral del observer y la duración. Respetar `prefers-reduced-motion`. |
| 3 | media | copy | Las métricas («+45 comercios», «+1,193 pedidos», «17 min», «+80 domiciliarios») y el testimonio «del 60 % al 95 %» no tienen fuente. «1,193» usa la coma inglesa de miles (en español es 1.193). Mientras animan, los contadores muestran solo «+» (así quedan en el DOM inicial). | Usar números reales con fecha («a dic. 2026») o quitarlos. Formatear con `Intl.NumberFormat('es-CO')`. Renderizar el valor final en el HTML y animar encima. |
| 4 | media | responsive | En teléfono no hay menú: los enlaces del nav y el CTA «Empieza gratis» del header desaparecen y no hay hamburguesa. | Agregar un menú móvil o un CTA fijo. |
| 5 | media | jerarquía | El hero muestra una ciudad 3D abstracta de bloques, sin producto (ni app, ni ruta, ni repartidor). En «¿Qué es Movelo?» hay un botón de play sobre una imagen fija, sin video. | Mostrar la pantalla de seguimiento de pedido en un mockup. Quitar el play o enlazar un video real. |
| 6 | baja | rendimiento | `/fonts/helvetiker_bold.typeface.json` da 404 (fuente de three.js): error en consola y posiblemente texto 3D faltante. | Agregar el archivo o quitar el texto 3D que lo usa. |
| 7 | baja | consistencia | Emojis como íconos en los chips y en los CTA del cierre (🚴 ⚡ 💰 📊 👉), cuando las tarjetas de beneficios usan íconos de línea. Falta `og:image`. | Usar el mismo set de íconos en todo. Agregar la imagen OG. |

**Para el video**
- El logo equivocado sale en todos los frames con header. Arreglarlo antes de grabar.
- Las animaciones de entrada dejan pantallas casi vacías (hallazgo 2). Grabar con scroll lento o desactivarlas.
- El carrusel de testimonios está en «Auto» y los contadores animan: pausar el carrusel y grabar los contadores ya terminados.

---

## 7. lingoquesto-case — LingoQuesto (login)

https://lingoquesto-case.vercel.app

App para aprender idiomas con gamificación. La URL del caso abre directo en la pantalla de inicio de sesión.

**Fortalezas**
- La tarjeta está centrada y limpia, con labels visibles y estados claros. En teléfono se ve igual de bien.
- Tiene un atajo de credenciales de prueba para que quien revisa el caso entre sin registrarse.
- No hay salidas sin respuesta: «¿Olvidaste tu contraseña?», «Regístrate aquí» y «Volver al inicio».

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | media | jerarquía / conversión | «Usar credenciales de prueba» es un botón gris degradado que parece deshabilitado, entre el primario y el de Google. Para quien llega desde el portafolio, es el camino principal. | Darle estilo de secundario claro (borde y color de marca) con una línea de contexto: «¿Vienes a ver el demo? Entra sin registrarte». |
| 2 | media | consistencia | La fuente pide Satoshi a Google Fonts, que no la ofrece: la petición falla y todo cae a la fuente del sistema. | Servir Satoshi desde el propio sitio (Fontshare, con `next/font/local`). |
| 3 | media | conversión | «Continuar con Google» parece activo pero lleva el badge «Próximamente»: una opción que no funciona en la pantalla de acceso. | Quitarlo hasta que funcione, o mostrarlo deshabilitado de verdad (`disabled`, opacidad). |
| 4 | media | jerarquía | Como caso de portafolio, la entrada es un login: no hay ninguna pista del producto (gamificación, chat de voz). «Volver al inicio» lleva a `/welcome`. | Que la URL del caso abra en `/welcome` o en una landing, y el login quede a un clic. O sumar una frase de valor bajo el título. |
| 5 | baja | accesibilidad | `<html lang="">` está vacío y el `<title>` es «Iniciar Sesión», sin la marca. | `lang="es"` y el título «Iniciar sesión · LingoQuesto». |
| 6 | baja | copy | Los botones van en mayúsculas de título en inglés («Iniciar Sesión», «Usar Credenciales de Prueba»). | En español, solo mayúscula inicial: «Iniciar sesión», «Usar credenciales de prueba». |
| 7 | baja | consistencia | El logo «LQ» es un cuadrado con degradado genérico, y el confeti decorativo está tan tenue que parece suciedad en pantalla. | Un isotipo propio y confeti con algo más de presencia, o sin confeti. |

**Para el video**
- Un login solo no funciona como portada de marketing. El video debería entrar con las credenciales de prueba y mostrar la app por dentro (lecciones, progreso, chat de voz). Eso requiere capturas del interior, que no forman parte de esta auditoría.
- Con la fuente de sistema (hallazgo 2) la pantalla se ve genérica en cámara. Arreglarla antes de grabar.

---

## 8. portfolio-cv-next — jsburbano.dev

https://www.jsburbano.dev

Portafolio y CV de Jhoan Burbano, AI Product Engineer freelance.

**Fortalezas**
- El posicionamiento es claro en el primer pantallazo: H1, subtítulo de resultado («Llevo tu producto del problema a producción») y foto profesional.
- «¿Qué te trae por aquí?» separa a founders/empresas de equipos que contratan: buena segmentación.
- Cada caso trae problema, contexto, stack y estado («En producción», «Usado en evento nacional»). ES/EN y tema claro/oscuro.

**Hallazgos**

| # | Sev. | Área | Qué se ve | Arreglo |
|---|---|---|---|---|
| 1 | alta | rendimiento percibido | En producción, las portadas de los casos miden **360 px** y se muestran a ~358 px CSS, así que se ven borrosas en cualquier retina. El texto de los mockups no se lee. La portada de Fintru está en inglés («YOUR MONEY MOVES…») en la versión en español. | Desplegar portadas de ≥1440 px (el repo ya tiene portadas nuevas sin publicar), una por idioma, o sin texto de interfaz legible. |
| 2 | media | jerarquía / conversión | El hero tiene 3 CTA («Hablemos de tu producto», «Ver casos», «Ver CV»), 4 chips y una línea de credenciales. Justo después, «Dos caminos» suma otros 9 botones. Demasiadas decisiones seguidas. | En el hero, 1 primario y 1 secundario. En cada tarjeta de «Dos caminos», un CTA y un enlace de texto. |
| 3 | media | consistencia | En tema claro, la tarjeta flotante «Mobile en producción» sobre la foto se ve como un cuadrado oscuro casi vacío (el contenido rota). Las portadas de los casos son oscuras sobre fondo claro. | Hacer la tarjeta sensible al tema, o quitarla. Revisar las portadas sobre fondo claro (borde o sombra). |
| 4 | media | conversión | El aviso de consentimiento de Clarity queda fijo abajo al centro y tapa contenido en cada pantalla hasta responder. | Mantenerlo opt-in, pero como barra compacta en una esquina o con menos alto. |
| 5 | baja | accesibilidad | ~24 elementos interactivos de menos de 32 px de alto: chips de «Dos caminos», selector ES/EN, botón de tema. | Llevar a ≥40 px el área táctil en móvil (con padding, sin cambiar el tamaño visual). |
| 6 | baja | copy | La versión en español mezcla mucho inglés («AI PRODUCT ENGINEER», «Agentic Systems», «gate humano», «Waitlist»). Un founder no técnico tiene que traducir. | Mantener el título en inglés, que es el rol, pero traducir chips y términos dentro de los casos. |

**Para el video**
- El aviso de Clarity sale en todas las pantallas. Aceptarlo o rechazarlo antes de grabar.
- El tema sigue al sistema: fijar oscuro, que es el de las portadas.
- Las portadas actuales se ven borrosas en zoom (hallazgo 1). Grabar después del deploy de las portadas nuevas.
