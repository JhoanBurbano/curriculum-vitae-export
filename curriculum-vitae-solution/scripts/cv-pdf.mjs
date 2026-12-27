/**
 * Regenera los CV en PDF desde las páginas /cv del sitio.
 *
 *   npm run build && npm run start -- -p 3102   (en otra terminal)
 *   npm run cv:pdf                               (usa http://localhost:3102)
 *   npm run cv:pdf -- https://www.jsburbano.dev  (o cualquier otra URL)
 *
 * Escribe `public/jhoan-burbano-cv.pdf` (inglés) y `public/jhoan-burbano-cv-es.pdf`
 * (español). Correrlo cada vez que cambie un rol, un caso destacado o el resumen
 * en `cv-copy*.json`, y subir los PDF en el mismo PR.
 */
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = (process.argv[2] ?? "http://localhost:3102").replace(/\/$/, "");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  { route: "/en/cv", out: "public/jhoan-burbano-cv.pdf", title: "Jhoan Burbano — CV" },
  { route: "/cv", out: "public/jhoan-burbano-cv-es.pdf", title: "Jhoan Burbano — Hoja de vida" },
];

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const f of files) {
    const page = await browser.newPage();
    // ?interno=1: la generación no cuenta como visita en la analítica.
    // "load" y no "networkidle": scripts de terceros siguen consultando la red.
    await page.goto(`${base}${f.route}?interno=1`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    await page.evaluate((t) => (document.title = t), f.title);
    await page.emulateMedia({ media: "print" });
    await page.pdf({
      path: path.join(root, f.out),
      format: "Letter",
      printBackground: true,
      margin: { top: "12mm", bottom: "12mm", left: "13mm", right: "13mm" },
    });
    await page.close();
    console.log(`✓ ${f.out}`);
  }
} finally {
  await browser.close();
}
