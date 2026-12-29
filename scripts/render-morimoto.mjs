// Guía "Farmeo de Morimoto y Cynthia": una sola página con secciones, sin casillas.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, teamCard, img } from './lib/cards.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const d = JSON.parse(readFileSync(resolve(root, 'scripts/content/farmeo-morimoto-cynthia.json'), 'utf8'));
const MOVES = /(Truco|Trampa Rocas|Danza Dragón|Garra Dragón|Velocidad Extrema|Terremoto|Maquinación)/g;
const rich = (t) => esc(t).replace(MOVES, '<b>$1</b>');
const steps = (a) => `<ol class="!pl-0 !list-none space-y-3">${a.map((s, i) => `<li class="flex gap-3 rounded-xl border border-line bg-surface p-3"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white" aria-hidden="true">${i + 1}</span>${img(s.mon, d.dex[s.mon])}<div class="min-w-0"><h4 class="!m-0 font-bold"><span class="sr-only">Paso ${i + 1}: </span>${esc(s.t)}</h4><p class="!m-0 text-sm">${rich(s.d)}</p></div></li>`).join('')}</ol>`;
const ul = (a) => `<ul>${a.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;

export function renderMorimoto() {
  const team = d.team.map((m) => {
    const card = teamCard(m, d.statLabels).replace(/<\/li>\s*$/, `<p class="!m-0 text-sm">${esc(m.role)}</p></li>`);
    return card;
  }).join('');
  return `<p>${esc(d.intro)}</p>
    <h2 id="requisitos">Requisitos y avisos</h2>${ul(d.requirements)}
    <h2 id="ganancias">Ganancias</h2>
    <ul class="!pl-0 !list-none grid grid-cols-2 gap-3 sm:grid-cols-4">${d.earnings.map((e) => `<li class="rounded-xl border border-line bg-surface p-3 text-center${e.warn ? ' !border-gold' : ''}"><span class="block text-2xl font-bold">${esc(e.value)}</span><span class="text-sm text-muted">${esc(e.label)}${e.warn ? ' · sin verificar' : ''}</span></li>`).join('')}</ul>
    ${ul(d.earningsNotes)}
    <h2 id="equipo">Equipo</h2>
    <p class="text-sm text-muted">Un guion («-») en una estadística significa que no es relevante.</p>
    <ul class="!pl-0 !list-none grid gap-4 md:grid-cols-2">${team}</ul>
    <h2 id="morimoto">Paso a paso: Morimoto</h2>${steps(d.morimoto)}
    <h2 id="cynthia">Paso a paso: Cynthia</h2>
    <p id="season-notice" class="callout !m-0" role="status">Cynthia solo está en su casa en primavera y verano.</p>
    ${steps(d.cynthia)}
    <h2 id="errores">Errores comunes</h2>${ul(d.errors)}
    <h2 id="nombres">Cambios de nombre respecto al PDF</h2>${ul(d.names)}
    <aside class="credits-card" aria-labelledby="credits-title">
      <p class="credits-kick">Gracias a</p>
      <h3 id="credits-title" class="credits-title">Créditos de cierre</h3>
      <p class="credits-role"><span>Estrategia y vídeo</span><b>${esc(d.author)}</b></p>
      <p class="credits-role"><span>Canal</span><b>${esc(d.channel)}</b></p>
      <p class="credits-role"><span>Guía en el foro</span><b>${esc(d.forumAuthor)}</b></p>
      <hr>
      <p class="credits-small">Vídeo «${esc(d.videoTitle)}», ${esc(d.date)}. No he verificado cambios del juego posteriores al ${esc(d.date)}.</p>
      <div class="mt-3 flex flex-wrap gap-2">
        <a class="btn-primary !text-white !no-underline" href="${esc(d.videoUrl)}" target="_blank" rel="noopener noreferrer">▶ Ver el vídeo<span class="sr-only"> (nueva pestaña)</span></a>
        <a class="btn-primary !text-white !no-underline" href="${esc(d.forumUrl)}" target="_blank" rel="noopener noreferrer">💬 Guía del foro<span class="sr-only"> (nueva pestaña)</span></a>
      </div>
    </aside>`;
}
