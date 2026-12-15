// Genera public/data/pokedex.json a partir de:
//  · scripts/content/pokedex-base.txt          (nº|nombre|tipos de los 649, copiados de la Pokédex de PikaMMO)
//  · scripts/content/pokedex-pikammo-raw.json  (fichas leídas de PikaMMO: stats, habilidades, lugares…)
// Lo que no está en el raw queda sin dato (nunca se rellena de memoria).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = readFileSync(resolve(root, 'scripts/content/pokedex-base.txt'), 'utf8').split('\n').filter(Boolean).map((l) => l.split('|'));
const raw = JSON.parse(readFileSync(resolve(root, 'scripts/content/pokedex-pikammo-raw.json'), 'utf8'));
const clean = (s) => String(s ?? '').replace(/<br\s*\/?>/gi, ' / ').replace(/\s{2,}/g, ' ').replace(/(\d),(\d)/g, '$1.$2').replace(/\bx(\d)/g, '×$1').trim();
let withData = 0;
const p = base.map(([dex, name, types]) => {
  const d = raw[dex];
  const ok = d && (d.status === 'ok' || d.status === 'partial');
  if (ok) withData++;
  const s = ok && d.stats ? [d.stats.hp, d.stats.atk, d.stats.def, d.stats.spa, d.stats.spd, d.stats.spe] : null;
  return [
    Number(dex), name, types.split(' '), s,
    ok ? d.abilities || [] : [], ok ? d.hidden || null : null, ok ? d.egg || [] : [], ok ? d.gender || null : null, ok ? d.evo || null : null,
    ok ? d.status : 'none', ok ? d.total_rows ?? null : null,
    ok ? (d.locs || []).map((x) => [x.region, clean(x.place), clean(x.method), clean(x.level), clean(x.season), clean(x.rarity)]) : [],
    ok ? d.note || null : null,
  ];
});
mkdirSync(resolve(root, 'public/data'), { recursive: true });
writeFileSync(resolve(root, 'public/data/pokedex.json'), JSON.stringify({ v: 1, source: 'PikaMMO (pikammo.fr), lectura asistida; ver CHANGELOG', fields: 'dex,name,types,stats[hp,atk,def,spa,spd,spe],abilities,hidden,egg,gender,evo,status,totalRows,locs[region,place,method,level,season,rarity],note', p }));
console.log(`pokedex.json: ${p.length} Pokémon, ${withData} con ficha de PikaMMO`);
