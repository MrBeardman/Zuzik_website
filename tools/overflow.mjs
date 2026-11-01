import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(process.argv[2] || 'http://127.0.0.1:4417/', { waitUntil: 'networkidle' });
console.log(await p.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.right > 392 && r.width > 0) {
      let clipped = false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (/(clip|hidden)/.test(s.overflowX) && a.getBoundingClientRect().right <= 392) { clipped = true; break; }
      }
      if (!clipped) out.push(`${el.tagName}.${[...el.classList].join('.')} right=${Math.round(r.right)}`);
    }
  }
  return out.slice(0, 30).join('\n');
}));
await b.close();
