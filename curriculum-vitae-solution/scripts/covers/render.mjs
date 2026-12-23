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

const lines = (pairs) =>
  `<svg width="1600" height="1000" style="position:absolute;inset:0">${pairs
    .map(
      ([x1, y1, x2, y2, on]) =>
        `<path d="M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}" fill="none" stroke="${
          on ? "rgba(204,255,0,.55)" : "rgba(255,255,255,.14)"
        }" stroke-width="1.5" ${on ? "" : 'stroke-dasharray="4 6"'}/>`,
    )
    .join("")}</svg>`;

const node = (x, y, label, sub, on = false) =>
  `<div class="node ${on ? "on" : ""}" style="left:${x}px;top:${y}px"><span class="dot"></span>${label}${
    sub ? `<small>${sub}</small>` : ""
  }</div>`;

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
  "multi-agent-product-system": {
    glow: [36, 42],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          lines([
            [610, 500, 840, 250, true],
            [610, 500, 840, 400, true],
            [610, 500, 840, 560, true],
            [610, 500, 840, 710, true],
            [1150, 250, 1230, 480, false],
            [1150, 400, 1230, 480, false],
            [1150, 560, 1230, 480, false],
            [1150, 710, 1230, 480, false],
          ]) +
          `<div class="core" style="left:330px;top:340px;width:320px;height:320px">orchestrator<br><span style="color:#a3a3a3;font-size:15px">plan · route · review</span></div>` +
          node(840, 222, "agent", "product") +
          node(840, 372, "agent", "design") +
          node(840, 532, "agent", "engineering") +
          node(840, 682, "agent", "qa") +
          node(1230, 452, "human", "approve", true) +
          `<div class="node" style="left:1250px;top:600px;opacity:.55"><span class="dot"></span>deploy<small>prod</small></div>`,
      },
    ],
  },
  "cheaf-marketplace-mobile": {
    glow: [70, 20],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          `<div class="phone shadow" style="position:absolute;left:250px;top:150px;width:330px;height:700px">
            <div class="glass" style="background:#0b0b0b;padding:64px 22px 22px">
              <div class="island"></div>
              <div class="skel" style="height:44px;border-radius:22px;margin-bottom:22px"></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                ${[0, 1, 2, 3]
                  .map(
                    (i) => `<div style="border-radius:16px;background:#151515;padding:10px">
                      <div class="skel" style="height:120px;background:linear-gradient(135deg,#232323,#171717)"></div>
                      <div class="skel" style="height:12px;width:80%;margin-top:12px"></div>
                      <div class="skel ${i === 1 ? "lime" : ""}" style="height:12px;width:40%;margin-top:8px"></div></div>`,
                  )
                  .join("")}
              </div>
              <div class="skel" style="height:14px;width:60%;margin-top:24px"></div>
              <div class="skel" style="height:14px;width:40%;margin-top:10px"></div>
              <div class="skel lime" style="position:absolute;left:22px;right:22px;bottom:30px;height:56px;border-radius:16px"></div>
            </div></div>` +
          lines([
            [600, 820, 800, 480, true],
          ]) +
          node(800, 180, "discover") +
          node(800, 300, "order") +
          `<div class="node on" style="left:800px;top:420px;flex-direction:column;align-items:flex-start;gap:14px;padding:22px 26px">
            <div style="display:flex;gap:12px;align-items:center"><span class="dot"></span>pay</div>
            <small>idempotency-key 7f3a·c21e</small>
            <small style="color:#ccff00">2 taps → 1 order ✓</small></div>` +
          node(800, 620, "validate") +
          node(800, 740, "receive"),
      },
    ],
  },
  "checkout-riesgo-aplazo": {
    glow: [30, 24],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          `<div class="screen shadow" style="position:absolute;left:150px;top:210px;width:560px;height:640px;padding:44px;background:#0d0d0d">
            <div class="skel" style="height:16px;width:40%"></div>
            <div class="skel" style="height:44px;width:70%;margin-top:18px;background:#262626"></div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:40px">
              ${[0, 1, 2, 3]
                .map(
                  (i) => `<div style="border-radius:14px;border:1px solid ${i === 0 ? "rgba(204,255,0,.6)" : "rgba(255,255,255,.08)"};padding:16px 12px;background:#141414">
                    <div class="skel ${i === 0 ? "lime" : ""}" style="height:10px;width:60%"></div>
                    <div class="skel" style="height:22px;width:85%;margin-top:12px;background:#2a2a2a"></div></div>`,
                )
                .join("")}
            </div>
            <div class="skel" style="height:14px;width:55%;margin-top:40px"></div>
            <div class="skel" style="height:14px;width:35%;margin-top:12px"></div>
            <div class="skel" style="height:58px;margin-top:40px;background:#1c1c1c;border:1px solid rgba(255,255,255,.08)"></div>
            <div class="skel lime" style="position:absolute;left:44px;right:44px;bottom:44px;height:60px;border-radius:16px"></div>
          </div>` +
          lines([
            [710, 520, 860, 380, true],
            [710, 520, 860, 660, false],
          ]) +
          `<div class="node on" style="left:860px;top:300px;flex-direction:column;align-items:flex-start;gap:16px;padding:26px 30px">
            <div style="display:flex;gap:12px;align-items:center"><span class="dot"></span>risk</div>
            <div style="position:relative;width:300px;height:10px;border-radius:6px;background:linear-gradient(90deg,#ccff00,#3a3a3a 55%,#5a2a2a)">
              <div style="position:absolute;left:18%;top:-7px;width:4px;height:24px;border-radius:2px;background:#fff;box-shadow:0 0 12px #fff"></div></div>
            <small>score 0.12 · device · history</small>
            <small style="color:#ccff00">approve ✓</small></div>` +
          `<div class="node" style="left:860px;top:620px;opacity:.6"><span class="dot"></span>decline<small>retry · fallback</small></div>`,
      },
    ],
  },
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
