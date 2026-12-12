// SPDX-License-Identifier: LGPL-3.0-or-later
// Les machines mystère (livre « La machine mystère ») : une règle cachée, trois nombres (ou trois formes) → OUI / NON.
// Module pur (sans page) : le test tests/science-methode-check.mjs l'utilise aussi.
// Le même moteur sert à « L'atelier des machines mystères » : une machine y apporte ses propres règles (niv.regles)
// et son monde (niv.monde : nombres, tuiles, mots, cartes, dés — voir briques.js).
import { MONDES, essaisDe, desaccord } from './briques.js';

/** Les formes de la machine à formes : une forme et une couleur */
export const FORMES = ['rond', 'carre', 'triangle'];
export const COULEURS = ['rouge', 'bleu', 'jaune'];
export const PIECES = FORMES.flatMap((f) => COULEURS.map((c) => `${f}-${c}`));
const forme = (p) => p.split('-')[0];
const couleur = (p) => p.split('-')[1];

/** Toutes les règles que l'on peut proposer. f reçoit un triplet [a, b, c]. */
export const REGLES = {
  // --- nombres ---
  monte: { texte: 'trois nombres qui montent', f: ([a, b, c]) => a < b && b < c },
  plus2: { texte: 'chaque nombre = celui d\'avant + 2', f: ([a, b, c]) => b === a + 2 && c === b + 2 },
  plus10: { texte: 'chaque nombre = celui d\'avant + 10', f: ([a, b, c]) => b === a + 10 && c === b + 10 },
  pairs: { texte: 'trois nombres pairs', f: (t) => t.every((x) => x % 2 === 0) },
  dizaines: { texte: 'trois nombres qui finissent par 0', f: (t) => t.every((x) => x % 10 === 0) },
  moyenne: { texte: 'le nombre du milieu est juste entre les deux autres', f: ([a, b, c]) => 2 * b === a + c },
  somme: { texte: 'le 3e = le 1er + le 2e', f: ([a, b, c]) => c === a + b },
  differents: { texte: 'trois nombres tous différents', f: ([a, b, c]) => a !== b && b !== c && a !== c },
  moins10: { texte: 'trois nombres plus petits que 10', f: (t) => t.every((x) => x < 10) },
  premierPetit: { texte: 'le 1er est le plus petit des trois', f: ([a, b, c]) => a < b && a < c },
  milieuGrand: { texte: 'le nombre du milieu est le plus grand', f: ([a, b, c]) => b > a && b > c },
  contient9: { texte: 'il y a un 9', f: (t) => t.includes(9) },
  somme14: { texte: 'les trois font 14 en tout', f: ([a, b, c]) => a + b + c === 14 },
  impairDebut: { texte: 'le 1er nombre est impair', f: ([a]) => Math.abs(a % 2) === 1 },
  // --- formes ---
  tousRonds: { texte: 'trois ronds', f: (t) => t.every((p) => forme(p) === 'rond') },
  bordsPareils: { texte: 'la 1re et la 3e pièce sont pareilles', f: ([a, , c]) => a === c },
  contientRouge: { texte: 'il y a du rouge', f: (t) => t.some((p) => couleur(p) === 'rouge') },
  unRond: { texte: 'il y a au moins un rond', f: (t) => t.some((p) => forme(p) === 'rond') },
  pasTriangle: { texte: 'aucun triangle', f: (t) => t.every((p) => forme(p) !== 'triangle') },
  deuxCouleurs: { texte: 'exactement deux couleurs', f: (t) => new Set(t.map(couleur)).size === 2 },
};

/** Les niveaux : la règle cachée, l'exemple montré au départ (qui dit OUI) et les idées proposées à la fin */
export const NIVEAUX = [
  { id: 'wason', nom: 'Machine n° 1', genre: 'nombres', exemple: [2, 4, 6], regle: 'monte',
    idees: ['plus2', 'pairs', 'moyenne', 'somme', 'monte', 'differents', 'moins10'] },
  { id: 'dizaines', nom: 'Machine n° 2', genre: 'nombres', exemple: [10, 20, 30], regle: 'differents',
    idees: ['plus10', 'dizaines', 'monte', 'moyenne', 'differents', 'premierPetit'] },
  { id: 'piege', nom: 'Machine n° 3', genre: 'nombres', exemple: [2, 4, 6], regle: 'pairs',
    idees: ['monte', 'plus2', 'pairs', 'moyenne', 'moins10', 'somme'] },
  { id: 'sommet', nom: 'Machine n° 4', genre: 'nombres', exemple: [1, 9, 4], regle: 'milieuGrand',
    idees: ['contient9', 'milieuGrand', 'premierPetit', 'impairDebut', 'somme14', 'differents'] },
  { id: 'formes', nom: 'La machine à formes', genre: 'formes', exemple: ['rond-rouge', 'rond-bleu', 'rond-rouge'], regle: 'unRond',
    idees: ['tousRonds', 'bordsPareils', 'contientRouge', 'unRond', 'pasTriangle', 'deuxCouleurs'] },
];

export const niveau = (id) => NIVEAUX.find((n) => n.id === id);

/** Les règles connues de cette machine (celles du livre, ou celles qu'elle apporte) */
export const reglesDe = (niv) => niv.regles || REGLES;
/** Le test d'une idée : son nom dans la liste, ou directement une fonction */
const fIdee = (niv, idee) => (typeof idee === 'function' ? idee : reglesDe(niv)[idee].f);

/** La réponse de la machine */
export function repondre(niv, triplet) { return niv.f ? niv.f(triplet) : reglesDe(niv)[niv.regle].f(triplet); }

/** Un essai valable : trois entiers entre -999 et 999, ou trois pièces connues */
export function valable(niv, t) {
  if (niv.monde) return MONDES[niv.monde].valable(t);
  if (!Array.isArray(t) || t.length !== 3) return false;
  if (niv.genre === 'formes') return t.every((p) => PIECES.includes(p));
  return t.every((x) => Number.isInteger(x) && Math.abs(x) <= 999);
}

/** Les idées de la liste qui sont encore possibles après ces tests (l'exemple de départ compte comme un test) */
export function ideesVivantes(niv, tests) {
  const tous = [{ t: niv.exemple, oui: true }, ...tests];
  return niv.idees.filter((id) => tous.every((e) => reglesDe(niv)[id].f(e.t) === e.oui));
}

/** Les idées qu'un test vient d'éliminer */
export function eliminees(niv, avant, test) {
  return avant.filter((id) => reglesDe(niv)[id].f(test.t) !== test.oui);
}

/** Bilan des tests : combien, combien cherchaient le NON (pari NON), combien de surprises (pari raté) */
export function bilan(tests) {
  return {
    n: tests.length,
    chercheNon: tests.filter((e) => e.pari === false).length,
    surprises: tests.filter((e) => e.pari !== undefined && e.pari !== e.oui).length,
    nonRecus: tests.filter((e) => !e.oui).length,
  };
}

// Des essais « parlants » essayés d'abord quand on cherche un contre-exemple, puis une grille.
const ESSAIS_NOMBRES = [[6, 4, 2], [1, 2, 3], [1, 2, 50], [11, 12, 19], [3, 2, 1], [5, 5, 5], [2, 4, 8], [4, 8, 2], [1, 3, 5], [20, 10, 30], [7, 9, 3], [2, 9, 9]];
function* tousLesEssais(niv) {
  if (niv.monde) { for (const etage of essaisDe(niv.monde)) yield* etage; return; }
  if (niv.genre === 'formes') {
    for (const a of PIECES) for (const b of PIECES) for (const c of PIECES) yield [a, b, c];
    return;
  }
  yield* ESSAIS_NOMBRES;
  for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) for (let c = 0; c <= 12; c++) yield [a, b, c];
}

/**
 * Pourquoi une idée est fausse : d'abord un test déjà fait qui la contredit (« deja: true »),
 * sinon un essai où l'idée et la machine ne sont pas d'accord. null si l'idée est la bonne règle.
 */
export function contreExemple(niv, idee, tests) {
  if (idee === niv.regle) return null;
  const g = fIdee(niv, idee);
  for (const e of tests) if (g(e.t) !== e.oui) return { t: e.t, machine: e.oui, idee: !e.oui, deja: true };
  // l'atelier : on compare sur tous les cas du monde, étage par étage (petits cas parlants d'abord)
  if (niv.monde) { const d = desaccord(essaisDe(niv.monde), (t) => repondre(niv, t), g); return d && { ...d, deja: false }; }
  // de préférence un essai que la machine accepte et que l'idée refuse : c'est celui qu'on ne pense pas à tester
  let autre = null;
  for (const t of tousLesEssais(niv)) {
    const m = repondre(niv, t), i = g(t);
    if (m && !i) return { t, machine: true, idee: false, deja: false };
    if (m !== i && !autre) autre = { t, machine: m, idee: i, deja: false };
  }
  return autre;
}

/** Écrit un triplet : « 2 – 4 – 6 » (les formes sont dessinées par la page) */
export const ecrireNombres = (t) => t.join(' – ');
