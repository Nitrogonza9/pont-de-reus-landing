import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require(process.env.PUP);

const dir = 'C:/Users/Gonza/Desktop/pont-de-reus-landing/tmp_imgs';
const files = fs.readdirSync(dir).filter(f => /^\d+\.jpg$/.test(f))
  .filter(f => fs.statSync(`${dir}/${f}`).size > 1000)
  .sort((a, b) => parseInt(a) - parseInt(b));
const imgs = files.map(f => ({
  idx: parseInt(f),
  data: 'data:image/jpeg;base64,' + fs.readFileSync(`${dir}/${f}`).toString('base64'),
}));

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
const cols = 4, cell = 230, label = 26;
const rows = Math.ceil(imgs.length / cols);
await page.setViewport({ width: cols * cell, height: rows * (cell + label) });

const out = await page.evaluate(async (imgs, cols, cell, label) => {
  const rows = Math.ceil(imgs.length / cols);
  const c = document.createElement('canvas');
  c.width = cols * cell; c.height = rows * (cell + label);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#222'; ctx.fillRect(0, 0, c.width, c.height);
  for (const im of imgs) {
    const col = im.idx % cols, row = (im.idx / cols) | 0;
    const x = col * cell, y = row * (cell + label);
    const img = new Image(); img.src = im.data;
    try { await img.decode(); } catch (e) { continue; }
    // cover
    const s = Math.max(cell / img.naturalWidth, cell / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y + label, cell, cell); ctx.clip();
    ctx.drawImage(img, x + (cell - w) / 2, y + label + (cell - h) / 2, w, h);
    ctx.restore();
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, cell, label);
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('idx ' + im.idx, x + 8, y + 18);
  }
  return c.toDataURL('image/jpeg', 0.8);
}, imgs, cols, cell, label);

fs.writeFileSync('C:/Users/Gonza/Desktop/pont-de-reus-landing/tmp_imgs/_contact.jpg',
  Buffer.from(out.split(',')[1], 'base64'));
await browser.close();
console.log('contact sheet listo');
