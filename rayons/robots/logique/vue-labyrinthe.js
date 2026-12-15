// SPDX-License-Identifier: LGPL-3.0-or-later
// Le dessin du périphérique « labyrinthe 5 × 5 » (étape A du processeur labyrinthe), comme l'afficheur 7 segments
// pour les nombres : la grille, ses murs, la souris (sa case et son museau qui montre son regard), le fromage 🧀,
// les cases où elle est passée, un « BONK ! » quand elle se cogne, et ses compteurs (pas, virages, bosses).
//
//   const v = creerVueLabyrinthe(zone, { titre })   puis   v.montrer(souris)   (l'état de logique/souris.js)
//   v.el ; v.dernier (le dernier état montré, en résumé)
import { el } from '../../../commun/outils.js';
import { COTE, N, DIRS, xDe, yDe, passage, voisin, nomCase } from './souris.js';
import { svgSouris } from '../../labyrinthes/boite/dessin.js';

const T = 56, M = 10; // une case, la marge
const NOMS_REGARD = ['le nord ↑', 'l\'est →', 'le sud ↓', 'l\'ouest ←'];

/** Le SVG du labyrinthe et de la souris */
export function svgLabyrinthe(s) {
  const p = s.plan;
  const X = (c) => M + xDe(c) * T, Y = (c) => M + yDe(c) * T;
  let g = '';
  const vus = new Set(s.trace);
  for (let c = 0; c < N; c++) g += `<rect x="${X(c)}" y="${Y(c)}" width="${T}" height="${T}" class="lab5-case${vus.has(c) ? ' vue' : ''}" data-case="${c}"/>`;
  // le chemin parcouru
  if (s.trace.length > 1) g += `<polyline class="lab5-trace" points="${s.trace.map((c) => `${X(c) + T / 2},${Y(c) + T / 2}`).join(' ')}"/>`;
  g += `<text x="${X(p.sortie) + T / 2}" y="${Y(p.sortie) + T / 2 + 10}" class="lab5-fromage" text-anchor="middle">🧀</text>`;
  if (p.depart !== p.sortie) g += `<text x="${X(p.depart) + 8}" y="${Y(p.depart) + 16}" class="lab5-maison">🏠</text>`;
  // les murs : le tour, puis les murs intérieurs fermés
  let murs = '';
  for (let c = 0; c < N; c++) for (let d = 0; d < 4; d++) {
    if (passage(p, c, d)) continue;
    const v = voisin(c, d);
    if (v !== null && v < c) continue; // (un mur intérieur, dessiné une seule fois)
    const x = X(c), y = Y(c);
    const seg = [[x, y, x + T, y], [x + T, y, x + T, y + T], [x, y + T, x + T, y + T], [x, y, x, y + T]][d];
    murs += `M${seg[0]},${seg[1]} L${seg[2]},${seg[3]} `;
  }
  g += `<path d="${murs}" class="lab5-mur"/>`;
  const regard = DIRS[s.r].nom;
  const cx = X(s.c) + T / 2, cy = Y(s.c) + T / 2;
  g += `<g class="lab5-souris${s.dernier === 'bonk' ? ' bonk' : ''}" data-case="${s.c}" data-regard="${regard}">${svgSouris(cx, cy, T * 0.9, regard)}</g>`;
  if (s.dernier === 'bonk') {
    const v = DIRS[s.r];
    g += `<text x="${cx + v.dx * T * 0.42}" y="${cy + v.dy * T * 0.42 + 5}" class="lab5-bonk" text-anchor="middle">💥</text>`;
  }
  const L = 2 * M + COTE * T;
  return `<svg viewBox="0 0 ${L} ${L}" class="lab5-svg" role="img" aria-label="la souris est en ${nomCase(s.c)}, elle regarde vers ${NOMS_REGARD[s.r]}">${g}</svg>`;
}

export function creerVueLabyrinthe(zone, { titre = '🐭 le labyrinthe 5 × 5' } = {}) {
  const dessin = el('div', { class: 'lab5-dessin' });
  const compteurs = el('div', { class: 'lab5-compteurs', 'aria-live': 'polite' });
  const v = { el: el('figure', { class: 'sortie lab5' }, dessin, compteurs, el('figcaption', {}, titre)), dernier: null };
  zone.append(v.el);
  v.montrer = (s) => {
    if (!s) return;
    dessin.innerHTML = svgLabyrinthe(s);
    const bonk = s.dernier === 'bonk';
    compteurs.innerHTML = `<span class="lab5-pas">👣 <b>${s.pas}</b> pas</span> <span>↻ <b>${s.virages}</b> virage${s.virages > 1 ? 's' : ''}</span> <span class="lab5-bosses${bonk ? ' bonk' : ''}">💥 <b>${s.bosses}</b> bonk${s.bosses > 1 ? 's' : ''}</span>`
      + `<span class="lab5-ou">en <b>${nomCase(s.c)}</b>, regarde vers ${NOMS_REGARD[s.r]}${s.c === s.plan.sortie ? ' · 🧀 <b>sur le fromage !</b>' : ''}</span>`;
    v.el.dataset.case = String(s.c); v.el.dataset.regard = DIRS[s.r].nom; v.el.dataset.pas = String(s.pas); v.el.dataset.bosses = String(s.bosses);
    v.el.dataset.arrivee = String(s.c === s.plan.sortie);
    v.dernier = { c: s.c, r: s.r, pas: s.pas, bosses: s.bosses };
  };
  return v;
}
