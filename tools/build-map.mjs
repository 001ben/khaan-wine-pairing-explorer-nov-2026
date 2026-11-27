// Pre-renders the Europe base map to site/map-data.js (no map libs at runtime).
//   bun tools/build-map.mjs
import { geoPath } from 'd3-geo';
import * as shp from 'shapefile';
import { W, H, proj } from './proj.mjs';
import { feature, mesh } from 'topojson-client';
import { readFileSync, writeFileSync } from 'node:fs';

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)));
const land = feature(topo, topo.objects.land);
const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);

const path = geoPath(proj).digits(1);

const round = p => p.map(v => +v.toFixed(1));
const pt = (lon, lat) => round(proj([lon, lat]));

// Latitude lines with labels at the left edge.
const lats = [40, 45, 50].map(lat => ({
  lat,
  d: path({ type: 'LineString', coordinates: Array.from({ length: 61 }, (_, i) => [-25 + i, lat]) }),
  label: pt(-9.6, lat),
}));

// Approximate course of the Douro / Duero, Porto to Soria.
const duero = [[-8.67, 41.14], [-8.2, 41.1], [-7.79, 41.16], [-7.55, 41.19], [-7.11, 41.13], [-6.93, 41.03],
  [-6.6, 41.25], [-6.27, 41.49], [-5.75, 41.5], [-5.39, 41.52], [-5.0, 41.5], [-4.72, 41.57], [-4.2, 41.62],
  [-3.69, 41.67], [-3.0, 41.6], [-2.47, 41.76]];

const places = {
  uivo: [-7.47, 41.28], transistor: [-4.96, 41.41], stodden: [7.0, 50.52], vietti: [7.98, 44.62],
  fonrazade: [-0.16, 44.89], manoella: [-7.55, 41.21],
};
const cities = { Porto: [-8.61, 41.15], Lisbon: [-9.14, 38.72], Madrid: [-3.7, 40.42], Paris: [2.35, 48.86],
  Bordeaux: [-0.58, 44.84], Turin: [7.69, 45.07], Bonn: [7.1, 50.73], Valladolid: [-4.72, 41.65], London: [-0.13, 51.5] };

// Real rivers from Natural Earth (raw/, downloaded), plus two the dataset lacks, drawn by hand.
const KEEP = { Duero: 'Douro / Duero', Garonne: 'Garonne', Dordogne: 'Dordogne', Rhein: 'Rhine', Rhine: 'Rhine', Tanaro: 'Tanaro',
  Po: 'Po', Mosel: 'Mosel', Loire: 'Loire', 'Rhône': 'Rhône', Ebro: 'Ebro', Tajo: 'Tagus' };
const rivers = {};
for (const f of ['raw/rivers/ne_10m_rivers_lake_centerlines', 'raw/rivers_eu/ne_10m_rivers_europe']) {
  const src = await shp.open(f + '.shp', f + '.dbf', { encoding: 'utf-8' });
  for (let r; !(r = await src.read()).done;) {
    const name = String(r.value.properties.name || '').replace(/\0/g, '').trim();
    const c = r.value.geometry.coordinates.flat(2);
    if (!c.some((v, i) => i % 2 === 0 && v > -11 && v < 17 && c[i + 1] > 35 && c[i + 1] < 55)) continue;
    const key = KEEP[name] ? name : null;
    const id = key ? KEEP[key] : '_minor';
    if (!key && (r.value.properties.scalerank ?? 9) > 7) continue;
    (rivers[id] ||= []).push(r.value.geometry);
  }
}
rivers['Gironde'] = [{ type: 'LineString', coordinates: [[-0.55, 45.03], [-0.68, 45.2], [-0.8, 45.38], [-1.0, 45.55], [-1.08, 45.62]] }];
rivers['Ahr'] = [{ type: 'LineString', coordinates: [[6.68, 50.42], [6.86, 50.47], [6.99, 50.52], [7.06, 50.53], [7.12, 50.545], [7.2, 50.545], [7.27, 50.56]] }];
const riverPaths = Object.fromEntries(Object.entries(rivers).map(([k, gs]) => [k, path({ type: 'GeometryCollection', geometries: gs })]));
const riverLabels = { 'Douro / Duero': [-6.6, 41.78], Garonne: [0.4, 44.25], Dordogne: [0.9, 44.95], Gironde: [-1.35, 45.3], Rhine: [7.55, 49.9],
  Tanaro: [8.25, 44.85], Po: [9.6, 45.2], Loire: [0.2, 47.55], 'Rhône': [4.95, 44.3], Ebro: [-1.2, 41.9], Tagus: [-5.6, 39.6], Ahr: [6.75, 50.62], Mosel: [6.75, 49.85] };

// Geography that matters for these wines; tap a label on the map for the note.
const geo = [
  { n: 'Atlantic Ocean', t: 'sea', z: 1, at: [-8.3, 46.6], note: 'Westerly winds carry mild, wet air off the Atlantic. That keeps Bordeaux mild, and makes rain at harvest its big worry.' },
  { n: 'Bay of Biscay', z: 1, t: 'sea', at: [-4.6, 45.3], note: 'The warm-water bay that sends moisture into Bordeaux and the north coast of Spain.' },
  { n: 'Mediterranean Sea', z: 1, t: 'sea', at: [5.5, 39.2], note: 'Long, hot, dry summers and mild winters around its shores. The classic sun-soaked wine climate.' },
  { n: 'North Sea', z: 1, t: 'sea', at: [4, 54.2], note: 'Cool, grey and windy. Wine regions this far north need sheltered, sunny slopes to ripen grapes.' },
  { n: 'Alps', z: 1, t: 'mtn', at: [9.6, 46.35], note: 'They wall off Piedmont ("foot of the mountain") from the north and west. Cool air draining off them gives the Langhe cold autumn nights and the fog, nebbia, that may have named Nebbiolo.' },
  { n: 'Ligurian Apennines', z: 2, t: 'mtn', at: [9.0, 44.25], note: 'Low mountains between the Langhe and the sea. They block some sea air, so Piedmont gets a more continental climate: hot summers, cold winters.' },
  { n: 'Pyrenees', z: 1, t: 'mtn', at: [0.6, 42.75], note: 'The wall between Spain and France.' },
  { n: 'Massif Central', z: 2, t: 'mtn', at: [2.9, 45.25], note: 'Old volcanic uplands in the middle of France.' },
  { n: 'Cantabrian Mts', z: 2, t: 'mtn', at: [-5.2, 43.05], note: 'They catch Atlantic rain on their north side, leaving the plateau to the south (and Rueda) dry. That is a rain shadow.' },
  { n: 'Meseta', z: 2, t: 'mtn', at: [-4.1, 40.95], note: "Spain's high central plateau, 700–800 m around Rueda. Thin dry air lets the day's heat escape at night, so hot days are followed by cold nights. That swing keeps acid in the grapes." },
  { n: 'Serra do Marão', z: 3, t: 'mtn', at: [-8.15, 41.55], note: 'Mountains between Porto and the Douro vineyards. They block Atlantic rain, so Porto is mild and wet while the Douro valley bakes. Heatwaves push it past 40 °C.' },
  { n: 'Eifel', z: 2, t: 'mtn', at: [6.55, 50.25], note: "Volcanic uplands. The Ahr cuts a deep, narrow valley through them, and its steep slate slopes trap the sun. That's how red grapes ripen this far north." },
];

const out = {
  w: W, h: H,
  land: path(land), borders: path(borders), lats,
  duero: path({ type: 'LineString', coordinates: duero }),
  rivers: riverPaths,
  riverLabels: Object.fromEntries(Object.entries(riverLabels).map(([k, v]) => [k, pt(...v)])),
  geo: geo.map(g => ({ ...g, at: pt(...g.at) })),
  pins: Object.fromEntries(Object.entries(places).map(([k, v]) => [k, pt(...v)])),
  riverLabel: pt(-6.6, 41.75),
  cities: Object.fromEntries(Object.entries(cities).map(([k, v]) => [k, pt(...v)])),
  kmPerUnit: (() => { // rough scale for the scale bar
    const a = proj([0, 45]), b = proj([1, 45]);
    return 78.7 / Math.hypot(a[0] - b[0], a[1] - b[1]);
  })(),
};
writeFileSync(new URL('../site/map-data.js', import.meta.url), 'window.MAP=' + JSON.stringify(out) + ';\n');
console.log('map-data.js', JSON.stringify(out).length, 'bytes', out.pins);
