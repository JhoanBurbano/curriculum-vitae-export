/**
 * Genera la portada de cada caso: `node scripts/covers/render.mjs [slug…] [--still]`.
 *
 * Cada portada es una escena de `template.html` (MacBook y teléfono sobre la
 * misma línea de suelo) con pantallas reales del producto, tomadas de
 * `captures/<slug>/` (ver capture.mjs; las de Mesa Lista y Tatami Pass se
 * capturan con el producto montado en local y datos de demo).
 *
 * Por caso escribe en `public/projects/<slug>/`:
 * - `cover-<hash>.webp`: el póster, el primer cuadro en alta calidad;
 * - `cover-<hash>.mp4` (2560×1600, página del caso) y `cover-<hash>-sm.mp4`
 *   (1600×1000, tarjetas): el loop
 *   de 12 s, renderizado cuadro a cuadro (no es una grabación de pantalla), así
 *   que sale nítido y cierra sin salto.
 * La escena mide 1600×1000 pero se renderiza a 2x (3200×2000) y se reduce:
 * a 1x las pantallas dentro del MacBook quedaban a ~1.000 px y se veían
 * pixeladas en pantallas retina.
 * Y actualiza `cover` en `cv-copy.json` y `cv-copy.en.json`. El hash va en el
 * nombre porque el optimizador de imágenes y la CDN cachean por URL.
 *
 * Necesita Google Chrome (playwright-core usa el canal "chrome") y ffmpeg.
 */
import { chromium } from "playwright-core";
import sharp from "sharp";
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
/** Captura de `captures/<slug>/<file>`; falla si no existe para no publicar una portada a medias. */
const cap = (slug, file) => {
  const p = join(here, "captures", slug, file);
  if (!existsSync(p)) throw new Error(`Falta la captura ${slug}/${file}: corre capture.mjs`);
  return pathToFileURL(p).href;
};
const capIf = (slug, file) => (existsSync(join(here, "captures", slug, file)) ? cap(slug, file) : undefined);
const FPS = 30;
const LOOP_MS = 12000;

/*
 * Composición única: todo apoya en la misma línea de suelo (FLOOR).
 * MacBook a la izquierda y teléfono delante, a la derecha, solapando la
 * esquina del portátil. Mismas medidas en todas las portadas.
 */
const FLOOR = 850;
const LAPTOP = { x: 120, w: 1180 }; // tapa 1040 × 666 + base 20 → arriba en y=164
const PHONE = { x: 1176, w: 284, h: 600 };

/** Sitio en vivo: la página se desplaza en el MacBook y en el teléfono. */
function stage(slug, glow = [80, 16]) {
  return {
    glow,
    elements: [
      { type: "laptop", scroll: cap(slug, "desktop-full.png"), header: capIf(slug, "desktop-header.png"), x: LAPTOP.x, y: FLOOR - 686, w: LAPTOP.w, z: 1, floor: FLOOR },
      { type: "phone", scroll: cap(slug, "phone-full.png"), header: capIf(slug, "phone-header.png"), x: PHONE.x, y: FLOOR - PHONE.h, w: PHONE.w, h: PHONE.h, z: 3, statusBar: true, floor: FLOOR },
    ],
  };
}

/** Producto montado en local: varios estados que se funden en cada pantalla. */
function app(slug, laptopStates, phoneStates, glow = [76, 14], phone = {}) {
  return {
    glow,
    elements: [
      { type: "laptop", states: laptopStates.map((f) => cap(slug, f)), x: LAPTOP.x, y: FLOOR - 686, w: LAPTOP.w, z: 1, floor: FLOOR },
      { type: "phone", states: phoneStates.map((f) => cap(slug, f)), x: PHONE.x, y: FLOOR - PHONE.h, w: PHONE.w, h: PHONE.h, z: 3, statusBar: phone.statusBar ?? true, island: phone.island, floor: FLOOR },
    ],
  };
}

const covers = {
  // Montados en local con datos de demo (ver docs/auditorias/ux-ui-productos.md).
  // Restaurante ficticio «Fonda de Ejemplo» de `npm run demo`: sus cifras
  // son de práctica y el panel las marca como datos de demostración.
  "mesa-lista": () =>
    app(
      "mesa-lista",
      ["kitchen-tv.png", "admin-dashboard.png"],
      ["waiter-tables.png", "waiter-order.png", "cashier-checkout.png"],
      [76, 14],
      { statusBar: false },
    ),
  "tatami-pass": () => app(
    "tatami-pass",
    ["admin-dashboard.png", "admin-alerts.png", "admin-credentials.png"],
    ["scanner-valid.png", "scanner-passback.png", "scanner-denied.png", "scanner-tampered.png"],
    [70, 12],
    { statusBar: false },
  ),
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/multi-agent-product-system.html): datos y marcas ficticios, sin la UI real.
  "multi-agent-product-system": () =>
    app(
      "multi-agent-product-system",
      ["desktop-traza.png", "desktop-revision.png"],
      ["phone-aprobacion.png", "phone-desplegado.png"],
      [70, 14],
      { statusBar: false },
    ),
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/cheaf-marketplace-mobile.html): datos y marcas ficticios, sin la UI real.
  "cheaf-marketplace-mobile": () =>
    app(
      "cheaf-marketplace-mobile",
      ["desktop-comercio.png", "desktop-publicar.png"],
      ["phone-descubrir.png", "phone-detalle.png", "phone-pago.png", "phone-confirmada.png"],
      [72, 16],
      { statusBar: false },
    ),
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/checkout-riesgo-aplazo.html): datos y marcas ficticios, sin la UI real.
  "checkout-riesgo-aplazo": () =>
    app(
      "checkout-riesgo-aplazo",
      ["desktop-checkout.png", "desktop-aprobado.png"],
      ["phone-plan.png", "phone-evaluando.png", "phone-aprobado.png", "phone-rechazo.png"],
      [70, 14],
      { statusBar: false },
    ),
  "academy-manager": () => stage("academy-manager"),
  fintru: () => stage("fintru", [70, 14]),
  "caucana-taekwondo": () => stage("caucana-taekwondo"),
  "team-black": () => stage("team-black"),
  sportiva: () => stage("sportiva"),
  movelo: () => stage("movelo"),
  // El backend ya no existe: se graba el modo demo (/demo?to=…&demo).
  "lingoquesto-case": () =>
    app(
      "lingoquesto-case",
      ["desktop-dashboard.png", "desktop-oral-practice.png", "desktop-achievements.png"],
      ["phone-oral-practice.png", "phone-dashboard.png"],
      [74, 16],
    ),
  "portfolio-cv-next": () => stage("portfolio-cv-next"),
  // Cheaf: interfaz confidencial, solo esquemas (README, regla 1).
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/tienda-cheaf-online.html): datos y marcas ficticios, sin la UI real.
  "tienda-cheaf-online": () =>
    app(
      "tienda-cheaf-online",
      ["desktop-tienda.png", "desktop-despacho.png"],
      ["phone-cp.png", "phone-ruta.png", "phone-mensaje.png"],
      [72, 16],
      { statusBar: false },
    ),
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/cheaf-partners-pwa.html): datos y marcas ficticios, sin la UI real.
  "cheaf-partners-pwa": () =>
    app(
      "cheaf-partners-pwa",
      ["desktop-pedidos.png", "desktop-facturacion.png"],
      ["phone-scanner.png", "phone-horarios.png", "phone-push.png"],
      [72, 16],
      { statusBar: false },
    ),
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/cheaf-mcp.html): datos y marcas ficticios, sin la UI real.
  "cheaf-mcp": () =>
    app(
      "cheaf-mcp",
      ["desktop-chat.png", "desktop-auditoria.png"],
      ["phone-chat.png", "phone-login.png"],
      [70, 14],
      { statusBar: false },
    ),
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/cheaf-wrapped-2026.html): datos y marcas ficticios, sin la UI real.
  "cheaf-wrapped-2026": () =>
    app(
      "cheaf-wrapped-2026",
      ["desktop-landing.png"],
      ["phone-intro.png", "phone-rescates.png", "phone-favoritos.png", "phone-pasaporte.png"],
      [70, 14],
      { statusBar: false },
    ),
  // Recreación ilustrativa de alta fidelidad (scripts/covers/mockups/qr-orders.html): datos y marcas ficticios, sin la UI real.
  "qr-orders": () =>
    app(
      "qr-orders",
      ["desktop-menu.png", "desktop-qr.png"],
      ["phone-menu.png", "phone-enviado.png", "phone-pedidos.png"],
      [72, 16],
      { statusBar: false },
    ),
  chispa: () =>
    app(
      "chispa",
      ["desktop-home.png", "desktop-practica.png", "desktop-familia.png"],
      ["phone-home.png", "phone-practica.png", "phone-logros.png"],
      [72, 16],
    ),
  // En vivo y sin cuenta (capture-local.mjs zari): la portada en el portátil y la app en el celular.
  zari: () =>
    app(
      "zari",
      ["desktop-portada.png"],
      ["phone-hoy.png", "phone-receta.png", "phone-mercado.png", "phone-despensa.png"],
      [72, 16],
    ),
  "supportmind-ai": () =>
    app(
      "supportmind-ai",
      ["desktop-ticket.png", "desktop-tickets.png", "desktop-analytics.png"],
      ["phone-ticket.png", "phone-tickets.png"],
      [72, 16],
    ),
  explorador: () =>
    app(
      "explorador",
      ["desktop-ruta.png", "desktop-mision.png"],
      ["phone-ruta.png", "phone-mision.png"],
      [72, 16],
    ),
};


const args = process.argv.slice(2);
const stillOnly = args.includes("--still");
const wanted = args.filter((a) => !a.startsWith("--"));
const slugs = wanted.length ? wanted : Object.keys(covers);
const template = readFileSync(join(here, "template.html"), "utf8");
const build = join(here, ".build");
const POSTER = { w: 2560, h: 1600 };
mkdirSync(build, { recursive: true });

function ffmpeg(out, size, crf) {
  const p = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-vf", `scale=${size}:flags=lanczos`,
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-tune", "animation", "-pix_fmt", "yuv420p",
    "-profile:v", "high", "-movflags", "+faststart", "-an", out,
  ]);
  const done = new Promise((ok, ko) => p.on("close", (c) => (c === 0 ? ok() : ko(new Error(`ffmpeg ${c}`)))));
  return { stdin: p.stdin, done };
}

const write = (stream, buf) => new Promise((ok) => (stream.write(buf) ? ok() : stream.once("drain", ok)));

const browser = await chromium.launch({ channel: "chrome", args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
for (const slug of slugs) {
  const def = covers[slug];
  if (!def) throw new Error(`Sin portada definida: ${slug}`);
  const cfg = typeof def === "function" ? def() : def; // perezoso: solo exige las capturas del caso que se renderiza
  const html = join(build, `${slug}.html`);
  writeFileSync(html, template.replace("<script>", `<script>window.COVER=${JSON.stringify(cfg)};`));
  await page.goto(pathToFileURL(html).href, { waitUntil: "load" });
  await page.evaluate((T) => window.animate_(T), LOOP_MS);
  await page.evaluate(() => window.seek_(0));

  const poster = await sharp(await page.screenshot({ type: "png" }))
    .resize(POSTER.w, POSTER.h, { kernel: "lanczos3" })
    .webp({ quality: 92, smartSubsample: true })
    .toBuffer();
  const tmpBig = join(build, `${slug}.mp4`);
  const tmpSm = join(build, `${slug}-sm.mp4`);
  if (!stillOnly) {
    const big = ffmpeg(tmpBig, "2560:1600", 19);
    const sm = ffmpeg(tmpSm, "1600:1000", 21);
    const frames = Math.round((LOOP_MS / 1000) * FPS);
    for (let i = 0; i < frames; i++) {
      await page.evaluate((ms) => window.seek_(ms), (i * 1000) / FPS);
      // JPEG casi sin pérdida: a 3200×2000 el PNG por cuadro hace el render 3 veces más lento.
      const png = await page.screenshot({ type: "jpeg", quality: 96 });
      await write(big.stdin, png);
      await write(sm.stdin, png);
    }
    big.stdin.end();
    sm.stdin.end();
    await Promise.all([big.done, sm.done]);
  }

  const hash = createHash("sha256").update(poster).update(stillOnly ? "" : readFileSync(tmpBig)).digest("hex").slice(0, 8);
  const dir = join(root, "public", "projects", slug);
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (/^(hero|cover)(-[0-9a-f]+)?(-sm)?\.(webp|mp4)$/.test(f)) unlinkSync(join(dir, f));
  const base = `cover-${hash}`;
  writeFileSync(join(dir, `${base}.webp`), poster);
  if (!stillOnly) {
    writeFileSync(join(dir, `${base}.mp4`), readFileSync(tmpBig));
    writeFileSync(join(dir, `${base}-sm.mp4`), readFileSync(tmpSm));
  }
  for (const file of ["cv-copy.json", "cv-copy.en.json"]) {
    const path = join(root, "src", "data", file);
    const data = JSON.parse(readFileSync(path, "utf8"));
    for (const p of [...data.projects.web, ...data.projects.mobile]) {
      if (p.slug !== slug || !p.cover) continue;
      p.cover = { ...p.cover, src: `/projects/${slug}/${base}.webp`, width: POSTER.w, height: POSTER.h };
      delete p.cover.video;
      delete p.cover.videoSmall;
      if (!stillOnly) Object.assign(p.cover, { video: `/projects/${slug}/${base}.mp4`, videoSmall: `/projects/${slug}/${base}-sm.mp4` });
    }
    writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
  }
  console.log("✓", slug, stillOnly ? "(still)" : "");
}
await browser.close();
