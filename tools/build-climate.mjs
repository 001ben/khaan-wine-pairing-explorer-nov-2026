// Builds the climate and terrain layers from raw/ (WorldClim 2.1 2.5-minute normals, 1970–2000,
// and Natural Earth shaded relief). Writes site/layers/*.png|jpg and site/climate-data.js.
//   node tools/build-climate.mjs
import { fromFile } from 'geotiff';
import { PNG } from 'pngjs';
import jpeg from 'jpeg-js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { W, H, proj } from './proj.mjs';

const OUT = new URL('../site/layers/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const BOX = { lon0: -25, lon1: 30, lat0: 30, lat1: 62 }; // read only Europe

async function readWindow(file) {
  const img = await (await fromFile(file)).getImage();
  const [x0, y0, x1, y1] = img.getBoundingBox(), w = img.getWidth(), h = img.getHeight();
  const rx = (x1 - x0) / w, ry = (y1 - y0) / h;
  const c0 = Math.floor((BOX.lon0 - x0) / rx), c1 = Math.ceil((BOX.lon1 - x0) / rx);
  const r0 = Math.floor((y1 - BOX.lat1) / ry), r1 = Math.ceil((y1 - BOX.lat0) / ry);
  const [data] = await img.readRasters({ window: [c0, r0, c1, r1] });
  const nodata = img.getGDALNoData();
  const cols = c1 - c0, rows = r1 - r0;
  // bilinear sample at lon/lat; NaN over sea
  return (lon, lat) => {
    const fx = (lon - x0) / rx - c0 - .5, fy = (y1 - lat) / ry - r0 - .5;
    const ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    let sum = 0, wsum = 0;
    for (const [dx, dy, wt] of [[0, 0, (1 - tx) * (1 - ty)], [1, 0, tx * (1 - ty)], [0, 1, (1 - tx) * ty], [1, 1, tx * ty]]) {
      const x = ix + dx, y = iy + dy;
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
      const v = data[y * cols + x];
      if (v == null || v <= nodata * .5 || !isFinite(v) || v < -1e30) continue;
      sum += v * wt; wsum += wt;
    }
    return wsum > .3 ? sum / wsum : NaN;
  };
}

const months = [...Array(12)].map((_, i) => String(i + 1).padStart(2, '0'));
const load = v => Promise.all(months.map(m => readWindow(`raw/wc25_${v}/wc2.1_2.5m_${v}_${m}.tif`)));
const [tavg, tmin, tmax, prec] = await Promise.all(['tavg', 'tmin', 'tmax', 'prec'].map(load));
const SEASON = [3, 4, 5, 6, 7, 8, 9]; // Apr–Oct, the northern growing season
const SUMMER = [6, 7]; // Jul–Aug

function climateAt(lon, lat) {
  const g = SEASON.map(m => tavg[m](lon, lat));
  if (g.some(Number.isNaN)) return null;
  return {
    gst: g.reduce((a, b) => a + b) / g.length,
    rain: SEASON.reduce((a, m) => a + prec[m](lon, lat), 0),
    swing: SUMMER.reduce((a, m) => a + tmax[m](lon, lat) - tmin[m](lon, lat), 0) / SUMMER.length,
  };
}

// ---- colour scales (kept in step with the legends in app.js) ----
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const WARMTH = [[13, '#34465f'], [15, '#6da7ec'], [17, '#8a8780'], [19, '#e89a8f'], [Infinity, '#c73a39']].map(([t, c]) => [t, hex(c)]);
const ramp = (stops, t) => { // stops: [value, rgb]
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
    const [a, ca] = stops[i - 1], [b, cb] = stops[i], k = (t - a) / (b - a);
    return ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
  }
  return stops.at(-1)[1];
};
const RAIN = [[100, '#cde2fb'], [300, '#6da7ec'], [600, '#256abf'], [1000, '#0d366b']].map(([t, c]) => [t, hex(c)]);
const SWING = [[6, '#f6d7c4'], [10, '#eda06f'], [14, '#d95926'], [18, '#8a2f0c']].map(([t, c]) => [t, hex(c)]);
const colour = {
  warmth: c => WARMTH.find(([t]) => c.gst < t)[1],
  rain: c => ramp(RAIN, c.rain),
  swing: c => ramp(SWING, c.swing),
};

// ---- rasters in map space ----
const G = 500, step = W / G;
const cells = new Array(G * G);
for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
  const ll = proj.invert([(x + .5) * step, (y + .5) * step]);
  cells[y * G + x] = ll ? climateAt(ll[0], ll[1]) : null;
}
for (const [name, fn] of Object.entries(colour)) {
  const png = new PNG({ width: G, height: G });
  cells.forEach((c, i) => {
    const [r, g, b] = c ? fn(c) : [0, 0, 0];
    png.data.set([r, g, b, c ? 255 : 0], i * 4);
  });
  writeFileSync(new URL(`${name}.png`, OUT), PNG.sync.write(png, { colorType: 6 }));
}

// Value grid for tap-to-read (quarter resolution is plenty for 18 km data).
const Q = 250, grid = { gst: new Int16Array(Q * Q), rain: new Int16Array(Q * Q), swing: new Int16Array(Q * Q) };
for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) {
  const c = cells[(y * 2) * G + x * 2], i = y * Q + x;
  grid.gst[i] = c ? Math.round(c.gst * 10) : -32768;
  grid.rain[i] = c ? Math.round(c.rain) : -32768;
  grid.swing[i] = c ? Math.round(c.swing * 10) : -32768;
}
const b64 = a => Buffer.from(a.buffer).toString('base64');

// Monthly normals at each wine's spot.
const SPOTS = { uivo: [-7.47, 41.28], transistor: [-4.96, 41.41], stodden: [7.0, 50.52], vietti: [7.98, 44.62], fonrazade: [-0.16, 44.89], manoella: [-7.55, 41.21] };
const r1 = v => Math.round(v * 10) / 10;
const spots = Object.fromEntries(Object.entries(SPOTS).map(([id, [lon, lat]]) => {
  const c = climateAt(lon, lat);
  return [id, {
    tmin: tmin.map(f => r1(f(lon, lat))), tavg: tavg.map(f => r1(f(lon, lat))), tmax: tmax.map(f => r1(f(lon, lat))),
    prec: prec.map(f => Math.round(f(lon, lat))), gst: r1(c.gst), rain: Math.round(c.rain), swing: r1(c.swing),
  }];
}));
writeFileSync(new URL('../site/climate-data.js', import.meta.url), 'window.CLIMATE=' + JSON.stringify({
  q: Q, unit: W / Q, gst: b64(grid.gst), rain: b64(grid.rain), swing: b64(grid.swing), spots,
}) + ';\n');
console.table(Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, { gst: v.gst, rain: v.rain, swing: v.swing, julMax: v.tmax[6] }])));

// ---- terrain: Natural Earth shaded relief, resampled into map space ----
const relief = await readWindow('raw/sr/SR_LR.tif');
const R = 1500, rs = W / R, buf = Buffer.alloc(R * R * 4);
for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) {
  const ll = proj.invert([(x + .5) * rs, (y + .5) * rs]);
  const v = ll ? relief(ll[0], ll[1]) : NaN;
  const g = Number.isNaN(v) ? 200 : Math.max(0, Math.min(255, Math.round(v)));
  buf.set([g, g, g, 255], (y * R + x) * 4);
}
writeFileSync(new URL('relief.jpg', OUT), jpeg.encode({ data: buf, width: R, height: R }, 72).data);
console.log('layers written');
