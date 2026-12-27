# CV descargable

Hay dos CV, generados desde el sitio:

| Página | PDF | Idioma | Para quién |
|---|---|---|---|
| `/cv` | `/jhoan-burbano-cv-es.pdf` | Español | Clientes y empresas de LATAM |
| `/en/cv` | `/jhoan-burbano-cv.pdf` | Inglés | Empresas y clientes fuera de LATAM |

## De dónde sale cada parte

Todo sale de `src/data/cv-copy.json` (español) y `src/data/cv-copy.en.json` (inglés), los mismos datos del sitio:

- **Encabezado:** `header` (rol, especialidades, promesa, enlaces, agenda).
- **Perfil, ubicación y casos destacados:** `cvDocument` (`summary`, `location`, `selectedCases`). Es lo único propio del CV.
- **Resultados seleccionados:** el título, la etiqueta y las 3 primeras cifras de `impact` de cada caso de `selectedCases`. Sin cifras, se usa la descripción.
- **Experiencia:** `experience` con `weight` distinto de `earlier`, con sus `highlights`; los roles `earlier` van en una sola línea; `kind: "independent"` va en "Producto propio e I+D".
- **Capacidades y stack:** `coreSkills` y `tools`.
- **Educación e idiomas:** `education` y `languages`.

## Cuándo y cómo regenerar los PDF

Cada vez que cambie un rol, un caso destacado, una cifra o el perfil, en el mismo PR:

```bash
npm run build
npx next start -p 3102   # en otra terminal
npm run cv:pdf           # escribe los dos PDF en public/
```

Revisa que cada PDF tenga **2 páginas** (`pdfinfo public/jhoan-burbano-cv.pdf`). Si pasa a 3, recorta viñetas o el perfil antes de publicar.

Reglas: sin cifras ni testimonios inventados, y sin interfaz ni datos confidenciales de Cheaf o Aplazo.
