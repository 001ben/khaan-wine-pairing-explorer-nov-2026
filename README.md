# Khaan wine pairing explorer · November 2026

An interactive phone page built around the six-glass wine pairing at Khaan, Bangkok, in November 2026.
It's a way to learn wine like a sommelier, starting from one real tasting menu.

- **Map:** where each wine comes from, with terrain, rivers, tappable mountain and sea notes, and climate
  layers (growing-season warmth, rain, summer day–night swing). Tap anywhere to read a spot's climate.
- **Wines:** one lesson per glass: grape, place, how it's made, what the menu card's tasting notes mean,
  why it suits the dish, what shapes it (grape, climate, maker, vineyard), and its climate by month.
- **Learn:** six short lessons, the arc of the meal, a grape cheat sheet and a glossary.
- **Taste:** how to taste, then a step-by-step coach that compares your notes with the sommelier's.
- **Quiz** and **Photos** from the night.
- **English / ไทย** toggle in the header (`?lang=th` opens in Thai). The restaurant's tasting-note card stays
  in English, with Thai explanations when you tap a phrase.

## Running it

The site is plain static files in `site/`. GitHub Pages serves that folder (see `.github/workflows/pages.yml`).

Locally, `bun server.ts` (default port 8880) serves the same folder and also takes photo uploads from the
page. Uploads land in `site/photos/` and `site/photos.json` is rewritten, so committing those publishes them.
On the static site the upload buttons hide themselves.

## Content and data

- `site/wines.th.js` is the Thai overlay for that content (`window.TH`); interface strings sit inline in
  `site/app.js` as `L(english, thai)`. Thai glyphs come from bundled Noto Sans/Serif Thai (`site/fonts/`, SIL OFL).
- `site/wines.js` holds the written content: wines, lessons, aromas and quiz. The structure scores and
  "what shapes it" weights are judgement calls, not measurements.
- `site/map-data.js`: `bun tools/build-map.mjs`. Land and borders from world-atlas (Natural Earth),
  rivers from Natural Earth 10m, a few hand-drawn lines (Gironde, Ahr) and the geography notes.
- `site/layers/` and `site/climate-data.js`: `node tools/build-climate.mjs`. Monthly climate normals
  from [WorldClim 2.1](https://www.worldclim.org/) (2.5-minute, 1970–2000) and Natural Earth shaded relief.
  Both scripts expect the downloads in `raw/` (not committed).
- WorldClim's ~4.5 km cells undersell the narrow, hot Douro valley; the page says so wherever it shows
  Douro numbers.
- `tools/proj.mjs` holds the one map projection. `node tools/shot.mjs` and `node tools/shot-climate.mjs`
  take phone-sized screenshots against a running server; `node tools/shot-thai.mjs` does Thai mode and lists
  visible English left untranslated.
