// Visual check: node tools/shoot.mjs [baseUrl] — full-page shots at 1440 and 390 (sliced), console errors,
// mobile overflow. Output in shots/ (git-ignored).
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const base = process.argv[2] || 'http://127.0.0.1:4417';
const paths = (process.argv[3] || '/').split(',');
await mkdir('shots', { recursive: true });
const browser = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const p of paths) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(base + p, { waitUntil: 'networkidle' });
    // scroll through so every reveal fires
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += h / 2) {
      await page.evaluate((y) => scrollTo(0, y), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(1500);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(600);
    const tag = `${p.replace(/\W+/g, '_') || 'home'}-${w}`;
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const slice = w > 800 ? 1800 : 1600;
    for (let y = 0, i = 0; y < total; y += slice, i++) {
      await page.screenshot({ path: `shots/${tag}-${i}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(slice, total - y) } });
    }
    const overflow = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      return { scrollWidth: document.documentElement.scrollWidth, W };
    });
    console.log(tag, 'height', total, 'overflow', JSON.stringify(overflow), 'errors', JSON.stringify(errors));
    await page.close();
  }
}
await browser.close();
