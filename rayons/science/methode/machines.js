// SPDX-License-Identifier: LGPL-3.0-or-later
// Les machines mystère (livre « La machine mystère ») : une règle cachée, trois nombres (ou trois formes) → OUI / NON.
// Module pur (sans page) : le test tests/science-methode-check.mjs l'utilise aussi.
// Le même moteur sert à « L'atelier des machines mystères » : une machine y apporte ses propres règles (niv.regles)
// et son monde (niv.monde : nombres, tuiles, mots, cartes, dés — voir briques.js).
import { MONDES, essaisDe, desaccord, compiler, tailleRegle } from './briques.js';
import { analyserUnivers, regleUnivers } from './univers.js';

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

// =====================================================================
// Le PLAN D'EXPÉRIENCE (demande de Clément, 19/12) : on prépare toute une série d'essais AVANT d'en lancer un seul,
// et pour chacun on dit ce que la machine devrait répondre si l'idée marche (le « pari »). Puis on lance tout d'un coup.
// Un plan = [{ t: essai, pari: true|false }, …]. Rien ici ne suppose un petit intervalle de nombres (la boîte magique
// va de 0 à 99 ; valable() accepte de -999 à 999). Les fonctions ne regardent la machine que dans evaluerPlan.
// =====================================================================

/** Combien de lignes compte un plan (bornes conseillées) */
export const PLAN = { min: 5, max: 10 };

/** Lance tout le plan : { lignes: [{ t, pari, oui, ok }], refutee, refutantes: [indices des lignes ✘] } (ok = pari === oui) */
export function evaluerPlan(niv, plan) {
  const lignes = plan.map(({ t, pari }) => { const oui = repondre(niv, t); return { t, pari, oui, ok: pari === oui }; });
  const refutantes = lignes.map((l, i) => (l.ok ? -1 : i)).filter((i) => i >= 0);
  return { lignes, refutee: refutantes.length > 0, refutantes };
}

/**
 * AVANT de lancer, sans regarder la machine : les idées de la liste (niv.idees) qui prédisent exactement les paris du
 * plan (et OUI pour l'exemple de départ). Comme ideesVivantes, mais avec pari au lieu de oui.
 * Sert à dire « 3 autres idées donneraient les mêmes réponses » : le plan ne saurait pas les départager.
 */
export function ideesCompatibles(niv, plan) {
  return ideesVivantes(niv, plan.map(({ t, pari }) => ({ t, oui: pari })));
}

/** Combien de lignes du plan où l'idée prédit NON (« cherche le NON » : on essaie de piéger son idée) */
export const nbNonPredits = (plan) => plan.filter((l) => l.pari === false).length;

/** Deux règles disent-elles OUI et NON exactement aux mêmes essais (tous les cas du monde, ou la grille du livre) ? */
function memesReponses(niv, f, g) {
  if (niv.monde) return !desaccord(essaisDe(niv.monde), f, g);
  for (const t of tousLesEssais(niv)) if (f(t) !== g(t)) return false;
  return true;
}

/** Une idée : un id de la liste, une fonction, ou une règle en briques ({ m, a } ou { m, l, c }) */
const estBriques = (idee) => !!idee && typeof idee === 'object' && typeof idee.m === 'string';
const fDe = (niv, idee) => (estBriques(idee) ? compiler(idee) : fIdee(niv, idee));
/** La taille d'une idée en blocs (une fonction seule : 1 bloc, sauf si on la donne) */
function tailleIdee(niv, idee, taille) {
  if (taille) return taille;
  if (estBriques(idee)) return tailleRegle(idee);
  const r = typeof idee === 'string' && reglesDe(niv)[idee];
  return r && r.briques ? tailleRegle(r.briques) : 1;
}
/** La machine parle-t-elle de trois nombres (l'inventaire des règles ne connaît que ce monde) ? */
const mondeNombres = (niv) => (niv.monde || niv.genre) === 'nombres';

/**
 * L'analyse du plan, AVANT de le lancer et sans regarder la machine (demande de Clément, 19/12 : c'est le PLAN que l'on
 * juge). idee = un id de niv.idees, une fonction, ou une règle en briques ; plan = [{ t }, …] : les paris se déduisent
 * de l'idée. Seules comptent les idées de la liste qui disent OUI à l'exemple de départ (les « idées en jeu ») ; l'idée
 * elle-même est mise de côté (et, pour une fonction, les idées de la liste qui disent exactement pareil).
 *   rivales   : les idées en jeu qui prédisent la même chose que l'idée sur tout le plan (le plan ne les sépare pas)
 *   concluant : rivales.length === 0 (« ce plan suffit à départager toutes les idées de cette machine »)
 *   lignes    : [{ t, pari, separe: [idées en jeu dont la prédiction diffère ici], inutile: separe vide,
 *                  doublon: enlever cette ligne ne change pas les rivales }]
 * L'analyse ne connaît que les idées de la liste : une idée à laquelle personne n'a pensé pourrait encore marcher.
 *
 * Avec l'INVENTAIRE DES RÈGLES (univers = await chargerUnivers(), machines à trois nombres) : toutes les règles de
 * l'inventaire comptent. Il y a toujours une règle plus compliquée qui colle (« monte, sauf si le 1er vaut 37 ») : on
 * juge donc par la SIMPLICITÉ (en blocs). En plus :
 *   tailleIdee           : la taille de l'idée en blocs (opts.taille pour une fonction seule)
 *   rivalesSimples       : [{ k, regle, texte, taille }] les plus simples des règles qui collent, de taille ≤ celle de l'idée (3 au plus)
 *   nbRivalesSimples     : combien en tout
 *   rivalesCompliquees   : { n, exemples: [{ k, regle, texte, taille } ×2] } celles qui collent mais sont plus compliquées
 *   inventaire, collent  : la taille de l'inventaire, combien de ses règles collent encore (hors idée)
 *   concluant            : aucune rivale aussi simple ou plus simple que l'idée (remplace la définition de la liste)
 */
export function analyserPlan(niv, idee, plan, univers = null, { taille, max = 3 } = {}) {
  const f = fDe(niv, idee);
  const R = reglesDe(niv);
  const parFonction = typeof idee !== 'string';
  const enJeu = ideesCompatibles(niv, []).filter((id) => (parFonction ? !memesReponses(niv, f, R[id].f) : id !== idee));
  const paris = plan.map(({ t }) => f(t));
  const rivalesSans = (k) => enJeu.filter((id) => plan.every(({ t }, i) => i === k || R[id].f(t) === paris[i]));
  const rivales = rivalesSans(-1);
  const lignes = plan.map(({ t }, i) => {
    const separe = enJeu.filter((id) => R[id].f(t) !== paris[i]);
    return { t, pari: paris[i], separe, inutile: separe.length === 0, doublon: rivalesSans(i).length === rivales.length };
  });
  const r = { rivales, concluant: rivales.length === 0, lignes };
  if (!univers || !mondeNombres(niv)) return r;
  const t = tailleIdee(niv, idee, taille);
  const rangs = [{ t: niv.exemple, pari: true }, ...lignes.map((l) => ({ t: l.t, pari: l.pari }))];
  const u = analyserUnivers(univers, f, rangs, { taille: t, max });
  const voir = (k) => { const x = regleUnivers(univers, k); return { k, regle: x.regle, texte: x.texte, taille: x.taille }; };
  return {
    ...r, tailleIdee: t, inventaire: u.inventaire, collent: u.collent,
    rivalesSimples: u.simples.map(voir), nbRivalesSimples: u.nbSimples,
    rivalesCompliquees: { n: u.compliquees, exemples: u.exemplesCompliquees.map(voir) },
    concluant: u.nbSimples === 0,
  };
}

/** L'inventaire des règles sur trois nombres (gros : chargé seulement quand on le demande) */
export const chargerUnivers = () => import('./univers.js').then((m) => m.chargerUnivers());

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
