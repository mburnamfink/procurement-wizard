// Follows Mr. Lyle through campaigns in Chrome, and fails if anything he points at isn't there, or if he gets in the way.
// Run `npm run build` first. Screenshots go to captures/lyle-*.png.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const file = `file://${path.resolve('dist/procurement-wizard.html')}`;
fs.mkdirSync('captures', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
const errors = [],
  met = new Set();
/** This one has nothing to point at, and these point at a whole tab, so there's nothing left to point at once it's open. */
const POINTLESS = ['bye'],
  TABS = ['rumor', 'crisis', 'old'];

async function follow(name, viewport, seed) {
  const page = await browser.newPage({ viewport }),
    has = (sel) => page.locator(sel).count(),
    here = new Set();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(`${file}?seed=${seed}`);
  await page.click('[data-new=lyle]');
  /** Hears him out: every lesson that's due now. */
  const listen = async () => {
    for (let i = 0; i < 20 && (await has('.lyle')); i++) {
      const id = await page.getAttribute('.lyle', 'data-lesson'),
        first = !here.has(id);
      if (!first) {
        errors.push(`${name}: “${id}” came up twice`);
        return;
      }
      here.add(id);
      met.add(id);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
        errors.push(`${name}: scrolls sideways during “${id}”`);
      await page.screenshot({ path: `captures/lyle-${name}-${id}.png` });
      if (await has('[data-lyle=show]')) {
        await page.click('[data-lyle=show]');
        await page.waitForTimeout(60);
        await page.screenshot({ path: `captures/lyle-${name}-${id}-shown.png` });
        const on = await page.evaluate(() => {
          const r = document.querySelector('.pointing .around')?.getBoundingClientRect();
          return r ? r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth : null;
        });
        if (on === false) errors.push(`${name}: “${id}” points off the screen`);
        if (on === null && !TABS.includes(id)) errors.push(`${name}: “${id}” points at nothing`);
      } else if (!POINTLESS.includes(id)) errors.push(`${name}: “${id}” has nothing to show`);
      await page.click('[data-lyle=next]');
    }
  };
  for (let i = 0; i < 60 && !(await has('[data-copy]')); i++) {
    await listen();
    if (await has('[data-act*=choose]')) await page.locator('[data-act*=choose]').first().click();
    else if (await has('[data-act*=read]')) await page.click('[data-act*=read]');
    else {
      await page.click('.tabs [data-tab=door]');
      if (await has('.visitor:not(.done)')) {
        const say = page.locator('.visitor [data-act*=\'"later"\']:not([disabled]), .visitor [data-act*=poach]:not([disabled])');
        await ((await say.count()) ? say : page.locator('.visitor [data-act*=answer]:not([disabled])')).first().click();
      }
      if (i > 8) {
        await page.click('.tabs [data-tab=next]');
        const b = page.locator('[data-act*=\'"t":"clean"\']:not([disabled])');
        if (await b.count()) await b.click();
      }
      await listen();
      if (await page.locator('.tabs [data-tab=buy]').isVisible()) await page.click('.tabs [data-tab=buy]');
      const all = page.locator('[data-act*=\'"t":"order"\']:not([disabled])').last();
      if (await all.count()) await all.click();
      await page.click('#go');
    }
  }
  if (!(await has('[data-copy]'))) errors.push(`${name}: the campaign never ended`);
  console.log(name, [...here].join(', '));
  await page.close();
}
/** He goes when he's told, stays gone, and comes back when he's asked. */
async function dismiss() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }),
    has = (sel) => page.locator(sel).count(),
    check = async (ok, what) => (await ok) || errors.push(`dismiss: ${what}`);
  page.setDefaultTimeout(5000);
  await page.goto(`${file}?seed=4`);
  await page.click('[data-new=lyle]');
  await page.click('[data-lyle=away]');
  await check(!(await has('.lyle, .pointing i')), 'he’s still here');
  await page.locator('[data-act*=choose]').first().click();
  await check(!(await has('.lyle')), 'he came back without being asked');
  await page.click('[data-lyle=back]');
  await check(await has('.lyle'), 'he didn’t come back');
  await page.click('[data-lyle=away]');
  await page.reload();
  await page.click('[data-new=alone]');
  await page.locator('[data-act*=choose]').first().click();
  await check(!(await has('.lyle')), 'he came to a campaign he wasn’t asked to');
  await page.close();
}
await Promise.all([
  follow('desktop', { width: 1280, height: 900 }, 7),
  follow('laptop', { width: 1366, height: 768 }, 12),
  follow('phone', { width: 390, height: 844 }, 4),
  follow('phone2', { width: 390, height: 844 }, 21),
  dismiss(),
]);
await browser.close();
if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  process.exit(1);
}
console.log(`ok: ${met.size} lessons came up`);
