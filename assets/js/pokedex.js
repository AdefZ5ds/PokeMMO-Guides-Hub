// Pokédex: listas de marcado (visto / capturado / shiny / formas) guardadas en localStorage,
// filtros, y ficha con «Mejor lugar de captura» calculado con los datos leídos de PikaMMO.
import { t, currentLang } from './i18n.js';

const SPRITE = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/animated/';
const STORE_KEY = 'pmmo-dex-v1';
const VIEW_KEY = 'pmmo-dex-view';
const TABS = [
  ['national', 1, 649], ['kanto', 1, 151], ['johto', 152, 251], ['hoenn', 252, 386], ['sinnoh', 387, 493], ['unova', 494, 649],
];
const TYPES = ['Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel'];
const TYPE_COLOR = {
  Normal: '#9ca3af', Fire: '#f97316', Water: '#3b82f6', Electric: '#eab308', Grass: '#22c55e', Ice: '#67e8f9', Fighting: '#dc2626', Poison: '#a855f7',
  Ground: '#ca8a04', Flying: '#818cf8', Psychic: '#ec4899', Bug: '#84cc16', Rock: '#a8a29e', Ghost: '#7c3aed', Dragon: '#4f46e5', Dark: '#57534e', Steel: '#94a3b8',
};
// Tabla de tipos de 5.ª generación (ataque → defensor). Lo no listado es ×1.
const CHART = {
  Normal: { Rock: .5, Ghost: 0, Steel: .5 },
  Fire: { Fire: .5, Water: .5, Grass: 2, Ice: 2, Bug: 2, Rock: .5, Dragon: .5, Steel: 2 },
  Water: { Fire: 2, Water: .5, Grass: .5, Ground: 2, Rock: 2, Dragon: .5 },
  Electric: { Water: 2, Electric: .5, Grass: .5, Ground: 0, Flying: 2, Dragon: .5 },
  Grass: { Fire: .5, Water: 2, Grass: .5, Poison: .5, Ground: 2, Flying: .5, Bug: .5, Rock: 2, Dragon: .5, Steel: .5 },
  Ice: { Fire: .5, Water: .5, Grass: 2, Ice: .5, Ground: 2, Flying: 2, Dragon: 2, Steel: .5 },
  Fighting: { Normal: 2, Ice: 2, Poison: .5, Flying: .5, Psychic: .5, Bug: .5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2 },
  Poison: { Grass: 2, Poison: .5, Ground: .5, Rock: .5, Ghost: .5, Steel: 0 },
  Ground: { Fire: 2, Electric: 2, Grass: .5, Poison: 2, Flying: 0, Bug: .5, Rock: 2, Steel: 2 },
  Flying: { Electric: .5, Grass: 2, Fighting: 2, Bug: 2, Rock: .5, Steel: .5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: .5, Dark: 0, Steel: .5 },
  Bug: { Fire: .5, Grass: 2, Fighting: .5, Poison: .5, Flying: .5, Psychic: 2, Ghost: .5, Dark: 2, Steel: .5 },
  Rock: { Fire: 2, Ice: 2, Fighting: .5, Ground: .5, Flying: 2, Bug: 2, Steel: .5 },
  Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: .5, Steel: .5 },
  Dragon: { Dragon: 2, Steel: .5 },
  Dark: { Fighting: .5, Psychic: 2, Ghost: 2, Dark: .5, Steel: .5 },
  Steel: { Fire: .5, Water: .5, Electric: .5, Ice: 2, Rock: 2, Steel: .5 },
};
// Métodos de captura: traducción solo al español (lo demás se muestra tal cual lo da PikaMMO).
const METHOD_ES = {
  'Tall Grass': 'Hierba alta', 'Cave': 'Cueva', 'Surfing': 'Surf', 'Super Rod': 'Caña Super', 'Good Rod': 'Caña Buena', 'Old Rod': 'Caña Vieja',
  'Headbutt': 'Golpe Cabeza', 'Shaking Grass': 'Hierba agitada', 'Inside': 'Interior', 'Rocks': 'Rocas', 'Dark Grass': 'Hierba oscura',
  'Honey Tree': 'Árbol de miel', 'Fishing': 'Pesca', 'Dust Cloud': 'Nube de polvo',
};
const REGION_ES = { 'Unova': 'Teselia', 'Sevii Islands': 'Islas Sevii' };

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(3, '0');
const tr = (k, o) => t(`dex.${k}`, o);

// ---------- Almacenamiento ----------
let storageOk = true;
function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.lists) && s.lists.length) return s;
    }
  } catch { storageOk = false; }
  const now = Date.now();
  return { v: 1, active: 'l1', lists: [{ id: 'l1', name: '', created: now, updated: now, marks: {} }] };
}
function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); storageOk = true; } catch { storageOk = false; }
}
let store = loadStore();
const activeList = () => store.lists.find((l) => l.id === store.active) || store.lists[0];
const listName = (l) => l.name || tr('list.defaultName');
const fmtDate = (ms) => new Date(ms).toLocaleDateString(currentLang() === 'zh' ? 'zh-CN' : currentLang(), { year: 'numeric', month: 'short', day: 'numeric' });
const mark = (dex) => activeList().marks[dex] || { s: 0, c: 0, sh: 0, f: 0 };
function setMark(dex, patch) {
  const l = activeList();
  const m = { ...mark(dex), ...patch };
  if (!m.s && !m.c && !m.sh && !m.f) delete l.marks[dex]; else l.marks[dex] = m;
  l.updated = Date.now();
  saveStore();
}

// ---------- Datos ----------
let DATA = [];
const mons = () => DATA;
function normPoke(a) {
  const [dex, name, types, stats, abilities, hidden, egg, gender, evo, status, totalRows, locs, note] = a;
  return { dex, name, types, stats, abilities, hidden, egg, gender, evo, status, totalRows, locs, note };
}

// ---------- Mejor lugar de captura ----------
function parseRarity(r) {
  const tod = {};
  for (const m of String(r).matchAll(/(Morning|Day|Night)\s*(\d+(?:\.\d+)?)\s*%/gi)) tod[m[1][0].toUpperCase() + m[1].slice(1).toLowerCase()] = Number(m[2]);
  const vals = Object.values(tod);
  if (vals.length) {
    const max = Math.max(...vals);
    return { pct: max, tod: Object.keys(tod).filter((k) => tod[k] === max), special: null };
  }
  const m = String(r).match(/(\d+(?:\.\d+)?)\s*%/);
  if (m) return { pct: Number(m[1]), tod: [], special: null };
  return { pct: null, tod: [], special: String(r).trim() };
}
const normSeason = (s) => String(s).split('/').map((x) => x.trim()).filter(Boolean).map((x) => (x.toLowerCase() === 'all year' ? 'All year' : x[0].toUpperCase() + x.slice(1).toLowerCase()));
const isHorde = (m) => /horde/i.test(m);
const lvl = (s) => { const m = String(s).match(/\d+/); return m ? Number(m[0]) : 999; };
const isSafari = (place) => /safari/i.test(place);
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
// PokeMMO rota la estación cada mes: ene/may/sep primavera, feb/jun/oct verano, mar/jul/nov otoño, abr/ago/dic invierno (fuente: PikaMMO).
const currentSeason = () => SEASONS[new Date().getMonth() % 4];
const memoBest = new Map();
function computeBest(p, season) {
  const key = `${p.dex}|${season}`;
  if (memoBest.has(key)) return memoBest.get(key);
  const allRows = p.locs.map((r) => {
    const [region, place, method, level, seasonTxt, rarity] = r;
    const pr = parseRarity(rarity);
    return { region, place, method, level, season: seasonTxt, rarity, seasons: normSeason(seasonTxt), ...pr, horde: isHorde(method), safari: isSafari(place) };
  });
  // Filas de la estación elegida (las de «todo el año» y las de estación desconocida cuentan en todas)
  const rows = allRows.filter((r) => !r.seasons.length || r.seasons.includes(season) || r.seasons.includes('All year'));
  const rank = (a, b) =>
    (a.horde - b.horde) || (b.pct - a.pct) ||
    ((b.seasons.includes('All year') ? 1 : 0) - (a.seasons.includes('All year') ? 1 : 0)) || (lvl(a.level) - lvl(b.level));
  // Zona Safari no se recomienda salvo que sea el único sitio
  const nonSafari = rows.filter((r) => !r.safari);
  const pool = nonSafari.length ? nonSafari : rows;
  const safariOnly = rows.length > 0 && !nonSafari.length;
  const poolPct = pool.filter((r) => r.pct !== null).sort(rank);
  let best = null;
  if (poolPct.length) {
    const top = poolPct[0];
    // Momentos del día en que ese mismo lugar y método alcanzan esa tasa en esta estación
    const same = poolPct.filter((r) => r.region === top.region && r.place === top.place && r.method === top.method && r.pct === top.pct);
    best = { ...top, tods: [...new Set(same.flatMap((r) => r.tod))], total: poolPct.length };
  }
  const tableRank = (a, b) => (a.safari - b.safari) || ((a.pct === null) - (b.pct === null)) || rank(a, b);
  const sorted = rows.slice().sort(tableRank);
  const specials = pool.filter((r) => r.pct === null);
  const out = { best, sorted, specials, rows, safariOnly, hasAny: allRows.length > 0 };
  memoBest.set(key, out);
  return out;
}

// ---------- Textos traducidos ----------
const typeName = (ty) => tr(`types.${ty}`);
const methodName = (m) => {
  const lang = currentLang();
  const base = String(m).replace(/\s*Horde.*$/i, '').trim();
  const horde = String(m).match(/Horde\s*[×x]\s*(\d)/i);
  const sweet = /^Sweet Scent/i.test(base);
  let name = base;
  if (lang === 'es') name = sweet ? 'Dulce Aroma' : (METHOD_ES[base] || base);
  const hordeTxt = horde ? ` ${lang === 'es' ? 'Horda' : lang === 'zh' ? '群战' : 'Horde'} ×${horde[1]}` : (isHorde(m) ? ' Horde' : '');
  return `${name}${hordeTxt}`;
};
const regionName = (r) => (currentLang() === 'es' ? REGION_ES[r] || r : currentLang() === 'zh' ? ({ Kanto: '关都', Johto: '城都', Hoenn: '丰缘', Sinnoh: '神奥', Unova: '合众' }[r] || r) : r);
const seasonName = (s) => (s === 'All year' ? tr('season.All year') : tr(`season.${s}`));
const todName = (s) => tr(`tod.${s}`);
const rarityText = (r) => String(r).replace(/Morning|Day|Night/g, (m) => todName(m));
const typeBadge = (ty) => `<span class="dex-type" style="--tc:${TYPE_COLOR[ty] || '#64748b'}">${esc(typeName(ty))}</span>`;

function matchups(types) {
  const out = {};
  for (const atk of TYPES) {
    let m = 1;
    for (const d of types) m *= (CHART[atk][d] ?? 1);
    out[atk] = m;
  }
  return out;
}

// ---------- Estado de la interfaz ----------
const ui = { tab: 'national', q: '', type: '', state: 'all', form: 'any', shiny: 'any', data: 'any', view: 'grid' };
try { const v = localStorage.getItem(VIEW_KEY); if (v === 'list' || v === 'grid') ui.view = v; } catch { /* sin almacenamiento */ }
let root;

function tabRange() { const x = TABS.find((a) => a[0] === ui.tab); return [x[1], x[2]]; }
function inTab(p) { const [a, b] = tabRange(); return p.dex >= a && p.dex <= b; }

function passes(p) {
  if (!inTab(p)) return false;
  if (ui.q) {
    const q = ui.q.trim().toLowerCase().replace(/^#/, '');
    if (/^\d+$/.test(q)) { if (!String(p.dex).startsWith(q.replace(/^0+/, '') || '0') && pad(p.dex) !== q) return false; }
    else if (!p.name.toLowerCase().includes(q)) return false;
  }
  if (ui.type && !p.types.includes(ui.type)) return false;
  const m = mark(p.dex);
  if (ui.state === 'unseen' && (m.s || m.c)) return false;
  if (ui.state === 'seen' && !m.s) return false;
  if (ui.state === 'caught' && !m.c) return false;
  if (ui.state === 'seenNotCaught' && !(m.s && !m.c)) return false;
  if (ui.state === 'notCaught' && m.c) return false;
  if (ui.form === 'with' && !m.f) return false;
  if (ui.form === 'without' && m.f) return false;
  if (ui.shiny === 'with' && !m.sh) return false;
  if (ui.shiny === 'without' && m.sh) return false;
  if (ui.data === 'with' && !(p.locs.length)) return false;
  if (ui.data === 'without' && p.locs.length) return false;
  return true;
}

// ---------- Vistas ----------
const tog = (cls, act, on, label) => `<button type="button" class="dex-tog ${cls}" data-act="${act}" aria-pressed="${on ? 'true' : 'false'}"><span class="dex-tog-box" aria-hidden="true">${on ? '✓' : ''}</span><span>${esc(label)}</span></button>`;

function cardHtml(p) {
  const m = mark(p.dex);
  const src = `${SPRITE}${m.sh ? 'shiny/' : ''}${p.dex}.gif`;
  return `<article class="dex-card" data-dex="${p.dex}" data-seen="${m.s ? 1 : 0}" data-caught="${m.c ? 1 : 0}" data-shiny="${m.sh ? 1 : 0}">
  <button type="button" class="dex-open" data-open="${p.dex}" aria-label="${esc(tr('card.open', { name: p.name }))}">
    <span class="dex-sprite"><img src="${src}" alt="" width="96" height="96" loading="lazy" decoding="async" data-sprite /></span>
    <span class="dex-id"><span class="dex-num">#${pad(p.dex)}</span><span class="dex-name">${esc(p.name)}</span></span>
  </button>
  <div class="dex-types">${p.types.map(typeBadge).join('')}</div>
  <div class="dex-marks">
    ${tog('dex-t-seen', 's', m.s, tr('card.seen'))}
    ${tog('dex-t-caught', 'c', m.c, tr('card.caught'))}
    ${tog('dex-t-shiny', 'sh', m.sh, tr('card.shiny'))}
  </div>
  <div class="dex-forms" role="group" aria-label="${esc(tr('card.forms'))}">
    <span class="dex-forms-label">${esc(tr('card.forms'))}</span>
    <button type="button" class="dex-step" data-act="f-" aria-label="${esc(tr('card.less'))}">−</button>
    <input class="dex-forms-in" type="number" min="0" step="1" inputmode="numeric" value="${m.f}" data-act="fin" aria-label="${esc(tr('card.forms'))}" />
    <button type="button" class="dex-step" data-act="f+" aria-label="${esc(tr('card.more'))}">+</button>
  </div>
</article>`;
}

function totals(list) {
  let s = 0, c = 0, sh = 0, f = 0;
  for (const p of list) { const m = mark(p.dex); s += m.s; c += m.c; sh += m.sh; f += m.f; }
  return { s, c, sh, f, n: list.length };
}
const totBlock = (title, x) => `<div class="dex-tot"><p class="dex-tot-title">${esc(title)}</p>
  <dl class="dex-tot-grid">
    <div><dt>${esc(tr('totals.seen'))}</dt><dd>${x.s}<small>/${x.n}</small></dd></div>
    <div><dt>${esc(tr('totals.caught'))}</dt><dd>${x.c}<small>/${x.n}</small></dd></div>
    <div><dt>${esc(tr('totals.shiny'))}</dt><dd>${x.sh}</dd></div>
    <div><dt>${esc(tr('totals.forms'))}</dt><dd>${x.f}</dd></div>
  </dl></div>`;

function renderTotals() {
  const all = mons();
  const el = root.querySelector('#dex-totals');
  if (!el) return;
  el.innerHTML = totBlock(tr('totals.list'), totals(all)) + (ui.tab === 'national' ? '' : totBlock(`${tr('totals.tab')} · ${tr(`tabs.${ui.tab}`)}`, totals(all.filter(inTab))));
}

function renderGrid() {
  const grid = root.querySelector('#dex-grid');
  const list = mons().filter(passes);
  grid.dataset.view = ui.view;
  grid.innerHTML = list.length ? list.map(cardHtml).join('') : `<p class="col-span-full text-muted">${esc(tr('card.empty'))}</p>`;
  root.querySelector('#dex-count').textContent = tr('filters.results', { n: list.length });
}

function selectHtml(id, label, opts, val) {
  return `<label class="dex-f"><span>${esc(label)}</span><select id="${id}" class="field py-1.5">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
}

function renderShell() {
  const lists = store.lists;
  const al = activeList();
  root.innerHTML = `
  ${storageOk ? '' : `<p class="callout">${esc(tr('dlg.storageOff'))}</p>`}
  <section class="panel dex-lists p-4" aria-label="${esc(tr('list.history'))}">
    <label class="dex-f dex-f-grow"><span>${esc(tr('list.label'))} · ${esc(tr('list.count', { count: lists.length }))}</span>
      <select id="dex-list" class="field py-1.5">${lists.map((l) => `<option value="${esc(l.id)}"${l.id === al.id ? ' selected' : ''}>${esc(listName(l))} · ${esc(tr('list.updated'))} ${esc(fmtDate(l.updated))}</option>`).join('')}</select></label>
    <div class="dex-list-btns">
      <button type="button" class="btn-primary" id="dex-new">＋ ${esc(tr('list.new'))}</button>
      <button type="button" class="btn-ghost" id="dex-rename">${esc(tr('list.rename'))}</button>
      <button type="button" class="btn-ghost" id="dex-del">${esc(tr('list.delete'))}</button>
    </div>
    <p class="dex-list-meta">${esc(tr('list.created'))} ${esc(fmtDate(al.created))} · ${esc(tr('list.updated'))} ${esc(fmtDate(al.updated))}</p>
  </section>
  <section class="panel mt-4 p-4" aria-label="${esc(tr('totals.title'))}"><div id="dex-totals" class="dex-totals"></div></section>
  <div class="mt-4" role="tablist" aria-label="${esc(tr('title'))}">
    <div class="flex flex-wrap gap-2">${TABS.map(([id]) => `<button type="button" role="tab" class="chip" data-tab="${id}" aria-selected="${ui.tab === id}">${esc(tr(`tabs.${id}`))}</button>`).join('')}</div>
    <p class="mt-2 text-xs text-muted">${esc(tr('tabsNote'))}</p>
  </div>
  <section class="panel mt-4 p-4" aria-label="${esc(tr('filters.search'))}">
    <div class="dex-filters">
      <label class="dex-f dex-f-grow"><span>${esc(tr('filters.search'))}</span><input id="dex-q" type="search" class="field py-1.5" placeholder="${esc(tr('filters.searchPlaceholder'))}" value="${esc(ui.q)}" autocomplete="off" /></label>
      ${selectHtml('dex-type', tr('filters.type'), [['', tr('filters.allTypes')], ...TYPES.map((x) => [x, typeName(x)])], ui.type)}
      ${selectHtml('dex-state', tr('filters.state'), [['all', tr('filters.all')], ['unseen', tr('filters.unseen')], ['seen', tr('filters.seen')], ['caught', tr('filters.caught')], ['seenNotCaught', tr('filters.seenNotCaught')], ['notCaught', tr('filters.notCaught')]], ui.state)}
      ${selectHtml('dex-form', tr('filters.form'), [['any', tr('filters.anyForm')], ['with', tr('filters.withForms')], ['without', tr('filters.noForms')]], ui.form)}
      ${selectHtml('dex-shiny', tr('filters.shiny'), [['any', tr('filters.anyShiny')], ['with', tr('filters.withShiny')], ['without', tr('filters.noShiny')]], ui.shiny)}
      ${selectHtml('dex-data', tr('filters.data'), [['any', tr('filters.anyData')], ['with', tr('filters.withData')], ['without', tr('filters.noData')]], ui.data)}
    </div>
    <div class="mt-3 flex flex-wrap items-center gap-2">
      <button type="button" class="btn-ghost" id="dex-clear">${esc(tr('filters.clear'))}</button>
      <div class="ml-auto flex items-center gap-2">
        <span id="dex-count" class="text-sm font-semibold"></span>
        <button type="button" class="chip" data-view="grid" aria-pressed="${ui.view === 'grid'}">▦ ${esc(tr('view.grid'))}</button>
        <button type="button" class="chip" data-view="list" aria-pressed="${ui.view === 'list'}">☰ ${esc(tr('view.list'))}</button>
      </div>
    </div>
    <p class="mt-3 text-xs text-muted">${esc(tr('nameNote'))}</p>
  </section>
  <div id="dex-grid" class="dex-grid mt-4"></div>`;
  renderTotals();
  renderGrid();
}

// ---------- Ficha ----------
const SEASON_ICON = { Spring: '🌸', Summer: '☀️', Autumn: '🍂', Winter: '❄️' };
function seasonTabs(season) {
  const cur = currentSeason();
  return `<div class="dex-seasons" role="tablist" aria-label="${esc(tr('modal.season'))}">${SEASONS.map((x) => `<button type="button" role="tab" class="dex-season" data-season="${x}" aria-selected="${x === season}"><span aria-hidden="true">${SEASON_ICON[x]}</span> ${esc(seasonName(x))}${x === cur ? `<small>${esc(tr('modal.current'))}</small>` : ''}</button>`).join('')}</div>`;
}

function bestBlock(p, season) {
  const info = computeBest(p, season);
  const b = info.best;
  let body;
  if (p.status === 'none') body = `<p class="dex-best-none">${esc(tr('modal.bestNone'))}</p>`;
  else if (p.status === 'partial' && !p.locs.length) body = `<p class="dex-best-none">${esc(tr('modal.bestTooBig'))}</p>`;
  else if (info.hasAny && !info.rows.length) body = `<p class="dex-best-none">${esc(tr('modal.bestNoSeason', { season: seasonName(season) }))}</p>`;
  else if (!b) {
    if (info.specials.length) {
      const sp = info.specials[0];
      body = `<p class="dex-best-place">${esc(sp.place)} <span class="dex-best-sub">· ${esc(regionName(sp.region))} · ${esc(methodName(sp.method))} · ${esc(tr('modal.level'))} ${esc(sp.level)}</span></p><p class="text-sm text-muted">${esc(tr('modal.bestSpecial', { r: sp.rarity }))}</p>${info.safariOnly ? `<p class="text-sm text-muted">${esc(tr('modal.bestSafariOnly'))}</p>` : ''}`;
    } else body = `<p class="dex-best-none">${esc(tr('modal.bestNoWild'))}</p>${p.evo ? `<p class="mt-1 text-sm text-muted">${esc(tr('modal.evo'))}: ${esc(p.evo)}</p>` : ''}`;
  } else {
    const when = b.tods.length ? b.tods.map(todName).join(' · ') : (b.seasons.includes('All year') ? seasonName('All year') : seasonName(season));
    body = `<p class="dex-best-place">${esc(b.place)} <span class="dex-best-sub">· ${esc(regionName(b.region))}</span></p>
      <dl class="dex-best-grid">
        <div><dt>${esc(tr('modal.method'))}</dt><dd>${esc(methodName(b.method))}</dd></div>
        <div><dt>${esc(tr('modal.level'))}</dt><dd>${esc(b.level)}</dd></div>
        <div><dt>${esc(tr('modal.rarity'))}</dt><dd>${esc(b.pct)}%</dd></div>
        <div><dt>${esc(tr('modal.bestWhen'))}</dt><dd>${esc(when || '—')}</dd></div>
      </dl>
      ${b.horde ? `<p class="text-sm text-muted">${esc(tr('modal.bestHorde'))}</p>` : ''}
      ${info.safariOnly ? `<p class="text-sm text-muted">${esc(tr('modal.bestSafariOnly'))}</p>` : ''}
      <p class="mt-1 text-xs text-muted">${esc(tr('modal.bestWhy'))}</p>`;
  }
  const partial = p.status === 'partial' && p.locs.length
    ? `<p class="dex-warn">⚠ ${esc(p.totalRows ? tr('modal.bestPartial', { total: p.totalRows }) : tr('modal.bestPartialNoTotal'))}${p.note ? ` <span class="text-muted">(${esc(p.note)})</span>` : ''}</p>` : '';
  return `<section class="dex-best" aria-labelledby="dex-best-h"><h3 id="dex-best-h">🎯 ${esc(tr('modal.best'))}</h3>${seasonTabs(season)}${body}${partial}</section>`;
}

function placesBlock(p, all, season) {
  const { sorted } = computeBest(p, season);
  if (sorted.length < 2) return '';
  const rows = all ? sorted : sorted.slice(0, 8);
  return `<section class="dex-sec"><h3>${esc(tr('modal.others'))} · ${esc(seasonName(season))}</h3>
    <div class="overflow-x-auto"><table class="dex-table"><thead><tr><th>${esc(tr('modal.region'))}</th><th>${esc(tr('modal.place'))}</th><th>${esc(tr('modal.method'))}</th><th>${esc(tr('modal.level'))}</th><th>${esc(tr('modal.season'))}</th><th>${esc(tr('modal.rarity'))}</th></tr></thead><tbody>
    ${rows.map((r) => `<tr><td>${esc(regionName(r.region))}</td><td>${esc(r.place)}</td><td>${esc(methodName(r.method))}</td><td>${esc(r.level)}</td><td>${esc(r.seasons.map(seasonName).join(' / '))}</td><td>${esc(rarityText(r.rarity))}</td></tr>`).join('')}
    </tbody></table></div>
    ${sorted.length > 8 ? `<button type="button" class="btn-ghost mt-2" data-places="${all ? 'less' : 'all'}">${esc(all ? tr('modal.showLess') : tr('modal.showAll', { n: sorted.length }))}</button>` : ''}
  </section>`;
}

let NAME_RX = null; let BY_NAME = null;
function evoChain(p) {
  if (!p.evo) return [];
  if (!NAME_RX) {
    BY_NAME = new Map(DATA.map((x) => [x.name.toLowerCase(), x.dex]));
    const names = [...BY_NAME.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    NAME_RX = new RegExp(`(?<![A-Za-z])(${names.join('|')})(?![A-Za-z])`, 'gi');
  }
  const seen = []; 
  for (const m of p.evo.matchAll(NAME_RX)) { const d = BY_NAME.get(m[1].toLowerCase()); if (d && !seen.includes(d)) seen.push(d); }
  return seen.length >= 2 ? seen : [];
}
function evoBlock(p) {
  const chain = evoChain(p);
  const text = p.evo ? `<p class="dex-evo-text">${esc(p.evo)}</p>` : `<p class="dex-evo-text">${esc(tr('modal.noInfo'))}</p>`;
  if (!chain.length) return `<section class="dex-sec"><h3>${esc(tr('modal.evo'))}</h3>${text}</section>`;
  const items = chain.map((d) => {
    const q = DATA.find((x) => x.dex === d);
    return `<button type="button" class="dex-evo-mon" data-evo="${d}"${d === p.dex ? ' aria-current="true"' : ''} aria-label="${esc(tr('card.open', { name: q.name }))}"><img src="${SPRITE}${d}.gif" alt="" width="64" height="64" loading="lazy" data-sprite /><span class="dex-num">#${pad(d)}</span><span class="dex-evo-name">${esc(q.name)}</span></button>`;
  }).join('<span class="dex-evo-arrow" aria-hidden="true">→</span>');
  return `<section class="dex-sec"><h3>${esc(tr('modal.evo'))}</h3><div class="dex-evo">${items}</div><p class="text-xs text-muted">${esc(tr('modal.evoClick'))}</p>${text}</section>`;
}

function detailHtml(p, all = false, season = currentSeason()) {
  const m = mark(p.dex);
  const mu = matchups(p.types);
  const group = (test) => TYPES.filter((x) => test(mu[x])).map((x) => `${typeBadge(x)}${mu[x] === 4 || mu[x] === .25 ? `<small class="dex-x">×${mu[x]}</small>` : ''}`).join(' ');
  const weak = group((v) => v >= 2), res = group((v) => v > 0 && v < 1), imm = group((v) => v === 0);
  const noData = tr('modal.noInfo');
  const statNames = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
  const stats = p.stats ? `<section class="dex-sec"><h3>${esc(tr('modal.stats'))}</h3><div class="dex-stats">${p.stats.map((v, i) => `<div class="dex-stat"><span>${esc(tr(`stat.${statNames[i]}`))}</span><b>${v}</b><i><u style="width:${Math.min(100, Math.round(v / 255 * 100))}%"></u></i></div>`).join('')}<p class="dex-stat-total">${esc(tr('modal.total'))}: <b>${p.stats.reduce((a, b) => a + b, 0)}</b></p></div></section>` : '';
  const slug = /^[A-Za-z]+$/.test(p.name) ? p.name.toLowerCase() : '';
  return `<header class="dex-modal-head">
    <img src="${SPRITE}${m.sh ? 'shiny/' : ''}${p.dex}.gif" alt="" width="72" height="72" data-sprite />
    <div class="min-w-0"><p class="dex-num">#${pad(p.dex)}</p><h2 class="dex-modal-title" id="dex-modal-title">${esc(p.name)}</h2><div class="dex-types">${p.types.map(typeBadge).join('')}</div></div>
    <button type="button" class="btn-ghost ml-auto !px-3" data-close aria-label="${esc(tr('modal.close'))}">✕</button>
  </header>
  ${bestBlock(p, season)}
  ${placesBlock(p, all, season)}
  <section class="dex-sec"><h3>${esc(tr('modal.types'))}</h3>
    <dl class="dex-mu"><div><dt>${esc(tr('modal.weak'))}</dt><dd>${weak || noData}</dd></div><div><dt>${esc(tr('modal.resist'))}</dt><dd>${res || noData}</dd></div><div><dt>${esc(tr('modal.immune'))}</dt><dd>${imm || '—'}</dd></div></dl>
    <p class="text-xs text-muted">${esc(tr('modal.typeNote'))}</p></section>
  ${stats}
  <section class="dex-sec"><dl class="dex-info">
    <div><dt>${esc(tr('modal.abilities'))}</dt><dd>${p.abilities.length || p.hidden ? esc([...p.abilities, p.hidden ? `${p.hidden} (${tr('modal.hidden')})` : ''].filter(Boolean).join(', ')) : noData}</dd></div>
    <div><dt>${esc(tr('modal.egg'))}</dt><dd>${p.egg.length ? esc(p.egg.join(', ')) : noData}</dd></div>
    <div><dt>${esc(tr('modal.gender'))}</dt><dd>${p.gender ? esc(p.gender) : noData}</dd></div>
  </dl></section>
  ${evoBlock(p)}
  <section class="dex-sec"><div class="dex-marks dex-marks-row" data-dex="${p.dex}">
    ${tog('dex-t-seen', 's', m.s, tr('card.seen'))}${tog('dex-t-caught', 'c', m.c, tr('card.caught'))}${tog('dex-t-shiny', 'sh', m.sh, tr('card.shiny'))}</div></section>
  <p class="dex-src">${esc(tr('modal.sourceLine'))} ${slug ? `<a class="text-accent-text" href="https://www.pikammo.fr/Pokemmo/en/pokedex/${slug}" target="_blank" rel="noopener noreferrer">${esc(tr('modal.openWiki'))}</a>` : ''}</p>`;
}

let dlg;
function openDialog(html, { onClose } = {}) {
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.className = 'dex-dialog';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }
  dlg.innerHTML = html;
  dlg.onclose = () => { dlg.onclose = null; onClose?.(); };
  if (!dlg.open) dlg.showModal();
  return dlg;
}
let openDex = null; let showAllPlaces = false; let modalSeason = currentSeason();
function openDetail(dex, all = false, keep = false) {
  const p = mons().find((x) => x.dex === dex);
  if (!p) return;
  openDex = dex; showAllPlaces = all;
  if (!keep) modalSeason = currentSeason();
  const d = openDialog(detailHtml(p, all, modalSeason), { onClose: () => { openDex = null; } });
  d.setAttribute('aria-labelledby', 'dex-modal-title');
}

// ---------- Listas: diálogos ----------
function dialogNew() {
  const n = store.lists.length + 1;
  const d = openDialog(`<form method="dialog" class="dex-form" id="dex-form-new">
    <h2 class="dex-modal-title">${esc(tr('dlg.newTitle'))}</h2>
    <label class="dex-f"><span>${esc(tr('dlg.name'))}</span><input id="dex-new-name" class="field" maxlength="60" value="${esc(`${tr('list.defaultName')} ${n}`)}" required /></label>
    <fieldset class="dex-radios"><label><input type="radio" name="mode" value="empty" checked /> ${esc(tr('dlg.empty'))}</label>
    <label><input type="radio" name="mode" value="copy" /> ${esc(tr('dlg.copy'))}</label></fieldset>
    <div class="dex-form-btns"><button type="button" class="btn-ghost" data-close>${esc(tr('dlg.cancel'))}</button><button class="btn-primary" type="submit">${esc(tr('dlg.create'))}</button></div></form>`);
  d.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = d.querySelector('#dex-new-name').value.trim() || `${tr('list.defaultName')} ${n}`;
    const mode = d.querySelector('input[name=mode]:checked').value;
    const now = Date.now();
    const id = `l${now.toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    store.lists.push({ id, name, created: now, updated: now, marks: mode === 'copy' ? JSON.parse(JSON.stringify(activeList().marks)) : {} });
    store.active = id; saveStore(); d.close(); renderShell();
  });
}
function dialogRename() {
  const al = activeList();
  const d = openDialog(`<form class="dex-form"><h2 class="dex-modal-title">${esc(tr('dlg.renameTitle'))}</h2>
    <label class="dex-f"><span>${esc(tr('dlg.name'))}</span><input id="dex-ren-name" class="field" maxlength="60" value="${esc(listName(al))}" required /></label>
    <div class="dex-form-btns"><button type="button" class="btn-ghost" data-close>${esc(tr('dlg.cancel'))}</button><button class="btn-primary" type="submit">${esc(tr('dlg.save'))}</button></div></form>`);
  d.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    al.name = d.querySelector('#dex-ren-name').value.trim() || al.name; al.updated = Date.now(); saveStore(); d.close(); renderShell();
  });
}
function dialogDelete() {
  const al = activeList();
  if (store.lists.length < 2) { openDialog(`<div class="dex-form"><h2 class="dex-modal-title">${esc(tr('dlg.deleteTitle'))}</h2><p>${esc(tr('dlg.lastList'))}</p><div class="dex-form-btns"><button type="button" class="btn-primary" data-close>${esc(tr('modal.close'))}</button></div></div>`); return; }
  const d = openDialog(`<div class="dex-form"><h2 class="dex-modal-title">${esc(tr('dlg.deleteTitle'))}</h2><p>${esc(tr('dlg.deleteBody', { name: listName(al) }))}</p>
    <div class="dex-form-btns"><button type="button" class="btn-ghost" data-close>${esc(tr('dlg.cancel'))}</button><button type="button" class="btn-primary" id="dex-del-ok">${esc(tr('dlg.deleteOk'))}</button></div></div>`);
  d.querySelector('#dex-del-ok').addEventListener('click', () => {
    store.lists = store.lists.filter((l) => l.id !== al.id); store.active = store.lists[store.lists.length - 1].id; saveStore(); d.close(); renderShell();
  });
}

// ---------- Eventos ----------
function refreshCard(dex) {
  const card = root.querySelector(`.dex-card[data-dex="${dex}"]`);
  const p = mons().find((x) => x.dex === dex);
  if (card && p) {
    if (passes(p)) card.outerHTML = cardHtml(p); else card.remove();
    root.querySelector('#dex-count').textContent = tr('filters.results', { n: root.querySelectorAll('.dex-card').length });
  }
  renderTotals();
  const al = activeList();
  const meta = root.querySelector('.dex-list-meta');
  if (meta) meta.textContent = `${tr('list.created')} ${fmtDate(al.created)} · ${tr('list.updated')} ${fmtDate(al.updated)}`;
}
function applyAct(dex, act, value) {
  const m = mark(dex);
  if (act === 's' || act === 'c' || act === 'sh') setMark(dex, { [act]: m[act] ? 0 : 1 });
  else if (act === 'f+') setMark(dex, { f: m.f + 1 });
  else if (act === 'f-') setMark(dex, { f: Math.max(0, m.f - 1) });
  else if (act === 'fin') setMark(dex, { f: Math.max(0, Math.floor(Number(value)) || 0) });
  refreshCard(dex);
}

function bind() {
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act],[data-open],[data-tab],[data-view],#dex-new,#dex-rename,#dex-del,#dex-clear');
    if (!el || !root.contains(el)) return;
    if (el.dataset.open) return openDetail(Number(el.dataset.open));
    if (el.dataset.act) {
      if (el.dataset.act === 'fin') return;
      const card = el.closest('.dex-card');
      return applyAct(Number(card.dataset.dex), el.dataset.act);
    }
    if (el.dataset.tab) { ui.tab = el.dataset.tab; root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === ui.tab))); renderTotals(); renderGrid(); return; }
    if (el.dataset.view) { ui.view = el.dataset.view; try { localStorage.setItem(VIEW_KEY, ui.view); } catch { /* ignorar */ } root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === ui.view))); root.querySelector('#dex-grid').dataset.view = ui.view; return; }
    if (el.id === 'dex-new') return dialogNew();
    if (el.id === 'dex-rename') return dialogRename();
    if (el.id === 'dex-del') return dialogDelete();
    if (el.id === 'dex-clear') { Object.assign(ui, { q: '', type: '', state: 'all', form: 'any', shiny: 'any', data: 'any' }); renderShell(); }
  });
  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.act === 'fin') { const card = el.closest('.dex-card'); return applyAct(Number(card.dataset.dex), 'fin', el.value); }
    const map = { 'dex-type': 'type', 'dex-state': 'state', 'dex-form': 'form', 'dex-shiny': 'shiny', 'dex-data': 'data' };
    if (map[el.id]) { ui[map[el.id]] = el.value; return renderGrid(); }
    if (el.id === 'dex-list') { store.active = el.value; saveStore(); renderShell(); }
  });
  root.addEventListener('input', (e) => { if (e.target.id === 'dex-q') { ui.q = e.target.value; renderGrid(); } });
  document.addEventListener('click', (e) => {
    if (!dlg || !dlg.open || !dlg.contains(e.target)) return;
    const el = e.target.closest('[data-close],[data-act],[data-places],[data-season],[data-evo]');
    if (!el) return;
    if (el.hasAttribute('data-close')) return dlg.close();
    if (el.dataset.places) return openDetail(openDex, el.dataset.places === 'all', true);
    if (el.dataset.season) { modalSeason = el.dataset.season; const sc = dlg.scrollTop; openDetail(openDex, showAllPlaces, true); dlg.scrollTop = sc; return; }
    if (el.dataset.evo) { openDetail(Number(el.dataset.evo), false, true); dlg.scrollTop = 0; return; }
    if (el.dataset.act && openDex) {
      applyAct(openDex, el.dataset.act);
      const scroll = dlg.scrollTop;
      openDetail(openDex, showAllPlaces, true); dlg.scrollTop = scroll;
    }
  });
  window.addEventListener('langchange', () => { memoBest.clear(); renderShell(); if (dlg?.open && openDex) openDetail(openDex, showAllPlaces, true); });
}

export async function startPokedex() {
  root = document.getElementById('pokedex-app');
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/pokedex.json`);
    if (!res.ok) throw new Error(String(res.status));
    const json = await res.json();
    DATA = json.p.map(normPoke);
  } catch (err) {
    root.innerHTML = `<p class="callout">${esc(tr('loadError'))}</p>`;
    return;
  }
  renderShell();
  bind();
}
