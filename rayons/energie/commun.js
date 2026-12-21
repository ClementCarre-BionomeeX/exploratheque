// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon ⚡ L'énergie : les petits outils partagés par tous les livres.
//   appli(zone)              une appli vide (titre + corps) qu'on remplit à chaque page (vider() arrête animations et minuteries)
//   s(balise, attrs, …)      un élément SVG
//   mot(m, def)              un mot expliqué (bulle)
//   grands(paires)           grosses valeurs lisibles [['étiquette', 'valeur'], …]
//   avantDeVoir(livre, options, { bloques, flous })   « hypothèse d'abord » : place « 🔬 Mon hypothèse » dans la page de
//                            gauche ; les commandes de l'appli qui montreraient la réponse restent bloquées jusqu'au verrou
//   barres(lignes, options)  un graphique en barres (échelle linéaire ou logarithmique), chaque barre lisible au toucher
//   joules(x), nb(x, d)      écrire une énergie, un nombre à la française
import { el, nombre } from '../../commun/outils.js';
import { placerHypothese } from '../../commun/hypothese.js';
import { commentLire, zoneLecture, lisible } from '../../commun/lire-graphique.js';

export { commentLire, zoneLecture, lisible, el, nombre };

const NS = 'http://www.w3.org/2000/svg';
export function s(balise, attrs = {}, ...enfants) {
  const n = document.createElementNS(NS, balise);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'texte') n.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const e of enfants.flat()) if (e) n.append(e);
  return n;
}

export const mot = (m, def) => `<span class="mot" data-def="${def.replace(/"/g, '&quot;')}">${m}</span>`;

export function appli(zone) {
  const titre = el('h3', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-en' });
  zone.append(titre, corps);
  return {
    zone, corps,
    titre(t) { titre.textContent = t; },
    vider() {
      clearInterval(this.minuteur); clearTimeout(this.attente); cancelAnimationFrame(this.anim);
      this.minuteur = null; this.anim = null;
      if (this.arret) { this.arret(); this.arret = null; }
      corps.replaceChildren();
    },
  };
}

export function grands(paires) {
  return el('div', { class: 'grands-en' }, ...paires.map(([e, v]) => el('div', {}, e, el('b', { html: String(v) }))));
}

/** Hypothèse d'abord : voir l'en-tête. Renvoie le composant (h.parier(v) pour les tests). */
export function avantDeVoir(livre, options, { bloques = [], flous = [], quandLibre = null } = {}) {
  const b = bloques.filter(Boolean), f = flous.filter(Boolean);
  const liberer = () => {
    for (const x of b) { x.disabled = false; x.classList.remove('attend-hyp-en'); x.removeAttribute('title'); }
    for (const x of f) x.classList.remove('flou-hyp-en');
    if (quandLibre) quandLibre();
  };
  for (const x of b) { x.disabled = true; x.classList.add('attend-hyp-en'); x.title = 'Verrouille d\'abord ton hypothèse (page de gauche)'; }
  for (const x of f) x.classList.add('flou-hyp-en');
  const h = placerHypothese(livre, { ...options, reveler: (v, x) => { liberer(); return options.reveler ? options.reveler(v, x) : undefined; } });
  const montrer = h.montrer;
  h.montrer = () => { montrer(); liberer(); };
  if (livre.app) { livre.app.hyp = h; livre.app.hyps = { ...(livre.app.hyps || {}), [options.id]: h }; }
  return h;
}

/** Un nombre à la française, avec d décimales au plus */
export const nb = (x, d = 0) => nombre(x, d);

/** Une énergie lisible : « 1 J », « 2,5 kJ », « 3,6 millions de J », « 6,2 × 10²⁰ J » */
export function joules(x) {
  const a = Math.abs(x);
  if (a === 0) return '0 J';
  if (a < 1e-3 || a >= 1e15) return `${puissanceDix(x)} J`;
  if (a < 1) return `${nombre(x, 3)} J`;
  if (a < 1e4) return `${nombre(x, a < 10 ? 1 : 0)} J`;
  if (a < 1e6) return `${nombre(x / 1e3, a < 1e5 ? 1 : 0)} kJ`;
  if (a < 1e9) return `${nombre(x / 1e6, 1)} million${x / 1e6 >= 2 ? 's' : ''} de J`;
  if (a < 1e12) return `${nombre(x / 1e9, 1)} milliard${x / 1e9 >= 2 ? 's' : ''} de J`;
  return `${nombre(x / 1e12, 1)} mille milliards de J`;
}

const EXP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** 6,2 × 10²⁰ */
export function puissanceDix(x, d = 1) {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / Math.pow(10, e);
  if (Math.abs(Number(m.toFixed(d))) >= 10) { m /= 10; return `${nombre(m, d)} × 10${String(e + 1).split('').map((c) => EXP[c]).join('')}`; }
  return `${nombre(m, d)} × 10${String(e).split('').map((c) => EXP[c]).join('')}`;
}

/**
 * Un graphique en barres horizontales, chaque barre lisible au toucher.
 * lignes : [{ t: 'étiquette', v: valeur, phrase: 'html', couleur }] ; options : { log, unite, format, max, min, titreAxe }
 * Renvoie l'élément (avec sa zone de lecture).
 */
export function barres(lignes, { log = false, format = (v) => nb(v), max, min, titreAxe = '', classe = '' } = {}) {
  const W = 520, H0 = 22, gauche = 170, droite = 70;
  const H = lignes.length * (H0 + 8) + 30;
  const vmax = max ?? Math.max(...lignes.map((l) => l.v));
  const vmin = min ?? (log ? Math.min(...lignes.map((l) => l.v)) / 3 : 0);
  const x = (v) => gauche + (W - gauche - droite) * (log ? (Math.log10(v) - Math.log10(vmin)) / (Math.log10(vmax) - Math.log10(vmin)) : v / vmax);
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, class: `barres-en ${classe}`, role: 'img', 'aria-label': titreAxe });
  const lecture = zoneLecture();
  lignes.forEach((l, i) => {
    const y = 6 + i * (H0 + 8);
    S.append(s('text', { x: gauche - 6, y: y + H0 * 0.7, 'text-anchor': 'end', class: 'etiq-en', texte: l.t }));
    const r = s('rect', { x: gauche, y, width: Math.max(2, x(l.v) - gauche), height: H0, rx: 4, fill: l.couleur || 'var(--rayon-energie)' });
    S.append(r, s('text', { x: x(l.v) + 4, y: y + H0 * 0.7, class: 'etiq-en', texte: format(l.v) }));
    lisible(r, l.phrase || `${l.t} : ${format(l.v)}`, lecture);
  });
  S.append(s('text', { x: gauche, y: H - 6, class: 'etiq-en petit', texte: titreAxe }));
  return el('div', { class: 'graphe-en' }, S, lecture);
}

/**
 * Un graphique en colonnes (verticales), chaque colonne lisible au toucher.
 * valeurs : [{ t: 'étiquette sous la colonne', v, phrase, couleur }] ; options : { titreAxe, max, H, etiquettes: true|'peu' }
 */
export function colonnes(valeurs, { titreAxe = '', max, H = 200, etiquettes = true, format = (v) => nb(v) } = {}) {
  const W = 480, bas = H - 34, n = valeurs.length, pas = (W - 20) / n, l = Math.max(1, pas * 0.8);
  const vmax = max ?? Math.max(...valeurs.map((x) => x.v));
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'colonnes-en', role: 'img', 'aria-label': titreAxe });
  const lecture = zoneLecture('Touche une colonne pour lire sa valeur en phrase.');
  S.append(s('line', { x1: 10, y1: bas, x2: W - 10, y2: bas, stroke: '#555' }));
  valeurs.forEach((x, i) => {
    const h = vmax ? (x.v / vmax) * (bas - 24) : 0;
    const cx = 10 + i * pas + (pas - l) / 2;
    const r = s('rect', { x: cx, y: bas - Math.max(h, x.v > 0 ? 1 : 0), width: l, height: Math.max(h, x.v > 0 ? 1 : 0), fill: x.couleur || 'var(--rayon-energie)' });
    // une zone de toucher haute, même pour une colonne minuscule
    const toucher = s('rect', { x: 10 + i * pas, y: 10, width: pas, height: bas - 10, fill: 'transparent' });
    const g = s('g', {}, toucher, r);
    S.append(g);
    if (etiquettes === true || (etiquettes === 'peu' && i % Math.ceil((n - 1) / 10) === 0)) S.append(s('text', { x: cx + l / 2, y: bas + 15, 'text-anchor': 'middle', class: 'etiq-en petit', texte: x.t }));
    if (etiquettes === true && n <= 12) S.append(s('text', { x: cx + l / 2, y: bas - h - 5, 'text-anchor': 'middle', class: 'etiq-en petit', texte: format(x.v) }));
    lisible(g, x.phrase || `${x.t} : ${format(x.v)}`, lecture);
  });
  S.append(s('text', { x: W / 2, y: H - 3, 'text-anchor': 'middle', class: 'etiq-en petit', texte: titreAxe }));
  return el('div', { class: 'graphe-en' }, S, lecture);
}
