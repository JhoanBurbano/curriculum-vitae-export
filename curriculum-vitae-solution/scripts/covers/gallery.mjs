/**
 * Galería de cada caso en alta calidad: `node scripts/covers/gallery.mjs [slug…]`.
 *
 * Sale de las mismas capturas que las portadas (`captures/<slug>/`):
 * - sitios en vivo: la primera pantalla en escritorio (2400×1500) y en celular
 *   (1170×2532), con la barra fija compuesta arriba si la hay;
 * - Mesa Lista y Tatami Pass: una selección de pantallas del producto.
 * Escribe `public/projects/<slug>/shot-<nombre>-<hash>.webp` y reemplaza
 * `gallery` en `cv-copy.json` y `cv-copy.en.json`.
 */
import sharp from "sharp";
import { readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const capPath = (slug, f) => join(here, "captures", slug, f);

/** Primera pantalla de una captura de página completa, con la barra fija encima. */
async function firstScreen(slug, device) {
  const full = capPath(slug, `${device}-full.png`);
  const meta = await sharp(full).metadata();
  const h = Math.round(meta.width * (device === "desktop" ? 900 / 1440 : 844 / 390));
  let img = sharp(full).extract({ left: 0, top: 0, width: meta.width, height: Math.min(h, meta.height) });
  const header = capPath(slug, `${device}-header.png`);
  if (existsSync(header)) img = sharp(await img.png().toBuffer()).composite([{ input: header, top: 0, left: 0 }]);
  // sharp aplica la composición al final del pipeline: se aplana aquí para que
  // un resize posterior no deje la barra más ancha que la imagen.
  return sharp(await img.png().toBuffer());
}

const LIVE = {
  es: { desktop: (t) => `${t}: primera pantalla en escritorio`, phone: (t) => `${t}: primera pantalla en el celular` },
  en: { desktop: (t) => `${t}: first screen on desktop`, phone: (t) => `${t}: first screen on mobile` },
};

/** Pantallas elegidas de los productos montados en local. */
const APPS = {
  // Sin el panel de admin: sus cifras de demo se leerían como ventas reales del restaurante.
  "mesa-lista": [
    ["kitchen-tv.png", "cocina", "TV de cocina con las comandas por mesa y los minutos de cada una", "Kitchen display with orders by table and how long each has waited"],
    ["waiter-order-menu.png", "mesero", "Pedido de una mesa en el celular del mesero, con el menú del día y los especiales", "A table's order on the waiter's phone, with the lunch menu and specials"],
    ["waiter-tables.png", "mesas", "Mapa de mesas con el estado de cada una: en cocina, lista para servir, por cobrar", "Table map with each table's state: in the kitchen, ready to serve, waiting to pay"],
    ["cashier-checkout-breb.png", "cobro", "Cobro con el QR de Bre-B en pantalla", "Checkout with the Bre-B QR code on screen"],
  ],
  "tatami-pass": [
    ["scanner-valid.png", "valida", "Scanner de puerta: credencial válida, en verde, verificada sin red", "Gate scanner: valid credential, in green, verified offline"],
    ["scanner-denied.png", "rechazo", "Scanner de puerta: credencial anulada, en rojo, con autorización de supervisor", "Gate scanner: revoked credential, in red, with supervisor override"],
    ["admin-dashboard.png", "puertas", "Puertas en vivo: ingresos, ritmo por minuto y estado de cada scanner", "Live gates: entries, rate per minute and each scanner's status"],
    ["admin-alerts.png", "alertas", "Alertas: credencial usada en dos puertas e ingresos manuales con motivo", "Alerts: a credential used at two gates and manual entries with a reason"],
    ["credential.png", "credencial", "Credencial impresa con banda por rol y QR firmado (datos de demostración)", "Printed credential with a role band and a signed QR code (demo data)"],
  ],
};

const slugsWanted = process.argv.slice(2);
const files = ["cv-copy.json", "cv-copy.en.json"];
const data = files.map((f) => JSON.parse(readFileSync(join(root, "src", "data", f), "utf8")));
const all = (d) => [...d.projects.web, ...d.projects.mobile];

for (const p of all(data[0])) {
  const slug = p.slug;
  const live = existsSync(capPath(slug, "desktop-full.png"));
  if (!live && !APPS[slug]) continue;
  if (slugsWanted.length && !slugsWanted.includes(slug)) continue;

  const shots = [];
  if (APPS[slug]) {
    for (const [file, name, es, en] of APPS[slug]) {
      let img = sharp(capPath(slug, file));
      const meta = await img.metadata();
      if (meta.width > 2400) img = img.resize({ width: 2400 });
      shots.push({ name, img, alt: [es, en] });
    }
  } else {
    const titles = data.map((d) => all(d).find((x) => x.slug === slug).title.split(" — ")[0]);
    shots.push({ name: "escritorio", img: (await firstScreen(slug, "desktop")).resize({ width: 2400 }), alt: [LIVE.es.desktop(titles[0]), LIVE.en.desktop(titles[1])] });
    shots.push({ name: "celular", img: await firstScreen(slug, "phone"), alt: [LIVE.es.phone(titles[0]), LIVE.en.phone(titles[1])] });
  }

  const dir = join(root, "public", "projects", slug);
  // Fuera las capturas viejas de baja resolución y las galerías anteriores.
  for (const f of readdirSync(dir)) if (/^(screen|mobile|radio|scanner)\.webp$|^shot-.*\.webp$/.test(f)) unlinkSync(join(dir, f));
  const gallery = [[], []];
  for (const s of shots) {
    const buf = await s.img.webp({ quality: 88 }).toBuffer();
    const { width, height } = await sharp(buf).metadata();
    const name = `shot-${s.name}-${createHash("sha256").update(buf).digest("hex").slice(0, 8)}.webp`;
    writeFileSync(join(dir, name), buf);
    s.alt.forEach((alt, i) => gallery[i].push({ src: `/projects/${slug}/${name}`, alt, width, height }));
  }
  data.forEach((d, i) => (all(d).find((x) => x.slug === slug).gallery = gallery[i]));
  console.log("✓", slug, shots.length);
}
data.forEach((d, i) => writeFileSync(join(root, "src", "data", files[i]), JSON.stringify(d, null, 2) + "\n"));
