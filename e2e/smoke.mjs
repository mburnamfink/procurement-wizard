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
  const has = (sel) => page.locator(sel).count();
  const wide = async (where) => { if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errors.push(`${name}: ${where} scrolls sideways`); };
  await page.goto(`${file}?seed=${seed}`);
  await shot('1-paper');
  let turn = 0;
  while (!(await has('.ending')) && turn < 9) {
    await page.click('[data-act=read]');
    if (await has('[data-act=event]')) { await shot(`event-${turn}`); await wide('event'); await page.locator('[data-act=event]').nth(turn % 2).click(); }
    if (await has('.ending')) break;
    if (turn === 0) { await shot('2-desk'); await wide('desk'); }
    // Close the door on the first visitor, and only talk to the second.
    await page.locator('.visitor:not([disabled])').first().click();
    if (turn === 0) await shot('3-room');
    await page.click('[data-act=door]');
    if (turn === 0) await shot('4-door-closed');
    await wide('room');
    await page.locator('[data-act=deal]').first().click();
    if (await has('.ending')) break;
    await page.click('[data-act=dismiss]');
    await page.locator('.visitor:not(.seen)').first().click();
    await page.click('[data-act=dismiss]');
    if (await has('[data-act=unfold]')) await page.locator('[data-act=unfold]').first().click();
    const settle = async () => { for (let i = 0; i < 12 && (await has('.problems button')); i++) {
      // Jump to each undecided thing from the ledger, then decide it.
      await page.locator('.problems button').first().click();
      const id = await page.locator('.problems button').first().getAttribute('data-arg');
      const row = page.locator(`[id="${id}"]`);
      await row.waitFor();
      const open = row.locator('.question:not(.offer)').filter({ hasNot: page.locator('[aria-pressed=true]') }).first();
      await open.locator('button').nth(turn % 2).click();
    } };
    for (const b of await page.locator('[data-act=fly]').all()) { await b.click(); break; }
    await settle();
    if (turn === 2) await shot('fly-off');
    const before = await page.locator('.ledger .total td').last().innerText();
    await page.locator('.start button').nth(turn * 2).click();
    if ((await page.locator('.ledger .total td').last().innerText()) === before) errors.push(`${name}: the ledger did not react`);
    const over = () => has('.ledger .total.bad');
    if (await over()) await page.locator('.start button').nth(turn * 2).click();
    const plus = page.locator('.step button[aria-label="One squadron more"]:not([disabled])');
    for (let i = 0; i < 5 && (await plus.count()); i++) {
      await plus.last().click();
      if (await over()) { await page.locator('.step button[aria-label="One squadron fewer"]:not([disabled])').last().click(); break; }
    }
    if (await over()) for (const id of await page.locator('.program button[data-arg$="|kill"]').evaluateAll((xs) => xs.map((x) => x.dataset.arg))) { await page.locator(`[data-arg="${id}"]`).click(); if (!(await over())) break; }
    if (await over()) await page.click('[data-act=ops][data-arg=thin]');
    if (turn === 3) await shot('5-midgame');
    await page.click('[data-act=submit]');
    turn++;
    if (turn === 1) await shot('6-second-paper');
  }
  await page.waitForSelector('.ending');
  await shot('7-ending');
  await wide('ending');
  // A reload must bring back the same campaign.
  if (name === 'desktop') {
    const head = await page.locator('.ending h1').innerText();
    await page.goto(file);
    if ((await page.locator('.ending h1').innerText().catch(() => '')) !== head) errors.push('the saved game did not come back');
  }
  await page.click('[data-act=copylog]');
  await page.click('[data-act=again]');
  await page.waitForSelector('.paper');
  if (!(await page.evaluate(() => JSON.parse(localStorage.getItem('procurement-wizard-past') ?? '[]').length))) errors.push(`${name}: the finished campaign was not kept`);
  await page.close();
  return turn;
}

const turns = await Promise.all([playthrough('desktop', { width: 1366, height: 900 }, 4), playthrough('phone', { width: 390, height: 844 }, 11)]);
await browser.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`e2e: two campaigns (${turns.join(' and ')} budgets), no errors`);
