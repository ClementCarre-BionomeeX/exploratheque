// SPDX-License-Identifier: LGPL-3.0-or-later
// Les sorties du processeur (vague 5) : ce que « AFFICHER » montre, de trois façons, branchées sur la même sortie
// ÉCRAN (8 fils) du processeur :
//   - une rangée de 8 LED : les 8 fils tels quels (le nombre en binaire) ;
//   - un afficheur 7 segments de 3 chiffres : le même nombre en décimal (un petit décodeur, comme sur un réveil) ;
//   - un petit écran : la liste des nombres affichés, l'un sous l'autre (le dernier en bas).
//
//   const s = creerSorties(zone)   puis   s.montrer(affiches)   (la liste des nombres affichés depuis le début)
//   SEGMENTS[chiffre] = 'abcdefg' : les segments allumés (a en haut, puis dans le sens des aiguilles, g au milieu)
import { el } from '../../../commun/outils.js';

export const SEGMENTS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
/** Les segments allumés pour un nombre de 0 à 255, sur 3 chiffres (sans zéros devant) ; null = rien d'affiché */
export function segmentsDe(n) {
  if (n === null || n === undefined) return ['', '', ''];
  const t = String(n & 255).padStart(3, ' ');
  return [...t].map((c) => (c === ' ' ? '' : SEGMENTS[+c]));
}

const NS = 'http://www.w3.org/2000/svg';
/** Le dessin d'un chiffre : les 7 segments (x, y = coin haut-gauche) */
function chiffre(x, y) {
  const w = 34, h = 30, e = 7; // largeur, demi-hauteur, épaisseur
  const hor = (cx, cy) => `M${cx + e / 2},${cy} l${e / 2},${-e / 2} h${w - 2 * e} l${e / 2},${e / 2} l${-e / 2},${e / 2} h${-(w - 2 * e)} z`;
  const ver = (cx, cy) => `M${cx},${cy + e / 2} l${e / 2},${e / 2} v${h - 2 * e} l${-e / 2},${e / 2} l${-e / 2},${-e / 2} v${-(h - 2 * e)} z`;
  const d = { a: hor(x, y), b: ver(x + w, y), c: ver(x + w, y + h), d: hor(x, y + 2 * h), e: ver(x, y + h), f: ver(x, y), g: hor(x, y + h) };
  return Object.entries(d).map(([s, p]) => `<path d="${p}" class="segment" data-seg="${s}"/>`).join('');
}

export function creerSorties(zone) {
  const leds = el('div', { class: 'leds-sortie', role: 'img', 'aria-label': 'les 8 LED de la sortie' },
    ...[128, 64, 32, 16, 8, 4, 2, 1].map((p) => el('span', { class: 'led-sortie', 'data-poids': p }, el('i'), el('small', {}, String(p)))));
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 160 84'); svg.setAttribute('class', 'sept-segments'); svg.setAttribute('role', 'img');
  svg.innerHTML = [0, 1, 2].map((k) => `<g class="chiffre-7" data-chiffre="${k}">${chiffre(12 + k * 50, 12)}</g>`).join('');
  const ecran = el('div', { class: 'petit-ecran', 'aria-live': 'polite' });
  zone.append(el('div', { class: 'sorties-cpu' },
    el('figure', { class: 'sortie' }, leds, el('figcaption', {}, '💡 les 8 fils (binaire)')),
    el('figure', { class: 'sortie' }, svg, el('figcaption', {}, '🔢 l\'afficheur 7 segments')),
    el('figure', { class: 'sortie' }, ecran, el('figcaption', {}, '📟 le petit écran'))));
  const s = {
    dernier: null,
    montrer(affiches = []) {
      const n = affiches.length ? affiches[affiches.length - 1] : null;
      s.dernier = n;
      leds.querySelectorAll('.led-sortie').forEach((x) => x.classList.toggle('un', n !== null && !!(n & +x.dataset.poids)));
      const segs = segmentsDe(n);
      svg.querySelectorAll('.chiffre-7').forEach((g, k) => g.querySelectorAll('.segment').forEach((p) => p.classList.toggle('un', segs[k].includes(p.dataset.seg))));
      svg.setAttribute('aria-label', n === null ? 'afficheur éteint' : `l'afficheur montre ${n}`);
      ecran.replaceChildren(...(affiches.length ? affiches.slice(-6).map((x) => el('div', {}, `> ${x}`)) : [el('div', { class: 'eteint' }, '(rien encore)')]),
        el('span', { class: 'curseur' }, '▮'));
      if (affiches.length > 6) ecran.prepend(el('div', { class: 'eteint' }, `… ${affiches.length - 6} de plus au-dessus`));
    },
  };
  s.montrer([]);
  return s;
}
