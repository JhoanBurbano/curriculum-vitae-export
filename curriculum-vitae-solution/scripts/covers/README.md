# Portadas y galerías de los casos

Cada caso tiene una portada en video (loop de 12 s, sin audio), un póster y una galería, todo a partir de capturas reales del producto.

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

Nunca uses los datos reales del restaurante ni del evento.

## Reglas

1. **Pantallas reales.** Si el producto es confidencial (Cheaf, Aplazo), se usa un esquema del sistema, nunca una interfaz inventada que parezca real.
2. **Sin texto de marketing en la portada.** Eso ya lo dice la card.
3. **La misma escena para todos:** el negro del sitio, una luz lima, y MacBook y teléfono sobre la misma línea de suelo.
4. **Sin cifras de negocio de clientes,** ni siquiera de demo, si llevan su marca.
5. **El hash en el nombre no es opcional.** La CDN y el optimizador de imágenes cachean por URL.
6. **Tras arreglar algo que se ve en un video,** recaptura y regenera ese caso. Ver `docs/auditorias/ux-ui-productos.md`.
