// Guía «Team ideal para completar la Pokédex»: pestañas Equipo | Ruta por región (con una subpestaña por región).
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, img, itemIcon, inlineSprite, creditsCard } from './lib/cards.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(resolve(root, 'scripts/content/team-dex.json'), 'utf8'));
const rutas = JSON.parse(readFileSync(resolve(root, 'scripts/content/team-dex-rutas.json'), 'utf8'));

// Texto con el sprite en línea junto al nombre de los Pokémon citados (Ditto, Chimecho, Chingling).
const names = Object.keys(data.dex);
const withSprites = (t) => esc(t).replace(new RegExp(`\\b(${names.join('|')})\\b`, 'g'), (n) => `${n}${inlineSprite(n, data.dex[n])}`);

const row = (label, value) => `<div class="grid grid-cols-[6.5rem_1fr] items-center gap-x-2"><dt class="text-muted">${label}</dt><dd class="!m-0 font-semibold">${value}</dd></div>`;

function member(m) {
  const item = m.item ? `<span class="inline-flex items-center gap-1.5">${itemIcon(m.item)}${esc(m.item)}</span>` : '';
  return `<li class="card !gap-3">
    <div class="flex items-center gap-3">${img(m.name, m.dex, 80)}<h3 class="!m-0 text-lg font-bold leading-snug"><span aria-hidden="true">${m.emoji}</span> ${esc(m.name)}</h3></div>
    <dl class="!m-0 space-y-1 text-sm">${row('Naturaleza e IVs', esc(m.nature))}${m.ability ? row('Habilidad', esc(m.ability)) : ''}${m.item ? row('Objeto', item) : ''}</dl>
    <ol class="!m-0 !list-none grid grid-cols-2 gap-1.5 !pl-0" aria-label="Movimientos de ${esc(m.name)}">${m.moves.map((mv) => `<li class="rounded-lg border border-line bg-bg px-3 py-1.5 text-sm font-medium">${esc(mv)}</li>`).join('')}</ol>
    <p class="!m-0 text-sm"><strong>Función:</strong> ${esc(m.role)}</p>
  </li>`;
}

const bagItem = (b) => `<li class="card !gap-2"><p class="!m-0 inline-flex items-center gap-2 font-bold">${b.emoji ? `<span aria-hidden="true" class="text-2xl leading-none">${b.emoji}</span>` : itemIcon(b.item, 'h-9 w-9')}<span>${esc(b.item)}</span></p><p class="!m-0 text-sm">${esc(b.text)}</p></li>`;

// Etiqueta de tipo de encuentro: punto del color de la hoja + nombre (el color nunca es lo único que lo indica).
const LEG = Object.fromEntries(rutas.legend.map((l) => [l.key, l]));
const tag = (key) => { const l = LEG[key]; return `<span class="inline-flex items-center justify-center gap-1 text-center text-[0.72rem] font-semibold leading-tight"><i aria-hidden="true" class="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-black/30" style="background:${l.color}"></i>${esc(l.label)}</span>`; };

const monCard = (m) => `<li class="flex w-[5.5rem] flex-col items-center gap-1 text-center">${img(m.name, m.dex)}<span class="text-sm font-semibold leading-tight">${esc(m.name)}</span>${tag(m.type)}</li>`;

const region = (g) => `
      <section id="${g.id}" data-sub="${g.id}" data-tab="${esc(g.name)}" aria-labelledby="${g.id}-t" class="scroll-mt-24">
        <h3 id="${g.id}-t" class="!mt-6 text-xl font-bold">${esc(g.name)}</h3>
        <ul class="!pl-0 !list-none grid gap-4 lg:grid-cols-2">${g.routes.map((r) => `<li class="card !gap-2"><h4 class="!m-0 text-base font-bold">${esc(r.place)}</h4><ul class="!m-0 flex flex-wrap items-start gap-3 !pl-0 !list-none" aria-label="Pokémon de ${esc(r.place)}">${r.mons.map(monCard).join('')}</ul></li>`).join('')}</ul>
      </section>`;

const legend = `<ul class="!m-0 flex flex-wrap gap-x-4 gap-y-1.5 !pl-0 !list-none" aria-label="Leyenda de tipos de encuentro">${rutas.legend.map((l) => `<li>${tag(l.key)}</li>`).join('')}</ul>`;

export function renderTeamDex() {
  return `<div id="farmeo-guide" data-tabs-label="Secciones">
    <div id="region-controls"></div>

    <section id="equipo" data-region="equipo" data-tab="🧩 Equipo" aria-labelledby="equipo-t" class="scroll-mt-24">
      <p>${esc(data.intro)}</p>
      <h2 id="equipo-t" class="!mt-8 text-2xl font-bold">🧩 Los 6 integrantes del equipo</h2>
      <ul class="!pl-0 !list-none grid gap-4 md:grid-cols-2">${data.team.map(member).join('')}</ul>

      <h2 id="mochila-t" class="!mt-10 text-2xl font-bold">🎒 Objetos recomendados en la mochila</h2>
      <p>${esc(data.bagIntro)}</p>
      <ul class="!pl-0 !list-none grid gap-3 sm:grid-cols-2 lg:grid-cols-3">${data.bag.map(bagItem).join('')}</ul>

      <h2 id="consejos-t" class="!mt-10 text-2xl font-bold">🚀 Consejos y trucos prácticos para completar la Dex</h2>
      <ol class="!pl-0 !list-none grid gap-3">${data.tips.map((t, i) => `<li class="card !gap-1"><p class="!m-0 font-bold"><span class="badge-gold mr-2">${i + 1}</span>${esc(t.title)}</p><p class="!m-0 text-sm">${withSprites(t.text)}</p></li>`).join('')}</ol>
    </section>

    <section id="rutas" data-region="rutas" data-tab="🗺️ Ruta por región" aria-labelledby="rutas-t" class="scroll-mt-24">
      <h2 id="rutas-t" class="!mt-8 text-2xl font-bold">🗺️ Ruta por región</h2>
      ${rutas.intro.map((t) => `<p>${esc(t)}</p>`).join('')}
      <div class="card !gap-2"><h3 class="!m-0 text-base font-bold">Tipos de encuentro</h3>${legend}<p class="!m-0 text-xs text-muted">${esc(rutas.legendNote)}</p></div>
      <div id="sub-controls" class="mt-4 scroll-mt-20"></div>
${rutas.regions.map(region).join('')}
    </section>

    <section id="recursos" data-region="recursos" data-tab="🌐 Recursos" aria-labelledby="recursos-t" class="scroll-mt-24">
      <h2 id="recursos-t" class="!mt-10 text-2xl font-bold">🌐 Recursos adicionales</h2>
      <p>La guía web interactiva del equipo está disponible en español, inglés y chino, con las fichas, IVs, objetos y detalles de cada integrante.</p>
      <p class="flex flex-wrap gap-3">
        <a class="btn-primary" href="${esc(data.webUrl)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">🌐</span> Guía web interactiva<span class="sr-only"> (nueva pestaña)</span></a>
        <a class="btn-ghost" href="${esc(data.videoUrl)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▶️</span> Ver vídeo original<span class="sr-only"> (nueva pestaña)</span></a>
        <a class="btn-ghost" href="${esc(rutas.sheetUrl)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">📄</span> Hoja de rutas original<span class="sr-only"> (nueva pestaña)</span></a>
      </p>
    </section>
${creditsCard({ roles: [['Hoja de rutas por región', 'MegaBladers']], notes: [`Equipo basado en el documento «${esc(data.source)}» y su vídeo original.`], links: [{ url: data.videoUrl, label: 'Ver vídeo original en YouTube' }, { url: rutas.channelUrl, label: 'Canal de MegaBladers' }] })}
  </div>`;
}
