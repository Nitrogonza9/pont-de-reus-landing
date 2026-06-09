import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require(process.env.PUP);

const URL = 'file:///C:/Users/Gonza/Desktop/pont-de-reus-landing/index.html';
const OUT = 'C:/Users/Gonza/Desktop/pont-de-reus-landing/tmp_shots';
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });

async function load(width, height) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 700));
  // forzar reveals visibles para inspección de layout
  await page.evaluate(() => {
    document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
    document.querySelector('.cata')?.classList.add('in');
  });
  await new Promise(r => setTimeout(r, 500));
  return page;
}

// desktop full
let page = await load(1440, 900);
await page.screenshot({ path: `${OUT}/desktop-full.png`, fullPage: true });
// detalle por sección
for (const sel of ['vino', 'maridaje', 'momentos', 'comprar']) {
  const el = await page.$('#' + sel);
  if (el) { await el.screenshot({ path: `${OUT}/sec-${sel}.png` }); console.log('sec', sel); }
}
await page.close();

// mobile full
page = await load(390, 844);
await page.screenshot({ path: `${OUT}/mobile-full.png`, fullPage: true });
await page.close();

await browser.close();
console.log('listo');
