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


/** Teléfono esquemático (sin capturas): `states` se funden en bucle como las capturas reales. */
const schemePhone = (x, y, states, w = 330, h = 700) =>
  `<div class="phone shadow" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px">
    <div class="glass" style="background:#0b0b0b"><div class="island" style="z-index:5"></div>
      <div style="position:absolute;inset:0">${states
        .map((st) => `<div class="state" style="background:#0b0b0b;padding:64px 22px 22px">${st}</div>`)
        .join("")}</div></div></div>`;

const skel = (h, w = "100%", extra = "") => `<div class="skel ${extra}" style="height:${h}px;width:${w};margin-top:12px"></div>`;

/** Código QR esquemático: patrón fijo (no codifica nada) con los tres marcadores de esquina. */
function qr(x, y, size) {
  const n = 25, c = size / n;
  let rects = "";
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const finder = (i, j) => (i < 7 && j < 7) || (i < 7 && j >= n - 7) || (i >= n - 7 && j < 7);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (finder(i, j)) continue;
      if (rnd() > 0.52) rects += `<rect x="${j * c}" y="${i * c}" width="${c}" height="${c}"/>`;
    }
  const eye = (i, j) =>
    `<rect x="${j * c}" y="${i * c}" width="${7 * c}" height="${7 * c}" rx="${c}" fill="none" stroke="#f5f5f5" stroke-width="${c}" transform="translate(${c / 2} ${c / 2}) scale(${6 / 7})" transform-origin="${j * c} ${i * c}"/>
     <rect x="${(j + 2) * c}" y="${(i + 2) * c}" width="${3 * c}" height="${3 * c}" rx="${c / 2}" fill="#ccff00"/>`;
  return `<div class="screen shadow" style="position:absolute;left:${x}px;top:${y}px;width:${size + 80}px;height:${size + 80}px;padding:40px;background:#0d0d0d">
    <svg width="${size}" height="${size}" fill="#e5e5e5">${rects}${eye(0, 0)}${eye(0, n - 7)}${eye(n - 7, 0)}</svg></div>`;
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
  // Cheaf: interfaz confidencial, solo esquemas (README, regla 1).
  "tienda-cheaf-online": {
    glow: [30, 30],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          schemePhone(200, 150, [
            `<div class="skel" style="height:22px;width:50%"></div>
             <div style="margin-top:26px;border-radius:16px;background:#151515;padding:16px;border:1px solid rgba(204,255,0,.5)">
               <div class="skel lime" style="height:10px;width:30%"></div>${skel(14, "80%")}${skel(14, "55%")}</div>
             <div style="display:flex;gap:10px;margin-top:22px">${["", "lime", ""].map((l) => `<div class="skel ${l}" style="flex:1;height:52px;border-radius:14px"></div>`).join("")}</div>
             ${skel(14, "70%")}${skel(14, "45%")}
             <div class="skel lime" style="position:absolute;left:22px;right:22px;bottom:30px;height:56px;border-radius:16px"></div>`,
          ]) +
          `<div class="screen shadow" style="position:absolute;left:640px;top:170px;width:440px;height:330px;background:#0d0d0d">
            <svg width="440" height="330">
              <path d="M30 40 L170 20 L200 140 L60 170 Z" fill="rgba(204,255,0,.10)" stroke="rgba(204,255,0,.6)" stroke-width="1.5"/>
              <path d="M200 140 L170 20 L330 30 L360 150 Z" fill="rgba(204,255,0,.06)" stroke="rgba(204,255,0,.45)" stroke-width="1.5"/>
              <path d="M60 170 L200 140 L230 290 L80 300 Z" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.14)" stroke-width="1.5" stroke-dasharray="4 6"/>
              <path d="M200 140 L360 150 L400 300 L230 290 Z" fill="rgba(204,255,0,.08)" stroke="rgba(204,255,0,.5)" stroke-width="1.5"/>
              <path d="M90 70 C 150 90, 160 120, 250 110 S 330 200, 320 240" fill="none" stroke="#ccff00" stroke-width="3"/>
              ${[[90, 70], [250, 110], [320, 240]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ccff00"/>`).join("")}
            </svg></div>` +
          lines([[530, 500, 640, 340, true], [1080, 335, 1140, 335, true], [1080, 335, 1140, 470, false], [1080, 335, 1140, 610, false]]) +
          node(1140, 300, "zone", "postal code ✓", true) +
          node(1140, 440, "cutoff", "route frozen") +
          node(1140, 580, "dispatch", "whatsapp") +
          node(680, 560, "stops", "grouped by door") +
          node(680, 680, "delivered", "window 14–16h"),
      },
    ],
  },
  "cheaf-partners-pwa": {
    glow: [40, 22],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          `<div class="screen shadow" style="position:absolute;left:120px;top:200px;width:820px;height:520px;background:#0d0d0d;display:flex">
            <div style="width:190px;border-right:1px solid rgba(255,255,255,.08);padding:28px 20px">
              ${["", "lime", "", "", ""].map((l) => `<div class="skel ${l}" style="height:14px;width:${l ? 80 : 70}%;margin-bottom:22px"></div>`).join("")}</div>
            <div style="flex:1;padding:30px">
              <div class="skel" style="height:22px;width:40%"></div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:28px">
                ${[0, 1, 2].map((i) => `<div style="border-radius:14px;background:#151515;padding:16px;border:1px solid ${i === 1 ? "rgba(204,255,0,.5)" : "rgba(255,255,255,.06)"}"><div class="skel ${i === 1 ? "lime" : ""}" style="height:10px;width:50%"></div>${skel(26, "70%")}</div>`).join("")}</div>
              ${[0, 1, 2, 3].map(() => `<div style="display:flex;gap:16px;margin-top:20px">${skel(14, "30%")}${skel(14, "20%")}${skel(14, "25%")}</div>`).join("")}
            </div></div>` +
          schemePhone(1010, 210, [
            `<div class="skel" style="height:20px;width:45%"></div>
             <div style="position:relative;margin-top:30px;height:300px;border-radius:20px;background:#121212;border:1px solid rgba(255,255,255,.08);overflow:hidden">
               <div style="position:absolute;left:40px;right:40px;top:110px;height:80px;display:flex;gap:4px">${Array.from({ length: 34 }, (_, i) => `<div style="flex:${(i * 7) % 3 + 1};background:${i % 2 ? "transparent" : "#e5e5e5"}"></div>`).join("")}</div>
               <div style="position:absolute;left:20px;right:20px;top:148px;height:3px;background:#ccff00;box-shadow:0 0 18px #ccff00"></div>
               ${["left:16px;top:16px", "right:16px;top:16px", "left:16px;bottom:16px", "right:16px;bottom:16px"].map((pos) => `<div style="position:absolute;${pos};width:34px;height:34px;border:3px solid #ccff00;border-radius:6px;${pos.includes("left") ? "border-right:none" : "border-left:none"};${pos.includes("top") ? "border-bottom:none" : "border-top:none"}"></div>`).join("")}
             </div>${skel(14, "70%")}${skel(14, "50%")}
             <div class="skel lime" style="position:absolute;left:22px;right:22px;bottom:30px;height:56px;border-radius:16px"></div>`,
          ], 290, 610) +
          node(560, 770, "service worker", "offline · update") +
          `<div class="node on" style="left:930px;top:870px;padding:14px 20px"><span class="dot"></span>push<small>fcm</small></div>`,
      },
    ],
  },
  "cheaf-mcp": {
    glow: [50, 46],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          lines([
            [420, 320, 640, 500, true],
            [420, 500, 640, 500, true],
            [420, 680, 640, 500, true],
            [960, 500, 1140, 360, true],
            [960, 500, 1140, 560, true],
            [960, 500, 1140, 760, false],
          ]) +
          node(150, 290, "claude", "desktop") +
          node(150, 470, "claude code", "cli") +
          node(150, 650, "cursor", "ide") +
          `<div class="core" style="left:640px;top:340px;width:320px;height:320px">cheaf-mcp<br><span style="color:#a3a3a3;font-size:15px">oauth · read-only</span></div>` +
          `<div class="node on" style="left:1140px;top:300px;flex-direction:column;align-items:flex-start;gap:12px;padding:20px 24px">
            <div style="display:flex;gap:12px;align-items:center"><span class="dot"></span>data_query</div>
            <small>SELECT … LIMIT 200</small><small style="color:#ccff00">email ✓ masked</small></div>` +
          node(1140, 530, "analytics", "events · flags · experiments") +
          `<div class="node" style="left:1140px;top:730px;opacity:.6"><span class="dot"></span>write<small>off by default</small></div>` +
          `<div class="node" style="left:660px;top:760px"><span class="dot"></span>audit<small>per user</small></div>`,
      },
    ],
  },
  "cheaf-wrapped-2026": {
    glow: [44, 30],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          schemePhone(300, 150, [0, 1, 2].map(
            (k) => `<div style="display:flex;gap:6px">${[0, 1, 2].map((i) => `<div style="flex:1;height:4px;border-radius:2px;background:${i <= k ? "#ccff00" : "#2a2a2a"}"></div>`).join("")}</div>
              <div class="skel" style="height:14px;width:40%;margin-top:40px"></div>
              <div style="margin-top:30px;font:700 ${k === 1 ? 96 : 64}px/1 var(--sans);color:${k === 1 ? "#ccff00" : "#f5f5f5"};letter-spacing:-.03em">${["2026", "#1", "✦"][k]}</div>
              ${skel(26, "85%")}${skel(26, "60%")}
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:40px">${[0, 1, 2, 3].map((i) => `<div class="skel ${i === k ? "lime" : ""}" style="height:90px;border-radius:16px"></div>`).join("")}</div>`,
          )) +
          `<div class="screen shadow" style="position:absolute;left:820px;top:240px;width:300px;height:533px;transform:rotate(6deg);background:linear-gradient(160deg,#151515,#0b0b0b);padding:30px">
            <div class="skel lime" style="height:12px;width:40%"></div>
            <div style="margin-top:24px;width:110px;height:110px;border-radius:50%;border:2px solid rgba(204,255,0,.6);background:radial-gradient(circle,rgba(204,255,0,.2),transparent 70%)"></div>
            ${skel(20, "80%")}${skel(14, "55%")}
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:30px">${Array.from({ length: 6 }, (_, i) => `<div class="skel ${i === 2 ? "lime" : ""}" style="height:52px;border-radius:12px"></div>`).join("")}</div>
            <div style="position:absolute;left:30px;bottom:26px;font:500 14px var(--mono);color:#737373">9:16 · share</div></div>` +
          node(1180, 300, "rank", "per country", true) +
          node(1180, 430, "personality") +
          node(1180, 560, "favorites") +
          node(1180, 690, "reduce motion", "✓"),
      },
    ],
  },
  "qr-orders": {
    glow: [34, 34],
    elements: [
      {
        type: "html",
        x: 0,
        y: 0,
        w: 1600,
        h: 1000,
        html:
          qr(170, 300, 320) +
          lines([[570, 460, 760, 460, true]]) +
          schemePhone(760, 150, ["pending", "accepted", "ready", "delivered"].map(
            (_, k) => `<div class="skel" style="height:20px;width:45%"></div>
              ${[0, 1, 2].map(() => `<div style="display:flex;gap:12px;align-items:center;margin-top:18px;border-radius:14px;background:#151515;padding:12px">
                <div class="skel" style="width:54px;height:54px;border-radius:12px;margin:0"></div>
                <div style="flex:1">${skel(12, "70%")}${skel(10, "35%")}</div></div>`).join("")}
              <div style="margin-top:28px;display:flex;flex-direction:column;gap:10px">${["pending", "accepted", "ready", "delivered"].map((s2, i) => `<div style="display:flex;align-items:center;gap:12px;font:500 17px var(--mono);color:${i === k ? "#fff" : i < k ? "#737373" : "#3a3a3a"}"><span style="width:10px;height:10px;border-radius:50%;background:${i === k ? "#ccff00" : i < k ? "#737373" : "#2a2a2a"};${i === k ? "box-shadow:0 0 12px #ccff00" : ""}"></span>${s2}</div>`).join("")}</div>`,
          )) +
          node(1160, 330, "no login", "name · phone", true) +
          node(1160, 470, "push", "new order") +
          node(1160, 610, "free plan", "monthly limits"),
      },
    ],
  },
  chispa: () =>
    app(
      "chispa",
      ["desktop-home.png", "desktop-practica.png", "desktop-familia.png"],
      ["phone-home.png", "phone-practica.png", "phone-logros.png"],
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
