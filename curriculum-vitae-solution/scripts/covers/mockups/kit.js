// Piezas que se generan al cargar: QR ilustrativos (no codifican nada) y códigos de barras.
(() => {
  const rng = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (const el of document.querySelectorAll("[data-qr]")) {
    const size = +el.dataset.qr || 160, n = 25, c = size / n, rnd = rng(+el.dataset.seed || 11);
    const color = el.dataset.color || "#111318";
    const finder = (i, j) => (i < 8 && j < 8) || (i < 8 && j >= n - 8) || (i >= n - 8 && j < 8);
    let r = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!finder(i, j) && rnd() > 0.5) r += `<rect x="${j * c}" y="${i * c}" width="${c}" height="${c}" rx="${c * 0.2}"/>`;
    const eye = (i, j) => `<rect x="${(j + 0.5) * c}" y="${(i + 0.5) * c}" width="${6 * c}" height="${6 * c}" rx="${1.6 * c}" fill="none" stroke="${color}" stroke-width="${c}"/><rect x="${(j + 2) * c}" y="${(i + 2) * c}" width="${3 * c}" height="${3 * c}" rx="${0.8 * c}"/>`;
    el.innerHTML = `<svg width="${size}" height="${size}" fill="${color}">${r}${eye(0, 0)}${eye(0, n - 7)}${eye(n - 7, 0)}</svg>`;
  }
  for (const el of document.querySelectorAll("[data-barcode]")) {
    const rnd = rng(+el.dataset.barcode || 5);
    let bars = "";
    for (let i = 0; i < 46; i++) bars += `<i style="flex:${1 + Math.floor(rnd() * 3)};background:${i % 2 ? "transparent" : "currentColor"}"></i>`;
    el.innerHTML = bars;
    el.style.display = "flex";
  }
})();
