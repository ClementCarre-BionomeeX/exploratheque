// SPDX-License-Identifier: LGPL-3.0-or-later
// Dessins partagés du rayon Vivant : comparaison de tailles, jauge de profondeur.
// Les repères (pièce, bus, fosse des Mariannes…) viennent de rayons/vivant/donnees/reperes.json (sourcés, vérifiés par construire.mjs).
import { el, nombre } from '../../../commun/outils.js';
import { longueur, joli, adresseImage, Le, est } from './especes.js';

export const REPERES = await fetch(new URL('../donnees/reperes.json', import.meta.url)).then((r) => r.json());
const R = Object.fromEntries(REPERES.map((r) => [r.id, r]));
export const repere = (id) => R[id];

const NS = 'http://www.w3.org/2000/svg';
export function svg(balise, attrs = {}, texte) {
  const n = document.createElementNS(NS, balise);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v);
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** Ta taille (mètres), gardée dans ce navigateur ; 1,40 m par défaut (à remplacer par ta vraie taille) */
export function tailleEnfant() {
  try { const t = Number(localStorage.getItem('vivant-taille-enfant')); if (t >= 0.8 && t <= 2.2) return t; } catch (e) { /* mémoire indisponible */ }
  return 1.4;
}

/** Les repères proposés pour comparer une taille sur une fiche */
export function REPERES_TAILLE() {
  return [
    { id: 'piece', nom: 'une pièce de 1 €', icone: '🪙', taille: R.piece.taille_m },
    { id: 'regle', nom: 'une règle de 30 cm', icone: '📏', taille: 0.3 },
    { id: 'toi', nom: `toi (${nombre(Math.round(tailleEnfant() * 100))} cm)`, icone: '🧒', taille: tailleEnfant() },
    { id: 'bus', nom: R.bus.nom, icone: '🚌', taille: R.bus.taille_m },
  ];
}

/** « 3,2 fois plus long », « 120 fois plus court », « presque pareil » */
export function rapportTexte(a, b, e = {}) {
  const accord = e.genre === 'f' ? 'e' : e.genre === 'pl' ? 's' : '';
  const r = a / b;
  if (r > 0.9 && r < 1.1) return 'à peu près de la même taille que';
  const x = r >= 1 ? r : 1 / r;
  const t = x < 10 ? nombre(x, 1) : nombre(Math.round(x));
  return r >= 1 ? `${t} fois plus grand${accord} que` : `${t} fois plus petit${accord} que`;
}

/** Deux barres à la même échelle : l'espèce et un repère */
export function comparaison(e, r) {
  const L = 600; const g = 10; const H = 150;
  const max = Math.max(e.taille_m, r.taille);
  const echelle = (L - 2 * g) / max;
  const larg = (m) => Math.max(1.5, m * echelle);
  const s = svg('svg', { viewBox: `0 0 ${L} ${H}`, class: 'vv-svg-comparaison', role: 'img', 'aria-label': `Comparaison : ${e.nomFr} et ${r.nom}` });
  const ligne = (y, m, nom, couleur, image) => {
    const w = larg(m); const hb = 36;
    s.append(svg('text', { x: g, y: y - 6, 'font-size': 16, 'font-weight': 800, fill: '#2b2620' }, `${nom} : ${longueur(m)}`));
    if (image && w > 30) {
      const id = `motif-${Math.random().toString(36).slice(2)}`;
      const def = svg('defs'); const cp = svg('clipPath', { id }); cp.append(svg('rect', { x: g, y, width: w, height: hb, rx: 8 })); def.append(cp); s.append(def);
      s.append(svg('rect', { x: g, y, width: w, height: hb, rx: 8, fill: '#f3eee2' }));
      s.append(svg('image', { href: image, x: g, y, width: w, height: hb, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#${id})` }));
      s.append(svg('rect', { x: g, y, width: w, height: hb, rx: 8, fill: 'none', stroke: couleur, 'stroke-width': 3 }));
    } else s.append(svg('rect', { x: g, y, width: w, height: hb, rx: Math.min(8, w / 2), fill: couleur }));
    if (w < 6) {
      s.append(svg('circle', { cx: g + w / 2, cy: y + hb / 2, r: 14, fill: 'none', stroke: couleur, 'stroke-width': 2, 'stroke-dasharray': '3 3' }));
      s.append(svg('text', { x: g + 22, y: y + hb / 2 + 5, 'font-size': 13, fill: '#6b6052' }, '← si petit qu\'on le voit à peine'));
    }
  };
  ligne(26, e.taille_m, e.nomFr, '#2f6a5a', e.photo ? adresseImage(e.photo.fichier) : null);
  ligne(92, r.taille, `${r.icone} ${r.nom}`, '#b07a48');
  // flèche du dessus et règle
  s.append(svg('text', { x: L / 2, y: H - 4, 'text-anchor': 'middle', 'font-size': 12, fill: '#6b6052' }, `même échelle : toute la largeur = ${longueur(max)}`));
  const phrase = el('p', { class: 'vv-rapport', html: `<b>${Le(e)}</b> ${est(e)} <b>${rapportTexte(e.taille_m, r.taille, e)}</b> ${r.nom}.` });
  return el('div', {}, s, phrase);
}

/** Jauge verticale de la profondeur (0 à 11 000 m) avec une bande par espèce */
export function jaugeProfondeur(liste, { hauteur = 340, largeur = 600 } = {}) {
  const fond = R.mariannes.taille_m; const MAX = 11000;
  const y = (m) => 20 + (m / MAX) * (hauteur - 40);
  const s = svg('svg', { viewBox: `0 0 ${largeur} ${hauteur}`, class: 'vv-svg-jauge', role: 'img', 'aria-label': 'Jauge de profondeur' });
  const degr = svg('linearGradient', { id: 'vv-mer', x1: 0, x2: 0, y1: 0, y2: 1 });
  degr.append(svg('stop', { offset: '0', 'stop-color': '#5aa9e0' }), svg('stop', { offset: '0.1', 'stop-color': '#1b4a70' }), svg('stop', { offset: '1', 'stop-color': '#050d1a' }));
  const defs = svg('defs'); defs.append(degr); s.append(defs);
  s.append(svg('rect', { x: 70, y: y(0), width: 120, height: y(fond) - y(0), fill: 'url(#vv-mer)', rx: 6 }));
  for (let m = 0; m <= MAX; m += 1000) {
    s.append(svg('line', { x1: 62, x2: 70, y1: y(m), y2: y(m), stroke: '#6b6052' }));
    s.append(svg('text', { x: 58, y: y(m) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#6b6052' }, m ? `${nombre(m)} m` : 'surface'));
  }
  // repères
  const nuit = R['sans-lumiere'].taille_m;
  s.append(svg('line', { x1: 70, x2: 190, y1: y(nuit), y2: y(nuit), stroke: '#ffd76a', 'stroke-dasharray': '4 3' }));
  s.append(svg('text', { x: 196, y: y(nuit) + 4, 'font-size': 11, fill: '#8a6d00' }, `🌑 au plus tard vers ${nombre(nuit)} m : moins de 1 % de la lumière du Soleil`));
  s.append(svg('text', { x: 196, y: y(fond) + 4, 'font-size': 11, fill: '#2b2620' }, `⬇ fond de la fosse des Mariannes : ${nombre(fond)} m`));
  const tour = R['tour-eiffel'].taille_m;
  s.append(svg('rect', { x: 46 - 4, y: y(0), width: 8, height: y(tour) - y(0), fill: '#b07a48' }));
  s.append(svg('text', { x: 4, y: y(tour) + 12, 'font-size': 10, fill: '#5e3a1f' }, `🗼 ${tour} m`));
  liste.forEach((e, i) => {
    if (!e.profondeur_m) return;
    const x = 80 + (i % 5) * 20;
    const h = Math.max(4, y(e.profondeur_m.max) - y(e.profondeur_m.min));
    s.append(svg('rect', { x, y: y(e.profondeur_m.min), width: 14, height: h, rx: 6, fill: '#ff9b5a', stroke: '#fff', 'stroke-width': 1.5 }));
    if (liste.length === 1) s.append(svg('text', { x: 196, y: Math.min(hauteur - 30, Math.max(y(e.profondeur_m.min) + 14, y(nuit) + 22)), 'font-size': 13, 'font-weight': 800, fill: '#c0392b' }, `◀ ${e.nomFr} : ${nombre(e.profondeur_m.min)} à ${nombre(e.profondeur_m.max)} m`));
  });
  return s;
}
