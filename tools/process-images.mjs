// Procesa las imágenes de origen para la landing:
//  1) botella.png  -> recorta el fondo blanco (transparente) vía flood-fill desde los bordes
//  2) logo.png     -> convierte el logo (negro sobre blanco) a líneas color crema con fondo transparente
// Usa el Chromium de puppeteer (canvas en el navegador) para manipular píxeles.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// puppeteer vive dentro de md-to-pdf (instalado global). Ruta pasada por env PUP.
const puppeteer = require(process.env.PUP);

const SRC_BOTTLE = 'C:/Users/Gonza/Downloads/imagenesSitio/IMG-20260609-WA0086.jpg';
const SRC_LOGO   = 'C:/Users/Gonza/Downloads/imagenesSitio/IMG-20260609-WA0087.jpg';
const OUT_DIR    = 'C:/Users/Gonza/Desktop/pont-de-reus-landing/assets';

const toDataURL = (p) => 'data:image/jpeg;base64,' + fs.readFileSync(p).toString('base64');

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 400, height: 400 });

// ---------- 1) BOTELLA: recorte de fondo blanco ----------
const bottleData = await page.evaluate(async (dataURL) => {
  const img = new Image();
  img.src = dataURL;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const id = ctx.getImageData(0, 0, c.width, c.height);
  const d = id.data, W = c.width, H = c.height;

  const idx = (x, y) => (y * W + x) * 4;
  const isWhite = (i, thr) => {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const dist = Math.sqrt((255 - r) ** 2 + (255 - g) ** 2 + (255 - b) ** 2);
    return dist < thr;
  };

  // Flood fill BFS desde todos los píxeles del borde
  const visited = new Uint8Array(W * H);
  const stack = [];
  const pushBorder = (x, y) => { const p = y * W + x; if (!visited[p]) { visited[p] = 1; stack.push(p); } };
  for (let x = 0; x < W; x++) { pushBorder(x, 0); pushBorder(x, H - 1); }
  for (let y = 0; y < H; y++) { pushBorder(0, y); pushBorder(W - 1, y); }

  const THR = 80; // tolerancia de "blanco"
  while (stack.length) {
    const p = stack.pop();
    const i = p * 4;
    if (!isWhite(i, THR)) continue;
    d[i + 3] = 0; // transparente
    const x = p % W, y = (p / W) | 0;
    if (x > 0 && !visited[p - 1]) { visited[p - 1] = 1; stack.push(p - 1); }
    if (x < W - 1 && !visited[p + 1]) { visited[p + 1] = 1; stack.push(p + 1); }
    if (y > 0 && !visited[p - W]) { visited[p - W] = 1; stack.push(p - W); }
    if (y < H - 1 && !visited[p + W]) { visited[p + W] = 1; stack.push(p + W); }
  }

  // Defringe: a los píxeles opacos y claros que tocan zona transparente, bajarles alpha
  // (suaviza el halo blanco del borde del recorte)
  const out = new Uint8ClampedArray(d);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = y * W + x, i = p * 4;
      if (d[i + 3] === 0) continue;
      const touchesTransparent =
        d[idx(x - 1, y) + 3] === 0 || d[idx(x + 1, y) + 3] === 0 ||
        d[idx(x, y - 1) + 3] === 0 || d[idx(x, y + 1) + 3] === 0;
      if (touchesTransparent && isWhite(i, 120)) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const lum = (r + g + b) / 3;
        out[i + 3] = Math.max(0, Math.min(255, (255 - lum) * 2.2));
      }
    }
  }
  ctx.putImageData(new ImageData(out, W, H), 0, 0);

  // Recortar al bounding box del contenido visible para no arrastrar canvas vacío
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (out[(y * W + x) * 4 + 3] > 8) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  const pad = 8;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(W - 1, maxX + pad); maxY = Math.min(H - 1, maxY + pad);
  const cw = maxX - minX + 1, ch = maxY - minY + 1;
  const crop = document.createElement('canvas');
  crop.width = cw; crop.height = ch;
  crop.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
  return crop.toDataURL('image/png');
}, toDataURL(SRC_BOTTLE));

fs.writeFileSync(path.join(OUT_DIR, 'botella.png'),
  Buffer.from(bottleData.split(',')[1], 'base64'));
console.log('OK botella.png');

// ---------- 2) LOGO: recolor a crema con fondo transparente ----------
const logoData = await page.evaluate(async (dataURL) => {
  const img = new Image();
  img.src = dataURL;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const id = ctx.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  // Tinte crema para las líneas
  const TR = 243, TG = 226, TB = 204;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const alpha = Math.max(0, Math.min(255, (255 - lum) * 1.15)); // oscuro -> opaco
    d[i] = TR; d[i + 1] = TG; d[i + 2] = TB; d[i + 3] = alpha;
  }
  ctx.putImageData(id, 0, 0);
  return c.toDataURL('image/png');
}, toDataURL(SRC_LOGO));

fs.writeFileSync(path.join(OUT_DIR, 'logo.png'),
  Buffer.from(logoData.split(',')[1], 'base64'));
console.log('OK logo.png');

await browser.close();
console.log('Listo.');
