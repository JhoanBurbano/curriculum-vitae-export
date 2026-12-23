# Portadas de los casos

```bash
node scripts/covers/render.mjs            # todas
node scripts/covers/render.mjs mesa-lista # una
```

Salen a `public/projects/<slug>/hero.webp` (1600×1000). Las escenas están en `render.mjs` y el lienzo en `template.html`.

Reglas para una portada nueva:

1. Pantallas reales del producto. Si el producto es confidencial, un esqueleto o un esquema del sistema, nunca una interfaz inventada que parezca real.
2. Sin títulos ni cifras: eso ya lo dice la card.
3. Mismo lienzo (negro, luz lima, retícula tenue, grano) y como mucho tres objetos.
4. Si cambias una portada ya publicada, cambia también el nombre del archivo: el optimizador de imágenes cachea por URL.

Las fuentes (`sources/`) son recortes de las capturas originales de cada proyecto.
