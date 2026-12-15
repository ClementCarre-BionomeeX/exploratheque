// SPDX-License-Identifier: LGPL-3.0-or-later
// Le dessin du périphérique LABYRINTHE-2 (étape B du processeur labyrinthe) : la grille 5 × 5, ses murs (ceux qu'on
// a cassés disparaissent), la marque de chaque case (un nombre, la case teintée quand elle n'est pas 0), la souris sur
// la case X (le « pion » des algorithmes du rayon Labyrinthes), le fromage, et un chemin à surligner (les cases
// affichées par un programme qui cherche la sortie). Sous le dessin : murs cassés, passages, cases marquées, et le
// verdict « parfait ? » (tout est relié, aucune boucle : 24 passages pour 25 cases).
//
//   const v = creerVueLabyrinthe2(zone, { titre })   puis   v.montrer(lab, { x, chemin, fromage })
//   lab : l'état de peripheriques2.js ; x : la case de la souris (le registre X ; ≥ 25 : pas de souris)
import { el } from '../../../commun/outils.js';
import { COTE, N, xDe, yDe, passage, voisin, nomCase } from './souris.js';
import { estParfait } from './labyrinthe5.js';
import { svgSouris } from '../../labyrinthes/boite/dessin.js';

const T = 56, M = 10;

export function svgLabyrinthe2(lab, { x = 255, chemin = [], fromage = null } = {}) {
  const p = lab.plan;
  const X = (c) => M + xDe(c) * T, Y = (c) => M + yDe(c) * T;
  let g = '';
  const surChemin = new Set(chemin);
  for (let c = 0; c < N; c++) {
    const m = lab.marques[c];
    g += `<rect x="${X(c)}" y="${Y(c)}" width="${T}" height="${T}" class="lab5-case${m ? ' marquee' : ''}${surChemin.has(c) ? ' chemin' : ''}" data-case="${c}"/>`;
    if (m) g += `<text x="${X(c) + T - 6}" y="${Y(c) + T - 7}" class="lab2-marque" text-anchor="end">${m}</text>`;
  }
  if (chemin.length > 1) g += `<polyline class="lab2-chemin" points="${chemin.filter((c) => c < N).map((c) => `${X(c) + T / 2},${Y(c) + T / 2}`).join(' ')}"/>`;
  if (fromage !== null && fromage < N) g += `<text x="${X(fromage) + T / 2}" y="${Y(fromage) + T / 2 + 10}" class="lab5-fromage" text-anchor="middle">🧀</text>`;
  let murs = '';
  for (let c = 0; c < N; c++) for (let d = 0; d < 4; d++) {
    if (passage(p, c, d)) continue;
    const v = voisin(c, d);
    if (v !== null && v < c) continue;
    const x0 = X(c), y0 = Y(c);
    const s = [[x0, y0, x0 + T, y0], [x0 + T, y0, x0 + T, y0 + T], [x0, y0 + T, x0 + T, y0 + T], [x0, y0, x0, y0 + T]][d];
    murs += `M${s[0]},${s[1]} L${s[2]},${s[3]} `;
  }
  g += `<path d="${murs}" class="lab5-mur"/>`;
  for (let c = 0; c < N; c++) g += `<text x="${X(c) + 5}" y="${Y(c) + 13}" class="lab2-nom">${nomCase(c)}</text>`;
  if (x < N) g += `<g class="lab5-souris" data-case="${x}">${svgSouris(X(x) + T / 2, Y(x) + T / 2, T * 0.8, 'est')}</g>`;
  const L = 2 * M + COTE * T;
  return `<svg viewBox="0 0 ${L} ${L}" class="lab5-svg" role="img" aria-label="${x < N ? `la souris (le registre X) est en ${nomCase(x)}` : 'la souris est hors de la grille'}">${g}</svg>`;
}

/** Les passages ouverts (murs intérieurs cassés), sur 40 */
export function compterPassages(lab) {
  let n = 0;
  for (let c = 0; c < N; c++) for (const d of [1, 2]) if (voisin(c, d) !== null && passage(lab.plan, c, d)) n++;
  return n;
}

export function creerVueLabyrinthe2(zone, { titre = '🧭 le labyrinthe-2 (5 × 5)' } = {}) {
  const dessin = el('div', { class: 'lab5-dessin' });
  const compteurs = el('div', { class: 'lab5-compteurs', 'aria-live': 'polite' });
  const v = { el: el('figure', { class: 'sortie lab5 lab2' }, dessin, compteurs, el('figcaption', {}, titre)) };
  zone.append(v.el);
  v.montrer = (lab, { x = 255, chemin = [], fromage = null } = {}) => {
    if (!lab) return;
    dessin.innerHTML = svgLabyrinthe2(lab, { x, chemin, fromage });
    const ouverts = compterPassages(lab);
    const marquees = Array.from(lab.marques).filter(Boolean).length;
    const parfait = estParfait(lab.plan);
    compteurs.innerHTML = `<span>🔨 <b>${ouverts}</b> passage${ouverts > 1 ? 's' : ''} sur 40 murs</span> <span>✏️ <b>${marquees}</b> case${marquees > 1 ? 's' : ''} marquée${marquees > 1 ? 's' : ''}</span>`
      + `<span class="lab5-ou">${x < N ? `🐭 X = ${x} : la case <b>${nomCase(x)}</b>` : `X = ${x} : pas une case de la grille`}${parfait ? ' · ✅ <b>labyrinthe parfait</b>' : ouverts === N - 1 ? ' · 24 passages, mais pas tout relié' : ''}</span>`;
    Object.assign(v.el.dataset, { passages: String(ouverts), marquees: String(marquees), parfait: String(parfait), x: String(x) });
  };
  return v;
}
