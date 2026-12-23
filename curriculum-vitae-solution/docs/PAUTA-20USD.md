# Pauta con USD 20 al mes

> Creado el 23 dic 2026. Presupuesto decidido: **USD 20 al mes**. Es una prueba de 8 semanas para saber si la pauta trae leads, no para escalar.

## 1. Por qué Google Search y no otra red

| Opción | Con USD 20/mes | Decisión |
|---|---|---|
| **Google Search** | No tiene mínimo. Solo cobra el clic de alguien que está buscando una solución. | **Sí** |
| LinkedIn Ads | Pide unos USD 10 al día como mínimo, así que el mes se gasta en 2 días. | No |
| Meta (Instagram/Facebook) | Es barato, pero la persona no está buscando nada y para B2B convierte poco. | Más adelante, solo para academias |
| Google Display / YouTube | Da impresiones baratas pero muy poca intención. | No |

**Regla:** con tan poco dinero solo se pauta donde hay **búsqueda con intención** y **poca competencia**. "Desarrollador de apps" o "AI" son caras y muy disputadas. Restaurantes, academias deportivas y acreditación de eventos en Colombia son nichos baratos, y en los tres tienes un caso real que se puede probar en el sitio.

## 2. Qué esperar (sé honesto con la cifra)

- **Costo por clic:** en estos nichos en Colombia, un clic cuesta más o menos entre COP 800 y 3.000 (unos USD 0,20 a 0,75).
- **Clics:** USD 20 son unos COP 80.000, es decir **entre 25 y 100 clics al mes**.
- **Leads:** a una conversión de 2 a 4 %, eso son **0 a 3 leads al mes**. Un solo cliente de un restaurante o una academia paga la pauta de años.
- **El primer mes sirve para aprender:** qué palabras traen clics útiles y cuáles hay que excluir.

## 3. Configuración de la campaña

Hazla en [ads.google.com](https://ads.google.com) en **modo experto**. Saltarse la campaña "inteligente" es clave: esa elige sola las palabras y gasta en búsquedas genéricas.

| Campo | Valor |
|---|---|
| Objetivo | *Crear una campaña sin un objetivo* → **Búsqueda** |
| Nombre | `search-nichos-co-2027-01` |
| Redes | Solo **Red de Búsqueda de Google**. Desmarca *socios de búsqueda* y *Red de Display*. |
| Ubicación | **Colombia**, opción *Presencia: personas que están o están habitualmente en tus ubicaciones* |
| Idioma | Español |
| Presupuesto diario | **COP 2.700** (≈ USD 0,66; Google puede gastar hasta el doble un día, pero el mes no pasa de ~30,4 × el diario) |
| Puja | **Maximizar clics** con **límite de CPC de COP 2.500** |
| Horario | Lunes a sábado, 7:00–21:00 |
| Sufijo de URL final (nivel campaña) | `utm_source=google&utm_medium=cpc&utm_campaign={_grupo}&utm_term={keyword}` |
| Parámetro personalizado | `{_grupo}` lo defines en cada grupo de anuncios (abajo) |

Sin seguimiento de conversiones en Google Ads por ahora. El sitio no carga etiquetas de Google, y añadirlas implicaría cambiar el banner de consentimiento. Mides con lo que ya tienes:

- Cada lead que llega a tu correo dice de dónde vino (`utm_source=google`, `utm_campaign`).
- Vercel Analytics cuenta las visitas por UTM, sin cookies.
- Clarity graba las sesiones de quien acepta el banner.

## 4. Grupos de anuncios

Usa **concordancia de frase** (`"..."`) o **exacta** (`[...]`), nunca amplia.

### Grupo 1 · Restaurantes (Mesa Lista)

- **Parámetro `{_grupo}`:** `restaurantes`
- **URL final:** `https://www.jsburbano.dev/projects/mesa-lista`
- **Palabras clave:**
  - `"software para restaurante"`
  - `"sistema pos restaurante"`
  - `"programa para restaurante"`
  - `"comandas a cocina"`
  - `"pos restaurante sin internet"`
  - `[software restaurante popayan]`
  - `[pos para restaurante colombia]`
- **Titulares (máx. 30):**
  1. Software POS para restaurantes
  2. Comandas del mesero a cocina
  3. Funciona sin internet
  4. Cobro con Bre-B y efectivo
  5. Caja cuadrada al cierre
  6. Prueba la demo en el navegador
  7. Hecho en Popayán
  8. Del problema a producción
- **Descripciones (máx. 90):**
  1. El mesero pide en el celular y la comanda llega a la TV de cocina, aun sin internet.
  2. POS offline-first probado en un restaurante real. Mira la demo y agenda 30 minutos.

### Grupo 2 · Academias deportivas (Academy Manager)

- **Parámetro `{_grupo}`:** `academias`
- **URL final:** `https://www.jsburbano.dev/projects/academy-manager`
- **Palabras clave:**
  - `"software para academia deportiva"`
  - `"software para academia de artes marciales"`
  - `"pagina web para academia de taekwondo"`
  - `"control de mensualidades academia"`
  - `"sistema de inscripciones academia"`
  - `[software escuela deportiva]`
- **Titulares (máx. 30):**
  1. Software para academias
  2. Web y pagos para tu academia
  3. Controla mensualidades y mora
  4. Inscripciones en línea
  5. Para academias deportivas
  6. Agenda 30 min sin costo
  7. Del problema a producción
- **Descripciones (máx. 90):**
  1. Web, inscripciones y mensualidades para academias de artes marciales y deporte.
  2. Alumnos y mora en un solo panel. Mira el caso y agenda una llamada de 30 minutos.

### Grupo 3 · Acreditación de eventos (Tatami Pass)

- **Parámetro `{_grupo}`:** `eventos`
- **URL final:** `https://www.jsburbano.dev/projects/tatami-pass`
- **Palabras clave:**
  - `"acreditacion qr eventos"`
  - `"control de acceso eventos qr"`
  - `"credenciales qr para eventos"`
  - `"software acreditacion torneo"`
  - `[escaner qr entrada evento]`
- **Titulares (máx. 30):**
  1. Acreditación QR para eventos
  2. Credenciales QR firmadas
  3. Entrada sin filas largas
  4. Funciona sin internet
  5. Probado en un Nacional
  6. Prueba la demo en el navegador
- **Descripciones (máx. 90):**
  1. Credenciales QR firmadas, anti-passback y escaneo offline para 1.000 a 2.000 personas.
  2. Acreditación usada en un Campeonato Nacional. Prueba la demo y agenda 30 minutos.

### Palabras negativas (nivel campaña)

Evitan pagar por gente que no es cliente:

`gratis`, `descargar`, `apk`, `crack`, `curso`, `tutorial`, `empleo`, `trabajo`, `vacante`, `practicas`, `que es`, `ejemplo`, `plantilla`, `excel`, `pdf`, `tesis`, `universidad`, `loggro`, `siigo`, `alegra`, `toast`, `square`

## 5. Recursos del anuncio

- **Enlaces de sitio:**
  - "Servicios" → `/services`
  - "Agenda 30 minutos" → `/request-service`
  - "Casos" → `/projects`
  - "Sobre mí" → `/about`
- **Textos destacados:**
  - "Agenda 30 min sin costo"
  - "Demos que puedes probar"
  - "Trabajo remoto"
  - "Español e inglés"
- **Logo e imágenes:** usa los pósters de las portadas (`public/projects/<caso>/cover-*.webp`).

## 6. Rutina semanal (10 minutos)

1. **Términos de búsqueda:** en Google Ads → *Palabras clave → Términos de búsqueda*, añade como negativa cualquier búsqueda que no sea de un cliente posible.
2. **Visitas:** en Vercel Analytics, filtra por `utm_source=google` y mira qué caso recibió visitas.
3. **Sesiones:** en Clarity, filtra las sesiones con `utm_source=google` y mira 2 o 3 grabaciones para ver dónde se van.
4. **Al final de la semana 4:**
   - Si un grupo no tuvo clics, mueve su presupuesto al que sí tuvo.
   - Si un grupo tiene clics pero nadie pasa del caso, el problema es la página, no el anuncio.
5. **Al final de la semana 8:** con más de 1 lead calificado, sube a USD 40–50. Con 0 leads, pausa y vuelve a LinkedIn orgánico, que no cuesta.

## 7. Antes de encender

- [ ] Un testimonio publicado en el caso, aunque sea uno. Sube mucho la conversión del mismo tráfico.
- [ ] Revisar que `/projects/mesa-lista`, `/projects/academy-manager` y `/projects/tatami-pass` carguen bien en móvil: la mayoría de clics de búsqueda vienen del celular.
- [ ] Enviar un lead de prueba con `?utm_source=google&utm_medium=cpc&utm_campaign=prueba` y confirmar que el correo muestra el origen.

La cuenta de Google Ads, el medio de pago y la activación de la campaña los haces tú. Los textos de este documento están listos para copiar.
