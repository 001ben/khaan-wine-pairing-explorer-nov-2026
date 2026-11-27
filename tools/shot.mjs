// Phone screenshots of each view: node tools/shot.mjs [base]
import { chromium, devices } from 'playwright-core';
const base = process.argv[2] || 'http://127.0.0.1:8880';
import { readdirSync } from 'node:fs';
import { homedir } from 'node:os';
const root = `${homedir()}/.cache/ms-playwright`;
const shell = readdirSync(root).filter(d => d.startsWith('chromium_headless_shell-')).sort().pop();
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || `${root}/${shell}/chrome-headless-shell-linux64/chrome-headless-shell` });
const p = await b.newPage({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text())); // api/photos 404s on the static site by design
const shots = [['map', '#map'], ['wine', '#wine/vietti'], ['learn', '#learn'], ['coach', '#coach/stodden'], ['quiz', '#quiz'], ['photos', '#photos']];
for (const [n, h] of shots) {
  await p.goto(base + '/' + h); await p.waitForTimeout(700);
  if (n === 'map') {
    await p.screenshot({ path: `tools/out/${n}.png` });
    await p.locator('.pin[data-id=stodden]').click(); await p.waitForTimeout(1300);
    await p.screenshot({ path: `tools/out/map-sel.png` });
    await p.goto(base + '/#map/uivo'); await p.waitForTimeout(1500);
    await p.locator('[data-clim=warmth]').click(); await p.waitForTimeout(500);
    await p.screenshot({ path: `tools/out/map-douro.png` });
    continue;
  }
  if (n === 'wine') { await p.screenshot({ path: 'tools/out/wine-top.png' }); await p.locator('.ph').first().click(); }
  if (n === 'coach') {
    await p.locator('.swatch').nth(3).click(); await p.locator('#fwd').click();
    for (const a of ['Cherry', 'Earthy', 'Mint']) await p.locator(`.pick[data-a="${a}"]`).click();
    await p.locator('#fwd').click(); await p.locator('#fwd').click(); await p.waitForTimeout(300);
    await p.screenshot({ path: 'tools/out/coach-compare.png', fullPage: true });
    await p.locator('#redo').click();
  }
  if (n === 'quiz') { await p.locator('.answer').first().click(); }
  await p.screenshot({ path: `tools/out/${n}.png`, fullPage: n === 'learn' || n === 'photos' });
}
console.log(errs.length ? errs : 'no errors');
await b.close();
