// Plays the built single-file game in real Chrome and saves screenshots to captures/. Run `npm run build` first.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const file = `file://${path.resolve('dist/procurement-wizard.html')}`;
fs.mkdirSync('captures', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
const errors = [];

async function playthrough(name, viewport, seed) {
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  page.on('request', (r) => /^https?:/.test(r.url()) && errors.push(`network request: ${r.url()}`));
  const shot = (n) => page.screenshot({ path: `captures/${name}-${n}.png`, fullPage: true });
  const act = (a, arg) => page.click(`[data-act="${a}"]${arg ? `[data-arg="${arg}"]` : ''}`);
  await page.goto(`${file}?seed=${seed}`);
  await shot('1-visitors');
  for (const who of ['senator', 'auditor']) {
    await act('visit', who);
    if (who === 'senator') await shot('2-senator');
    await act('accept');
  }
  await act('closeDoor');
  const forecastBefore = await page.locator('.compare b').innerText();
  // Strike two lines that don't matter in this war.
  for (let i = 0; i < 2; i++) await page.locator('tr:not(:has(.star)) [data-act=strike]').first().click();
  if ((await page.locator('.compare b').innerText()) === forecastBefore) errors.push(`${name}: the forecast did not react`);
  await shot('3-requirement');
  await act('issue');
  if (await page.locator('[data-act=creepNo]').count()) {
    await shot('4-creep');
    await act('creepNo');
  }
  await page.locator('[data-act=fly]').first().click();
  if (await page.locator('[data-act=fly]:not([disabled])').count()) errors.push(`${name}: flight tests should have run out`);
  await shot('5-flyoff');
  await page.locator('[data-act=award]').first().click();
  await page.waitForSelector('.report');
  await shot('6-report');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  if (wide) errors.push(`${name}: page scrolls sideways`);
  await act('again');
  await page.waitForSelector('.cards');
  await page.close();
}

await Promise.all([playthrough('desktop', { width: 1366, height: 900 }, 4), playthrough('phone', { width: 390, height: 844 }, 11)]);
await browser.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('e2e: two playthroughs, no errors');
