// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits morceaux d'interface partagés par les livres de dés.
//   choixDe(options)        rangée de boutons D4 … D20
//   dessinDe(valeur, de)    un petit dé dessiné (carré arrondi avec le nombre)
//   texteChance(f)          « 1/6 ≈ 16,7 % » (fraction empilée + pourcentage)
//   motChance(f)            « 1 chance sur 6 »
//   couleurValeur(v, min, max)  une couleur douce pour chaque valeur (grilles)
import { el, fractionHTML, pourcent, chancesSur, nombre } from '../../../commun/outils.js';
import { nomDe } from './des.js';

export const DES_ORDINAIRES = [4, 6, 8, 10, 12, 20];

/** Rangée de boutons pour choisir un dé. options : { valeur, des, surChoix(n), etiquette } */
export function choixDe({ valeur = 6, des = DES_ORDINAIRES, surChoix, etiquette } = {}) {
  const boutons = des.map((n) => el('button', {
    class: 'petit choix-de', 'aria-pressed': String(n === valeur), 'data-de': n,
    onclick: () => { choisir(n); surChoix && surChoix(n); },
  }, nomDe(n)));
  const racine = el('div', { class: 'rangee choix-des' }, etiquette ? el('span', { class: 'etiquette' }, etiquette) : null, ...boutons);
  function choisir(n) { valeur = n; for (const b of boutons) b.setAttribute('aria-pressed', String(Number(b.dataset.de) === n)); }
  racine.choisir = choisir;
  racine.valeur = () => valeur;
  return racine;
}

/** Rangée de boutons à choix unique quelconque. choix : [{ valeur, texte }] */
export function choixBoutons({ choix, valeur, surChoix, etiquette, classe = '' }) {
  const boutons = choix.map((c) => el('button', {
    class: `petit ${classe}`, 'aria-pressed': String(c.valeur === valeur), 'data-v': String(c.valeur),
    onclick: () => { choisir(c.valeur); surChoix && surChoix(c.valeur); },
  }, c.texte));
  const racine = el('div', { class: 'rangee choix-boutons' }, etiquette ? el('span', { class: 'etiquette' }, etiquette) : null, ...boutons);
  function choisir(v) { valeur = v; boutons.forEach((b, i) => b.setAttribute('aria-pressed', String(choix[i].valeur === v))); }
  racine.choisir = choisir;
  return racine;
}

/** Un dé dessiné. de : 6, 20 ou un dé spécial (tableau) */
export function dessinDe(valeur, de, { classe = '' } = {}) {
  const forme = Array.isArray(de) ? 'special' : `d${de}`;
  return el('span', { class: `de-dessin ${forme} ${classe}`, title: Array.isArray(de) ? 'dé spécial' : nomDe(de) },
    el('b', {}, String(valeur)), Array.isArray(de) ? null : el('small', {}, nomDe(de)));
}

/** « 1/6 ≈ 16,7 % » ; f = {n, d} (nombres ou BigInt) */
export function texteChance(f, { decimales = 1 } = {}) {
  const n = Number(f.n), d = Number(f.d);
  const p = n / d;
  const exact = Math.abs(p * 100 * 10 ** decimales - Math.round(p * 100 * 10 ** decimales)) < 1e-9;
  const pc = pourcent(p, decimales);
  if (pc.startsWith('moins')) return `${fractionHTML(n, d)}, ${pc}`;
  return `${fractionHTML(n, d)} ${exact ? '=' : '≈'} ${pc}`;
}
/** « 1 chance sur 6 » */
export function motChance(f) { return chancesSur(Number(f.n), Number(f.d)); }

/** Une fraction écrite à plat « 5/36 », pour les endroits étroits */
export function fractionPlate(f) { return Number(f.d) === 1 ? nombre(Number(f.n)) : `${nombre(Number(f.n))}/${nombre(Number(f.d))}`; }

/** Couleur douce selon la place de la valeur entre min et max (du jaune au rouge brique) */
export function couleurValeur(v, min, max) {
  const t = max > min ? (v - min) / (max - min) : 0.5;
  const teinte = 50 - 45 * t;
  return `hsl(${teinte} 78% 84%)`;
}

/** Moyenne lisible : 10,5 */
export function texteNombre(x, decimales = 2) { return nombre(x, decimales); }
