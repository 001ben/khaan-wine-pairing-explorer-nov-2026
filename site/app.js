'use strict';
const M = window.MAP;
// Language: English source in wines.js, Thai overlay in wines.th.js (window.TH). W and byId hold
// the wines in the current language and are rebuilt by applyLang().
let W = window.WINES, byId = {};
const isTh = () => state.lang === 'th' && !!window.TH;
const L = (en, th) => isTh() ? th : en;
const TH = () => isTh() ? window.TH : null;
const loc = w => { const t = TH()?.wines?.[w.id]; return t ? { ...w, ...t } : w; };
const lessons = () => window.LESSONS.map(l => ({ ...l, ...(TH()?.lessons?.[l.id] || {}) }));
const quizItems = () => window.QUIZ.map((q, i) => ({ ...q, ...(TH()?.quiz?.[i] || {}), c: q.c }));
const layerDefs = () => TH()?.layers || window.LAYERS;
const layerWords = () => TH()?.layerWords || window.LAYER_WORDS;
const aromaName = a => TH()?.aromas?.[a] || a;
const aromaGroup = g => TH()?.aromaGroups?.[g] || g;
const tierName = x => TH()?.tiers?.[x] || x;
const geoName = g => TH()?.geo?.[g.n]?.[0] || g.n;
const geoNote = g => TH()?.geo?.[g.n]?.[1] || g.note;
const dialName = k => L(k[0].toUpperCase() + k.slice(1), { acidity: 'ความเปรี้ยว', tannin: 'แทนนิน', body: 'บอดี้', sweetness: 'ความหวาน', alcohol: 'แอลกอฮอล์' }[k]);
const dialWord = v => L(DIAL_WORDS[v], ['ไม่มี', 'ต่ำ', 'ค่อนข้างต่ำ', 'กลาง', 'ค่อนข้างสูง', 'สูง'][v]);
const slotName = s => s === 'evening' ? L('The evening', 'บรรยากาศคืนนั้น') : `${byId[s].n} · ${byId[s].region}`;
const MONTH_NAMES = () => L('January February March April May June July August September October November December', 'มกราคม กุมภาพันธ์ มีนาคม เมษายน พฤษภาคม มิถุนายน กรกฎาคม สิงหาคม กันยายน ตุลาคม พฤศจิกายน ธันวาคม').split(' ');
const MONTH_SHORT = () => L('J F M A M J J A S O N D', 'ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.').split(' ');
const view = document.getElementById('view');
const DIALS = ['acidity', 'tannin', 'body', 'sweetness', 'alcohol'];
const DIAL_WORDS = ['none', 'low', 'med-', 'medium', 'med+', 'high'];
const SLOTS = ['evening', ...window.WINES.map(w => w.id)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const state = { lang: new URLSearchParams(location.search).get('lang') || localStorage.getItem('khaan-lang') || 'en', photos: [], mapVB: null, sel: null, clim: null, layers: { route: false, rivers: true, terrain: true, places: true, cities: true } };

/* ---------- small pieces ---------- */
function glassSVG(w, size = 64) {
  const bubbles = w.bubbles ? [[27, 36, 1.4], [33, 30, 1.1], [30, 41, 1], [36, 38, 1.3], [25, 30, .9]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55"/>`).join('') : '';
  return `<svg class="glass" width="${size}" height="${size * 1.4}" viewBox="0 0 60 84" aria-hidden="true">
    <defs><clipPath id="g${w.id}${size}"><path d="M14 6h32c1 18-3 34-16 34S13 24 14 6z"/></clipPath></defs>
    <rect x="0" y="${w.id === 'manoella' ? 24 : 20}" width="60" height="40" fill="${w.glass}" clip-path="url(#g${w.id}${size})"/>
    ${bubbles}
    <path d="M14 6h32c1 18-3 34-16 34S13 24 14 6z M30 40v32 M19 76h22" fill="none" stroke="#f3ebe0" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;
}
const numBadge = w => `<span class="num" style="background:${w.glass}">${w.n}</span>`;

function dialsHTML(s, mine) {
  return `<div class="dials">${DIALS.map(k => {
    const v = s[k];
    const cells = [1, 2, 3, 4, 5].map(i => `<i class="${i <= v ? 'f' : ''}"></i>`).join('');
    const m = mine && mine[k] != null ? `<span class="mine" style="left:calc(${(mine[k] / 5) * 100}% - 1.5px)" title="${L('Your guess', 'ที่คุณเดา')}"></span>` : '';
    return `<div class="dial"><span class="lab">${dialName(k)}</span><div class="track">${cells}${m}</div><span class="val">${dialWord(v)}</span></div>`;
  }).join('')}</div>`;
}

function photosFor(slot) { return state.photos.filter(p => p.slot === slot); }
function stripHTML(slot) {
  const imgs = photosFor(slot).map(p => `<img src="photos/${p.id}.jpg" alt="${esc(p.caption || '')}" data-photo="${p.id}" loading="lazy">`).join('');
  return `<div class="strip">${imgs}<button class="add-photo" data-upload="${slot}"><span>+</span>${L('Add photo', 'เพิ่มรูป')}</button></div><div class="upload-status" data-status="${slot}"></div>`;
}

// Funnel of four layers for one glass: band strength and the dots both show the weight.
function layersHTML(w) {
  return `<div class="layers">${layerDefs().map(([k, name], i) => {
    const [n, why] = w.layers[k];
    return `<div class="layer l${n}" style="margin:0 ${i * 4}%">
      <div class="layer-head"><span class="layer-name">${name}</span>
        <span class="layer-weight">${'●'.repeat(n)}${'○'.repeat(3 - n)} ${layerWords()[n]}</span></div>
      <div class="layer-why">${esc(why)}</div></div>`;
  }).join('')}</div>`;
}
function bindLayersDemo(root, startId) {
  const box = root.querySelector('#layers-demo'); if (!box) return;
  const draw = id => {
    const w = byId[id];
    box.innerHTML = `<div class="layer-picker">${W.map(x => `<button class="pick ${x.id === id ? 'on' : ''}" data-lw="${x.id}">${x.n}. ${esc(x.region)}</button>`).join('')}</div>
      <div class="layer-title">${glassSVG(w, 22)} <b>${esc(w.name)}</b></div>${layersHTML(w)}
      <div class="layer-key">${layerDefs().map(([, n, d]) => `<div><b>${n}</b> — ${esc(d)}</div>`).join('')}</div>`;
    box.querySelectorAll('[data-lw]').forEach(b => b.onclick = e => { e.stopPropagation(); draw(b.dataset.lw); });
  };
  draw(startId);
}

// ---- climate card and charts (data loads lazily) ----
const DOURO_NOTE = `The 4.5 km climate grid mixes the hot valley floor with the cooler hills around it, so it undersells the Douro. Typical July highs down by the river are about 29–31 °C, and the Pinhão weather station hit 47 °C in July 2022.`;
const douroNote = () => TH()?.douroNote || DOURO_NOTE;
function climateCardHTML(w) { return `<div id="climcard" data-w="${w.id}"><p class="muted">${L('Loading climate…', 'กำลังโหลดข้อมูลภูมิอากาศ…')}</p></div>`; }
function fillClimateCard(root) {
  const el = root.querySelector('#climcard'); if (!el) return;
  needClimate().then(C => {
    const w = byId[el.dataset.w], c = C.spots[w.id];
    el.innerHTML = `
      <div class="stat-row">
        <div class="stat"><b>${c.gst} °C</b><span>${L('Warmth', 'ความอุ่น')} · ${warmthClass(c.gst)}</span></div>
        <div class="stat"><b>${c.rain} ${L('mm', 'มม.')}</b><span>${L('Season rain', 'ฝนช่วงปลูก')} · ${rainWord(c.rain)}</span></div>
        <div class="stat"><b>${c.swing} °C</b><span>${L('Day–night', 'ต่างกลางวัน–คืน')} · ${swingWord(c.swing)}</span></div>
      </div>
      <p>${esc(w.climate)}</p>
      <div class="clim-charts">${tempChart(c)}${rainChart(c)}</div>
      <div class="tip" id="ctip">${L('Tap a month.', 'แตะที่เดือนเพื่อดูตัวเลข')}</div>
      ${w.region === 'Douro' ? `<div class="note-box">${douroNote()}</div>` : ''}
      <div class="dial-note">${L('WorldClim 2.1 averages for 1970–2000. Summers today run warmer, often by 1–2 °C.', 'ค่าเฉลี่ยปี 1970–2000 จาก WorldClim 2.1 ฤดูร้อนทุกวันนี้อุ่นกว่านั้น มักราว 1–2 °C')} <a href="#map/${w.id}">${L('Explore the climate map →', 'ดูแผนที่ภูมิอากาศ →')}</a></div>`;
    const tip = el.querySelector('#ctip');
    el.querySelectorAll('[data-m]').forEach(h => {
      const show = () => { const m = +h.dataset.m;
        el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x.dataset.m === h.dataset.m));
        tip.innerHTML = `<b>${MONTH_NAMES()[m]}</b>: ${L(`lows ${c.tmin[m]} °C, highs ${c.tmax[m]} °C, average ${c.tavg[m]} °C · ${c.prec[m]} mm rain`, `ต่ำสุด ${c.tmin[m]} °C สูงสุด ${c.tmax[m]} °C เฉลี่ย ${c.tavg[m]} °C · ฝน ${c.prec[m]} มม.`)}`; };
      h.addEventListener('pointerenter', show); h.addEventListener('click', show);
    });
  }).catch(() => { el.innerHTML = `<p class="muted">${L('Climate data did not load.', 'โหลดข้อมูลภูมิอากาศไม่สำเร็จ')}</p>`; });
}
function monthAxis(x, bw, y) { return MONTH_SHORT().map((m, i) => `<text x="${x(i) + bw / 2}" y="${y}" text-anchor="middle"${isTh() ? ' style="font-size:7.5px"' : ''}>${m}</text>`).join(''); }
function tempChart(c) {
  const Wd = 300, top = 14, Hh = 100, lo = -5, hi = 35, bw = Wd / 12;
  const x = i => i * bw, y = v => top + Hh - (v - lo) / (hi - lo) * Hh, cx = i => x(i) + bw / 2;
  const band = c.tmax.map((v, i) => `${cx(i)},${y(v)}`).join(' ') + ' ' + c.tmin.map((v, i) => `${cx(i)},${y(v)}`).reverse().join(' ');
  const line = c.tavg.map((v, i) => `${i ? 'L' : 'M'}${cx(i)},${y(v)}`).join(' ');
  const grid = [0, 10, 20, 30].map(v => `<line class="grid" x1="0" x2="${Wd}" y1="${y(v)}" y2="${y(v)}"/><text x="-4" y="${y(v) + 3}" text-anchor="end">${v}°</text>`).join('');
  return `<div class="mini"><h4>${L('Temperature by month', 'อุณหภูมิรายเดือน')}</h4><svg viewBox="-22 0 ${Wd + 60} ${top + Hh + 18}" role="img" aria-label="Monthly temperature range">
    <rect class="season" x="${x(3)}" y="${top}" width="${bw * 7}" height="${Hh}"/><text x="${x(3) + 4}" y="${top + 10}" class="season-l">${L('growing season', 'ฤดูปลูก')}</text>
    ${grid}<polygon class="tband" points="${band}"/><path class="tline" d="${line}"/>
    <text x="${cx(11) + 8}" y="${y(c.tmax[11]) + 3}">${L('high', 'สูงสุด')}</text><text x="${cx(11) + 8}" y="${y(c.tavg[11]) + 3}">${L('avg', 'เฉลี่ย')}</text><text x="${cx(11) + 8}" y="${y(c.tmin[11]) + 6}">${L('low', 'ต่ำสุด')}</text>
    ${monthAxis(x, bw, top + Hh + 13)}
    ${MONTH_SHORT().map((_, i) => `<rect class="hit" data-m="${i}" x="${x(i)}" y="0" width="${bw}" height="${top + Hh + 16}"/>`).join('')}
  </svg></div>`;
}
function rainChart(c) {
  const Wd = 300, top = 14, Hh = 70, bw = Wd / 12, max = Math.max(120, ...c.prec), gap = 3;
  const x = i => i * bw, y = v => top + Hh - v / max * Hh;
  const bars = c.prec.map((v, i) => { const h = top + Hh - y(v), r = Math.min(3, h / 2), x0 = x(i) + gap / 2, x1 = x(i) + bw - gap / 2, yt = y(v);
    return h > 0 ? `<path class="rbar" data-m="${i}" d="M${x0},${top + Hh} V${yt + r} Q${x0},${yt} ${x0 + r},${yt} H${x1 - r} Q${x1},${yt} ${x1},${yt + r} V${top + Hh} Z"/>` : ''; }).join('');
  return `<div class="mini"><h4>${L('Rain by month (mm)', 'ฝนรายเดือน (มม.)')}</h4><svg viewBox="-22 0 ${Wd + 60} ${top + Hh + 18}" role="img" aria-label="Monthly rainfall">
    <line class="grid" x1="0" x2="${Wd}" y1="${y(100)}" y2="${y(100)}"/><text x="-4" y="${y(100) + 3}" text-anchor="end">100</text>
    ${bars}<line class="base" x1="0" x2="${Wd}" y1="${top + Hh}" y2="${top + Hh}"/>
    ${monthAxis(x, bw, top + Hh + 13)}
    ${MONTH_SHORT().map((_, i) => `<rect class="hit" data-m="${i}" x="${x(i)}" y="0" width="${bw}" height="${top + Hh + 16}"/>`).join('')}
  </svg></div>`;
}
// Six glasses on the warmth scale, over the climate-class bands.
function fillClimateCompare(root) {
  const el = root.querySelector('#climate-compare'); if (!el) return;
  needClimate().then(C => {
    const lo = 12, hi = 20, Wd = 300, row = 26, top = 18, left = 92;
    const x = v => left + (v - lo) / (hi - lo) * (Wd - left);
    const bands = WARMTH_CLASSES.map(([lim, , col], i) => { const n = warmthName(i);
      const a = Math.max(lo, i ? WARMTH_CLASSES[i - 1][0] : lo), b = Math.min(hi, lim);
      return `<rect x="${x(a)}" y="${top}" width="${x(b) - x(a)}" height="${row * 6}" fill="${col}" opacity=".18"/><text x="${(x(a) + x(b)) / 2}" y="${top - 5}" text-anchor="middle">${n}</text>`;
    }).join('');
    const bars = W.map((w, i) => { const v = C.spots[w.id].gst, yy = top + i * row + 6, x1 = x(v);
      return `<text x="0" y="${yy + 10}" class="rowl">${w.n}. ${esc(w.region)}</text>
        <path class="cbar" d="M${left},${yy} H${x1 - 4} Q${x1},${yy} ${x1},${yy + 4} V${yy + 10} Q${x1},${yy + 14} ${x1 - 4},${yy + 14} H${left} Z"/>
        <text x="${x1 + 4}" y="${yy + 11}">${v}°</text>`; }).join('');
    const ticks = [12, 14, 16, 18, 20].map(v => `<text x="${x(v)}" y="${top + row * 6 + 13}" text-anchor="middle">${v}°</text>`).join('');
    el.innerHTML = `<div class="mini compare"><h4>${L("Growing-season warmth, tonight's six", 'ความอุ่นช่วงฤดูปลูกของไวน์ทั้งหกแก้ว')}</h4>
      <svg viewBox="0 0 ${Wd + 30} ${top + row * 6 + 18}" role="img" aria-label="Growing-season warmth of each glass">${bands}${bars}${ticks}</svg>
      <div class="dial-note">${L('The Douro glasses read low here: the grid mixes the hot valley with the hills. In reality the valley floor is hot.', 'สองแก้วจาก Douro ดูต่ำกว่าความจริง เพราะข้อมูลแบบตารางเอาหุบเขาที่ร้อนไปเฉลี่ยกับเนินเขารอบๆ จริงๆ แล้วพื้นหุบเขาร้อนมาก')}</div></div>`;
  }).catch(() => {});
}

/* ---------- router ---------- */
function route() {
  const [name, arg] = (location.hash.slice(1) || 'map').split('/');
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === name));
  view.classList.toggle('full', name === 'map');
  const r = { map: renderMap, wine: renderWine, learn: renderLearn, coach: renderCoach, quiz: renderQuiz, photos: renderPhotos }[name] || renderMap;
  stopPlay();
  r(arg);
  if (name !== 'map') window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ================= MAP ================= */
let mapEls = null, playTimer = null;

function renderMap(sel) {
  const route = W.map(w => M.pins[w.id]).reduce((d, p, i, a) => {
    if (!i) return `M${p[0]},${p[1]}`;
    const q = a[i - 1], mx = (q[0] + p[0]) / 2, my = (q[1] + p[1]) / 2, dx = p[0] - q[0], dy = p[1] - q[1];
    const cx = mx - dy * .2, cy = my + dx * .2;
    return d + ` Q${cx.toFixed(1)},${cy.toFixed(1)} ${p[0]},${p[1]}`;
  }, '');
  const MAJOR = ['Douro / Duero', 'Garonne', 'Dordogne', 'Gironde', 'Rhine', 'Ahr', 'Tanaro'];
  const rivers = Object.entries(M.rivers).map(([n, d]) =>
    `<path class="river ${n === '_minor' ? 'minor' : MAJOR.includes(n) ? 'major' : ''}" d="${d}"/>`).join('');
  view.innerHTML = `
  <div class="map-wrap" id="mapwrap">
    <svg class="map" id="map" preserveAspectRatio="xMidYMid meet">
      <defs><clipPath id="landclip"><path d="${M.land}"/></clipPath></defs>
      <path class="land" d="${M.land}"/>
      <image id="relief" class="relief" href="layers/relief.jpg" x="0" y="0" width="1000" height="1000" clip-path="url(#landclip)" preserveAspectRatio="none"/>
      <image id="climimg" class="climimg" x="0" y="0" width="1000" height="1000" clip-path="url(#landclip)" preserveAspectRatio="none"/>
      <path class="borders" d="${M.borders}"/>
      <g id="lats">${M.lats.map(l => `<path class="lat" d="${l.d}"/>`).join('')}</g>
      <g id="rivers">${rivers}</g>
      <path class="route" id="route" d="${route}"/>
      <g id="labels"></g>
      <g id="pins"></g>
    </svg>
    <div class="map-tools">
      <button class="chip primary" id="play">${playLabel()}</button>
      <button class="chip" id="layersbtn">${L('Layers', 'ชั้นข้อมูล')}</button>
      <button class="chip" id="fit">${L('Fit all', 'ดูทั้งหมด')}</button>
      <div class="seg" role="group" aria-label="Climate layer">
        <span>${L('Climate', 'ภูมิอากาศ')}</span>${CLIM_MODES.map(([k, n, th]) => `<button data-clim="${k}">${L(n, th)}</button>`).join('')}
      </div>
      <div class="layer-panel" id="layerpanel" hidden>
        ${[['route', 'Meal route', 'เส้นทางมื้อนี้'], ['rivers', 'Rivers', 'แม่น้ำ'], ['terrain', 'Terrain', 'ภูมิประเทศ'], ['places', 'Mountains & seas', 'ภูเขาและทะเล'], ['cities', 'Cities', 'เมือง']]
          .map(([k, n, th]) => `<label><input type="checkbox" data-layer="${k}"> ${L(n, th)}</label>`).join('')}
      </div>
    </div>
    <div class="legend-climate" id="climlegend" hidden></div>
    <div class="readout" id="readout" hidden></div>
    <div class="scale" id="scale"></div>
    <div class="sheet" id="sheet"></div>
  </div>`;
  const svg = view.querySelector('#map');
  mapEls = { svg, wrap: view.querySelector('#mapwrap'), pins: svg.querySelector('#pins'), labels: svg.querySelector('#labels') };
  buildPins();
  setLayers();
  const box = overviewBox();
  setVB(state.mapVB || fitVB(box));
  bindMapGestures();
  view.querySelector('#fit').onclick = () => { stopPlay(); animateVB(fitVB(box)); };
  view.querySelector('#play').onclick = () => playTimer ? stopPlay() : playMeal();
  view.querySelector('#layersbtn').onclick = () => { const p = view.querySelector('#layerpanel'); p.hidden = !p.hidden; };
  view.querySelectorAll('[data-layer]').forEach(b => b.onchange = () => { state.layers[b.dataset.layer] = b.checked; setLayers(); });
  view.querySelectorAll('[data-clim]').forEach(b => b.onclick = () => {
    state.clim = state.clim === b.dataset.clim ? null : b.dataset.clim; hideReadout(); setLayers();
  });
  if (sel && byId[sel]) selectPin(sel, true);
  else if (state.sel) selectPin(state.sel, false);
}

const CLIM_MODES = [['warmth', 'Warmth', 'ความอุ่น'], ['rain', 'Rain', 'ฝน'], ['swing', 'Day–night', 'กลางวัน–คืน']];
const WARMTH_TH = ['เย็นเกินไป', 'เย็น', 'ปานกลาง', 'อุ่น', 'ร้อน'];
const warmthName = i => L(WARMTH_CLASSES[i][1], WARMTH_TH[i]);
const playLabel = () => L('▶ Play the meal', '▶ เล่นมื้ออาหาร');
const WARMTH_CLASSES = [[13, 'Too cool', '#34465f'], [15, 'Cool', '#6da7ec'], [17, 'Intermediate', '#8a8780'], [19, 'Warm', '#e89a8f'], [Infinity, 'Hot', '#c73a39']];
const warmthClass = t => warmthName(WARMTH_CLASSES.findIndex(([lim]) => t < lim));
const CLIM_LEGEND = {
  warmth: () => `<b>${L('Growing-season warmth', 'ความอุ่นช่วงฤดูปลูก')}</b><small>${L('Average temperature, April–October', 'อุณหภูมิเฉลี่ย เมษายน–ตุลาคม')}</small>
    <div class="classbar">${WARMTH_CLASSES.map(([lim, , c], i) => `<span><i style="background:${c}"></i>${warmthName(i).replace('Intermediate', 'Interm.')}<em>${i === 0 ? '<13' : lim === Infinity ? '19+' : `${WARMTH_CLASSES[i - 1][0]}–${lim}`}°</em></span>`).join('')}</div>`,
  rain: () => `<b>${L('Growing-season rain', 'ฝนช่วงฤดูปลูก')}</b><small>${L('Total, April–October', 'รวม เมษายน–ตุลาคม')}</small>
    <div class="grad" style="background:linear-gradient(90deg,#cde2fb,#6da7ec,#256abf,#0d366b)"></div><div class="ends"><span>100 ${L('mm', 'มม.')}</span><span>300</span><span>600</span><span>1000+</span></div>`,
  swing: () => `<b>${L('Summer day–night swing', 'อุณหภูมิกลางวันต่างจากกลางคืนในหน้าร้อน')}</b><small>${L('July–August, daily high minus low', 'กรกฎาคม–สิงหาคม สูงสุดลบต่ำสุดของแต่ละวัน')}</small>
    <div class="grad" style="background:linear-gradient(90deg,#f6d7c4,#eda06f,#d95926,#8a2f0c)"></div><div class="ends"><span>6 °C</span><span>10</span><span>14</span><span>18+</span></div>`,
};

function setLayers() {
  const lay = state.layers, svg = mapEls.svg;
  svg.querySelector('#route').style.display = lay.route ? '' : 'none';
  svg.querySelector('#rivers').style.display = lay.rivers ? '' : 'none';
  svg.querySelector('#relief').style.display = lay.terrain ? '' : 'none';
  const img = svg.querySelector('#climimg');
  if (state.clim) img.setAttribute('href', `layers/${state.clim}.png`);
  img.style.display = state.clim ? '' : 'none';
  const leg = view.querySelector('#climlegend');
  leg.hidden = !state.clim;
  if (state.clim) leg.innerHTML = CLIM_LEGEND[state.clim]() + `<small class="src">${L('Tap the map to read a spot · WorldClim 1970–2000', 'แตะแผนที่เพื่ออ่านค่าจุดนั้น · WorldClim 1970–2000')}</small>`;
  if (state.clim) needClimate();
  view.querySelectorAll('[data-layer]').forEach(b => b.checked = !!lay[b.dataset.layer]);
  view.querySelectorAll('[data-clim]').forEach(b => b.classList.toggle('on', state.clim === b.dataset.clim));
  if (mapEls.vb) drawOverlay();
}

// Climate grid and per-wine normals are ~500 KB, so load them only when first needed.
let climatePromise = null;
function needClimate() {
  if (window.CLIMATE) return Promise.resolve(window.CLIMATE);
  return climatePromise ||= new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'climate-data.js';
    s.onload = () => {
      const C = window.CLIMATE;
      for (const k of ['gst', 'rain', 'swing']) { const b = atob(C[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); C[k] = new Int16Array(u.buffer); }
      res(C);
    };
    s.onerror = rej; document.head.appendChild(s);
  });
}
function climateAtMap(x, y) {
  const C = window.CLIMATE; if (!C || typeof C.gst === 'string') return null;
  const gx = Math.floor(x / C.unit), gy = Math.floor(y / C.unit);
  if (gx < 0 || gy < 0 || gx >= C.q || gy >= C.q) return null;
  const i = gy * C.q + gx; if (C.gst[i] === -32768) return null;
  return { gst: C.gst[i] / 10, rain: C.rain[i], swing: C.swing[i] / 10 };
}
const rainWord = r => r < 300 ? L('dry', 'แห้ง') : r < 500 ? L('moderate', 'ปานกลาง') : L('wet', 'ชื้น');
const swingWord = d => d >= 14 ? L('big', 'มาก') : d >= 10 ? L('moderate', 'ปานกลาง') : L('small', 'น้อย');
function showReadout(html) { const r = view.querySelector('#readout'); if (!r) return; r.innerHTML = html + '<button class="close" aria-label="Close">×</button>'; r.hidden = false; r.querySelector('.close').onclick = hideReadout; }
function hideReadout() { const r = view.querySelector('#readout'); if (r) r.hidden = true; }
function mapTap(x, y) {
  const c = climateAtMap(x, y);
  if (!c) { hideReadout(); return; }
  showReadout(`<div class="ro-title">${L('This spot', 'จุดนี้')}</div>
    <div class="ro-grid">
      <div><b>${c.gst.toFixed(1)} °C</b><span>${L('warmth', 'ความอุ่น')} · ${warmthClass(c.gst)}</span></div>
      <div><b>${c.rain} ${L('mm', 'มม.')}</b><span>${L('season rain', 'ฝนช่วงปลูก')} · ${rainWord(c.rain)}</span></div>
      <div><b>${c.swing.toFixed(1)} °C</b><span>${L('day–night', 'กลางวัน–คืน')} · ${swingWord(c.swing)}</span></div>
    </div>`);
}

function buildPins() {
  mapEls.pins.innerHTML = W.map(w => `
    <g class="pin" data-id="${w.id}" style="color:${w.glass}" tabindex="0" role="button" aria-label="Glass ${w.n}: ${esc(w.name)}">
      <line class="leader" x1="0" y1="0" x2="0" y2="0" stroke="#f3ebe0" stroke-width="1" opacity=".6"/>
      <g class="head"><circle class="halo" r="20"/><circle class="dot" r="12"/><text>${w.n}</text></g>
    </g>`).join('');
  mapEls.pins.querySelectorAll('.pin').forEach(p => {
    const go = e => { e.stopPropagation(); stopPlay(); selectPin(p.dataset.id, true); };
    p.addEventListener('click', go);
    p.addEventListener('keydown', e => { if (e.key === 'Enter') go(e); });
  });
}

// room for the pin labels: Piedmont's runs right, Douro's runs left
function overviewBox() { const [x0, y0, x1, y1] = boxOf(W.map(w => M.pins[w.id]), 60); return [x0 - 20, y0, x1 + 20, y1 + 30]; }
function boxOf(pts, pad) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
}
function aspect() { const r = mapEls.wrap.getBoundingClientRect(); return { cw: r.width || 390, ch: r.height || 600 }; }
function fitVB([x0, y0, x1, y1]) {
  const { cw, ch } = aspect(), a = ch / cw;
  const w = Math.max(x1 - x0, (y1 - y0) / a);
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w };
}
function setVB(vb) {
  vb.w = Math.max(25, Math.min(1300, vb.w));
  vb.cx = Math.max(-100, Math.min(1100, vb.cx)); vb.cy = Math.max(-100, Math.min(1100, vb.cy));
  mapEls.vb = vb; state.mapVB = vb;
  const { cw, ch } = aspect(), h = vb.w * ch / cw;
  mapEls.svg.setAttribute('viewBox', `${vb.cx - vb.w / 2} ${vb.cy - h / 2} ${vb.w} ${h}`);
  drawOverlay();
}
function animateVB(to, ms = 900) {
  const from = { ...mapEls.vb }, t0 = performance.now();
  // zoom in log space so big zooms feel even
  const lw0 = Math.log(from.w), lw1 = Math.log(to.w);
  return new Promise(res => {
    const step = now => {
      if (!mapEls || !mapEls.svg.isConnected) return res();
      let t = Math.min(1, (now - t0) / ms); t = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setVB({ cx: from.cx + (to.cx - from.cx) * t, cy: from.cy + (to.cy - from.cy) * t, w: Math.exp(lw0 + (lw1 - lw0) * t) });
      t < 1 ? requestAnimationFrame(step) : res();
    };
    requestAnimationFrame(step);
  });
}

// Keeps pins and labels a constant size on screen, and fans out the two Douro pins when they overlap.
function drawOverlay() {
  const { cw } = aspect(), s = mapEls.vb.w / cw; // map units per screen px
  const a = M.pins.uivo, b = M.pins.manoella;
  const close = Math.hypot(a[0] - b[0], a[1] - b[1]) / s < 40;
  const off = { uivo: close ? [-16, -14] : [0, 0], manoella: close ? [16, 14] : [0, 0] };
  mapEls.pins.querySelectorAll('.pin').forEach(p => {
    const id = p.dataset.id, [x, y] = M.pins[id], o = off[id] || [0, 0];
    p.setAttribute('transform', `translate(${x},${y})`);
    p.querySelector('.head').setAttribute('transform', `translate(${o[0] * s},${o[1] * s}) scale(${s})`);
    const ln = p.querySelector('.leader');
    ln.setAttribute('x2', o[0] * s); ln.setAttribute('y2', o[1] * s); ln.setAttribute('stroke-width', s);
    ln.style.display = o[0] ? '' : 'none';
    p.classList.toggle('sel', state.sel === id);
  });
  const zoomed = mapEls.vb.w < 300;
  const names = zoomed
    ? Object.fromEntries(W.map(w => [w.id, w.producer.replace(/ \(.*\)/, '')]))
    : { uivo: 'Douro ×2', transistor: 'Rueda', stodden: 'Ahr', vietti: 'Piedmont', fonrazade: 'Saint-Émilion' };
  const lbl = [];
  for (const [id, t] of Object.entries(names)) {
    const [x, y] = M.pins[id], o = off[id] || [0, 0];
    // overview: Douro and Piedmont labels sit under their pins, clear of the screen edge and Saint-Émilion's label
    const side = zoomed ? 'right' : id === 'uivo' || id === 'vietti' ? 'below' : 'right';
    const dx = side === 'below' ? (id === 'uivo' ? 16 : 0) : o[0] + (side === 'left' ? -18 : 18), dy = side === 'below' ? 40 : o[1] + 4;
    const anchor = side === 'left' ? 'end' : side === 'below' ? 'middle' : 'start';
    lbl.push(`<text class="pin-name" x="${x + dx * s}" y="${y + dy * s}" text-anchor="${anchor}" style="font:600 ${12 * s}px var(--sans);fill:#f3ebe0;paint-order:stroke;stroke:#10161c;stroke-width:${3 * s}px">${esc(t)}</text>`);
  }
  const nearPins = ['Bordeaux', 'Turin', 'Bonn', 'Valladolid'];
  if (state.layers.cities) for (const [n, [x, y]] of Object.entries(M.cities)) {
    if (!zoomed && nearPins.includes(n)) continue;
    lbl.push(`<g class="city"><circle cx="${x}" cy="${y}" r="${2 * s}"/><text x="${x + 5 * s}" y="${y - 4 * s}" style="font-size:${10.5 * s}px">${n}</text></g>`);
  }
  for (const l of M.lats) lbl.push(`<text class="lat-label" x="${mapEls.vb.cx - mapEls.vb.w / 2 + 6 * s}" y="${l.label[1] - 4 * s}" style="font-size:${11 * s}px">${l.lat}°N</text>`);
  if (state.layers.rivers) for (const [n, [x, y]] of Object.entries(M.riverLabels)) {
    if (!zoomed && !['Douro / Duero', 'Garonne', 'Dordogne', 'Rhine', 'Loire', 'Ebro', 'Tagus', 'Po', 'Rhône'].includes(n)) continue;
    lbl.push(`<text class="river-label" x="${x}" y="${y}" style="font-size:${11 * s}px">${esc(n)}</text>`);
  }
  const tier = mapEls.vb.w < 260 ? 3 : mapEls.vb.w < 480 ? 2 : 1;
  if (state.layers.places) M.geo.forEach((g, i) => {
    if (g.z > tier) return;
    const fs = (g.t === 'sea' ? 13 : 11) * s;
    lbl.push(`<text class="geo ${g.t}" data-geo="${i}" x="${g.at[0]}" y="${g.at[1]}" text-anchor="middle" style="font-size:${fs}px;stroke-width:${3 * s}px">${esc(geoName(g))}</text>`);
  });
  mapEls.labels.innerHTML = lbl.join('');
  // scale bar: a round number of km close to 90 px
  const kmPerPx = M.kmPerUnit * s, target = kmPerPx * 90;
  const nice = [1, 2, 5, 10, 20, 50, 100, 200, 500].reduce((b, v) => Math.abs(v - target) < Math.abs(b - target) ? v : b, 1);
  view.querySelector('#scale').innerHTML = `${nice} km<i style="width:${nice / kmPerPx}px;margin-left:auto"></i>`;
}

function bindMapGestures() {
  const wrap = mapEls.wrap, pts = new Map();
  let last = null, moved = 0;
  const toMap = (px, py) => {
    const r = wrap.getBoundingClientRect(), { cw, ch } = aspect(), vb = mapEls.vb, s = vb.w / cw;
    return [vb.cx + (px - r.left - cw / 2) * s, vb.cy + (py - r.top - ch / 2) * s];
  };
  const snapshot = () => {
    const a = [...pts.values()];
    if (a.length === 1) return { x: a[0].x, y: a[0].y, d: 0 };
    return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) };
  };
  wrap.addEventListener('pointerdown', e => {
    if (e.target.closest('.sheet, .map-tools, .pin, .readout, .legend-climate')) return;
    wrap.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = snapshot(); moved = 0; stopPlay();
  });
  wrap.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = snapshot(), vb = { ...mapEls.vb }, { cw } = aspect();
    if (now.d && last.d) { // pinch around the midpoint
      const k = last.d / now.d, [mx, my] = toMap(now.x, now.y);
      vb.w *= k; vb.cx = mx + (vb.cx - mx) * k; vb.cy = my + (vb.cy - my) * k;
    }
    const s = vb.w / cw;
    vb.cx -= (now.x - last.x) * s; vb.cy -= (now.y - last.y) * s;
    moved += Math.abs(now.x - last.x) + Math.abs(now.y - last.y);
    setVB(vb); last = now;
  });
  const up = e => {
    pts.delete(e.pointerId); last = pts.size ? snapshot() : null;
    if (pts.size || moved >= 6 || e.target.closest('.sheet, .map-tools, .pin, .readout, .legend-climate')) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY); // pointer capture retargets the event to the wrapper
    const geo = hit && hit.closest('[data-geo]');
    if (geo) { const g = M.geo[+geo.dataset.geo]; closeSheet(); showReadout(`<div class="ro-title">${esc(geoName(g))}</div><p>${esc(geoNote(g))}</p>`); return; }
    view.querySelector('#layerpanel').hidden = true;
    if (state.clim) { closeSheet(); const [x, y] = toMap(e.clientX, e.clientY); mapTap(x, y); return; }
    hideReadout(); closeSheet();
  };
  wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
  wrap.addEventListener('wheel', e => {
    e.preventDefault(); stopPlay();
    const k = Math.exp(e.deltaY * .0015), [mx, my] = toMap(e.clientX, e.clientY), vb = { ...mapEls.vb };
    vb.w *= k; vb.cx = mx + (vb.cx - mx) * k; vb.cy = my + (vb.cy - my) * k; setVB(vb);
  }, { passive: false });
  window.onresize = () => mapEls && mapEls.svg.isConnected && setVB(mapEls.vb);
}

function selectPin(id, zoom) {
  state.sel = id; const w = byId[id];
  const sheet = view.querySelector('#sheet');
  const prev = W[w.n - 2], next = W[w.n];
  sheet.innerHTML = `
    <div class="row">
      ${glassSVG(w, 40)}
      <div style="flex:1;min-width:0">
        <div class="meta">${L(`Glass ${w.n} of 6`, `แก้วที่ ${w.n} จาก 6`)} · ${esc(w.region)}, ${esc(w.country)}</div>
        <h3>${esc(w.name)} <span class="muted" style="font-size:.85rem">${w.vintage}</span></h3>
        <div class="meta">${esc(w.grapes)}</div>
        <div class="course">${L('with', 'คู่กับ')} ${esc(w.course)}</div>
      </div>
      <button class="close" aria-label="Close">×</button>
    </div>
    <div class="remember">${esc(w.remember)}</div>
    <div class="sheet-clim" id="sheetclim"></div>
    <div class="actions">
      <button class="btn ghost" data-go="${prev ? prev.id : ''}" ${prev ? '' : 'disabled'} aria-label="Previous glass">‹</button>
      <a class="btn gold" href="#wine/${id}">${L('Open the lesson', 'เปิดบทเรียน')}</a>
      <a class="btn" href="#coach/${id}">${L('Taste it', 'ลองชิม')}</a>
      <button class="btn ghost" data-go="${next ? next.id : ''}" ${next ? '' : 'disabled'} aria-label="Next glass">›</button>
    </div>`;
  sheet.classList.add('open');
  hideReadout();
  sheet.querySelector('.close').onclick = closeSheet;
  needClimate().then(C => {
    const c = C.spots[id], el = sheet.querySelector('#sheetclim');
    if (el && state.sel === id) el.innerHTML = `<span><b>${c.gst} °C</b> ${warmthClass(c.gst).toLowerCase()}</span><span><b>${c.rain} ${L('mm', 'มม.')}</b> ${L('season rain', 'ฝนช่วงปลูก')}</span><span><b>${c.swing} °C</b> ${L('day–night', 'กลางวัน–คืน')}</span>`;
  }).catch(() => {});
  sheet.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { stopPlay(); b.dataset.go && selectPin(b.dataset.go, true); });
  drawOverlay();
  if (zoom) {
    const [x, y] = M.pins[id], { cw, ch } = aspect();
    const w0 = id === 'uivo' || id === 'manoella' ? 120 : 240;
    animateVB({ cx: x, cy: y + w0 * (ch / cw) * .18, w: w0 }); // nudge up so the sheet doesn't cover the pin
  }
}
function closeSheet() { state.sel = null; const s = view.querySelector('#sheet'); s && s.classList.remove('open'); mapEls && drawOverlay(); }

async function playMeal() {
  const btn = view.querySelector('#play'); btn.textContent = L('■ Stop', '■ หยุด');
  state.layers.route = true; setLayers();
  const token = playTimer = {};
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (const w of W) {
    if (playTimer !== token) return;
    selectPin(w.id, true);
    await wait(3600);
  }
  if (playTimer !== token) return;
  closeSheet();
  await animateVB(fitVB(overviewBox()));
  stopPlay();
}
function stopPlay() {
  playTimer = null;
  const b = document.getElementById('play'); if (b) b.textContent = playLabel();
}

/* ================= WINE ================= */
function renderWine(id) {
  const w = byId[id] || W[0];
  const prev = W[w.n - 2], next = W[w.n];
  // turn the card text into tappable phrases
  let menu = esc(w.menu);
  w.decode.forEach(([ph], i) => {
    const re = new RegExp(esc(ph).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    menu = menu.replace(re, m => `<span class="ph" data-i="${i}">${m}</span>`);
  });
  view.innerHTML = `
    <div class="wine-picker">${W.map(x => `<a href="#wine/${x.id}" class="${x.id === w.id ? 'on' : ''}">${numBadge(x)}${esc(x.region)}</a>`).join('')}</div>
    <div class="hero">
      ${glassSVG(w, 70)}
      <div>
        <div class="kicker">${L('Glass', 'แก้วที่')} ${w.n} · ${esc(w.style)}</div>
        <h1>${esc(w.name)}</h1>
        <div class="sub">${esc(w.producer)} · ${w.vintage}</div>
      </div>
    </div>
    <dl class="facts">
      <div><dt>${L('Grape', 'องุ่น')}</dt><dd>${esc(w.grapes)}</dd></div>
      <div><dt>${L('Where', 'แหล่งผลิต')}</dt><dd>${esc(w.region)}, ${esc(w.country)}<br><span class="muted">${esc(w.sub)}</span></dd></div>
      <div><dt>${L('Style', 'สไตล์')}</dt><dd>${esc(w.style)}</dd></div>
      <div><dt>${L('Alcohol', 'แอลกอฮอล์')}</dt><dd>~${w.abv}%</dd></div>
      <div class="wide"><dt>${L('Paired with', 'จับคู่กับ')}</dt><dd>${esc(w.course)}<br><span class="muted">${esc(w.dish)}</span></dd></div>
    </dl>
    ${stripHTML(w.id)}

    <h2>${L('What shapes this glass', 'อะไรทำให้แก้วนี้เป็นแบบนี้')}</h2>
    <div class="card">${layersHTML(w)}<div class="dial-note">${L('Top to bottom: grape → climate & region → maker → vineyard & year.', 'จากบนลงล่าง: องุ่น → ภูมิอากาศและแหล่ง → ผู้ผลิต → แปลงปลูกและปี')} <a href="#learn">${L('How the layers work', 'ชั้นเหล่านี้ทำงานอย่างไร')}</a></div></div>

    <h2>${L('Climate', 'ภูมิอากาศ')}</h2>
    <div class="card">${climateCardHTML(w)}</div>

    <h2>${L('Structure', 'โครงสร้าง')}</h2>
    <div class="card">${dialsHTML(w.s)}<div class="dial-note">${L('0–5, my read of the style.', 'สเกล 0–5 ประเมินจากสไตล์ของไวน์')} ${w.bubbles ? L('Plus bubbles.', 'และมีฟอง') : ''}</div></div>

    <h2>${L('Reading the card', 'อ่านการ์ดไวน์')}</h2>
    <div class="card">
      ${isTh() ? '<p class="muted" style="margin-top:0">การ์ดของร้านเป็นภาษาอังกฤษ แตะวลีที่ขีดเส้นใต้เพื่ออ่านคำอธิบายภาษาไทย</p>' : ''}
      <div class="menu-text" lang="en">${menu}</div>
      <div class="decode-out" id="decode">${L('Tap an underlined phrase to hear what the sommelier means.', 'แตะวลีที่ขีดเส้นใต้เพื่อดูว่าซอมเมอลิเยร์หมายถึงอะไร')}</div>
    </div>

    <h2>${L('Aromas', 'กลิ่น')}</h2>
    <div class="card">
      <div class="aromas">${w.aromas.map(([a, t]) => `<span class="aroma ${t}">${esc(aromaName(a))}<small>${esc(tierName(t))}</small></span>`).join('')}</div>
      <div class="dial-note">${L('Solid = from the grape · dashed = from winemaking · dotted = from age.', 'เส้นทึบ = จากองุ่น · เส้นประ = จากการทำไวน์ · จุดไข่ปลา = จากการบ่ม')} <a href="#learn">${L('Why tiers matter', 'ทำไมระดับของกลิ่นถึงสำคัญ')}</a></div>
    </div>

    <h2>${L('The place', 'แหล่งปลูก')}</h2>
    <div class="card"><p>${w.place}</p><p><a href="#map/${w.id}">${L('See it on the map →', 'ดูบนแผนที่ →')}</a></p></div>

    <h2>${L("How it's made", 'วิธีทำ')}</h2>
    <div class="card"><p>${w.making}</p></div>

    ${w.extra ? `<h2>${esc(w.extra.title)}</h2><div class="card lesson-like">${w.extra.html}</div>` : ''}

    <h2>${L('Why this dish', 'ทำไมถึงคู่กับจานนี้')}</h2>
    <div class="card"><p class="muted" style="margin-top:0">${esc(w.course)} · ${esc(w.dish)}</p><p>${w.pairing}</p></div>

    <h2>${L('Say it like a somm', 'พูดแบบซอมเมอลิเยร์')}</h2>
    <div class="somm">${esc(w.somm)}</div>
    <div class="remember" style="margin-top:16px">★ <span>${esc(w.remember)}</span></div>

    <div class="pager">
      ${prev ? `<a class="btn" href="#wine/${prev.id}">‹ ${prev.n}. ${esc(prev.region)}</a>` : '<span></span>'}
      <a class="btn gold" href="#coach/${w.id}">${L('Taste it', 'ลองชิม')}</a>
      ${next ? `<a class="btn" href="#wine/${next.id}">${next.n}. ${esc(next.region)} ›</a>` : `<a class="btn" href="#quiz">${L('Quiz ›', 'ควิซ ›')}</a>`}
    </div>`;
  fillClimateCard(view);
  const out = view.querySelector('#decode');
  view.querySelectorAll('.ph').forEach(el => el.onclick = () => {
    view.querySelectorAll('.ph').forEach(x => x.classList.toggle('on', x === el));
    const [ph, meaning] = w.decode[+el.dataset.i];
    out.innerHTML = `<b>"${esc(ph)}"</b> — ${esc(meaning)}`;
  });
  document.querySelector('.tabs a[data-tab=wine]').href = `#wine/${w.id}`;
}

/* ================= LEARN ================= */
const GLOSSARY = [
  ['Acidity', 'The sour, mouth-watering element. Keeps wine fresh and makes it work with food.'],
  ['Appellation (DOC, DOCG, AOP)', 'A legally defined area with rules on grapes, yields and ageing. DOCG is Italy\'s top tier.'],
  ['Body', 'How heavy the wine feels. Driven by alcohol, sugar and extract.'],
  ['Field blend', 'Many varieties planted together and fermented together.'],
  ['Finish', 'How long flavour lasts after swallowing.'],
  ['Foudre', 'A very large wooden cask. Adds texture, little oak flavour.'],
  ['Fortified', 'Spirit added to wine. In Port it stops fermentation and keeps sugar.'],
  ['Lees', 'Spent yeast. Ageing "on lees" adds creaminess and texture.'],
  ['Méthode ancestrale', 'The original sparkling method: bottled mid-fermentation. Pét-nat is a modern name for it.'],
  ['Minerality', 'A loose word for stony, salty or flinty sensations.'],
  ['Old vines (vinhas velhas, viñas viejas)', 'Older vines give fewer grapes with more concentrated flavour. No legal age in most places.'],
  ['Oxidative', 'Aged with deliberate air contact, which gives nutty, caramel and dried-fruit flavours (tawny Port).'],
  ['Right Bank / Left Bank', 'Bordeaux halves: Merlot on the right, Cabernet Sauvignon on the left.'],
  ['Tannin', 'Drying, grippy compounds from grape skins, seeds and oak.'],
  ['Terroir', 'Everything about a place (soil, slope, climate) that shows up in the wine.'],
  ['Tertiary', 'Aromas from age: nuts, leather, dried fruit, mushroom.'],
];

function renderLearn() {
  view.innerHTML = `
    <h1>${L('Think like a sommelier', 'คิดแบบซอมเมอลิเยร์')}</h1>
    <p class="lead">${L("Six ideas that explain tonight's six glasses. Tap a heading to open it.", 'หกแนวคิดที่อธิบายไวน์ทั้งหกแก้วของมื้อนี้ แตะหัวข้อเพื่อเปิดอ่าน')}</p>
    ${lessons().map((l, i) => `
      <div class="card lesson" data-l="${l.id}">
        <h3><span class="idx">${i + 1}</span>${esc(l.title)}</h3>
        <div class="body">${l.body}<div class="try">${L('Try it:', 'ลองดู:')} ${esc(l.try)}</div></div>
      </div>`).join('')}

    <h2>${L('The arc of the meal', 'จังหวะของมื้ออาหาร')}</h2>
    <p class="muted">${L('Each chart is one dial across the six glasses, in the order served. Tap a bar.', 'แต่ละกราฟคือหนึ่งมิติของรสชาติ ไล่ตามลำดับที่เสิร์ฟทั้งหกแก้ว แตะที่แท่งเพื่อดูค่า')}</p>
    <div class="card">
      <div class="multiples">${DIALS.map(miniChart).join('')}</div>
      <div class="tip" id="tip">&nbsp;</div>
      <details><summary>${L('Show as a table', 'ดูเป็นตาราง')}</summary>
        <table class="data"><tr><th>${L('Glass', 'แก้ว')}</th>${DIALS.map(d => `<th>${isTh() ? dialName(d) : d.slice(0, 4) + '.'}</th>`).join('')}</tr>
        ${W.map(w => `<tr><td>${w.n}. ${esc(w.region)}</td>${DIALS.map(d => `<td>${w.s[d]}</td>`).join('')}</tr>`).join('')}</table>
      </details>
    </div>

    <h2>${L('Grape cheat sheet', 'สรุปองุ่นแบบจำง่าย')}</h2>
    <div class="card">
      ${W.map(w => `<p>${numBadge(w)} <b>${esc(w.remember)}</b></p>`).join('')}
    </div>

    <h2>${L('Glossary', 'อภิธานศัพท์')}</h2>
    <dl class="card gloss">${(TH()?.glossary || GLOSSARY).map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>
  `;
  view.querySelectorAll('.lesson h3').forEach(h => h.onclick = () => h.parentElement.classList.toggle('open'));
  bindLayersDemo(view, 'uivo');
  fillClimateCompare(view);
  view.querySelector('.lesson').classList.add('open');
  const tip = view.querySelector('#tip');
  view.querySelectorAll('.mini .hit').forEach(h => {
    const show = () => {
      const w = byId[h.dataset.w], d = h.dataset.d;
      view.querySelectorAll('.mini .bar').forEach(b => b.classList.toggle('hl', b.dataset.w === w.id));
      tip.innerHTML = `${numBadge(w)} <b>${esc(w.region)}</b> · ${esc(w.name)}: ${dialName(d)} ${w.s[d]}/5 (${dialWord(w.s[d])})`;
    };
    h.addEventListener('pointerenter', show); h.addEventListener('click', show);
  });
}

function miniChart(dial) {
  const bw = 18, gap = 6, H = 60, top = 8;
  const bars = W.map((w, i) => {
    const v = w.s[dial], h = (v / 5) * H, x = 6 + i * (bw + gap), y = top + H - h;
    // 4px rounded top, square base: path with arcs only on the data end
    const r = Math.min(4, h / 2);
    const d = h > 0 ? `M${x},${top + H} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${top + H} Z` : '';
    return `<path class="bar" data-w="${w.id}" d="${d}"/>
      <text x="${x + bw / 2}" y="${top + H + 13}" text-anchor="middle">${w.n}</text>
      <rect class="hit" data-w="${w.id}" data-d="${dial}" x="${x - gap / 2}" y="0" width="${bw + gap}" height="${top + H + 16}"/>`;
  }).join('');
  return `<div class="mini"><h4>${dialName(dial)}</h4>
    <svg viewBox="0 0 150 86" role="img" aria-label="${dial} by glass">
      <line class="grid" x1="0" x2="150" y1="${top}" y2="${top}"/>
      <text x="150" y="${top - 2}" text-anchor="end">5</text>
      ${bars}
      <line class="base" x1="0" x2="150" y1="${top + H}" y2="${top + H}"/>
    </svg></div>`;
}

/* ================= COACH ================= */
const COLOURS = [['Pale lemon', '#efe6a8'], ['Gold', '#dcb64e'], ['Pink-red', '#d9827f'], ['Pale ruby', '#b8434a'], ['Garnet', '#8f3036'], ['Deep ruby', '#5e1428'], ['Tawny', '#a8622c']];
const TRUE_COLOUR = { uivo: 'Pink-red', transistor: 'Pale lemon', stodden: 'Pale ruby', vietti: 'Garnet', fonrazade: 'Deep ruby', manoella: 'Tawny' };
const COLOUR_WHY = {
  uivo: 'Red and white grapes fermented together, with only brief skin contact, so it lands between rosé and light red.',
  transistor: 'Verdejo is pale lemon, often with a green tinge when young.',
  stodden: 'Pinot Noir has thin skins: pale, see-through ruby.',
  vietti: 'Nebbiolo has little pigment and turns orange at the rim early. It looks lighter than it tastes.',
  fonrazade: 'Merlot from a warm year: deep, near-opaque ruby. Some purple at the rim means it is still young.',
  manoella: 'Years of slow oxygen in cask turn red Port amber-brown. That is where "tawny" comes from.',
};
const HOW_TO_TASTE = [
  ['Hold it by the stem', "Your hand doesn't warm the wine, and the bowl stays clean so you can see the colour. Holding the bowl at dinner isn't a crime."],
  ['Look', 'Tilt the glass over something white. How deep is the colour? What shade is the rim?'],
  ['Swirl', "Keep the base on the table and draw small circles if you're nervous. It pulls aromas out of the wine. A small pour like tonight's 80 ml is ideal."],
  ['Smell', 'Put your nose right in and take short sniffs. Smell once before swirling and once after.'],
  ['Sip and move it', "Take a normal mouthful, not a gulp. Let it reach your tongue, sides and gums for three to five seconds. No need to swish hard."],
  ['Pull in a little air', "With the wine still in your mouth, draw air in through slightly pursed lips. Most of 'flavour' is smell travelling up the back of your throat, and air carries it there. Do it quietly at dinner; loud slurping is for tasting rooms."],
  ['Swallow, breathe out through your nose', 'A lot of flavour arrives here. Count how many seconds it lasts: that is the finish. 8+ seconds is long.'],
  ['Check the pairing', 'Wine alone, then a bite, then the wine again. Better, worse, or just different?'],
];
const STEP_TIPS = [
  'Tilt the glass over the white tablecloth. Is it see-through or opaque? Check the rim: purple means young, orange or brick means older.',
  'Swirl, then take short sniffs. Name a fruit first, then ask: anything from winemaking (bread, cream, vanilla)? Anything from age (nuts, leather)?',
  'Take a decent sip and move it around. Wait for your mouth to water (acid), feel your gums (tannin), notice the weight (body) and warmth (alcohol).',
];
const DIAL_HINTS = { acidity: 'How much does your mouth water?', tannin: 'Do your gums feel dry, like strong tea?', body: 'Skim milk → whole milk → cream', sweetness: 'Real sugar on the tongue tip, not fruit smell', alcohol: 'Warmth at the back of the throat' };
const colourName = n => TH()?.colours?.[n] || n;
function coachState() { try { return JSON.parse(localStorage.getItem('khaan-coach')) || {}; } catch { return {}; } }
function saveCoach(all) { localStorage.setItem('khaan-coach', JSON.stringify(all)); }

function renderCoach(id) {
  const w = byId[id] || byId[location.hash.split('/')[1]] || W[0];
  const all = coachState(), st = all[w.id] || (all[w.id] = { step: 0, colour: null, aromas: [], s: { acidity: 3, tannin: 2, body: 3, sweetness: 0, alcohol: 3 } });
  const save = () => saveCoach(all);
  const steps = [L('Look', 'ดู'), L('Smell', 'ดม'), L('Taste', 'ชิม'), L('Compare', 'เทียบ')];
  const tips = TH()?.stepTips || STEP_TIPS;
  let body = '';
  if (st.step === 0) {
    body = `<h2>1 · ${steps[0]}</h2><div class="tip-box">${tips[0]}</div>
      <div class="swatches">${COLOURS.map(([n, c]) => `<button class="swatch ${st.colour === n ? 'on' : ''}" data-c="${n}"><i style="background:${c}"></i>${esc(colourName(n))}</button>`).join('')}</div>`;
  } else if (st.step === 1) {
    body = `<h2>2 · ${steps[1]}</h2><div class="tip-box">${tips[1]}</div>
      ${Object.entries(window.AROMAS).map(([g, list]) => `<div class="pick-group"><h4>${esc(aromaGroup(g))}</h4>${list.map(a => `<button class="pick ${st.aromas.includes(a) ? 'on' : ''}" data-a="${esc(a)}">${esc(aromaName(a))}</button>`).join('')}</div>`).join('')}`;
  } else if (st.step === 2) {
    const hints = TH()?.dialHints || DIAL_HINTS;
    body = `<h2>3 · ${steps[2]}</h2><div class="tip-box">${tips[2]}</div>
      ${DIALS.map(d => `<div class="slider"><label>${dialName(d)} <span id="v-${d}">${dialWord(st.s[d])}</span></label>
        <small>${hints[d]}</small><input type="range" min="0" max="5" step="1" value="${st.s[d]}" data-d="${d}"></div>`).join('')}`;
  } else {
    const ref = w.aromas.map(a => a[0]);
    const hits = st.aromas.filter(a => ref.includes(a));
    const colourOk = st.colour === TRUE_COLOUR[w.id];
    const off = DIALS.reduce((n, d) => n + Math.abs(st.s[d] - w.s[d]), 0);
    const close = DIALS.filter(d => Math.abs(st.s[d] - w.s[d]) <= 1).length;
    const pts = (colourOk ? 1 : 0) + hits.length + close;
    const max = 1 + ref.length + 5;
    const verdict = pts / max > .7 ? L('Sommelier in the making.', 'แววซอมเมอลิเยร์มาแล้ว')
      : pts / max > .45 ? L('Good palate. The misses are where to focus next glass.', 'ลิ้นดีทีเดียว จุดที่พลาดคือสิ่งที่ควรโฟกัสในแก้วถัดไป')
      : L('Everyone starts here. Notice the dials you were furthest off.', 'ทุกคนเริ่มจากตรงนี้ ลองสังเกตมิติที่คุณเดาห่างที่สุด');
    body = `<h2>4 · ${steps[3]}</h2>
      <div class="card"><div class="score">${pts} / ${max}</div><p>${verdict}</p></div>
      <h3>${L('Colour', 'สี')}</h3><div class="card"><p>${L('You said', 'คุณตอบ')} <b>${esc(st.colour ? colourName(st.colour) : '—')}</b>${L(', the usual call is', ' ส่วนคำตอบทั่วไปคือ')} <b>${esc(colourName(TRUE_COLOUR[w.id]))}</b> ${colourOk ? '✓' : ''}</p><p>${TH()?.colourWhy?.[w.id] || COLOUR_WHY[w.id]}</p></div>
      <h3>${L('Aromas', 'กลิ่น')}</h3><div class="card">
        <div class="key"><span><i style="border:1px solid #6cc070;background:#6cc0701f"></i>${L('you got it', 'คุณได้กลิ่นนี้')}</span><span><i style="border:1px dashed #a3383f"></i>${L('on the card, you missed', 'อยู่บนการ์ด แต่คุณพลาด')}</span><span><i style="border:1px solid #998b80;opacity:.6"></i>${L('yours, not on the card', 'ของคุณเอง ไม่มีบนการ์ด')}</span></div>
        ${ref.map(a => `<span class="pick ${st.aromas.includes(a) ? 'hit' : 'miss'}">${esc(aromaName(a))}</span>`).join('')}
        ${st.aromas.filter(a => !ref.includes(a)).map(a => `<span class="pick extra">${esc(aromaName(a))}</span>`).join('')}
        <p class="dial-note">${L("Extras aren't wrong. Your nose might be right and the card brief. Note them.", 'กลิ่นที่เกินมาไม่ได้ผิด จมูกคุณอาจถูกแต่การ์ดเขียนไว้สั้น จดไว้ก่อน')}</p></div>
      <h3>${L('Structure', 'โครงสร้าง')}</h3><div class="card">${dialsHTML(w.s, st.s)}
        <div class="key"><span><i style="background:#c9a46a"></i>${L("sommelier's read", 'ซอมเมอลิเยร์ประเมิน')}</span><span><i style="background:#f3ebe0;width:3px"></i>${L('your guess', 'ที่คุณเดา')}</span></div>
        <p class="dial-note">${L(`Total distance ${off} (0 is perfect).`, `ห่างรวม ${off} (0 คือตรงเป๊ะ)`)} ${DIALS.filter(d => Math.abs(st.s[d] - w.s[d]) >= 2).map(d => L(`Recheck ${d}.`, `ลองชิม${dialName(d)}อีกครั้ง`)).join(' ')}</p></div>`;
  }
  const nextW = W[w.n];
  view.innerHTML = `
    <div class="wine-picker">${W.map(x => `<a href="#coach/${x.id}" class="${x.id === w.id ? 'on' : ''}">${numBadge(x)}${esc(x.region)}</a>`).join('')}</div>
    <div class="hero">${glassSVG(w, 46)}<div><div class="kicker">${L('Tasting coach · glass', 'โค้ชการชิม · แก้วที่')} ${w.n}</div><h1 style="font-size:1.5rem">${esc(w.name)}</h1></div></div>
    <details class="card howto" ${localStorage.getItem('khaan-howto-seen') ? '' : 'open'}>
      <summary>${L('How to taste: holding, sipping, breathing', 'วิธีชิม: การถือแก้ว จิบ และหายใจ')}</summary>
      <ol>${(TH()?.howToTaste || HOW_TO_TASTE).map(([t, d]) => `<li><b>${t}.</b> ${d}</li>`).join('')}</ol>
    </details>
    <div class="steps">${steps.map((s, i) => `<span class="${i <= st.step ? 'on' : ''}" title="${s}"></span>`).join('')}</div>
    ${body}
    <div class="pager">
      ${st.step > 0 ? `<button class="btn" id="back">‹ ${L('Back', 'ย้อนกลับ')}</button>` : '<span></span>'}
      ${st.step < 3 ? `<button class="btn gold" id="fwd">${st.step === 2 ? L('Reveal', 'เฉลย') : L('Next', 'ถัดไป')} ›</button>`
        : `<button class="btn" id="redo">${L('Start again', 'เริ่มใหม่')}</button>${nextW ? `<a class="btn gold" href="#coach/${nextW.id}">${L('Glass', 'แก้วที่')} ${nextW.n} ›</a>` : `<a class="btn gold" href="#quiz">${L('Quiz ›', 'ควิซ ›')}</a>`}`}
    </div>`;
  view.querySelectorAll('.swatch').forEach(b => b.onclick = () => { st.colour = b.dataset.c; save(); renderCoach(w.id); });
  view.querySelectorAll('.pick[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a; st.aromas = st.aromas.includes(a) ? st.aromas.filter(x => x !== a) : [...st.aromas, a];
    b.classList.toggle('on'); save();
  });
  view.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => {
    st.s[r.dataset.d] = +r.value; view.querySelector('#v-' + r.dataset.d).textContent = dialWord(+r.value); save();
  });
  view.querySelector('.howto').addEventListener('toggle', e => { if (!e.target.open) localStorage.setItem('khaan-howto-seen', '1'); });
  const go = d => { st.step = Math.max(0, Math.min(3, st.step + d)); save(); renderCoach(w.id); window.scrollTo(0, 0); };
  const f = view.querySelector('#fwd'); f && (f.onclick = () => go(1));
  const b = view.querySelector('#back'); b && (b.onclick = () => go(-1));
  const r = view.querySelector('#redo'); r && (r.onclick = () => { delete all[w.id]; save(); renderCoach(w.id); });
}

/* ================= QUIZ ================= */
let quiz = null;
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function newQuiz() {
  quiz = { qs: shuffle(window.QUIZ.map((_, i) => i)).slice(0, 10).map(k => ({ k, order: shuffle([0, 1, 2, 3]) })), i: 0, score: 0, picked: null };
}
function renderQuiz() {
  if (!quiz) newQuiz();
  const best = +localStorage.getItem('khaan-quiz-best') || 0;
  if (quiz.i >= quiz.qs.length) {
    if (quiz.score > best) localStorage.setItem('khaan-quiz-best', quiz.score);
    view.innerHTML = `<h1>${L('Done', 'จบแล้ว')}</h1><div class="card"><div class="score">${quiz.score} / ${quiz.qs.length}</div>
      <p>${quiz.score >= 9 ? L('You could talk the somm through this list.', 'คุณคุยเรื่องไวน์ลิสต์นี้กับซอมเมอลิเยร์ได้สบาย') : quiz.score >= 6 ? L('Solid. Revisit the lessons for the ones you missed.', 'ดีมาก ลองกลับไปอ่านบทเรียนของข้อที่พลาด') : L('Read through each glass, then try again.', 'อ่านทีละแก้วอีกรอบ แล้วลองใหม่')}</p>
      <p class="muted">${L('Best', 'ดีที่สุด')}: ${Math.max(best, quiz.score)} / ${quiz.qs.length}</p></div>
      <div class="pager"><a class="btn" href="#learn">${L('Lessons', 'บทเรียน')}</a><button class="btn gold" id="again">${L('Another round', 'เล่นอีกรอบ')}</button></div>`;
    view.querySelector('#again').onclick = () => { newQuiz(); renderQuiz(); };
    return;
  }
  const q = { ...quizItems()[quiz.qs[quiz.i].k], order: quiz.qs[quiz.i].order }, answered = quiz.picked != null;
  view.innerHTML = `
    <div class="progress">${L(`Question ${quiz.i + 1} of ${quiz.qs.length} · score ${quiz.score}`, `ข้อ ${quiz.i + 1} จาก ${quiz.qs.length} · คะแนน ${quiz.score}`)}${best ? L(` · best ${best}`, ` · ดีที่สุด ${best}`) : ''}</div>
    <div class="q">${esc(q.q)}</div>
    <div class="answers">${q.order.map(i => {
      const cls = !answered ? '' : i === q.c ? 'right' : i === quiz.picked ? 'wrong' : '';
      return `<button class="answer ${cls}" data-i="${i}" ${answered ? 'disabled' : ''}>${esc(q.a[i])}</button>`;
    }).join('')}</div>
    ${answered ? `<div class="why card">${quiz.picked === q.c ? '✓ ' : '✗ '}${esc(q.why)}</div>
      <div class="pager"><span></span><button class="btn gold" id="nextq">${quiz.i + 1 < quiz.qs.length ? L('Next ›', 'ข้อถัดไป ›') : L('Finish', 'ดูผล')}</button></div>` : ''}`;
  view.querySelectorAll('.answer').forEach(b => b.onclick = () => {
    quiz.picked = +b.dataset.i; if (quiz.picked === q.c) quiz.score++; renderQuiz();
  });
  const n = view.querySelector('#nextq'); n && (n.onclick = () => { quiz.i++; quiz.picked = null; renderQuiz(); window.scrollTo(0, 0); });
}

/* ================= PHOTOS ================= */
function renderPhotos() {
  const slots = SLOTS;
  view.innerHTML = `
    <h1>${L('Photos', 'รูปภาพ')}</h1>
    <p class="lead">${state.static ? L('Photos from the night, sorted by glass.', 'รูปจากคืนนั้น แยกตามแก้ว') : L("Add photos as the night goes. Pick which glass they belong to and they show up on that wine's page.", 'เพิ่มรูประหว่างมื้อได้เลย เลือกว่าเป็นของแก้วไหน แล้วรูปจะไปขึ้นในหน้าไวน์นั้น')}</p>
    ${slots.map(s => `<h2>${esc(slotName(s))}</h2>${photosFor(s).length ? `<div class="grid">${photosFor(s).map(p => `<img src="photos/${p.id}.jpg" data-photo="${p.id}" alt="${esc(p.caption || '')}" loading="lazy">`).join('')}</div>` : ''}
      <div style="margin-top:8px"><button class="btn" data-upload="${s}">+ ${L('Add to', 'เพิ่มใน')} ${esc(slotName(s))}</button> <span class="upload-status" data-status="${s}"></span></div>`).join('')}`;
}

// On the homelab the Bun server answers api/photos and takes uploads. As a static site
// (GitHub Pages) that 404s, so read the published photos.json and hide the upload buttons.
async function loadPhotos() {
  try {
    const r = await fetch('api/photos');
    if (!r.ok) throw new Error(r.status);
    state.photos = await r.json(); state.static = false;
  } catch {
    state.static = true;
    try { state.photos = await (await fetch('photos.json')).json(); } catch { state.photos = []; }
  }
  document.body.classList.toggle('static', state.static);
}

let uploadSlot = 'evening';
const fileInput = document.getElementById('file');
document.addEventListener('click', e => {
  const up = e.target.closest('[data-upload]');
  if (up) { uploadSlot = up.dataset.upload; fileInput.value = ''; fileInput.click(); return; }
  const img = e.target.closest('img[data-photo]');
  if (img) openLightbox(img.dataset.photo);
});
fileInput.onchange = async () => {
  const files = [...fileInput.files]; if (!files.length) return;
  const status = () => document.querySelector(`[data-status="${uploadSlot}"]`);
  let done = 0;
  for (const f of files) {
    const s = status(); s && (s.textContent = L(`Uploading ${done + 1} of ${files.length}…`, `กำลังอัปโหลด ${done + 1} จาก ${files.length}…`));
    try {
      const blob = await shrink(f);
      for (let attempt = 0; ; attempt++) { // phone Wi-Fi at a restaurant: retry a few times
        const r = await fetch(`api/photos?slot=${uploadSlot}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob }).catch(() => null);
        if (r && r.ok) break;
        if (attempt >= 4) throw new Error(r ? await r.text() : 'network');
        await new Promise(res => setTimeout(res, 1500 * (attempt + 1)));
      }
      done++;
    } catch (err) { const s2 = status(); s2 && (s2.textContent = `${L('Failed', 'ไม่สำเร็จ')}: ${err.message}`); return; }
  }
  await loadPhotos();
  route();
  const s = status(); s && (s.textContent = L(`Added ${done} photo${done > 1 ? 's' : ''} ✓`, `เพิ่ม ${done} รูปแล้ว ✓`));
};
async function shrink(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', .86));
}

function openLightbox(id) {
  const p = state.photos.find(x => x.id === id); if (!p) return;
  const lb = document.getElementById('lightbox');
  lb.innerHTML = `<img src="photos/${p.id}.jpg" alt="">
    <div class="lb-bar">
      <div class="cap">${esc(p.caption || '')}</div>
      ${state.static ? '' : `<select id="lb-slot">${SLOTS.map(k => `<option value="${k}" ${k === p.slot ? 'selected' : ''}>${esc(slotName(k))}</option>`).join('')}</select>
      <button class="btn" id="lb-del">${L('Delete', 'ลบ')}</button>`}
      <button class="btn gold" id="lb-close" style="margin-left:auto">${L('Close', 'ปิด')}</button>
    </div>`;
  lb.hidden = false;
  const close = () => { lb.hidden = true; lb.innerHTML = ''; };
  lb.querySelector('#lb-close').onclick = close;
  lb.querySelector('img').onclick = close;
  if (state.static) return;
  lb.querySelector('#lb-slot').onchange = async e => {
    await fetch(`api/photos/${p.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slot: e.target.value }) });
    await loadPhotos(); route();
  };
  lb.querySelector('#lb-del').onclick = async () => {
    if (!confirm(L('Delete this photo?', 'ลบรูปนี้?'))) return;
    await fetch(`api/photos/${p.id}`, { method: 'DELETE' }); close(); await loadPhotos(); route();
  };
}

function applyLang(lang) {
  state.lang = lang === 'th' ? 'th' : 'en';
  localStorage.setItem('khaan-lang', state.lang);
  document.documentElement.lang = state.lang;
  W = window.WINES.map(loc);
  byId = Object.fromEntries(W.map(w => [w.id, w]));
  setStaticLabels();
}
function setStaticLabels() {
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = isTh() ? el.dataset.th : el.dataset.en; });
  const b = document.getElementById('langbtn');
  if (b) { b.textContent = isTh() ? 'EN' : 'ไทย'; b.setAttribute('aria-label', isTh() ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'); }
}
// Thai text drawn before the bundled font arrives can stick as empty boxes on phones without a
// system Thai font, so load it before the first Thai render (giving up after 2.5 s).
const thaiFonts = () => Promise.race([
  Promise.all(['400 16px "Khaan Thai"', '600 16px "Khaan Thai"', '600 16px "Khaan Thai Serif"'].map(f => document.fonts.load(f, 'กข'))).catch(() => {}),
  new Promise(r => setTimeout(r, 2500)),
]);
document.getElementById('langbtn').onclick = async () => {
  const to = isTh() ? 'en' : 'th';
  if (to === 'th') await thaiFonts();
  applyLang(to); route();
};

(state.lang === 'th' ? thaiFonts() : Promise.resolve())
  .then(() => { applyLang(state.lang); return loadPhotos(); })
  .then(route);
