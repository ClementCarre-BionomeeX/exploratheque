// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Lire un graphique : petits outils partagés par les rayons
// =====================================================================
//  Pour un enfant qui n'a jamais vu d'histogramme, chaque graphique doit :
//   - nommer ses axes en mots (avec l'unité) et graduer l'axe vertical ;
//   - avoir une aide « ❓ Comment lire ce graphique » (étapes courtes) ;
//   - dire une phrase quand on touche une barre ou un point.
//
//  pasJoli(max, cibles)                 un pas « rond » (1, 2, 5, 10, 20, 50…) pour graduer de 0 à max
//  graduations(max, { cibles, entier }) les valeurs des traits : [0, pas, 2·pas, …]
//  poserAxe(graphe, { max, format, cibles, entier })
//        pose dans `graphe` (qui reçoit la classe « avec-axe ») des traits horizontaux légers
//        et, à gauche, leurs nombres. Les barres du graphe doivent aller de 0 (bas) à max (haut).
//  titreAxe(texte, sens)                « ↑ combien de fois » (sens 'y') ou « somme des deux dés → » (sens 'x')
//  aideLecture(etapes, { titre, ouvert, apres })  un dépliant <details> avec une liste d'étapes (HTML)
//  phraseLecture()                      une zone où s'écrit la phrase de lecture (aria-live)
//
//  Styles : rayons/graphiques/lecture.css (importé par rayons/rayons.css).
//  Ce module pourrait aller dans commun/ un jour : il ne dépend d'aucun rayon.
// =====================================================================
import { el, nombre } from '../../commun/outils.js';

export function pasJoli(max, cibles = 4, entier = true) {
  if (!(max > 0)) return 1;
  const brut = max / cibles;
  const puissance = 10 ** Math.floor(Math.log10(brut));
  let pas = 10 * puissance;
  for (const m of [1, 2, 2.5, 5, 10]) if (m * puissance >= brut) { pas = m * puissance; break; }
  if (entier) pas = Math.max(1, Math.round(pas));
  return pas;
}

export function graduations(max, { cibles = 4, entier = true } = {}) {
  const pas = pasJoli(max, cibles, entier);
  const t = [];
  for (let k = 0; k * pas <= max * 1.0001 && k < 50; k++) t.push(+(k * pas).toFixed(6));
  return t;
}

export function poserAxe(graphe, { max, format = (x) => nombre(x, 2), cibles = 4, entier = true } = {}) {
  graphe.classList.add('avec-axe');
  for (const n of [...graphe.querySelectorAll(':scope > .axe-grad')]) n.remove();
  if (!(max > 0)) return;
  const traits = graduations(max, { cibles, entier }).map((v) => el('div', {
    class: `axe-grad${v === 0 ? ' zero' : ''}`, 'aria-hidden': 'true', style: { bottom: `${(v / max) * 100}%` },
  }, el('span', {}, format(v))));
  graphe.prepend(...traits);
}

export function titreAxe(texte, sens = 'y') {
  return el('div', { class: `axe-titre axe-titre-${sens}` }, sens === 'y' ? '↑ ' : '', texte, sens === 'x' ? ' →' : '');
}

export function aideLecture(etapes, { titre = 'Comment lire ce graphique', ouvert = false, apres = '' } = {}) {
  const d = el('details', { class: 'aide-lire', open: ouvert || null });
  d.append(el('summary', {}, `❓ ${titre}`));
  const liste = el('ol');
  for (const e of etapes) liste.append(el('li', { html: e }));
  d.append(liste);
  if (apres) d.append(el('div', { class: 'aide-apres', html: apres }));
  return d;
}

/** Remplace les étapes d'un dépliant déjà posé (garde son état ouvert/fermé) */
export function changerAide(d, etapes, apres = '') {
  const liste = d.querySelector('ol');
  liste.replaceChildren(...etapes.map((e) => el('li', { html: e })));
  const a = d.querySelector('.aide-apres');
  if (a) a.innerHTML = apres; else if (apres) d.append(el('div', { class: 'aide-apres', html: apres }));
}

export function phraseLecture() {
  return el('div', { class: 'lecture-phrase', 'aria-live': 'polite' });
}

/** Petite image : une règle ordinaire contre une règle « ×10 à chaque pas » (échelle logarithmique) */
export function dessinEchelleX10(max = 10000) {
  const L = 300, g = 14, d = 14;
  const etapes = [];
  for (let v = 1; v <= max; v *= 10) etapes.push(v);
  const Xn = (v) => g + (v / max) * (L - g - d);
  const Xl = (v) => g + (Math.log10(v) / Math.log10(max)) * (L - g - d);
  const ancre = (i) => (i === etapes.length - 1 ? 'end' : i === 0 ? 'start' : 'middle');
  let s = `<svg viewBox="0 0 ${L} 104" class="echelle-x10" role="img" aria-label="Une règle ordinaire et une règle où chaque pas multiplie par 10">`;
  s += `<text x="${g}" y="12" class="ex-titre">Règle ordinaire : 1, 10 et 100 sont tassés à gauche</text>`;
  s += `<line x1="${g}" x2="${L - d}" y1="30" y2="30" class="ex-regle"/>`;
  etapes.forEach((v) => { s += `<line x1="${Xn(v)}" x2="${Xn(v)}" y1="24" y2="36" class="ex-trait"/>`; });
  s += `<line x1="${Xn(max / 2)}" x2="${Xn(max / 2)}" y1="26" y2="34" class="ex-trait"/>`;
  s += `<text x="${g - 4}" y="48" class="ex-nb">1, 10, 100</text>`;
  s += `<text x="${Xn(max / 2)}" y="48" text-anchor="middle" class="ex-nb">${nombre(max / 2)}</text>`;
  s += `<text x="${L - d + 6}" y="48" text-anchor="end" class="ex-nb">${nombre(max)}</text>`;
  s += `<text x="${g}" y="66" class="ex-titre">Règle « ×10 » : chaque pas multiplie par 10</text>`;
  s += `<line x1="${g}" x2="${L - d}" y1="80" y2="80" class="ex-regle"/>`;
  etapes.forEach((v, i) => { s += `<line x1="${Xl(v)}" x2="${Xl(v)}" y1="74" y2="86" class="ex-trait"/><text x="${i === etapes.length - 1 ? L - d + 6 : i === 0 ? g - 4 : Xl(v)}" y="100" text-anchor="${ancre(i)}" class="ex-nb">${nombre(v)}</text>`; });
  s += '</svg>';
  return `<div class="echelle-x10-boite">${s}</div>`;
}
