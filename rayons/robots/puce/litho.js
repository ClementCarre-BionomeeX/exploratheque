// SPDX-License-Identifier: LGPL-3.0-or-later
// Le petit jeu de la photolithographie (livre « Comment on fabrique une puce ») : une galette dopée P vue en coupe,
// qu'on couvre de résine, qu'on éclaire à travers un masque, qu'on développe, qu'on dope N par les fenêtres, puis qu'on nettoie.
// But : deux zones N séparées par du P, comme le MOSFET du livre « Le transistor ».
// Sans DOM : ETAPES, MASQUES, appliquer(etat, etape, masque), reussi(etat). Le dessin : creerLitho(parent, { quand }).
import { el } from '../../../commun/outils.js';
import { s } from '../../science/modeles/dessins.js';

export const COLONNES = 12;
/** Les masques : true = la lumière passe à cet endroit */
export const MASQUES = {
  milieu: { nom: 'une fenêtre au milieu', trous: [4, 5, 6, 7] },
  deux: { nom: 'deux fenêtres', trous: [2, 3, 8, 9] },
  plein: { nom: 'tout ouvert', trous: [...Array(COLONNES).keys()] },
};
export const ETAPES = [
  { id: 'resine', t: '1. Étaler la résine' },
  { id: 'lumiere', t: '2. Éclairer à travers le masque' },
  { id: 'developper', t: '3. Développer (enlever la résine éclairée)' },
  { id: 'doper', t: '4. Doper N par les trous' },
  { id: 'nettoyer', t: '5. Enlever la résine' },
];

export const nouvelle = () => ({ dope: Array(COLONNES).fill('p'), resine: Array(COLONNES).fill('rien'), fait: [] });

/** Applique une étape ; renvoie { ok, message } (l'état est modifié seulement si ok) */
export function appliquer(e, etape, masque) {
  const M = MASQUES[masque];
  switch (etape) {
    case 'resine':
      e.resine = Array(COLONNES).fill('resine'); e.fait = ['resine'];
      return { ok: true, message: 'La galette est couverte d\'une fine couche de résine qui réagit à la lumière.' };
    case 'lumiere':
      if (!e.resine.includes('resine')) return { ok: false, message: 'Il n\'y a pas de résine à éclairer : commence par l\'étaler.' };
      for (const k of M.trous) if (e.resine[k] === 'resine') e.resine[k] = 'eclairee';
      e.fait.push('lumiere');
      return { ok: true, message: `La lumière passe par les trous du masque (${M.nom}) et change la résine en dessous.` };
    case 'developper':
      if (!e.resine.includes('eclairee')) return { ok: false, message: 'Aucune résine n\'a été éclairée : rien à enlever.' };
      e.resine = e.resine.map((r) => (r === 'eclairee' ? 'rien' : r)); e.fait.push('developper');
      return { ok: true, message: 'Le bain enlève la résine éclairée : des fenêtres s\'ouvrent sur le silicium.' };
    case 'doper':
      if (!e.resine.includes('resine') && !e.fait.includes('developper')) return { ok: false, message: 'Sans résine pour protéger, tout serait dopé : étale d\'abord la résine, éclaire, développe.' };
      e.dope = e.dope.map((d, k) => (e.resine[k] === 'rien' ? 'n' : d)); e.fait.push('doper');
      return { ok: true, message: 'Le phosphore entre seulement par les fenêtres : la résine protège le reste.' };
    case 'nettoyer':
      e.resine = Array(COLONNES).fill('rien'); e.fait.push('nettoyer');
      return { ok: true, message: 'On enlève toute la résine. On voit les zones dopées.' };
    default: return { ok: false, message: '' };
  }
}

/** Deux zones N séparées par du P, et du P sur les bords : la base d'un MOSFET */
export function reussi(e) {
  const t = e.dope.join('').replace(/(.)\1+/g, '$1');
  return t === 'pnpnp' && !e.resine.includes('resine');
}

export function creerLitho(parent, { quand = () => {}, masque: depart = 'milieu' } = {}) {
  let etat = nouvelle();
  let masque = depart; // pas le bon masque au départ : c'est à l'enfant de le trouver (hypothèse d'abord)
  const C = 34, X0 = 20, L = X0 * 2 + COLONNES * C;
  const S = s('svg', { class: 'litho-puce', viewBox: `0 0 ${L} 190`, role: 'img', 'aria-label': 'une galette de silicium vue en coupe, avec la résine, le masque et la lumière' });
  const info = el('div', { class: 'q-sci', 'aria-live': 'polite' }, 'Choisis un masque, puis fais les étapes dans l\'ordre.');
  function dessiner(eclair = false) {
    S.replaceChildren();
    // la lumière et le masque
    const M = MASQUES[masque];
    for (let k = 0; k < COLONNES; k++) {
      const x = X0 + k * C;
      const trou = M.trous.includes(k);
      S.append(s('rect', { x, y: 30, width: C, height: 12, fill: trou ? '#fff' : '#333', stroke: '#333' }));
      if (eclair && trou) S.append(s('rect', { x: x + 4, y: 20, width: C - 8, height: 72, fill: '#9b6dff', opacity: 0.35 }));
    }
    S.append(s('text', { x: L / 2, y: 14, 'text-anchor': 'middle', class: 'etiquette', style: 'font-size:13px', texte: `masque : ${M.nom}` }));
    for (let k = 0; k < COLONNES; k++) {
      const x = X0 + k * C;
      const r = etat.resine[k];
      if (r !== 'rien') S.append(s('rect', { x, y: 92, width: C, height: 14, fill: r === 'eclairee' ? '#d9c2ff' : '#c43dbd', stroke: '#6a1a66' }));
      S.append(s('rect', { x, y: 106, width: C, height: 60, fill: etat.dope[k] === 'n' ? '#f6b26b' : '#9fd39a', stroke: '#5a6a80' }),
        s('text', { x: x + C / 2, y: 142, 'text-anchor': 'middle', class: 'etiquette', texte: etat.dope[k].toUpperCase() }));
    }
    S.append(s('text', { x: L / 2, y: 184, 'text-anchor': 'middle', class: 'etiquette', style: 'font-size:13px', texte: 'la galette, vue en coupe (en violet : la résine)' }));
  }
  const boutonsMasque = Object.entries(MASQUES).map(([k, m]) => el('button', { 'data-masque': k, 'aria-pressed': String(k === masque), onclick: () => { masque = k; for (const b of boutonsMasque) b.setAttribute('aria-pressed', String(b.dataset.masque === k)); dessiner(); } }, m.nom));
  const boutonsEtapes = ETAPES.map((x) => el('button', { 'data-etape': x.id, onclick: () => faire(x.id) }, x.t));
  function faire(id) {
    const r = appliquer(etat, id, masque);
    info.textContent = r.message;
    dessiner(id === 'lumiere' && r.ok);
    if (r.ok && reussi(etat)) { info.textContent += ' 🎉 Deux zones N dans du silicium P : la base d\'un MOSFET !'; quand('reussi'); }
    quand('etape', { id, ok: r.ok });
  }
  const recommencer = el('button', { onclick: () => { quand('nouvelle'); etat = nouvelle(); info.textContent = 'Nouvelle galette, dopée P.'; dessiner(); } }, '🔄 Nouvelle galette');
  const boite = el('div', { class: 'corps-elec' }, el('div', { class: 'outils-puce' }, el('b', {}, 'Masque : '), ...boutonsMasque), el('div', { class: 'boite-cristal' }, S), el('div', { class: 'etapes-puce' }, ...boutonsEtapes, recommencer), info);
  parent.append(boite);
  dessiner();
  return { boite, faire, masque(k) { boutonsMasque.find((b) => b.dataset.masque === k).click(); }, etat: () => etat };
}
