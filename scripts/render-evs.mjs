// Guía «Dónde entrenar EVs»: pestaña de preparación + una pestaña por estadística con tarjetas de spot.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, img, itemIcon, creditsCard } from './lib/cards.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(resolve(root, 'scripts/content/evs-spots.json'), 'utf8'));

const REGION_BADGE = { Kanto: 'bg-red-500/15 text-red-800 dark:text-red-200', Hoenn: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
  Sinnoh: 'bg-sky-500/15 text-sky-800 dark:text-sky-200', Johto: 'bg-amber-500/20 text-amber-900 dark:text-amber-200' };

// Sprite del objeto y luego su nombre (si no hay icono, solo el nombre).
const itemLabel = (name, icon = 'h-8 w-8') => `<span class="inline-flex items-center gap-2 font-semibold">${itemIcon(name, icon)}<span>${esc(name)}</span></span>`;

const photo = (id, alt) => `<img src="../img/evs/${id}.webp" alt="${esc(alt)}" width="800" height="450" loading="lazy" decoding="async" class="aspect-video w-full rounded-xl border border-line object-cover" />`;

function spot(s) {
  const title = `${s.region} · ${s.place}`;
  const mons = s.mons.map((m) => `<li class="flex w-24 flex-col items-center gap-1 text-center">${img(m.name, m.dex)}<span class="text-sm font-semibold leading-tight">${esc(m.name)}</span>${m.tag ? `<span class="badge-muted !text-[0.7rem]">${esc(m.tag)}</span>` : ''}</li>`).join('');
  return `<li class="card !gap-3">
    <div class="flex flex-wrap items-center gap-2"><span class="rounded-full px-2.5 py-0.5 text-xs font-bold ${REGION_BADGE[s.region] ?? ''}">${esc(s.region)}</span><h5 class="!m-0 text-lg font-bold">${esc(s.place)}</h5>${s.best ? `<span class="badge-gold" title="${esc(s.best)}">⭐ Recomendada</span>` : ''}</div>
    <div class="grid gap-2 ${s.img2 ? 'sm:grid-cols-2' : ''}">${photo(s.img, `Captura de ${title}`)}${s.img2 ? photo(s.img2, `Captura del piso 1 este de ${title}`) : ''}</div>
    <p class="!m-0 text-sm">${esc(s.text)}</p>
    ${s.best ? `<p class="!m-0 text-sm text-muted">⭐ ${esc(s.best)}.</p>` : ''}
    <div><p class="!m-0 mb-1 text-xs font-bold uppercase tracking-wide text-muted">Pokémon que aparecen</p><ul class="!m-0 flex flex-wrap items-start gap-2 !pl-0 !list-none" aria-label="Pokémon que aparecen en ${esc(title)}">${mons}</ul></div>
  </li>`;
}

export function renderEvs() {
  const stats = data.stats.map((st) => `
    <section id="reg-${st.id}" data-region="${st.id}" data-tab="${esc(st.tab)}" aria-labelledby="reg-${st.id}-t" class="scroll-mt-24">
      <h3 id="reg-${st.id}-t" class="!mt-8 text-xl font-bold">${esc(st.tab.replace(/^\S+\s/, ''))}</h3>
      <p class="text-sm text-muted">${esc(data.perHorde)}</p>
      <ul class="!pl-0 !list-none grid gap-4 md:grid-cols-2">${st.spots.map(spot).join('')}</ul>
    </section>`).join('');

  const table = data.table.map((r) => `<tr><th scope="row" class="py-2 pr-3 text-left font-semibold">${esc(r.stat)}</th><td class="py-2 pr-3">${itemLabel(r.vit)}</td><td class="py-2">${itemLabel(r.berry)}</td></tr>`).join('');

  return `<div id="farmeo-guide" data-tabs-label="Secciones">
    <div id="region-controls"></div>

    <section id="reg-prep" data-region="prep" data-tab="🎒 Preparación" aria-labelledby="reg-prep-t" class="scroll-mt-24">
      <h3 id="reg-prep-t" class="!mt-8 text-xl font-bold">Preparación</h3>
      <p>${esc(data.intro)}</p>
      <p class="callout !p-3 text-sm" role="note"><span aria-hidden="true">💡</span> ${esc(data.tip)}</p>

      <h4 class="!mt-6 font-bold">Lo que necesitas</h4>
      <ul class="!pl-0 !list-none grid gap-3 sm:grid-cols-2">${data.need.map((n) => `<li class="card !gap-1"><p class="!m-0 font-bold"><span aria-hidden="true">${n.icon}</span> ${esc(n.name)}</p><p class="!m-0 text-sm">${esc(n.text)}</p></li>`).join('')}</ul>

      <h4 class="!mt-6 font-bold">Objetos para acelerar el proceso</h4>
      <p class="text-sm text-muted">${esc(data.boostersNote)}</p>
      <ul class="!pl-0 !list-none grid gap-3 md:grid-cols-3">${data.boosters.map((b) => `<li class="card !gap-2">${itemLabel(b.item, 'h-9 w-9')}<p class="!m-0 text-sm">${esc(b.text)}</p></li>`).join('')}</ul>

      <h4 class="!mt-6 font-bold">Vitaminas y bayas para EVs</h4>
      <p class="text-sm">${esc(data.vitamins)}</p>
      <div class="overflow-x-auto rounded-xl border border-line bg-surface p-3"><table class="w-full min-w-[20rem] text-sm"><caption class="sr-only">Vitaminas que suman 10 EVs y bayas que restan 10 EVs, por estadística</caption>
        <thead><tr class="text-left text-xs uppercase tracking-wide text-muted"><th scope="col" class="pb-2 pr-3">EVs</th><th scope="col" class="pb-2 pr-3">Vitamina (+10)</th><th scope="col" class="pb-2">Baya (−10)</th></tr></thead>
        <tbody class="divide-y divide-line">${table}</tbody></table></div>
    </section>
${stats}
${creditsCard({ roles: [], notes: [`Basada en el documento «${esc(data.source)}».`] })}
  </div>`;
}
