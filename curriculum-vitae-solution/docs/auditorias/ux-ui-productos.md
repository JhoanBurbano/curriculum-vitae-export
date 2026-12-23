# Auditoría UX/UI por producto

Diciembre de 2026. Acompaña a las portadas en video de los casos: cada video se hizo con las pantallas reales que se auditan aquí. Este documento cubre los productos montados en local; los sitios en vivo están en [ux-ui-sitios.md](ux-ui-sitios.md).

## Cómo se hizo

- **Mesa Lista y Tatami Pass** se montaron en local con su propio seed de demostración, contra bases de datos temporales. No se tocaron los datos reales del restaurante ni del evento. Las capturas son de escritorio a 2x y de celular a 3x.
- **Sistema multi-agente, Cheaf y checkout BNPL** no tienen interfaz pública (Cheaf y Aplazo son confidenciales). Su portada es un esquema animado del sistema, así que no se auditan aquí.

## Cuando se arregle algo: actualizar el video

Las portadas salen de capturas, así que un arreglo visible en el producto no llega al video hasta regenerarlo:

1. Volver a capturar la pantalla afectada. Sitios en vivo: `node scripts/covers/capture.mjs <slug>`. Mesa Lista y Tatami Pass: montarlos en local con datos de demo y guardar los PNG en `scripts/covers/captures/<slug>/` con los mismos nombres.
2. Regenerar: `node scripts/covers/render.mjs <slug>`. Escribe el video, el póster y la URL nueva en los dos archivos de contenido.
3. Abrir PR. El nombre del archivo lleva hash, así que la CDN sirve la versión nueva.

Hallazgos que **se ven en el video hoy** y conviene arreglar primero:

- **Mesa Lista:** la franja roja "Todo disponible." en la TV de cocina (hallazgo 1) y la quinta columna de comandas cortada (hallazgo 3).
- **Tatami Pass:** el centro vacío en la pantalla verde y roja del scanner (hallazgo 6). La tabla de puertas del video se ve bien a este ancho, pero se desborda en otras pantallas de 1440 px (hallazgo 1).

## Mesa Lista — POS offline-first

Recorrido: celular de mesero (390 px), cobro como cajero, TV de cocina (1440 px) y panel de administración (1280 px), con datos de demostración a la hora del almuerzo.

Base: recorrido real en celular de mesero (390 px), cobro como cajero, TV de cocina (1440 px) y panel de administración (1280 px).

### Hallazgos

1. **Alerta roja para un estado positivo en cocina** (alta)
   La TV de cocina muestra una franja roja con icono de alerta para decir "Todo disponible.". Así el rojo deja de significar urgencia en la pantalla donde más importa.
   *Arreglo:* cuando no hay agotados, mostrar un chip neutro o verde ("Todo disponible") o no mostrar nada. Dejar la franja roja solo cuando haya agotados.

2. **Precio y número de platos se parten en las tarjetas de mesa** (alta)
   En 390 px, "$" queda en una línea y "48.000" en la siguiente, y "5 plato(s)" también se parte. Es el dato que el mesero mira más.
   *Arreglo:* aplicar `white-space: nowrap` al monto y al conteo, y poner el total en su propia línea con cifras tabulares (`font-variant-numeric: tabular-nums`). Usar "5 platos" en lugar de "plato(s)".

3. **La última columna de comandas se corta en la TV** (media)
   A 1440 px, la estrella de "Prioridad" de la quinta columna queda fuera del borde derecho.
   *Arreglo:* usar `grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))` con `gap` incluido en el cálculo, o reducir el padding horizontal del contenedor.

4. **Doble navegación en escritorio** (media)
   En Admin a 1280 px se ven al mismo tiempo la barra lateral y la barra inferior de pestañas del celular. Gasta 70 px de alto y repite destinos.
   *Arreglo:* desde 1024 px, ocultar la barra inferior y llevar Mesas, Cocina y Caja a la barra lateral (o a la cabecera).

5. **"$ 0" en bebidas incluidas** (media)
   Jugo del día, Agua, Limonada y Café aparecen a "$ 0" en la carta del mesero, y "Frijolada · $ 0" aparece en el ranking de especiales. Parece un error de precio.
   *Arreglo:* mostrar "Incluido" o "Con el menú" en lugar de "$ 0", y en reportes separar los platos sin cobro.

6. **Botón principal deshabilitado y con poco contraste en el cobro** (media)
   Antes de elegir la propina, el botón verde pálido "Pregunta por la propina" parece desactivado sin decir por qué. El texto blanco sobre verde claro tampoco llega a 4.5:1.
   *Arreglo:* dejar el botón activo con el texto "Elige propina para continuar" en contraste completo, y resaltar o hacer vibrar el bloque de propina al tocarlo. Otra opción es preseleccionar "No, gracias" y mantener la pregunta visible.

7. **Acciones de la cabecera de Mesas desalineadas** (baja)
   "Menú", "Encargo" y "Para llevar" usan tres estilos distintos (ghost, soft y outline) y se reparten en dos filas.
   *Arreglo:* un solo control segmentado o tres botones iguales en una fila de 3 columnas.

8. **Textos de interfaz técnicos o cortados** (baja)
   "Comparado con 2026-12-10 a 2026-12-16" usa fechas ISO. El placeholder "Referencia o últimos dígitos (opcional)" se corta. "$1,04 M" en la gráfica mezcla formatos con "$ 5.186.500".
   *Arreglo:* usar fechas cortas en es-CO ("10–16 dic"), un placeholder más corto ("Referencia (opcional)") y un mismo formateador de moneda para todo.

9. **Gráficas sin eje ni valores** (baja)
   "Ventas por día" y "Pedidos por hora" solo rotulan la barra máxima. El día sin servicio (20/12) se ve como un hueco sin explicación.
   *Arreglo:* mostrar el valor al pasar el dedo o el cursor, poner 2 o 3 líneas guía con etiqueta y marcar el día cerrado ("Cerrado").

10. **El total de la mesa no refleja lo que falta por enviar** (baja)
    Una mesa con 3 platos en "Por enviar" (guardados en el dispositivo) aparece en el mapa como "Tomando pedido · 0 plato(s) · $ 0".
    *Arreglo:* mostrar "3 por enviar" en la tarjeta, o sincronizar el borrador con el servidor para que otro mesero lo vea.

### Fortalezas

- **Estado visible de un vistazo.** Los colores por estado (en cocina, lista, servida por cobrar) y los minutos por mesa en celular, más los tiempos que pasan a rojo en la TV, dejan ver el servicio sin preguntar.
- **Menú del día rápido y sin ambigüedad.** "+ Rápido" agrega el menú con opciones por defecto y la hoja de opciones usa chips grandes. La cocina recibe nombres cortos ("Carne cerdo plancha", "SIN CEBOLLA") y el resumen "Por preparar".
- **Cobro pensado para Colombia.** Bre-B con QR en pantalla, Bold, tiquetera, división de cuenta y propina voluntaria que no cuenta como ingreso, todo en una pantalla con un solo botón final.

## Tatami Pass — acreditación y accesos

Recorrido: scanner PWA (390 × 844) y panel del host (1440 × 900), con el seed del proyecto: 2.000 credenciales, 9 puertas y el tráfico simulado de una mañana.

Basada en el scanner PWA (390×844) y el panel del host (1440×900) con los datos del seed (2.000 credenciales, 9 puertas, tráfico simulado de una mañana).

### Hallazgos

1. **Alta · Tabla «Puertas en vivo» y «Dispositivos» se desbordan a 1440 px.** La columna Estado («Sin reportar hace…») y el botón «Desactivar» quedan cortados; en Dispositivos el selector de zona se encoge hasta quedar vacío. *Arreglo:* `table-layout` con anchos mínimos por columna, «último escaneo» en una sola línea (`white-space: nowrap`, solo «hace 2 min»), acciones en un menú «⋯» y scroll horizontal contenido en la tarjeta.
2. **Alta · Datos sensibles impresos en la credencial.** El anverso muestra el número de documento y el reverso teléfono del acudiente y EPS; cualquiera que vea o fotografíe la credencial los obtiene (choca con la Ley 1581 que el propio sistema cuida en la base). *Arreglo:* ocultar documento por defecto (o enmascarar `****1223`) y mover emergencia/EPS al reverso solo para roles que lo requieran, configurable en el diseñador.
3. **Media · «Ingresos hoy 1.370 de 2.000 acreditados» mezcla dos unidades.** Cuenta escaneos de entrada (incluye reingresos y puertas internas) contra personas; con tráfico alto el número supera el total y parece un error. *Arreglo:* mostrar «personas únicas que entraron» frente a acreditados y dejar los escaneos como dato secundario.
4. **Media · Placeholders visibles en la credencial de producción.** El reverso imprime «Patrocinador 1…4» y los logos institucionales son cajas punteadas con texto. *Arreglo:* si un logo no está cargado, ocultar el bloque; avisar en el diseñador («faltan 4 logos») antes de permitir crear lotes.
5. **Media · Chip de dispositivo del scanner ilegible.** «Puerta Norte · zona G · Entrada» se parte en 4 líneas dentro de una píldora circular y compite con «Pendientes» y «Radio». *Arreglo:* una sola línea con el nombre de la puerta (la zona y el modo ya están en la barra azul), truncado con elipsis.
6. **Media · Resultado del scanner con mucho vacío en el centro.** En verde/rojo el bloque de persona queda abajo y el centro está vacío; la foto (lo que el operador debe comparar) es pequeña y, sin foto, solo iniciales. *Arreglo:* subir la tarjeta de persona y agrandar la foto al 40 % del alto; mantener título y acción arriba.
7. **Baja · Iconografía mezclada en la barra lateral.** Conviven glifos Unicode (▣ ☷ ⚙), emoji a color (📻) y símbolos de distinto peso. *Arreglo:* un set de iconos SVG de trazo uniforme (Lucide/Phosphor) a 18 px.
8. **Baja · Pantalla de acceso: la franja decorativa lima atraviesa el título «Panel del host».** *Arreglo:* llevarla detrás del contenido (z-index) o recortarla al borde superior de la tarjeta.
9. **Baja · Vista previa del diseñador lenta y sin estado claro.** Tras 3 s seguía «Generando vista previa…» sin indicador de progreso. *Arreglo:* esqueleto de la credencial con spinner y caché de la última vista previa.
10. **Baja · Coherencia de datos de demo.** El seed asigna delegación por índice, no por club (Academia ITF Nariño · Pasto → «Bogotá D.C.»). *Arreglo:* derivar la delegación del club en `seed-data.ts` para que las demos sean creíbles.

### Fortalezas

1. **Decisión en la puerta clarísima:** pantalla completa verde/roja, título humano de una línea («Adelante, Valentina» / «No puede entrar»), siguiente acción explícita y latencia visible (12 ms, offline).
2. **Panel operativo honesto:** estado por puerta, pendientes por enviar, «Dentro ahora» por zona y alertas accionables con contexto (QR usado en dos puertas, ingreso manual con motivo y quién lo autorizó).
3. **Credencial con identidad fuerte y lista para imprenta:** jerarquía tipográfica clara, banda de color por rol legible a distancia, QR firmado y vector a cualquier resolución.
