/**
 * Genera las portadas de los casos: `node scripts/covers/render.mjs [slug…]`.
 *
 * Cada portada es una escena en `template.html` con pantallas reales de
 * `sources/`. Sale a `public/projects/<slug>/cover-<hash>.webp` (1600×1000) y
 * actualiza `cover.src` en los dos archivos de contenido. El hash va en el
 * nombre porque el optimizador de imágenes cachea por URL: con un nombre fijo,
 * una portada nueva seguiría saliendo vieja.
 * Necesita Google Chrome instalado (playwright-core usa el canal "chrome").
 */
import { chromium } from "playwright-core";
import sharp from "sharp";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const src = (f) => "data:image/webp;base64," + readFileSync(join(here, "sources", f)).toString("base64");

/*
 * Composición única: todo apoya en la misma línea de suelo (FLOOR).
 * MacBook a la izquierda y teléfono delante, a la derecha, solapando la
 * esquina del portátil. Mismas medidas en todas las portadas.
 */
const FLOOR = 850;
const LAPTOP = { x: 120, w: 1180 }; // tapa 1040 × 666 + base 20 → arriba en y=164
const PHONE = { x: 1176, w: 284, h: 600 };

function stage(slug, glow = [80, 16], files = {}) {
  return {
    glow,
    elements: [
      { type: "laptop", src: src(files.screen ?? `${slug}-screen.webp`), x: LAPTOP.x, y: FLOOR - 686, w: LAPTOP.w, z: 1, floor: FLOOR, pos: files.pos },
      { type: "phone", src: src(files.phone ?? `${slug}-phone.webp`), x: PHONE.x, y: FLOOR - PHONE.h, w: PHONE.w, h: PHONE.h, z: 3, statusBar: files.statusBar ?? true, floor: FLOOR },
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
  "mesa-lista": stage("mesa-lista", [76, 14], { screen: "mesa-lista-kds.webp", phone: "mesa-lista-phone.webp", pos: "top left" }),
  "tatami-pass": {
    glow: [70, 12],
    elements: [
      // Credencial y scanner de pie sobre el mismo suelo, sin giros.
      { type: "card", src: src("tatami-credential.webp"), x: 403, y: FLOOR - 660, w: 440, h: 660, z: 2, floor: FLOOR },
      { type: "phone", src: src("tatami-phone-ok.webp"), x: 913, y: FLOOR - PHONE.h, w: PHONE.w, h: PHONE.h, z: 3, island: false, floor: FLOOR },
    ],
  },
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
  "academy-manager": stage("academy-manager"),
  fintru: stage("fintru", [70, 14]),
  "caucana-taekwondo": stage("caucana-taekwondo"),
  "team-black": stage("team-black"),
  sportiva: stage("sportiva"),
  movelo: stage("movelo"),
  "lingoquesto-case": stage("lingoquesto-case"),
  "portfolio-cv-next": stage("portfolio-cv-next"),
};

const wanted = process.argv.slice(2);
const slugs = wanted.length ? wanted : Object.keys(covers);
const template = readFileSync(join(here, "template.html"), "utf8");

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
for (const slug of slugs) {
  const cfg = covers[slug];
  if (!cfg) throw new Error(`Sin portada definida: ${slug}`);
  await page.setContent(template.replace("<script>", `<script>window.COVER=${JSON.stringify(cfg)};`), {
    waitUntil: "load",
  });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  const png = await page.screenshot({ type: "png" });
  const webp = await sharp(png).webp({ quality: 84 }).toBuffer();
  const name = `cover-${createHash("sha256").update(webp).digest("hex").slice(0, 8)}.webp`;
  const dir = join(root, "public", "projects", slug);
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (/^(hero|cover)(-[0-9a-f]+)?\.webp$/.test(f) && f !== name) unlinkSync(join(dir, f));
  writeFileSync(join(dir, name), webp);
  for (const file of ["cv-copy.json", "cv-copy.en.json"]) {
    const path = join(root, "src", "data", file);
    const data = JSON.parse(readFileSync(path, "utf8"));
    for (const p of [...data.projects.web, ...data.projects.mobile]) {
      if (p.slug === slug && p.cover) p.cover = { ...p.cover, src: `/projects/${slug}/${name}`, width: 1600, height: 1000 };
    }
    writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
  }
  console.log("✓", slug);
}
await browser.close();
