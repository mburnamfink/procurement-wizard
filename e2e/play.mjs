// Plays the game in Chrome, opens every tab, and fails on errors, sideways scrolling or pages that have grown too long.
// Run `npm run build` first. Screenshots go to captures/.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const file = `file://${path.resolve('dist/procurement-wizard.html')}`;
fs.mkdirSync('captures', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
const errors = [];
/** The most screens each tab may take, with its lists folded. */
const LIMIT = { desktop: 1.5, laptop: 1.8, phone: 2.6 };

async function play(name, viewport, seed, stance) {
  let met = false;
  const page = await browser.newPage({ viewport }),
    has = (sel) => page.locator(sel).count(),
    longest = {};
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  const look = async (what) => {
    const [tall, wide] = await page.evaluate(() => [
      document.documentElement.scrollHeight / innerHeight,
      document.documentElement.scrollWidth > innerWidth + 1,
    ]);
    if (wide)
      errors.push(
        `${name}: ${what} scrolls sideways, because of ${await page.evaluate(() =>
          [...document.querySelectorAll('main *')]
            .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
            .slice(0, 3)
            .map((e) => `${e.tagName}.${e.className}`)
            .join(', '),
        )}`,
      );
    if (tall > (longest[what] ?? 0)) {
      longest[what] = tall;
      await page.screenshot({ path: `captures/${name}-${what}.png`, fullPage: true });
    }
  };
  await page.goto(`${file}?seed=${seed}`);
  await look('start');
  await page.click('[data-new=alone]');
  await look('choice');
  await page.click('[data-act*=choose]');
  for (let i = 0; i < 40 && !(await has('[data-copy]')); i++) {
    if (await has('[data-act*=read]')) {
      await look('news');
      await page.click('[data-act*=read]');
      continue;
    }
    for (const tab of ['plane', 'next', 'lab', 'fleet', 'buy', 'door'])
      if (await page.locator(`.tabs [data-tab=${tab}]`).isVisible()) {
        await page.click(`.tabs [data-tab=${tab}]`);
        await look(tab);
      }
    // Every version has a depot button, and pressing it says what can be done or why nothing can.
    await page.click('.tabs [data-tab=fleet]');
    const depots = page.locator('.fleet [data-send]:not([data-send=""])');
    for (let k = 0; k < (await depots.count()); k += 2) {
      await depots.nth(k).click();
      if (!(await has('.depot [data-act*=refit], .depot p'))) errors.push(`${name}: the depot had nothing to say`);
      await look('depot');
    }
    if (await has('.depot')) await page.click('.depot [data-send=""]');
    await page.click('.tabs [data-tab=door]');
    // With a visitor waiting, the bar must say so and lead to them.
    if (await has('.visitor:not(.done)')) {
      if (await has('#go')) errors.push(`${name}: could leave without answering`);
      await page.click('.tabs [data-tab=plane]');
      await page.getByRole('button', { name: 'You still have a decision to make' }).click();
      if (await has('[data-act*=poach]')) {
        // Another service wants one of the fights. Each screen size gives a different answer.
        met = true;
        await look('service');
        await page.click(`[data-act*='"${stance}"']`);
        await look(`service-${stance}`);
        await page.click('.tabs [data-tab=next]');
        await look(`next-${stance}`);
        await page.screenshot({ path: `captures/${name}-after-${stance}.png`, fullPage: true });
      } else {
        const fit = page.locator('.visitor [data-act*=answer]:not([disabled])');
        await (i % 2 ? fit.first() : fit.last()).click();
      }
    }
    if (i % 3 === 1) {
      await page.click('.tabs [data-tab=next]');
      const b = page.locator('[data-act*=\'"t":"clean"\']:not([disabled])');
      if (await b.count()) await b.click();
    }
    if (await page.locator('.tabs [data-tab=buy]').isVisible()) await page.click('.tabs [data-tab=buy]');
    const all = page.locator('[data-act*=\'"t":"order"\']').last();
    if ((await all.count()) && (await all.isEnabled())) await all.click();
    await page.click('#go');
  }
  if (!met) errors.push(`${name}: no other service ever turned up, so that page wasn’t tested`);
  if (!(await has('[data-copy]'))) errors.push(`${name}: the campaign never ended`);
  for (const [what, tall] of Object.entries(longest))
    if (!['news', 'depot'].includes(what) && tall > LIMIT[name]) errors.push(`${name}: ${what} is ${tall.toFixed(1)} screens long`);
  console.log(
    name,
    Object.entries(longest)
      .map(([k, v]) => `${k} ${v.toFixed(1)}`)
      .join(', '),
  );
  await look('ending');
  await page.close();
}
await Promise.all([
  play('desktop', { width: 1440, height: 900 }, 4, 'assist'),
  play('laptop', { width: 1366, height: 768 }, 7, 'let'),
  play('phone', { width: 390, height: 844 }, 4, 'sabotage'),
]);
await browser.close();
if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  process.exit(1);
}
console.log('ok');
