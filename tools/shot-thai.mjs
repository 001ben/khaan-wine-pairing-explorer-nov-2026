// Thai-mode screenshots plus a list of visible English left untranslated: node tools/shot-thai.mjs [base]
import { chromium, devices } from 'playwright-core';
import { readdirSync } from 'node:fs'; import { homedir } from 'node:os';
const base = process.argv[2] || 'http://127.0.0.1:8880';
const root = `${homedir()}/.cache/ms-playwright`;
const shell = readdirSync(root).filter(d => d.startsWith('chromium_headless_shell-')).sort().pop();
const b = await chromium.launch({ executablePath: `${root}/${shell}/chrome-headless-shell-linux64/chrome-headless-shell` });
const p = await b.newPage({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text()));
await p.goto(base + '/?lang=th#map'); await p.waitForTimeout(800);
// Proper names that stay in Latin script on purpose
const KEEP = /^(UIVO|PT|NAT|Renegado|El|Transistor|Spätburgunder|Langhe|Nebbiolo|Perbacco|Château|la|Grâce|Fonrazade|Persevero|Manoella|Years|Old|Tawny|Port|Folias|de|Baco|Tiago|Sampaio|Telmo|Rodríguez|Jean|Stodden|Vietti|Wine|Soul|Douro|Duero|Rueda|Ahr|Piedmont|Saint-Émilion|Portugal|Spain|Germany|Italy|France|Verdejo|Pinot|Noir|Merlot|Gris|Grigio|Blanc|Meunier|Chardonnay|Pinotage|Cinsault|Gouais|DOC|DOCG|NV|WorldClim|km|EN|°C|°N|Bordeaux|Barolo|Rech|Alijó|Pinhão|La|Seca|Cima|Corgo|Langhe,|Castiglione|Falletto|Right|Bank|Rioja|Porto|Lisbon|Madrid|Paris|London|Bonn|Turin|Valladolid|Garonne|Dordogne|Gironde|Rhine|Loire|Ebro|Tagus|Po|Rhône|Mosel|Tanaro|Sraeng|wa|Kaeng|Hongsa|Tor|Maeh|Satun|Nam|Prik|Pao|Interm\.|khaan|Khaan|Cabernet|Sauvignon|Grauburgunder|Weissburgunder|Médoc|Pomerol|Champagne|Burgundy|Alsace|Riesling|Tempranillo|Grenache|Pét-Nat|pét-nat|Pét-nat|pétillant|naturel|méthode|ancestrale|Grand|Cru|Classé|Premier)$/;
const leftovers = new Map();
async function scan(label) {
  const words = await p.evaluate(() => {
    const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const el = n.parentElement; if (!el || el.closest('[lang=en], script, style, [hidden]') || !el.offsetParent && el.tagName !== 'text') continue;
      for (const m of n.textContent.matchAll(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'.\-]+/g)) out.push(m[0]);
    }
    return out;
  });
  for (const x of words) if (!KEEP.test(x) && x.length > 2) leftovers.set(x, (leftovers.get(x) || new Set()).add(label));
}
const views = [['map', '#map'], ['wine', '#wine/stodden'], ['learn', '#learn'], ['coach', '#coach/vietti'], ['quiz', '#quiz'], ['photos', '#photos']];
for (const [n, h] of views) {
  await p.goto(base + '/?lang=th' + h); await p.waitForTimeout(900);
  if (n === 'map') { await p.locator('[data-clim=warmth]').click(); await p.waitForTimeout(600); }
  if (n === 'wine') { await p.locator('.ph').first().click(); await p.waitForTimeout(500); }
  if (n === 'learn') { for (const h3 of await p.locator('.lesson h3').all()) await h3.click(); await p.waitForTimeout(600); }
  await scan(n);
  await p.screenshot({ path: `tools/out/th-${n}.png`, fullPage: n === 'wine' || n === 'learn' });
}
await p.goto(base + '/?lang=th#coach/vietti'); await p.waitForTimeout(500);
await p.locator('#fwd').click(); await p.waitForTimeout(300); await scan('coach-smell');
await p.screenshot({ path: 'tools/out/th-coach-smell.png' });
console.log('errors:', errs.length ? errs : 'none');
console.log('untranslated:', [...leftovers].map(([w, s]) => `${w} (${[...s].join(',')})`).join('; ') || 'none');
await b.close();
