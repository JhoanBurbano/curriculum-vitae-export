# Marca jsburbano

Guía de marca para el sitio, LinkedIn, GitHub, el CV y cualquier canal nuevo. Si un texto contradice esta guía, gana la guía. Decisiones tomadas el 22-dic-2026.

## 1. Nombre

| Qué | Cómo se escribe | Dónde |
|---|---|---|
| Marca | **jsburbano**, siempre en minúsculas | Logo (isotipo JS + wordmark), dominio, handles, empresa freelance, `siteName` |
| Persona | **Jhoan Burbano** | Títulos, firmas, CV, autoría |
| Nombre legal | Jhoan Sebastian Burbano | Solo donde lo exija la plataforma (LinkedIn) |

No usar: "JSBURBANO", "JS Burbano", "Jhoan S. Burbano" ni "folio".

Handles: `jsburbano.dev` · `linkedin.com/in/jsburbano` · `github.com/JhoanBurbano` (el login de GitHub no cambia, para no romper URLs de repos) · `cal.com/jsburbano`.

## 2. Posicionamiento

- **Rol:** AI Product Engineer.
- **Frase de marca:**
  - ES: *Llevo tu producto del problema a producción: AI, pagos y mobile.*
  - EN: *I take your product from problem to production: AI, payments and mobile.*
- **Especialidades, siempre en este orden:** Agentic Systems · Fintech & Payments · Mobile (React Native) · Full-stack.
- **Prueba en una línea:** 8+ años entregando producto en producción.

La frase va igual, traducida, en el hero del sitio, el pie del sitio, el titular de LinkedIn, la bio de GitHub y el resumen del CV.

## 3. Audiencia

1. **Primero, clientes freelance:** startups y empresas que necesitan construir un producto o arreglar un sistema. CTA principal: *Hablemos de tu producto* (`/request-service`) o agendar 30 min.
2. **Después, equipos que contratan:** roles remotos senior o lead. CTA: ver CV.

## 4. Voz

- Concreta y verificable: cifras reales o nada. No se inventan métricas.
- Habla de resultados en producción, no de tecnologías.
- Frases cortas. Sin "apasionado", "ninja" ni "rockstar".
- Mismo mensaje en cada canal: se traduce, no se reescribe.

## 5. Identidad visual

| Elemento | Valor |
|---|---|
| Isotipo | `public/js-isotype.png`: "JS" blanco con cuadro lima |
| Color de acento | Lima `#ccff00` (oscuro) / `#bfff00` (claro); texto lima legible en claro: `#5c7a00` |
| Fondo | Casi negro `#050505` / casi blanco `#fafafa` |
| Tipografía display | Syne (titulares y wordmark) |
| Tipografía de texto | Geist |

Banner de LinkedIn y avatar: isotipo + wordmark `jsburbano` sobre fondo oscuro.

## 6. Casos

Lo que sostiene la marca va primero. Todo lo demás es secundario.

| Nivel | Casos | Dónde aparecen |
|---|---|---|
| **Casos de éxito (tier 1)** | Mesa Lista (Donde Blanca), Tatami Pass, Cheaf, sistema multi-agente, Academy Manager, Fintru | Home, `/projects` arriba, LinkedIn Proyectos, CV |
| **Soporte (tier 2)** | Checkout y riesgo (Aplazo), Boolgool, operaciones data-driven | `/projects` |
| **Otros trabajos (tier 3)** | Caucana Taekwon-Do, TEAM BLACK, Sportiva, Movelo, LingoQuesto, este portfolio | Lista compacta "También he construido" en `/projects` |
| Fuera | Million Luxury Real Estate (demo caída y marca ajena) | Redirige a `/projects` |

## 7. Idiomas

Español nativo · Inglés B2 (EF SET, certificado) · Portugués B1. En LinkedIn: nativo, competencia básica profesional y competencia básica limitada.

## 8. Checklist por canal

| Canal | Nombre | Frase | Enlace principal | Estado |
|---|---|---|---|---|
| jsburbano.dev | wordmark jsburbano + Jhoan Burbano | ✅ | `/request-service` | ✅ (sitio solo en español: ver deuda) |
| LinkedIn | Jhoan Sebastian Burbano | ✅ titular y Acerca de (ES y EN) | Destacado → jsburbano.dev | ✅ |
| GitHub | Jhoan Burbano (`JhoanBurbano`) | ✅ bio | jsburbano.dev | ✅ |
| CV (PDF) | Jhoan Burbano | ✅ | jsburbano.dev | Regenerar con cada cambio de contenido |
| Cal.com | Jhoan Burbano (`cal.com/jsburbano`) | ✅ bio del perfil | jsburbano.dev, LinkedIn, GitHub | ✅ foto B/N, tema oscuro, evento "Hablemos de tu producto · 30 min" |
| Correo | joans.burbano@gmail.com (contacto) · `leads@jsburbano.dev` (correos automáticos vía Resend) | — | — | ⚠️ Deuda: buzón propio, plan en [EMAIL-PLAN.md](EMAIL-PLAN.md) |

## 9. Deuda de marca

1. **Correo con dominio propio:** crear `hola@jsburbano.dev` con una solución open source justo después de este trabajo, y reemplazar el Gmail en el sitio, el CV, LinkedIn y Cal.com.
2. **Sitio bilingüe (ES/EN):** la decisión es bilingüe completo. Hoy el sitio está en español y el CV en inglés. Falta i18n con selector de idioma.
3. **Cifras de Tatami Pass:** el respaldo del host tiene 309 credenciales emitidas, pero solo 58 escaneos sincronizados. Confirmar los datos de puerta del evento (escaneos totales, tiempo de fila) antes de publicarlos.
4. **Cifras actualizadas de Mesa Lista:** las cifras publicadas son la línea base del piloto (8–10 oct). Exportar el CSV de *Admin → Uso y flujo* del local para actualizarlas.
5. **Demos en `*.vercel.app`:** moverlas a subdominios de `jsburbano.dev`.
