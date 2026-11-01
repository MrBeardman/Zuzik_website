// Walks the questionnaire end to end without knowing its questions: a care card preselects a situation,
// then every step is answered by kind (first option, first two for multi-choice, text for text fields)
// until the contact step. Checks the 18+ and consent gates, submits, and shoots the result card.
// Usage: node tools/flow.mjs [base] [width] [situation]
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const base = process.argv[2] || 'http://127.0.0.1:4417';
const w = Number(process.argv[3] || 1440);
const sit = process.argv[4] || 'onco';
await mkdir('shots', { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: w, height: 900 } });
const errors = [];
p.on('pageerror', (e) => errors.push(String(e)));
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await p.goto(base + '/', { waitUntil: 'networkidle' });
await p.click(`[data-start="${sit}"]`);
await p.waitForTimeout(1200);
const q = p.locator('[data-inq]');
const step = () => q.locator('[data-inq-stage] > :not([hidden])').last();
const title = async () => ((await step().locator('.zz-q__title').first().textContent()) || '').trim();
const titles = [];
for (let i = 0; i < 30; i++) {
  if (await q.locator('[name=email]').count()) break;
  const s = step();
  const before = await title();
  titles.push(before);
  const opts = s.locator('.zz-q__opt');
  const n = await opts.count();
  const many = (await s.locator('.zz-q__opt input[type=checkbox]').count()) > 0;
  if (await s.locator('textarea').count()) await s.locator('textarea').fill('Test z flow.mjs.');
  else if (n) {
    await opts.first().click();
    if (many && n > 1) await opts.nth(1).click();
  }
  await p.waitForTimeout(650);
  // single choice advances on its own; everything else needs Next
  if (await q.locator('[name=email]').count()) break;
  if ((await title()) === before) {
    await q.locator('[data-inq-next]').click();
    await p.waitForTimeout(700);
  }
}
console.log(`answered ${titles.length} steps:\n  ` + titles.join('\n  '));
await p.screenshot({ path: `shots/flow-${w}-contact.png` });
const status = async () => ((await q.locator('[data-inq-status]').textContent()) || '').trim();
await q.locator('[data-inq-next]').click();
await p.waitForTimeout(300);
console.log('gate (empty):', await status());
await q.locator('[name=name]').fill('Flow Test');
await q.locator('[name=email]').fill('flow@example.com');
await q.locator('[data-inq-next]').click();
await p.waitForTimeout(300);
console.log('gate (channel detail):', await status());
if (await q.locator('[name=instagram]').count()) await q.locator('[name=instagram]').fill('@flow.test');
await q.locator('[name=phone]').fill('+420 777 000 111');
await q.locator('[data-inq-next]').click();
await p.waitForTimeout(300);
console.log('gate (no 18+):', await status());
await q.locator('[name=adult]').check();
await q.locator('[data-inq-next]').click();
await p.waitForTimeout(300);
console.log('gate (no consent):', await status());
await q.locator('[name=consent]').check();
const resP = p.waitForResponse((r) => r.url().includes('/api/inquiry'));
await q.locator('[data-inq-next]').click();
const res = await resP;
console.log('submit:', res.status(), JSON.stringify(await res.json()));
await p.waitForTimeout(2200);
await q.scrollIntoViewIfNeeded();
await q.screenshot({ path: `shots/flow-${w}-card.png` });
console.log('errors', JSON.stringify(errors));
await b.close();
