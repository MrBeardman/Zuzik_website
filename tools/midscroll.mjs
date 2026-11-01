import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:4417/', { waitUntil: 'networkidle' });
for (const [sel, frac, name] of [['.zz-why', 0.55, 'why'], ['#pro-koho', 0.0, 'care']]) {
  const y = await p.evaluate(([s, f]) => { const el = document.querySelector(s); const r = el.getBoundingClientRect(); return scrollY + r.top + r.height * f - 200; }, [sel, frac]);
  for (let k = 0; k <= 8; k++) { await p.evaluate((v) => scrollTo(0, v), (y * k) / 8); await p.waitForTimeout(80); }
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `shots/mid-${name}.png` });
}
await b.close();
