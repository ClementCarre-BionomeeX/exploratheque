// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits graphiques SVG de la planche « La méthode » : nuage de points (avec ou sans ligne) et barres.
// Conventions de rayons/graphiques/lecture.js : axes gradués avec des nombres « ronds », titres d'axes en mots
// (posés autour par la page avec titreAxe), toucher un point ou une barre écrit sa phrase dans une zone de lecture.
import { nombre } from '../../../commun/outils.js';
import { pasJoli } from '../../graphiques/lecture.js';

const NS = 'http://www.w3.org/2000/svg';
const creer = (balise, attrs = {}) => { const n = document.createElementNS(NS, balise); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };

/** Les graduations d'un axe de min à max (pas « rond ») */
export function traits(min, max, cibles = 5) {
  if (!(max > min)) max = min + 1;
  const pas = pasJoli(max - min, cibles, false);
  const t = [];
  for (let v = Math.ceil(min / pas - 1e-9) * pas; v <= max + 1e-9 && t.length < 40; v += pas) t.push(+v.toFixed(6));
  return t;
}

/** Bornes arrondies qui contiennent toutes les valeurs */
export function bornes(valeurs, { depuisZero = false, marge = 0.05 } = {}) {
  let min = Math.min(...valeurs), max = Math.max(...valeurs);
  if (depuisZero) min = Math.min(0, min);
  if (min === max) { min -= 1; max += 1; }
  const m = (max - min) * marge;
  const pas = pasJoli(max - min, 5, false);
  return { min: depuisZero && min >= 0 ? 0 : Math.floor((min - m) / pas) * pas, max: Math.ceil((max + m) / pas) * pas };
}

/**
 * Nuage de points.
 * points : [{ x, y, couleur, phrase (HTML), pale, forme: 'rond'|'carre' }]
 * axeX / axeY : { min, max, format }
 * relier : true → une ligne relie les points dans l'ordre (courbe)
 * zone : élément où écrire la phrase quand on touche un point
 */
export function nuageSVG({ points, axeX, axeY, relier = false, zone = null, largeur = 640, hauteur = 340, classe = '', etiquette = 'graphique' }) {
  const G = 52, D = 14, H = 12, B = 34;
  const X = (v) => G + ((v - axeX.min) / (axeX.max - axeX.min)) * (largeur - G - D);
  const Y = (v) => hauteur - B - ((v - axeY.min) / (axeY.max - axeY.min)) * (hauteur - B - H);
  const fx = axeX.format || ((v) => nombre(v, 1)), fy = axeY.format || ((v) => nombre(v, 1));
  const svg = creer('svg', { viewBox: `0 0 ${largeur} ${hauteur}`, class: `mt-graphe ${classe}`, role: 'img', 'aria-label': etiquette });
  for (const v of traits(axeY.min, axeY.max)) {
    svg.append(creer('line', { x1: G, x2: largeur - D, y1: Y(v), y2: Y(v), class: 'mt-grille' }));
    const t = creer('text', { x: G - 6, y: Y(v) + 4, 'text-anchor': 'end', class: 'mt-grad' }); t.textContent = fy(v); svg.append(t);
  }
  for (const v of (axeX.traits || traits(axeX.min, axeX.max, 7))) {
    svg.append(creer('line', { x1: X(v), x2: X(v), y1: hauteur - B, y2: hauteur - B + 5, class: 'mt-axe' }));
    const t = creer('text', { x: X(v), y: hauteur - B + 19, 'text-anchor': 'middle', class: 'mt-grad' }); t.textContent = fx(v); svg.append(t);
  }
  svg.append(creer('line', { x1: G, x2: largeur - D, y1: hauteur - B, y2: hauteur - B, class: 'mt-axe' }));
  svg.append(creer('line', { x1: G, x2: G, y1: H, y2: hauteur - B, class: 'mt-axe' }));
  if (relier && points.length > 1) svg.append(creer('polyline', { points: points.map((p) => `${X(p.x)},${Y(p.y)}`).join(' '), class: 'mt-ligne', style: `stroke:${points[0].couleur || '#2f6db5'}` }));
  for (const p of points) {
    const attrs = { class: `mt-pt${p.pale ? ' pale' : ''}`, fill: p.couleur || '#2f6db5', tabindex: '0', role: 'button' };
    const forme = p.forme === 'carre'
      ? creer('rect', { ...attrs, x: X(p.x) - 6, y: Y(p.y) - 6, width: 12, height: 12 })
      : creer('circle', { ...attrs, cx: X(p.x), cy: Y(p.y), r: p.rayon || 7 });
    if (zone && p.phrase) {
      const lire = () => { zone.innerHTML = `👉 ${p.phrase}`; svg.querySelectorAll('.lu').forEach((n) => n.classList.remove('lu')); forme.classList.add('lu'); };
      forme.addEventListener('click', lire);
      forme.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lire(); } });
    }
    svg.append(forme);
  }
  return svg;
}

/**
 * Barres (une par catégorie). barres : [{ nom, valeur, phrase, couleur }]
 */
export function barresSVG({ barres, axeY, zone = null, largeur = 640, hauteur = 300, etiquette = 'graphique en barres' }) {
  const G = 52, D = 14, H = 12, B = 40;
  const n = barres.length || 1;
  const pas = (largeur - G - D) / n;
  const Y = (v) => hauteur - B - ((v - axeY.min) / (axeY.max - axeY.min)) * (hauteur - B - H);
  const fy = axeY.format || ((v) => nombre(v, 1));
  const svg = creer('svg', { viewBox: `0 0 ${largeur} ${hauteur}`, class: 'mt-graphe', role: 'img', 'aria-label': etiquette });
  for (const v of traits(axeY.min, axeY.max)) {
    svg.append(creer('line', { x1: G, x2: largeur - D, y1: Y(v), y2: Y(v), class: 'mt-grille' }));
    const t = creer('text', { x: G - 6, y: Y(v) + 4, 'text-anchor': 'end', class: 'mt-grad' }); t.textContent = fy(v); svg.append(t);
  }
  barres.forEach((b, i) => {
    const x = G + i * pas + pas * 0.15, w = pas * 0.7;
    const r = creer('rect', { x, y: Y(Math.max(b.valeur, axeY.min)), width: w, height: Math.max(0, Y(axeY.min) - Y(b.valeur)), class: 'mt-barre', fill: b.couleur || '#5a86c8', tabindex: '0', role: 'button' });
    if (zone && b.phrase) {
      const lire = () => { zone.innerHTML = `👉 ${b.phrase}`; svg.querySelectorAll('.lu').forEach((k) => k.classList.remove('lu')); r.classList.add('lu'); };
      r.addEventListener('click', lire);
      r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lire(); } });
    }
    svg.append(r);
    const t = creer('text', { x: x + w / 2, y: hauteur - B + 17, 'text-anchor': 'middle', class: 'mt-grad' });
    t.textContent = b.nom.length > 14 && n > 4 ? `${b.nom.slice(0, 13)}…` : b.nom;
    svg.append(t);
  });
  svg.append(creer('line', { x1: G, x2: largeur - D, y1: Y(axeY.min), y2: Y(axeY.min), class: 'mt-axe' }));
  svg.append(creer('line', { x1: G, x2: G, y1: H, y2: hauteur - B, class: 'mt-axe' }));
  return svg;
}
