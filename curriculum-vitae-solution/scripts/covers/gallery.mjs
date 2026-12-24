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
  // «Fonda de Ejemplo» es ficticio: sus cifras son de práctica, nunca de un restaurante real.
  "mesa-lista": [
    ["kitchen-tv.png", "cocina", "TV de cocina con las comandas por mesa y los minutos de cada una", "Kitchen display with orders by table and how long each has waited"],
    ["admin-dashboard.png", "panel", "Panel del dueño con ventas, tiempos de cocina y menús del día (restaurante y datos de demostración)", "Owner dashboard with sales, kitchen times and daily menus (demo restaurant and data)"],
    ["waiter-tables.png", "mesas", "Mapa de mesas con el estado de cada una: en cocina, lista para servir, por cobrar", "Table map with each table's state: in the kitchen, ready to serve, waiting to pay"],
    ["waiter-order.png", "mesero", "Pedido de una mesa en el celular del mesero, con el menú del día y los especiales", "A table's order on the waiter's phone, with the lunch menu and specials"],
    ["cashier-checkout.png", "cobro", "Cobro con Bre-B, efectivo o datáfono, cuenta dividida y propina voluntaria", "Checkout with Bre-B, cash or card, split bill and optional tip"],
  ],
  "tatami-pass": [
    ["scanner-valid.png", "valida", "Scanner de puerta: credencial válida, en verde, con foto, rol y club, verificada sin red", "Gate scanner: valid credential, in green, with photo, role and club, verified offline"],
    ["scanner-passback.png", "antipassback", "Scanner de puerta: la credencial ya entró y no registró salida", "Gate scanner: the credential already entered and never checked out"],
    ["scanner-denied.png", "anulada", "Scanner de puerta: credencial anulada por la organización", "Gate scanner: credential revoked by the organizers"],
    ["scanner-tampered.png", "alterada", "Scanner de puerta: la firma del QR no es válida", "Gate scanner: the QR signature is not valid"],
    ["admin-dashboard.png", "puertas", "Puertas en vivo: personas que entraron, ritmo por minuto y estado de cada scanner", "Live gates: people who entered, rate per minute and each scanner's status"],
    ["admin-alerts.png", "alertas", "Alertas: credencial usada en dos puertas, ingresos manuales y scanners sin conexión", "Alerts: a credential used at two gates, manual entries and offline scanners"],
    ["admin-devices.png", "dispositivos", "Dispositivos: scanners enrolados, su zona y su última conexión", "Devices: enrolled scanners, their zone and last connection"],
  ],
  // Perfil ficticio «Luna» inyectado en el navegador (Chispa no tiene cuentas).
  chispa: [
    ["desktop-home.png", "inicio", "Inicio con la misión del día y el progreso en los cinco superpoderes (perfil de demostración)", "Home with today's mission and progress across the five superpowers (demo profile)"],
    ["desktop-practica.png", "practica", "Micro-lección de matemáticas con ejemplo resuelto en el tablero", "Math micro-lesson with a worked example on the board"],
    ["desktop-familia.png", "familia", "Panel familiar con el avance y temas para conversar en la semana", "Family panel with progress and topics to talk about this week"],
    ["phone-practica.png", "celular", "La misma lección en el celular", "The same lesson on a phone"],
  ],
  // Seed del propio repo: tickets y clientes ficticios (@example.com).
  "supportmind-ai": [
    ["desktop-ticket.png", "analisis", "Análisis de un ticket: categoría, respuesta sugerida, confianza, fuentes y aprobación humana (datos ficticios)", "Ticket analysis: category, suggested reply, confidence, sources and human approval (fictional data)"],
    ["desktop-tickets.png", "tickets", "Bandeja de tickets con el estado del análisis de AI", "Ticket inbox with AI analysis status"],
    ["desktop-knowledge.png", "conocimiento", "Base de conocimiento que alimenta la búsqueda (RAG)", "Knowledge base that feeds retrieval (RAG)"],
    ["desktop-analytics.png", "analitica", "Analítica de aprobación y confianza de las sugerencias", "Approval and confidence analytics for suggestions"],
  ],
  // Cuenta de prueba local con un explorador ficticio de 3.º de primaria.
  explorador: [
    ["desktop-ruta.png", "ruta", "Ruta del día y cola de la semana de un explorador de 3.º de primaria (datos de prueba)", "Today's path and weekly queue for a third-grade explorer (test data)"],
    ["desktop-mision.png", "mision", "Misión de fracciones con pistas del tutor con AI", "Fractions mission with AI tutor hints"],
    ["phone-ruta.png", "celular", "La ruta del día en el celular", "Today's path on a phone"],
  ],
  "lingoquesto-case": [
    ["desktop-dashboard.png", "panel", "Panel del profesor con el progreso de cada estudiante (modo demo)", "Teacher dashboard with each student's progress (demo mode)"],
    ["desktop-oral-practice.png", "practica-oral", "Práctica oral por voz en sala grupal (modo demo)", "Voice speaking practice in a group room (demo mode)"],
    ["desktop-achievements.png", "logros", "Sistema de logros e insignias (modo demo)", "Achievements and badges (demo mode)"],
    ["phone-oral-practice.png", "practica-movil", "Práctica oral en el celular (modo demo)", "Speaking practice on mobile (demo mode)"],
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
