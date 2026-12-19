// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs du livre « Fractions et pourcentages » (sans page : les tests l'importent tel quel).
//   compter(chance)        cas qui gagnent / tous les cas, en comptant vraiment (faces d'un dé, cartes, deux dés)
//   comparer(a, b)         -1, 0 ou 1, en mettant les deux fractions sur le même dénominateur
//   memeBas(a, b)          les deux fractions réécrites avec le même nombre en bas
//   surCent(n, d)          la fraction « sur 100 » si elle tombe juste (1/4 → 25), sinon null
//   PARIS, ASSOCIER, DEFIS_DECOUPE, DEFIS_EGALES, DEFIS_GRILLE, CITATIONS : les contenus des jeux
import { pgcd, simplifier, nombre } from '../../../commun/outils.js';

export const ppcm = (a, b) => (a / pgcd(a, b)) * b;

/** -1 si a < b, 0 si égales, 1 si a > b (a et b : {n, d}) */
export function comparer(a, b) {
  const x = a.n * b.d, y = b.n * a.d;
  return x < y ? -1 : x > y ? 1 : 0;
}
export const egales = (a, b) => comparer(a, b) === 0;

/** Les deux fractions (simplifiées d'abord) réécrites sur le plus petit dénominateur commun */
export function memeBas(a, b) {
  const sa = simplifier(a.n, a.d), sb = simplifier(b.n, b.d);
  const d = ppcm(sa.d, sb.d);
  return [{ n: sa.n * (d / sa.d), d }, { n: sb.n * (d / sb.d), d }];
}

/** Numérateur « sur 100 » quand on peut multiplier le bas pour faire 100 (1/4 → 25), sinon null */
export function surCent(n, d) {
  const s = simplifier(n, d);
  return 100 % s.d === 0 ? s.n * (100 / s.d) : null;
}

/** Pourcentage écrit à la française, exact quand il tombe juste, sinon « ≈ 16,7 % » */
export function pourcentTexte(n, d, decimales = 1) {
  const p = (100 * n) / d;
  const arrondi = Number(p.toFixed(decimales));
  return `${Math.abs(arrondi - p) < 1e-9 ? '' : '≈ '}${nombre(arrondi, decimales)} %`;
}
/** Le nombre à virgule (0,25), exact ou arrondi (≈ 0,167) */
export function decimalTexte(n, d, decimales = 3) {
  const x = n / d;
  const arrondi = Number(x.toFixed(decimales));
  return `${Math.abs(arrondi - x) < 1e-12 ? '' : '≈ '}${nombre(arrondi, decimales)}`;
}

// ---------- Compter les chances en comptant vraiment ----------
const FAMILLES = [{ sym: '♥', rouge: true }, { sym: '♦', rouge: true }, { sym: '♣', rouge: false }, { sym: '♠', rouge: false }];
export const PAQUET = FAMILLES.flatMap((f, i) => Array.from({ length: 13 }, (_, k) => ({ v: k + 1, f: i, sym: f.sym, rouge: f.rouge, figure: k + 1 >= 11 })));

/** chance = { de: 6, gagne: (v) => … } | { cartes: true, gagne: (c) => … } | { deuxDes: 6, gagne: (a, b) => … } */
export function compter(chance) {
  let cas = [];
  if (chance.de) cas = Array.from({ length: chance.de }, (_, i) => [i + 1]);
  else if (chance.cartes) cas = PAQUET.map((c) => [c]);
  else if (chance.deuxDes) for (let a = 1; a <= chance.deuxDes; a++) for (let b = 1; b <= chance.deuxDes; b++) cas.push([a, b]);
  return { n: cas.filter((c) => chance.gagne(...c)).length, d: cas.length };
}

// ---------- « Quel pari est meilleur ? » ----------
// Chaque pari : un texte, une icône, ce qu'on compte (pour l'expliquer) et la règle qui gagne.
const P = {
  six: { texte: 'Faire 6 avec un dé', icone: '🎲', quoi: 'faces', de: 6, gagne: (v) => v === 6 },
  cinqSix: { texte: 'Faire 5 ou 6 avec un dé', icone: '🎲', quoi: 'faces', de: 6, gagne: (v) => v >= 5 },
  pair: { texte: 'Faire un nombre pair avec un dé', icone: '🎲', quoi: 'faces', de: 6, gagne: (v) => v % 2 === 0 },
  pas1: { texte: 'Ne pas faire 1 avec un dé', icone: '🎲', quoi: 'faces', de: 6, gagne: (v) => v !== 1 },
  auMoins4: { texte: 'Faire au moins 4 avec un dé', icone: '🎲', quoi: 'faces', de: 6, gagne: (v) => v >= 4 },
  unOuDeux: { texte: 'Faire 1 ou 2 avec un dé', icone: '🎲', quoi: 'faces', de: 6, gagne: (v) => v <= 2 },
  d4Petit: { texte: 'Faire 1 ou 2 avec un D4', icone: '🔺', quoi: 'faces', de: 4, gagne: (v) => v <= 2 },
  d8: { texte: 'Faire 2, 3 ou 4 avec un D8', icone: '🔷', quoi: 'faces', de: 8, gagne: (v) => v >= 2 && v <= 4 },
  d12: { texte: 'Faire 12 avec un D12', icone: '🔷', quoi: 'faces', de: 12, gagne: (v) => v === 12 },
  d20: { texte: 'Faire au moins 15 avec un D20', icone: '🔷', quoi: 'faces', de: 20, gagne: (v) => v >= 15 },
  sept: { texte: 'Faire 7 avec deux dés (la somme)', icone: '🎲🎲', quoi: 'cases', deuxDes: 6, gagne: (a, b) => a + b === 7 },
  coeur: { texte: 'Tirer un cœur ♥', icone: '🃏', quoi: 'cartes', cartes: true, gagne: (c) => c.f === 0 },
  rouge: { texte: 'Tirer une carte rouge', icone: '🃏', quoi: 'cartes', cartes: true, gagne: (c) => c.rouge },
  as: { texte: 'Tirer un as', icone: '🃏', quoi: 'cartes', cartes: true, gagne: (c) => c.v === 1 },
  roi: { texte: 'Tirer un roi', icone: '🃏', quoi: 'cartes', cartes: true, gagne: (c) => c.v === 13 },
  figure: { texte: 'Tirer une figure (valet, dame ou roi)', icone: '🃏', quoi: 'cartes', cartes: true, gagne: (c) => c.figure },
  pasPique: { texte: 'Tirer une carte qui n\'est pas un pique', icone: '🃏', quoi: 'cartes', cartes: true, gagne: (c) => c.f !== 3 },
};
export const PARIS_TOUS = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, { id: k, ...p, ...compter(p) }]));
/** Les duels du jeu, dans l'ordre (le dernier mot du texte explique pourquoi) */
export const PARIS = [
  ['six', 'as'], ['cinqSix', 'coeur'], ['pair', 'rouge'], ['d20', 'figure'], ['d12', 'roi'],
  ['sept', 'six'], ['pas1', 'pasPique'], ['d8', 'unOuDeux'], ['d4Petit', 'auMoins4'], ['coeur', 'figure'],
].map(([a, b]) => [PARIS_TOUS[a], PARIS_TOUS[b]]);

/** « 2 faces sur 6 » */
export function decompte(p) { return `${p.n} ${p.quoi} sur ${p.d}`; }

// ---------- Les jeux ----------
/** Découpe : colorier la bonne part (forme, nombre de parts à choisir, parts à colorier) */
export const DEFIS_DECOUPE = [
  { forme: 'barre', n: 1, d: 2, texte: 'la <b>moitié</b> de la tablette' },
  { forme: 'barre', n: 3, d: 4, texte: 'les <b>trois quarts</b> de la tablette' },
  { forme: 'pizza', n: 2, d: 3, texte: '<b>2 parts sur 3</b> de la pizza' },
  { forme: 'pizza', n: 5, d: 8, texte: '<b>5 huitièmes</b> de la pizza' },
  { forme: 'barre', n: 1, d: 6, texte: '<b>1 sixième</b> de la tablette (comme 1 face sur 6 d\'un dé)' },
];
/** Fractions égales : même quantité avec plus de parts */
export const DEFIS_EGALES = [
  { n: 1, d: 3, parts: 6 }, { n: 3, d: 4, parts: 8 }, { n: 2, d: 5, parts: 10 }, { n: 1, d: 6, parts: 12 }, { n: 2, d: 3, parts: 12 },
];
/** Grille de 100 cases : colorier un pourcentage donné en % ou en fraction */
export const DEFIS_GRILLE = [
  { n: 25, d: 100, dit: '25 %' }, { n: 1, d: 2, dit: 'la fraction 1/2' }, { n: 3, d: 10, dit: '30 %' },
  { n: 1, d: 5, dit: 'la fraction 1/5' }, { n: 3, d: 4, dit: 'la fraction 3/4' }, { n: 1, d: 20, dit: 'la fraction 1/20' },
];
/** Associer : une fraction (pas toujours simplifiée), un dessin, un pourcentage. Chaque manche : 4 lignes. */
export const ASSOCIER = [
  [{ n: 1, d: 2 }, { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 1, d: 10 }],
  [{ n: 2, d: 8 }, { n: 2, d: 5 }, { n: 1, d: 5 }, { n: 5, d: 10 }],
  [{ n: 1, d: 3 }, { n: 1, d: 6 }, { n: 2, d: 3 }, { n: 3, d: 12 }],
];

// ---------- Les pourcentages des autres livres du site ----------
// livre : adresse du livre ; n/d : la chance ou la part dont parle le livre ; dit : ce que le livre écrit.
export const CITATIONS = [
  { id: 'cartes', livre: 'cartes/compter', titre: 'Compter les chances (cartes)', dit: 'un cœur sort dans <b>25 %</b> des tirages', n: 13, d: 52,
    explique: '13 cœurs sur 52 cartes = 1/4 = 25/100.' },
  { id: 'aumoins', livre: 'probabilites/au-moins', titre: 'Faire au moins… (dés)', dit: '1 chance sur 3, c\'est environ <b>33,3 %</b>', n: 1, d: 3,
    explique: '1 ÷ 3 = 0,333… : 33 cases pleines et un tiers de case.' },
  { id: 'meilleur', livre: 'probabilites/meilleur-de-deux', titre: 'Le meilleur de deux dés', dit: 'au moins 11 avec l\'avantage fait exactement <b>75 %</b>', n: 3, d: 4,
    explique: 'Rater, c\'est 1/4 ; réussir, c\'est 3/4 = 75/100.' },
  { id: 'science', livre: 'science/etre-sur', titre: 'Comment être sûr ? (science)', dit: 'sur 97 résultats, seuls <b>36 %</b> ont été retrouvés', n: 35, d: 97,
    explique: '36 % de 97, c\'est environ 35 résultats : 35 sur 97 ≈ 36 %.' },
  { id: 'villes', livre: 'villes/atelier', titre: 'Atelier des villes', dit: 'un tour qui fait <b>30 % de trop</b>', n: 130, d: 100,
    explique: 'Le bon tour compte pour 100 % ; 30 % de trop, c\'est 130 % : une grille pleine et 30 cases de plus.' },
];
