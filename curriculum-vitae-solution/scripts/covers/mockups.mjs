/**
 * Fotografía las maquetas de alta fidelidad: `node scripts/covers/mockups.mjs [slug…]`.
 *
 * Los casos sin capturas públicas (Cheaf y Aplazo son confidenciales, QR Orders
 * no tiene build público, el sistema multi-agente no tiene interfaz propia) se
 * muestran con una recreación ilustrativa del caso de uso: pantallas en
 * HTML/CSS con marcas, comercios y datos ficticios, nunca la UI real.
 *
 * Cada `mockups/<slug>.html` trae varias `<section data-shot="nombre"
 * data-device="phone|desktop">`. Cada una se guarda como
 * `captures/<slug>/<nombre>.png`, igual que una captura real: escritorio
 * 1440×900 @2x y celular 390×844 @3x. Después render.mjs y gallery.mjs las
 * usan como a cualquier otro producto.
 */
import { chromium } from "playwright-core";
import { mkdirSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "mockups");
const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 },
};

const wanted = process.argv.slice(2);
const slugs = wanted.length ? wanted : readdirSync(dir).filter((f) => f.endsWith(".html")).map((f) => f.replace(/\.html$/, ""));
const browser = await chromium.launch({ channel: "chrome", args: ["--allow-file-access-from-files"] });
const contexts = Object.fromEntries(
  await Promise.all(Object.entries(DEVICES).map(async ([k, o]) => [k, await browser.newContext(o)])),
);
for (const slug of slugs) {
  const out = join(here, "captures", slug);
  mkdirSync(out, { recursive: true });
  const url = pathToFileURL(join(dir, `${slug}.html`)).href;
  const probe = await contexts.desktop.newPage();
  await probe.goto(url);
  const shots = await probe.$$eval("section[data-shot]", (ss) => ss.map((s) => [s.dataset.shot, s.dataset.device]));
  await probe.close();
  for (const [shot, device] of shots) {
    const page = await contexts[device].newPage();
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate((name) => {
      document.querySelector(`section[data-shot="${name}"]`).classList.add("show");
      return document.fonts.ready;
    }, shot);
    await page.locator(`section[data-shot="${shot}"]`).screenshot({ path: join(out, `${shot}.png`) });
    await page.close();
    console.log(`✓ ${slug}/${shot}`);
  }
}
await browser.close();
