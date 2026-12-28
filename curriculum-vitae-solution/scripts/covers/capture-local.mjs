/**
 * Captura productos montados en local con datos ficticios:
 * `node scripts/covers/capture-local.mjs <slug> [--only nombre,…]`.
 *
 * A diferencia de capture.mjs (sitios en vivo, página entera), aquí cada
 * pantalla es un estado concreto del producto: una ruta, opcionalmente un paso
 * previo (clic, formulario), y se guarda como `captures/<slug>/<nombre>.png`
 * con el nombre que esperan render.mjs y gallery.mjs.
 * Escritorio a 1440×900 @2x y celular a 390×844 @3x, como el resto.
 *
 * Cómo montar cada producto está en el README de esta carpeta.
 */
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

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

/**
 * Pantallas por producto: [nombre, dispositivo, ruta, paso previo opcional].
 * Todos los datos que se ven son ficticios (seeds del propio repo o cuentas
 * de prueba creadas en local).
 */
const APPS = {
  // SupportMind AI: `make demo`, `make dev-api` y la web en :3310 (sin clave de OpenAI: el seed trae análisis de ejemplo).
  "supportmind-ai": {
    base: "http://localhost:3310",
    shots: [
      ["desktop-tickets", "desktop", "/tickets"],
      ["desktop-ticket", "desktop", "/tickets/1"],
      ["desktop-knowledge", "desktop", "/knowledge-base"],
      ["desktop-analytics", "desktop", "/analytics"],
      ["phone-ticket", "phone", "/tickets/1"],
      ["phone-tickets", "phone", "/tickets"],
    ],
  },
  // Chispa: en vivo, con un perfil ficticio inyectado en localStorage.
  chispa: {
    base: "https://chispa.jsburbano.dev",
    setup: async (page) => {
      await page.addInitScript((state) => localStorage.setItem("chispa.state.v1", JSON.stringify(state)), CHISPA_STATE);
    },
    shots: [
      ["desktop-home", "desktop", "/"],
      ["desktop-practica", "desktop", "/practica/matematicas"],
      ["desktop-familia", "desktop", "/familia"],
      ["phone-home", "phone", "/"],
      ["phone-practica", "phone", "/practica/matematicas"],
      ["phone-logros", "phone", "/logros"],
    ],
  },
  // Zari: en vivo y sin cuenta; los datos viven en el navegador de la captura. Se salta la configuración inicial.
  zari: {
    base: "https://zari-pearl.vercel.app",
    shots: [
      ["desktop-portada", "desktop", "/"],
      ["phone-hoy", "phone", "/app/", (p) => zariSkip(p)],
      ["phone-receta", "phone", "/app/", async (p) => { await zariSkip(p); await p.getByRole("button", { name: "Preparar" }).first().click(); }],
      ["phone-mercado", "phone", "/app/", async (p) => { await zariSkip(p); await p.getByRole("button", { name: "Mercado" }).click(); }],
      ["phone-despensa", "phone", "/app/", async (p) => { await zariSkip(p); await p.getByRole("button", { name: "Despensa" }).click(); }],
    ],
  },
  // Explorador: `npm run mvp` en apps/edtech (Postgres en Docker), web en :3001, cuenta de prueba local.
  explorador: {
    base: "http://localhost:3001",
    // Cuenta de prueba local ("correo:clave" en EXPLORADOR_LOGIN), con un explorador ficticio de 3.º de primaria.
    setup: async (page) => {
      const [email, password] = (process.env.EXPLORADOR_LOGIN ?? "").split(":");
      if (!password) throw new Error("Falta EXPLORADOR_LOGIN=correo:clave");
      await page.goto("http://localhost:3001/sign-in");
      await page.getByLabel("Correo").fill(email);
      await page.getByLabel("Contraseña").fill(password);
      await page.getByRole("button", { name: /entrar/i }).click();
      await page.waitForURL(/\/explorador/, { timeout: 20000 });
    },
    shots: [
      ["desktop-ruta", "desktop", "/explorador"],
      ["desktop-mision", "desktop", "/explorador/mision/test-mate-fracciones"],
      ["phone-ruta", "phone", "/explorador"],
      ["phone-mision", "phone", "/explorador/mision/test-mate-fracciones"],
    ],
  },
};

/** Zari arranca con la bienvenida: se salta para mostrar el día con su plan por defecto. */
async function zariSkip(page) {
  const skip = page.getByRole("button", { name: "Saltar configuración" });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await page.waitForTimeout(800);
}

/** Perfil ficticio de Chispa: el producto guarda todo en localStorage, no hay cuentas ni servidor. */
const CHISPA_STATE = (() => {
  const id = "demo-luna";
  const now = Date.now();
  const skill = (skillId, mastery, attempts) => ({ skillId, ability: 20 + mastery * 8, attempts, correct: Math.round(attempts * 0.7), streak: 2, mastery, lastSeenAt: now - 3600e3, dueAt: now + 86400e3, intervalIndex: 1, ease: 2.5 });
  return {
    version: 1,
    profiles: [{ id, alias: "Luna", age: 9, interests: ["dinosaurios", "superheroes"], avatar: "pulpo", dailyGoalMinutes: 15, focusPillars: ["matematicas", "ingles", "pensamiento_critico", "comunicacion", "tecnologia"], createdAt: now - 6 * 86400e3 }],
    progress: {
      [id]: {
        profileId: id, xp: 180, level: 2, coins: 35, streakDays: 4, lastActiveDay: new Date(now).toISOString().slice(0, 10), streakFreezes: 2,
        skills: { "pc.patrones": skill("pc.patrones", 3, 9) },
        unlockedAchievements: [], history: [], minutesByDay: {},
      },
    },
    activeProfileId: id,
    settings: { soundEnabled: false, reduceMotion: false, parentPin: null, aiTutorEnabled: false, voiceInputEnabled: false },
  };
})();

async function shoot(browser, slug, spec, only) {
  const dir = join(here, "captures", slug);
  mkdirSync(dir, { recursive: true });
  for (const [name, device, route, before] of spec.shots) {
    if (only && !only.includes(name)) continue;
    const ctx = await browser.newContext({ ...DEVICES[device], colorScheme: "dark", locale: "es-CO" });
    if (spec.storage) await ctx.addCookies(spec.storage);
    const page = await ctx.newPage();
    if (spec.setup) await spec.setup(page);
    await page.goto(spec.base + route, { waitUntil: "networkidle", timeout: 60000 }).catch(() => page.waitForLoadState("load"));
    if (before) await before(page);
    await page.waitForTimeout(1200);
    await page.addStyleTag({ content: "*{caret-color:transparent!important} nextjs-portal{display:none!important}" });
    await page.screenshot({ path: join(dir, `${name}.png`) });
    console.log(`✓ ${slug}/${name}`);
    await ctx.close();
  }
}

const args = process.argv.slice(2);
const oi = args.indexOf("--only");
const only = oi >= 0 ? args.splice(oi, 2)[1].split(",") : null;
const browser = await chromium.launch({ channel: "chrome" });
for (const slug of args) {
  if (!APPS[slug]) throw new Error(`Sin especificación: ${slug}`);
  await shoot(browser, slug, APPS[slug], only);
}
await browser.close();

export { APPS };
