# Portadas y galerías de los casos

Cada caso tiene una portada en video (loop de 12 s, sin audio), un póster y una galería, todo a partir de capturas reales del producto o de recreaciones ilustrativas (ver la regla 1).

```bash
node scripts/covers/capture.mjs [slug…]   # 1. captura los sitios en vivo → scripts/covers/captures/<slug>/
node scripts/covers/render.mjs  [slug…]   # 2. video + póster → public/projects/<slug>/cover-<hash>.*
node scripts/covers/gallery.mjs [slug…]   # 3. galería → public/projects/<slug>/shot-*.webp
```

`render.mjs --still` hace solo el póster, que sirve para iterar rápido. Los dos últimos pasos actualizan `cv-copy.json` y `cv-copy.en.json`.

**Productos que se graban desde su modo demo** (capturas en `captures/<slug>/` con los nombres que usan `render.mjs` y `gallery.mjs`; escritorio a 2x, celular a 3x):

- **Mesa Lista:** `npm run demo` en `mesa-lista-pos` (restaurante ficticio «Fonda de Ejemplo», PINs en su `docs/DEMO.md`). Si el demo lleva horas abierto, reinícialo: las comandas mostrarían cientos de minutos.
- **Tatami Pass:** `npm run demo` en `tatamy-pass` (panel en `:8788/admin`, scanner en `:5180`, teclas 1–4 para los estados).
- **LingoQuesto:** en vivo, por `https://lingoquesto-case.vercel.app/demo?to=/<ruta>&demo`.

**Productos que se graban con `capture-local.mjs <slug>`** (pantallas concretas, no la página entera; la lista está en el script):

- **Chispa:** en vivo, con un perfil ficticio («Luna») inyectado en `localStorage`. No tiene cuentas ni servidor.
- **SupportMind AI** (`supportmind-ai`): `make demo` y `make dev-api` en `apps/supportmind`, y la web con `npm run dev --workspace=apps/web -- -p 3310`. Sin clave de OpenAI basta: el seed trae análisis de ejemplo y datos `@example.com`.
- **Zari:** en vivo en `https://zari-pearl.vercel.app`, sin cuenta: se salta la configuración inicial y se captura el plan por defecto.
- **Explorador:** `npm run mvp` en `apps/edtech` (Postgres en Docker, web en `:3001`). Crea en local una cuenta de prueba con un explorador ficticio y pásala como `EXPLORADOR_LOGIN=correo:clave`.

**Recreaciones ilustrativas con `mockups.mjs`** (pantallas en HTML/CSS, sin la UI real): los casos de Cheaf, el checkout BNPL, QR Orders (no tiene build público) y el sistema multi-agente.

```bash
node scripts/covers/mockups.mjs [slug…]   # mockups/<slug>.html → captures/<slug>/<shot>.png
```

- Cada `<section data-shot="…" data-device="desktop|phone">` de `mockups/<slug>.html` es una pantalla: escritorio a 1440×900 @2x y celular a 390×844 @3x.
- `mockups/base.css` es el sistema de diseño común (barra de estado, tarjetas, botones, tablas y navegador). `mockups/kit.js` dibuja QR y códigos de barras ilustrativos que no codifican nada.
- Las pantallas traen su propia barra de estado: en `render.mjs` van con `{ statusBar: false }`.
- Marcas, comercios, personas y cifras son ficticios: «Bocado» y sus aliados (en vez de Cheaf), «Quince» y «Casa Nómada» (en vez de Aplazo), «Café Altamira». La paleta tampoco es la de esas marcas.

Nunca uses los datos reales del restaurante ni del evento.

## Reglas

1. **Pantallas reales o recreación ilustrativa de alta fidelidad, sin la UI real.** Si el producto es confidencial (Cheaf, Aplazo) o no tiene build público, se recrea el caso de uso con pantallas originales: ni la interfaz, ni el logo, ni los colores de la marca, y con datos y nombres ficticios. Los textos alternativos lo dicen («Recreación ilustrativa»).
2. **Sin texto de marketing en la portada.** Eso ya lo dice la card.
3. **La misma escena para todos:** el negro del sitio, una luz lima, y MacBook y teléfono sobre la misma línea de suelo.
4. **Sin cifras de negocio de clientes,** ni siquiera de demo, si llevan su marca.
5. **El hash en el nombre no es opcional.** La CDN y el optimizador de imágenes cachean por URL.
6. **Tras arreglar algo que se ve en un video,** recaptura y regenera ese caso. Ver `docs/auditorias/ux-ui-productos.md`.
