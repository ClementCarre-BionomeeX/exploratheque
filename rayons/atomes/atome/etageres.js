// SPDX-License-Identifier: LGPL-3.0-or-later
// « Et après ? » : les étagères (sous-couches) s, p, d, f de chaque couche, l'ordre de remplissage
// (règle de Klechkowski, ou de Madelung) et ses exceptions, pour les 118 éléments.
// Pur calcul, sans page ni dessin : tests/atomes-atome-check.mjs compare config(z) à la table téléchargée
// (donnees/brut/wikipedia-en-electron-configurations-of-the-elements-data-page-extrait.txt).

/** Les sortes d'étagères, dans l'ordre de ℓ = 0, 1, 2, 3 */
export const LETTRES = ['s', 'p', 'd', 'f'];
/** Places d'une étagère : 2 × (2ℓ + 1) → s 2, p 6, d 10, f 14 */
export const placesLettre = (lettre) => 2 * (2 * LETTRES.indexOf(lettre) + 1);
export const PLACES = Object.fromEntries(LETTRES.map((l) => [l, placesLettre(l)]));

/** Les étagères de la couche n (au plus s, p, d, f : aucun atome connu n'utilise d'étagère g) */
export const etageresCouche = (n) => LETTRES.slice(0, Math.min(n, LETTRES.length)).map((l) => `${n}${l}`);
/** Places de la couche n : la somme de ses étagères */
export const placesCouche = (n) => etageresCouche(n).reduce((t, e) => t + placesLettre(e[1]), 0);
/** La règle à deviner : 2 × n × n */
export const deuxNCarre = (n) => 2 * n * n;

const couche = (e) => Number(e[0]);
const ell = (e) => LETTRES.indexOf(e[1]);

/** Règle de Klechkowski : n + ℓ croissant, puis n croissant ; jusqu'à 7p (assez pour les 118 éléments) */
export const ORDRE = (() => {
  const toutes = [];
  for (let n = 1; n <= 8; n++) for (const e of etageresCouche(n)) toutes.push(e);
  toutes.sort((a, b) => (couche(a) + ell(a)) - (couche(b) + ell(b)) || couche(a) - couche(b));
  return toutes.slice(0, toutes.indexOf('7p') + 1);
})();
export const Z_MAX = ORDRE.reduce((t, e) => t + placesLettre(e[1]), 0); // 118

/** L'étagère où la règle pose le k-ième électron (1 ≤ k ≤ 118) */
export function etagereDuNieme(k) {
  let reste = k;
  for (const e of ORDRE) { reste -= placesLettre(e[1]); if (reste <= 0) return e; }
  return null;
}

/** Ce que prévoit la règle pour z électrons : { '1s': 2, '2s': 2, … } (étagères dans l'ordre de remplissage) */
export function configRegle(z) {
  const c = {};
  let reste = z;
  for (const e of ORDRE) {
    if (reste <= 0) break;
    const k = Math.min(reste, placesLettre(e[1]));
    c[e] = k; reste -= k;
  }
  return c;
}

// Les exceptions des atomes neutres (état fondamental), d'après la table de Wikipédia « Electron configurations of the
// elements (data page) » : le nombre VRAI d'électrons sur les étagères qui changent (0 = étagère vide).
// Lawrencium (103) : prévu par le calcul (la page le donne), comme tout ce qui est au-delà de l'élément 108.
export const EXCEPTIONS = {
  24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 },
  41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 }, 46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 },
  57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 },
  78: { '6s': 1, '5d': 9 }, 79: { '6s': 1, '5d': 10 },
  89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 }, 92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 }, 96: { '5f': 7, '6d': 1 },
  103: { '6d': 0, '7p': 1 },
};

/** La vraie configuration : la règle, corrigée par les exceptions ; sans les étagères vides */
export function config(z) {
  const c = { ...configRegle(z), ...(EXCEPTIONS[z] || {}) };
  for (const e of Object.keys(c)) if (!c[e]) delete c[e];
  return Object.fromEntries(ORDRE.filter((e) => c[e]).map((e) => [e, c[e]]));
}

/** Une exception expliquée : d'où « saute » l'électron, où il va, et si l'étagère d'arrivée est à moitié pleine ou pleine */
export function exception(z) {
  const x = EXCEPTIONS[z];
  if (!x) return null;
  const regle = configRegle(z), vrai = config(z);
  const de = [], vers = [];
  for (const e of Object.keys(x)) {
    const d = (vrai[e] || 0) - (regle[e] || 0);
    if (d < 0) de.push({ e, n: -d }); else if (d > 0) vers.push({ e, n: d });
  }
  const sauts = de.reduce((t, d) => t + d.n, 0);
  const arrivee = vers[0];
  const plein = arrivee && vrai[arrivee.e] === placesLettre(arrivee.e[1]);
  const moitie = arrivee && vrai[arrivee.e] * 2 === placesLettre(arrivee.e[1]);
  return { de, vers, sauts, regle, vrai, plein, moitie };
}

/** Le bloc (s, p, d, f) d'un élément : la sorte d'étagère où la règle pose son dernier électron */
export const bloc = (z) => etagereDuNieme(z)[1];

/** « 1s² 2s² 2p⁶ » */
const EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const exposant = (k) => String(k).split('').map((c) => EXPOSANTS[Number(c)]).join('');
export const ecrire = (c) => Object.entries(c).map(([e, k]) => `${e}${exposant(k)}`).join(' ');

/** Les électrons par couche (2, 8, 18, …), d'après la vraie configuration */
export function parCouche(z) {
  const t = [];
  for (const [e, k] of Object.entries(config(z))) t[couche(e) - 1] = (t[couche(e) - 1] || 0) + k;
  return t.map((x) => x || 0);
}

/** La ligne du tableau où commence chaque étagère : une ligne va d'une étagère s à l'étagère p suivante */
export const LIGNE_DE = Object.fromEntries((() => {
  let ligne = 0;
  return ORDRE.map((e) => { if (e[1] === 's') ligne++; return [e, ligne]; });
})());

/** Place d'un élément dans le petit tableau « en blocs » : [colonne 1-18, rangée 1-7, ou 9-10 pour les f] */
export function placeTableau(z) {
  const e = etagereDuNieme(z), ligne = LIGNE_DE[e];
  let avant = 0;
  for (const x of ORDRE) { if (x === e) break; avant += placesLettre(x[1]); }
  const rang = z - avant; // 1er, 2e… électron sur cette étagère
  if (z === 2) return [18, 1]; // l'hélium, rangé avec les gaz nobles (sa couche est pleine)
  if (e[1] === 's') return [rang, ligne];
  if (e[1] === 'p') return [12 + rang, ligne];
  if (e[1] === 'd') return [2 + rang, ligne];
  return [3 + rang, ligne + 3]; // f : les deux rangées sous le tableau (9 et 10)
}
