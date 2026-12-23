/**
 * Captura los productos en vivo para las portadas en video:
 * `node scripts/covers/capture.mjs [slug…] [--out dir]`.
 *
 * `?demo` oculta el aviso de consentimiento y los flotantes de cada producto.
 *
 * Por cada sitio guarda, en escritorio (1440×900 @2x) y en móvil (390×844 @3x):
 * - `<device>-header.png`: la barra fija de arriba si es opaca (en el video
 *   se queda arriba mientras la página se desplaza);
 * - `<device>-full.png`: la página entera sin barra fija ni flotantes (chat,
 *   banners de cookies), recortada a 5 pantallas, para el scroll del video.
 *
 * Antes de capturar recorre la página despacio para disparar las animaciones
 * de entrada y la carga diferida de imágenes.
 */
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

export const SITES = {
  "academy-manager": "https://academy-manager.jsburbano.dev/?demo",
  fintru: "https://www.fintru.co/?demo",
  "caucana-taekwondo": "https://www.caucanadetaekwondo.com",
  "team-black": "https://team-black-mocha.vercel.app/?demo",
  sportiva: "https://sportiva-landing.vercel.app/?demo",
  movelo: "https://movelo-landing.vercel.app/?demo",
  "lingoquesto-case": "https://lingoquesto-case.vercel.app/welcome?demo",
  "portfolio-cv-next": "https://www.jsburbano.dev",
};

const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  phone: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  },
};

const MAX_SCREENS = 5;

async function dismissBanners(page) {
  for (const re of [/rechaz|reject|decline|solo necesarias|only necessary/i, /aceptar|accept|entendido|got it|ok$/i]) {
    const btn = page.getByRole("button", { name: re }).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(400);
      return;
    }
  }
}

async function warmUp(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.6;
    const end = Math.min(document.documentElement.scrollHeight, innerHeight * 8);
    for (let y = 0; y < end; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 180));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1200);
  // Una imagen diferida que nunca carga deja decode() colgado: máximo 4 s.
  await page.evaluate(() =>
    Promise.race([
      Promise.all([...document.images].map((i) => (i.complete ? null : i.decode().catch(() => null)))),
      new Promise((r) => setTimeout(r, 4000)),
    ]),
  );
}

/** Marca la barra fija de arriba y los flotantes; devuelve la altura de la barra. */
async function tagFixed(page) {
  return page.evaluate(() => {
    let header = 0;
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed" && cs.position !== "sticky") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const isHeader = r.top <= 2 && r.width >= innerWidth * 0.9 && r.height < innerHeight * 0.25;
      if (!isHeader) {
        el.setAttribute("data-cap-float", "");
        continue;
      }
      // Solo una barra opaca puede ir fija sobre la página en el video; una
      // transparente depende de lo que tiene detrás, así que se queda en la
      // página y se desplaza con ella.
      const alpha = (node) => {
        const m = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
        return m ? (m.length === 4 ? +m[3] : 1) : 0;
      };
      const opaque = [el, ...el.querySelectorAll("*")].some((n) => {
        const b = n.getBoundingClientRect();
        return b.width >= innerWidth * 0.9 && b.height >= r.height * 0.8 && alpha(n) >= 0.9;
      });
      if (!opaque) continue;
      el.setAttribute("data-cap-header", "");
      header = Math.max(header, Math.ceil(r.bottom));
    }
    return header;
  });
}

async function captureSite(browser, slug, url, outRoot) {
  const dir = join(outRoot, slug);
  mkdirSync(dir, { recursive: true });
  for (const [device, opts] of Object.entries(DEVICES)) {
    const ctx = await browser.newContext({ ...opts, colorScheme: "dark", reducedMotion: "no-preference", locale: "es-CO" });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => page.waitForLoadState("load"));
    await page.waitForTimeout(1500);
    await dismissBanners(page);
    await warmUp(page);
    await page.addStyleTag({ content: "[data-cap-float]{visibility:hidden!important}" });
    const headerH = await tagFixed(page);
    await page.addStyleTag({ content: "[data-cap-float]{visibility:hidden!important} *{caret-color:transparent!important}" });
    const vw = opts.viewport.width;
    if (headerH > 0) {
      // La barra sola, sin la página que tiene detrás: muchas son translúcidas.
      await page.evaluate(() => {
        const hs = [...document.querySelectorAll("[data-cap-header]")];
        for (const el of document.querySelectorAll("body *")) {
          if (hs.some((h) => h.contains(el) || el.contains(h))) continue;
          el.setAttribute("data-cap-off", "");
        }
      });
      const off = await page.addStyleTag({ content: "[data-cap-off]{visibility:hidden!important}" });
      await page.screenshot({ path: join(dir, `${device}-header.png`), clip: { x: 0, y: 0, width: vw, height: headerH } });
      await off.evaluate((n) => n.remove());
    }
    await page.addStyleTag({ content: "[data-cap-header]{visibility:hidden!important}" });
    const full = await page.evaluate(() => document.documentElement.scrollHeight);
    const h = Math.min(full, opts.viewport.height * MAX_SCREENS);
    await page.screenshot({ path: join(dir, `${device}-full.png`), clip: { x: 0, y: 0, width: vw, height: h }, fullPage: true });
    console.log(`✓ ${slug} ${device} header=${headerH}px page=${h}px`);
    await ctx.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf("--out");
  const outRoot = outIdx >= 0 ? args.splice(outIdx, 2)[1] : join(process.cwd(), "scripts", "covers", "captures");
  const slugs = args.length ? args : Object.keys(SITES);
  const browser = await chromium.launch({ channel: "chrome" });
  for (const slug of slugs) {
    if (!SITES[slug]) throw new Error(`Sin URL: ${slug}`);
    const timeout = new Promise((_, ko) => setTimeout(() => ko(new Error("más de 6 min")), 360000));
    await Promise.race([captureSite(browser, slug, SITES[slug], outRoot), timeout]).catch((e) => console.error(`✗ ${slug}: ${e.message}`));
  }
  await browser.close();
}
