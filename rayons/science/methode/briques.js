// SPDX-License-Identifier: LGPL-3.0-or-later
// Les « briques » de l'atelier des machines mystères : avec elles on écrit une règle sans écrire de code,
// ligne par ligne (« le 1er nombre | est | pair »), lignes reliées par ET, OU, SAUF SI.
// Le même langage sert partout :
//   - les règles de la bibliothèque (atelier-regles.js) sont écrites en briques ;
//   - l'enfant écrit sa proposition avec les mêmes menus, et l'appli la compare à la machine sur tous les cas ;
//   - « Fabrique ta machine » et le mode deux joueurs ;
//   - le générateur de machines sans fin.
// Module pur (sans page) : les tests l'importent tel quel.
//
// ATTENTION : les codes de partage contiennent des NUMÉROS de sujets, de propriétés et de valeurs.
// On peut AJOUTER des sujets, des propriétés ou des valeurs à la fin des listes, jamais en enlever ni en déplacer.
import { PAQUET, carteParId } from '../../cartes/jeu.js';
import { hasardGraine } from '../../../commun/outils.js';
import { MOTS } from './mots.js';

// =====================================================================
// Petits outils
// =====================================================================
export const pair = (x) => x % 2 === 0;
export function premier(x) {
  if (!Number.isInteger(x) || x < 2) return false;
  for (let d = 2; d * d <= x; d++) if (x % d === 0) return false;
  return true;
}
const derniereChiffre = (x) => Math.abs(x) % 10;
const tous = (t, f) => t.every(f);
const compte = (t, f) => t.filter(f).length;

/** Les mots : minuscules, sans accents (é → e, ç → c) */
export const normaliserMot = (m) => String(m).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const VOYELLES = 'aeiouy';
const estVoyelle = (l) => VOYELLES.includes(l);
export const MOT_VALABLE = /^[a-zàâäéèêëîïôöùûüç]{1,12}$/;

// Grammaire : accorder et conjuguer
const ETRE = (g) => (g.plur ? (g.neg ? 'ne sont pas' : 'sont') : (g.neg ? 'n\'est pas' : 'est'));
/** formes = [masc. sing., masc. plur., fém. sing., fém. plur.] */
const accord = (formes, g) => formes[(g.fem ? 2 : 0) + (g.plur ? 1 : 0)];
const adjectif = (ms, mp = `${ms}s`, fs = `${ms}e`, fp = `${fs}s`) => (g) => `${ETRE(g)} ${accord([ms, mp, fs, fp], g)}`;
/** un verbe : [singulier, pluriel, singulier nié, pluriel nié] */
const verbe = (formes) => (g) => formes[(g.neg ? 2 : 0) + (g.plur ? 1 : 0)];
const au = (vt) => (/^le /.test(vt) ? vt.replace(/^le /, 'au ') : /^les /.test(vt) ? vt.replace(/^les /, 'aux ') : `à ${vt}`);
const que = (vt) => (/^[aeiouyhéè]/i.test(vt) ? `qu'${vt}` : `que ${vt}`);

// =====================================================================
// Briques de nombres (communes aux mondes nombres, dés, et aux « combien » des autres mondes)
// =====================================================================
const nb = (x) => (typeof x === 'object' && x !== null ? x.v : x); // une carte compte pour sa valeur
const val = (liste) => liste.map((v) => (typeof v === 'object' ? v : { t: String(v), v }));
function propsNombre({ valeurs, multiples = [2, 3, 4, 5, 10], chiffres = true, premiers = true, de = 'nombre' }) {
  const p = [
    { id: 'pair', t: 'pair', type: 'nombre', niv: 1, f: (x) => pair(x), dire: adjectif('pair', 'pairs', 'paire', 'paires') },
    { id: 'impair', t: 'impair', type: 'nombre', niv: 1, f: (x) => !pair(x), dire: adjectif('impair', 'impairs', 'impaire', 'impaires') },
    { id: 'sup', t: 'plus grand que…', type: 'nombre', niv: 1, val: valeurs, f: (x, v) => x > nb(v), dire: (g, vt) => `${adjectif('plus grand', 'plus grands', 'plus grande', 'plus grandes')(g)} ${que(vt)}` },
    { id: 'inf', t: 'plus petit que…', type: 'nombre', niv: 1, val: valeurs, f: (x, v) => x < nb(v), dire: (g, vt) => `${adjectif('plus petit', 'plus petits', 'plus petite', 'plus petites')(g)} ${que(vt)}` },
    { id: 'egal', t: 'égal à…', type: 'nombre', niv: 1, val: valeurs, f: (x, v) => x === nb(v), dire: (g, vt) => `${adjectif('égal', 'égaux', 'égale', 'égales')(g)} ${au(vt)}` },
    { id: 'mult', t: 'un multiple de…', type: 'nombre', niv: 2, val: val(multiples), f: (x, v) => x % v === 0, dire: (g, vt) => `${ETRE(g)} ${g.plur ? 'des multiples' : 'un multiple'} de ${vt}`,
      aide: 'un multiple de 3, c\'est un nombre qu\'on trouve en comptant de 3 en 3 : 0, 3, 6, 9, 12…' },
  ];
  if (chiffres) p.push({ id: 'finit', t: 'finit par le chiffre…', type: 'nombre', niv: 2, val: val([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), f: (x, v) => derniereChiffre(x) === v,
    dire: (g, vt) => `${verbe(['finit', 'finissent', 'ne finit pas', 'ne finissent pas'])(g)} par le chiffre ${vt}` });
  if (premiers) p.push({ id: 'premier', t: 'premier', type: 'nombre', niv: 3, f: (x) => premier(x), dire: adjectif('premier', 'premiers', 'première', 'premières'),
    aide: `un ${de} premier est plus grand que 1 et ne se divise exactement que par 1 et par lui-même : 2, 3, 5, 7, 11, 13…` });
  return p;
}
/** Une phrase sur toute la suite (sujet « toute la suite ») */
const phrase = (id, t, niv, f, extra = {}) => ({ id, t, type: 'tout', niv, f, dire: () => t, ...extra });
const position = (i, nom, fem = false) => ({ t: `${fem ? 'la' : 'le'} ${i === 0 ? (fem ? '1re' : '1er') : `${i + 1}e`} ${nom}` });
/** Sujets standard d'un triplet : 1er, 2e, 3e, chaque, au moins un, exactement un, exactement deux */
function sujetsTriplet(nom, noms, fem, type) {
  const un = fem ? 'une' : 'un';
  return [
    { id: 'e1', ...position(0, nom, fem), fem, type, niv: 1, get: (E) => [E[0]], q: 'tous' },
    { id: 'e2', ...position(1, nom, fem), fem, type, niv: 1, get: (E) => [E[1]], q: 'tous' },
    { id: 'e3', ...position(2, nom, fem), fem, type, niv: 1, get: (E) => [E[2]], q: 'tous' },
    { id: 'chaque', t: `chaque ${nom}`, fem, type, niv: 1, get: (E) => E, q: 'tous' },
    { id: 'un', t: `au moins ${un} ${nom}`, fem, type, niv: 1, get: (E) => E, q: 'un' },
    { id: 'ex1', t: `exactement ${un} ${nom}`, fem, type, niv: 2, get: (E) => E, q: 'ex1' },
    { id: 'ex2', t: `exactement deux ${noms}`, fem, plur: true, type, niv: 2, get: (E) => E, q: 'ex2' },
  ];
}
const refs = (nom, fem = false) => [0, 1, 2].map((i) => ({ t: position(i, nom, fem).t, v: `#${i}` }));
const TOUT = { id: 'tout', t: 'toute la suite :', type: 'tout', niv: 1, get: (E) => [E], q: 'tous' };

// =====================================================================
// Les mondes
// =====================================================================
function entierAuHasard(alea, min, max) { return min + Math.floor(alea() * (max - min + 1)); }

// ---------- Nombres : trois nombres entiers ----------
const VALEURS_NOMBRES = [...val([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 50, 100]), ...refs('nombre')];
// Les briques ajoutées pour l'INVENTAIRE DES RÈGLES (plan d'expérience, 19/12 ; methode/univers.js) : d'autres familles
// de règles sur trois nombres. Toujours À LA FIN des listes (les codes de partage gardent leurs numéros) et au niveau 5
// (le générateur ne tire que les niveaux 1 à 4 : les machines inventées et du jour restent les mêmes).
const chiffresDe = (x) => String(Math.abs(x)).split('').map(Number);
const PROPS_INVENTAIRE = [
  { id: 'multDe', t: 'un multiple de… (6 à 9)', type: 'nombre', niv: 5, val: val([6, 7, 8, 9]), f: (x, v) => x % v === 0, dire: (g, vt) => `${ETRE(g)} ${g.plur ? 'des multiples' : 'un multiple'} de ${vt}` },
  { id: 'vaut', t: 'égal à… (autres nombres)', type: 'nombre', niv: 5, val: val([11, 13, 14, 16, 18, 40, 60, 75, 99]), f: (x, v) => x === v,
    dire: (g, vt) => `${adjectif('égal', 'égaux', 'égale', 'égales')(g)} à ${vt}` },
  { id: 'presDeZero', t: 'entre −… et … (près de 0)', type: 'nombre', niv: 5, val: val([1, 2, 3, 5, 10, 20, 50]), f: (x, v) => Math.abs(x) < v,
    dire: (g, vt) => `${adjectif('compris', 'compris', 'comprise', 'comprises')(g)} entre −${vt} et ${vt} (sans les toucher)` },
  { id: 'nbChiffres', t: 'a … chiffres', type: 'nombre', niv: 5, val: val([1, 2, 3]), f: (x, v) => chiffresDe(x).length === v,
    dire: (g, vt) => `${verbe(['a', 'ont', 'n\'a pas', 'n\'ont pas'])(g)} ${vt} chiffre${vt === '1' ? '' : 's'} (sans compter le signe)` },
  { id: 'sommeChiffres', t: 'a des chiffres qui font … en tout', type: 'nombre', niv: 5, val: val([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]), f: (x, v) => chiffresDe(x).reduce((a, b) => a + b, 0) === v,
    dire: (g, vt) => `${verbe(['a', 'ont', 'n\'a pas', 'n\'ont pas'])(g)} des chiffres qui font ${vt} en tout` },
  phrase('absEgaux12', 'le 1er et le 2e nombre sont pareils sans le signe (comme 5 et −5)', 5, ([a, b]) => Math.abs(a) === Math.abs(b)),
  phrase('opposes12', 'le 1er et le 2e nombre sont opposés (comme 5 et −5)', 5, ([a, b]) => a === -b),
  phrase('opposes13', 'le 1er et le 3e nombre sont opposés (comme 5 et −5)', 5, ([a, , c]) => a === -c),
  phrase('difference3', 'le 3e nombre est le 1er moins le 2e', 5, ([a, b, c]) => c === a - b),
  phrase('sommeProduit', 'la somme des trois est égale à leur produit', 5, ([a, b, c]) => a + b + c === a * b * c),
  { id: 'plus12', t: 'le 2e = le 1er + …', type: 'tout', niv: 5, val: val([1, 2, 3, 5, 10]), f: ([a, b], v) => b === a + v, dire: (g, vt) => `le 2e nombre est le 1er + ${vt}` },
  { id: 'plus23', t: 'le 3e = le 2e + …', type: 'tout', niv: 5, val: val([1, 2, 3, 5, 10]), f: ([, b, c], v) => c === b + v, dire: (g, vt) => `le 3e nombre est le 2e + ${vt}` },
  { id: 'pasMoins', t: 'on enlève toujours le même nombre…', type: 'tout', niv: 5, val: val([1, 2, 3, 5, 10]), f: ([a, b, c], v) => b === a - v && c === b - v, dire: (g, vt) => `chaque nombre est celui d'avant − ${vt}` },
  { id: 'fois12', t: 'le 2e = le 1er × …', type: 'tout', niv: 5, val: val([2, 3, 10]), f: ([a, b], v) => b === a * v, dire: (g, vt) => `le 2e nombre est le 1er × ${vt}` },
];

const NOMBRES = {
  id: 'nombres', nom: 'Nombres', icone: '🔢', element: 'nombre',
  explication: 'trois nombres entiers (entre −999 et 999)',
  elements: (t) => t,
  valable: (t) => Array.isArray(t) && t.length === 3 && t.every((x) => Number.isInteger(x) && Math.abs(x) <= 999),
  sujets: [
    ...sujetsTriplet('nombre', 'nombres', false, 'nombre'),
    { id: 'max', t: 'le plus grand', type: 'nombre', niv: 2, get: (E) => [Math.max(...E)], q: 'tous' },
    { id: 'min', t: 'le plus petit', type: 'nombre', niv: 2, get: (E) => [Math.min(...E)], q: 'tous' },
    { id: 'somme', t: 'la somme des trois', fem: true, type: 'nombre', niv: 2, get: (E) => [E[0] + E[1] + E[2]], q: 'tous', borne: [0, 100] },
    { id: 'ecart', t: 'l\'écart entre le plus grand et le plus petit', type: 'nombre', niv: 3, get: (E) => [Math.max(...E) - Math.min(...E)], q: 'tous', borne: [0, 20] },
    TOUT,
    // (inventaire des règles, 19/12 : niveau 5 = jamais tiré par le générateur, les machines inventées ne changent pas)
    { id: 'produit', t: 'le produit des trois (1er × 2e × 3e)', type: 'nombre', niv: 5, get: (E) => [E[0] * E[1] * E[2]], q: 'tous' },
  ],
  props: [
    ...propsNombre({ valeurs: VALEURS_NOMBRES }),
    phrase('monte', 'les trois nombres montent', 1, ([a, b, c]) => a < b && b < c),
    phrase('descend', 'les trois nombres descendent', 1, ([a, b, c]) => a > b && b > c),
    phrase('differents', 'les trois nombres sont tous différents', 1, ([a, b, c]) => a !== b && b !== c && a !== c),
    phrase('deuxEgaux', 'au moins deux nombres sont égaux', 2, ([a, b, c]) => a === b || b === c || a === c),
    phrase('milieuEntre', 'le 2e nombre est juste au milieu entre les deux autres', 2, ([a, b, c]) => 2 * b === a + c),
    phrase('unSomme', 'un des nombres est la somme des deux autres', 3, ([a, b, c]) => a === b + c || b === a + c || c === a + b),
    phrase('somme3', 'le 3e nombre est la somme des deux premiers', 2, ([a, b, c]) => c === a + b),
    phrase('produit3', 'le 3e nombre est le produit des deux premiers (1er × 2e)', 3, ([a, b, c]) => c === a * b),
    phrase('memeFin', 'les trois nombres finissent par le même chiffre', 2, ([a, b, c]) => derniereChiffre(a) === derniereChiffre(b) && derniereChiffre(b) === derniereChiffre(c)),
    { id: 'pas', t: 'on ajoute toujours le même nombre…', type: 'tout', niv: 2, val: val([1, 2, 3, 4, 5, 7, 10, 100]),
      f: ([a, b, c], v) => b === a + v && c === b + v, dire: (g, vt) => `chaque nombre est celui d'avant + ${vt}` },
    phrase('double', 'chaque nombre est le double de celui d\'avant', 2, ([a, b, c]) => b === 2 * a && c === 2 * b),
    phrase('alterne', 'pair et impair alternent (pair, impair, pair ou impair, pair, impair)', 3, ([a, b, c]) => pair(a) !== pair(b) && pair(b) !== pair(c)),
    phrase('maxMilieu', 'le nombre du milieu est le plus grand des trois', 2, ([a, b, c]) => b > a && b > c),
    phrase('ecartsGrandissent', 'l\'écart grandit : du 2e au 3e, on monte plus que du 1er au 2e', 4, ([a, b, c]) => c - b > b - a),
    ...PROPS_INVENTAIRE,
  ],
  // Les essais pour chercher un contre-exemple : d'abord des triplets « parlants » et petits, puis une grande grille, puis le hasard
  essais() {
    const parlants = [[6, 4, 2], [1, 2, 3], [1, 2, 50], [11, 12, 19], [3, 2, 1], [5, 5, 5], [2, 4, 8], [4, 8, 2], [1, 3, 5], [20, 10, 30], [7, 9, 3], [2, 9, 9]];
    const petits = []; for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) for (let c = 0; c <= 12; c++) petits.push([a, b, c]);
    const V = [-10, -3, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 24, 25, 27, 30, 31, 35, 40, 49, 50, 51, 60, 99, 100, 101, 150, 200, 999];
    const grille = []; for (const a of V) for (const b of V) for (const c of V) grille.push([a, b, c]);
    const alea = hasardGraine(2024); const hasard = [];
    for (let i = 0; i < 20000; i++) hasard.push([0, 0, 0].map(() => entierAuHasard(alea, -999, 999)));
    return [[...parlants, ...petits], grille, hasard];
  },
  auHasard: (alea) => [0, 0, 0].map(() => (alea() < 0.8 ? entierAuHasard(alea, 0, 20) : entierAuHasard(alea, 0, 100))),
  texteEssai: (t) => t.join(' – '),
};

// ---------- Dés : trois dés ----------
const DES = {
  id: 'des', nom: 'Dés', icone: '🎲', element: 'dé',
  explication: 'trois dés (chaque face de 1 à 6)',
  elements: (t) => t,
  valable: (t) => Array.isArray(t) && t.length === 3 && t.every((x) => Number.isInteger(x) && x >= 1 && x <= 6),
  sujets: [
    ...sujetsTriplet('dé', 'dés', false, 'nombre'),
    { id: 'max', t: 'le plus grand dé', type: 'nombre', niv: 2, get: (E) => [Math.max(...E)], q: 'tous' },
    { id: 'min', t: 'le plus petit dé', type: 'nombre', niv: 2, get: (E) => [Math.min(...E)], q: 'tous' },
    { id: 'somme', t: 'la somme des trois dés', fem: true, type: 'nombre', niv: 2, get: (E) => [E[0] + E[1] + E[2]], q: 'tous', borne: [3, 18] },
    TOUT,
  ],
  props: [
    ...propsNombre({ valeurs: [...val([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]), ...refs('dé')], multiples: [2, 3, 4, 5, 6], chiffres: false, de: 'nombre' }),
    phrase('monte', 'les trois dés montent', 1, ([a, b, c]) => a < b && b < c),
    phrase('descend', 'les trois dés descendent', 1, ([a, b, c]) => a > b && b > c),
    phrase('differents', 'les trois dés sont tous différents', 1, ([a, b, c]) => a !== b && b !== c && a !== c),
    phrase('deuxPareils', 'au moins deux dés sont pareils', 2, ([a, b, c]) => a === b || b === c || a === c),
    phrase('brelan', 'les trois dés sont pareils', 2, ([a, b, c]) => a === b && b === c),
    phrase('suite', 'les trois dés se suivent, dans n\'importe quel ordre (comme 4, 2, 3)', 3, (t) => { const s = [...t].sort((x, y) => x - y); return s[1] === s[0] + 1 && s[2] === s[1] + 1; }),
    phrase('unSomme', 'un des dés est la somme des deux autres', 3, ([a, b, c]) => a === b + c || b === a + c || c === a + b),
    phrase('maxMilieu', 'le dé du milieu est le plus grand des trois', 2, ([a, b, c]) => b > a && b > c),
  ],
  essais() { const t = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) t.push([a, b, c]); return [t]; },
  auHasard: (alea) => [0, 0, 0].map(() => entierAuHasard(alea, 1, 6)),
  texteEssai: (t) => t.join(' – '),
};

// ---------- Tuiles : forme, couleur, taille, nombre de dessins ----------
export const T_FORMES = ['rond', 'carre', 'triangle'];
export const T_COULEURS = ['rouge', 'bleu', 'jaune'];
export const T_TAILLES = ['petit', 'grand'];
export const T_NOMBRES = [1, 2, 3];
export const TUILES = T_FORMES.flatMap((f) => T_COULEURS.flatMap((c) => T_TAILLES.flatMap((t) => T_NOMBRES.map((n) => `${f}-${c}-${t}-${n}`))));
const TUILE = new Map(TUILES.map((id) => { const [forme, couleur, taille, n] = id.split('-'); return [id, { id, forme, couleur, taille, n: Number(n) }]; }));
export const tuile = (id) => TUILE.get(id);
const NOM_FORME_PL = { rond: 'des ronds', carre: 'des carrés', triangle: 'des triangles' };
const NOM_FORME_SG = { rond: 'de ronds', carre: 'de carrés', triangle: 'de triangles' };
const TUILES_MONDE = {
  id: 'tuiles', nom: 'Formes et couleurs', icone: '🔷', element: 'tuile',
  explication: 'trois tuiles : une forme, une couleur, une taille, et 1, 2 ou 3 dessins',
  elements: (t) => t.map(tuile),
  valable: (t) => Array.isArray(t) && t.length === 3 && t.every((x) => TUILE.has(x)),
  sujets: [
    ...sujetsTriplet('tuile', 'tuiles', true, 'tuile'),
    { id: 'total', t: 'le nombre total de dessins', type: 'nombre', niv: 2, get: (E) => [E[0].n + E[1].n + E[2].n], q: 'tous', borne: [3, 9] },
    TOUT,
  ],
  props: [
    { id: 'forme', t: 'montre des… (forme)', type: 'tuile', niv: 1, val: [{ t: 'ronds', v: 'rond' }, { t: 'carrés', v: 'carre' }, { t: 'triangles', v: 'triangle' }],
      f: (x, v) => x.forme === v, dire: (g, vt, v) => `${verbe(['montre', 'montrent', 'ne montre pas', 'ne montrent pas'])(g)} ${g.neg ? NOM_FORME_SG[v] : NOM_FORME_PL[v]}` },
    { id: 'couleur', t: 'est de couleur…', type: 'tuile', niv: 1, val: [{ t: 'rouge', v: 'rouge' }, { t: 'bleue', v: 'bleu' }, { t: 'jaune', v: 'jaune' }],
      f: (x, v) => x.couleur === v, dire: (g, vt, v) => `${ETRE(g)} ${accord({ rouge: ['rouge', 'rouges', 'rouge', 'rouges'], bleu: ['bleu', 'bleus', 'bleue', 'bleues'], jaune: ['jaune', 'jaunes', 'jaune', 'jaunes'] }[v], g)}` },
    { id: 'taille', t: 'est de taille…', type: 'tuile', niv: 1, val: [{ t: 'grande', v: 'grand' }, { t: 'petite', v: 'petit' }],
      f: (x, v) => x.taille === v, dire: (g, vt, v) => `${ETRE(g)} ${accord(v === 'grand' ? ['grand', 'grands', 'grande', 'grandes'] : ['petit', 'petits', 'petite', 'petites'], g)}` },
    { id: 'dessins', t: 'a … dessins', type: 'tuile', niv: 1, val: val([1, 2, 3]),
      f: (x, v) => x.n === v, dire: (g, vt, v) => `${verbe(['a', 'ont', 'n\'a pas', 'n\'ont pas'])(g)} ${v} dessin${v > 1 ? 's' : ''}` },
    { id: 'memeForme', t: 'a la même forme que…', type: 'tuile', niv: 2, val: refs('tuile', true), f: (x, v) => x.forme === v.forme,
      dire: (g, vt) => `${verbe(['a', 'ont', 'n\'a pas', 'n\'ont pas'])(g)} la même forme ${que(vt)}` },
    { id: 'memeCouleur', t: 'a la même couleur que…', type: 'tuile', niv: 2, val: refs('tuile', true), f: (x, v) => x.couleur === v.couleur,
      dire: (g, vt) => `${verbe(['a', 'ont', 'n\'a pas', 'n\'ont pas'])(g)} la même couleur ${que(vt)}` },
    { id: 'memeTaille', t: 'a la même taille que…', type: 'tuile', niv: 2, val: refs('tuile', true), f: (x, v) => x.taille === v.taille,
      dire: (g, vt) => `${verbe(['a', 'ont', 'n\'a pas', 'n\'ont pas'])(g)} la même taille ${que(vt)}` },
    { id: 'pareille', t: 'est pareille à…', type: 'tuile', niv: 2, val: refs('tuile', true), f: (x, v) => x.id === v.id,
      dire: (g, vt) => `${adjectif('pareil', 'pareils', 'pareille', 'pareilles')(g)} ${au(vt)}` },
    ...propsNombre({ valeurs: val([3, 4, 5, 6, 7, 8, 9]), chiffres: false, premiers: false, multiples: [2, 3] }),
    phrase('boutsPareils', 'la 1re et la 3e tuile sont pareilles', 1, ([a, , c]) => a.id === c.id),
    phrase('troisCouleurs', 'les trois tuiles ont trois couleurs différentes', 2, (E) => new Set(E.map((x) => x.couleur)).size === 3),
    phrase('troisFormes', 'les trois tuiles ont trois formes différentes', 2, (E) => new Set(E.map((x) => x.forme)).size === 3),
    phrase('memeCouleur3', 'les trois tuiles ont la même couleur', 1, (E) => new Set(E.map((x) => x.couleur)).size === 1),
    phrase('memeForme3', 'les trois tuiles ont la même forme', 1, (E) => new Set(E.map((x) => x.forme)).size === 1),
    phrase('deuxCouleurs', 'il y a exactement deux couleurs', 2, (E) => new Set(E.map((x) => x.couleur)).size === 2),
    phrase('carresSepares', 'jamais deux tuiles de carrés côte à côte', 3, ([a, b, c]) => !(a.forme === 'carre' && b.forme === 'carre') && !(b.forme === 'carre' && c.forme === 'carre')),
    phrase('dessinsMontent', 'le nombre de dessins monte, de gauche à droite', 2, ([a, b, c]) => a.n < b.n && b.n < c.n),
    phrase('taillesAlternent', 'les tailles alternent (grande, petite, grande ou petite, grande, petite)', 3, ([a, b, c]) => a.taille !== b.taille && b.taille !== c.taille),
    phrase('plusRouge', 'il y a plus de tuiles rouges que de tuiles bleues', 3, (E) => compte(E, (x) => x.couleur === 'rouge') > compte(E, (x) => x.couleur === 'bleu')),
  ],
  essais() { const t = []; for (const a of TUILES) for (const b of TUILES) for (const c of TUILES) t.push([a, b, c]); return [t]; },
  auHasard: (alea) => [0, 0, 0].map(() => TUILES[Math.floor(alea() * TUILES.length)]),
  texteEssai: (t) => t.join(' / '),
};

// ---------- Cartes à jouer : trois cartes différentes du paquet de 52 (rayon cartes) ----------
export const CARTES_IDS = PAQUET.map((c) => c.id);
const NOMS_CARTES = { 1: ['un as', 'des as'], 11: ['un valet', 'des valets'], 12: ['une dame', 'des dames'], 13: ['un roi', 'des rois'] };
const VALEURS_CARTES = [{ t: 'as (1)', v: 1 }, ...val([2, 3, 4, 5, 6, 7, 8, 9, 10]), { t: 'valet (11)', v: 11 }, { t: 'dame (12)', v: 12 }, { t: 'roi (13)', v: 13 }];
const CARTES = {
  id: 'cartes', nom: 'Cartes à jouer', icone: '🃏', element: 'carte',
  explication: 'trois cartes différentes d\'un paquet de 52 (l\'as vaut 1, le valet 11, la dame 12, le roi 13)',
  elements: (t) => t.map((id) => carteParId.get(id)),
  valable: (t) => Array.isArray(t) && t.length === 3 && t.every((x) => carteParId.has(x)) && new Set(t).size === 3,
  sujets: [
    ...sujetsTriplet('carte', 'cartes', true, 'carte'),
    { id: 'somme', t: 'la somme des trois valeurs', fem: true, type: 'nombre', niv: 2, get: (E) => [E[0].v + E[1].v + E[2].v], q: 'tous', borne: [6, 36] },
    TOUT,
  ],
  props: [
    { id: 'famille', t: 'est de la famille…', type: 'carte', niv: 1, val: [{ t: 'cœur ♥', v: 0 }, { t: 'carreau ♦', v: 1 }, { t: 'trèfle ♣', v: 2 }, { t: 'pique ♠', v: 3 }],
      f: (x, v) => x.f === v, dire: (g, vt, v) => `${ETRE(g)} ${g.plur ? 'des' : g.neg ? 'un' : 'un'} ${g.plur ? ['cœurs', 'carreaux', 'trèfles', 'piques'][v] : ['cœur', 'carreau', 'trèfle', 'pique'][v]}` },
    { id: 'couleur', t: 'est de couleur…', type: 'carte', niv: 1, val: [{ t: 'rouge', v: true }, { t: 'noire', v: false }],
      f: (x, v) => x.rouge === v, dire: (g, vt, v) => `${ETRE(g)} ${accord(v ? ['rouge', 'rouges', 'rouge', 'rouges'] : ['noir', 'noirs', 'noire', 'noires'], g)}` },
    { id: 'figure', t: 'est une figure (valet, dame, roi)', type: 'carte', niv: 1, f: (x) => x.figure, dire: (g) => `${ETRE(g)} ${g.plur ? 'des figures' : 'une figure'}` },
    { id: 'valSup', t: 'vaut plus que…', type: 'carte', niv: 1, val: [...VALEURS_CARTES, ...refs('carte', true)], f: (x, v) => x.v > nb(v),
      dire: (g, vt, v) => `${verbe(['vaut', 'valent', 'ne vaut pas', 'ne valent pas'])(g)} plus ${que(typeof v === 'string' ? vt : String(v))}` },
    { id: 'valInf', t: 'vaut moins que…', type: 'carte', niv: 1, val: [...VALEURS_CARTES, ...refs('carte', true)], f: (x, v) => x.v < nb(v),
      dire: (g, vt, v) => `${verbe(['vaut', 'valent', 'ne vaut pas', 'ne valent pas'])(g)} moins ${que(typeof v === 'string' ? vt : String(v))}` },
    { id: 'valEgal', t: 'vaut…', type: 'carte', niv: 1, val: [...VALEURS_CARTES, ...refs('carte', true)], f: (x, v) => x.v === nb(v),
      dire: (g, vt, v) => (NOMS_CARTES[v] ? `${ETRE(g)} ${NOMS_CARTES[v][g.plur ? 1 : 0]}`
        : `${verbe(['vaut', 'valent', 'ne vaut pas', 'ne valent pas'])(g)} ${typeof v === 'string' ? `autant ${que(vt)}` : vt}`) },
    { id: 'valPaire', t: 'a une valeur paire', type: 'carte', niv: 2, f: (x) => pair(x.v), dire: verbe(['a une valeur paire', 'ont une valeur paire', 'n\'a pas une valeur paire', 'n\'ont pas une valeur paire']) },
    { id: 'memeFamille', t: 'est de la même famille que…', type: 'carte', niv: 2, val: refs('carte', true), f: (x, v) => x.f === v.f,
      dire: (g, vt) => `${ETRE(g)} de la même famille ${que(vt)}` },
    { id: 'memeCouleur', t: 'est de la même couleur que…', type: 'carte', niv: 2, val: refs('carte', true), f: (x, v) => x.rouge === v.rouge,
      dire: (g, vt) => `${ETRE(g)} de la même couleur ${que(vt)}` },
    ...propsNombre({ valeurs: val([6, 10, 13, 15, 20, 21, 25, 30]), chiffres: false, premiers: false, multiples: [2, 3, 5] }),
    phrase('monte', 'les valeurs montent', 1, ([a, b, c]) => a.v < b.v && b.v < c.v),
    phrase('suite', 'les valeurs se suivent dans l\'ordre (comme 4, 5, 6)', 3, ([a, b, c]) => b.v === a.v + 1 && c.v === b.v + 1),
    phrase('paire', 'au moins deux cartes ont la même valeur', 2, ([a, b, c]) => a.v === b.v || b.v === c.v || a.v === c.v),
    phrase('troisFamilles', 'les trois cartes sont de trois familles différentes', 2, (E) => new Set(E.map((x) => x.f)).size === 3),
    phrase('memeFamille3', 'les trois cartes sont de la même famille', 1, (E) => new Set(E.map((x) => x.f)).size === 1),
    phrase('couleursAlternent', 'les couleurs alternent (rouge, noire, rouge ou noire, rouge, noire)', 3, ([a, b, c]) => a.rouge !== b.rouge && b.rouge !== c.rouge),
    phrase('maxMilieu', 'la carte du milieu vaut plus que les deux autres', 2, ([a, b, c]) => b.v > a.v && b.v > c.v),
  ],
  essais() {
    const t = [];
    for (const a of CARTES_IDS) for (const b of CARTES_IDS) { if (b === a) continue; for (const c of CARTES_IDS) if (c !== a && c !== b) t.push([a, b, c]); }
    return [t];
  },
  auHasard: (alea) => { const t = []; while (t.length < 3) { const c = CARTES_IDS[Math.floor(alea() * 52)]; if (!t.includes(c)) t.push(c); } return t; },
  texteEssai: (t) => t.join(' '),
};

// ---------- Mots : un mot tapé au clavier ----------
const LETTRES = 'abcdefghijklmnopqrstuvwxyz'.split('').map((l) => ({ t: l.toUpperCase(), v: l }));
const lettresDe = (m) => m.split('');
const MOTS_MONDE = {
  id: 'mots', nom: 'Mots', icone: '🔤', element: 'mot',
  explication: 'un mot (des lettres seulement ; les accents ne comptent pas : é est un e)',
  elements: (m) => [normaliserMot(m)],
  valable: (m) => typeof m === 'string' && MOT_VALABLE.test(m.trim().toLowerCase()),
  sujets: [
    { id: 'mot', t: 'le mot', type: 'mot', niv: 1, get: (E) => [E[0]], q: 'tous' },
    { id: 'l1', t: 'la 1re lettre', fem: true, type: 'lettre', niv: 1, get: (E) => [E[0][0]], q: 'tous' },
    { id: 'l2', t: 'la 2e lettre', fem: true, type: 'lettre', niv: 2, get: (E) => [E[0][1] || ''], q: 'tous' },
    { id: 'lder', t: 'la dernière lettre', fem: true, type: 'lettre', niv: 1, get: (E) => [E[0][E[0].length - 1]], q: 'tous' },
    { id: 'chaque', t: 'chaque lettre', fem: true, type: 'lettre', niv: 2, get: (E) => lettresDe(E[0]), q: 'tous' },
    { id: 'un', t: 'au moins une lettre', fem: true, type: 'lettre', niv: 2, get: (E) => lettresDe(E[0]), q: 'un' },
    { id: 'ex1', t: 'exactement une lettre', fem: true, type: 'lettre', niv: 3, get: (E) => lettresDe(E[0]), q: 'ex1' },
    { id: 'nbL', t: 'le nombre de lettres', type: 'nombre', niv: 1, get: (E) => [E[0].length], q: 'tous', borne: [2, 9] },
    { id: 'nbV', t: 'le nombre de voyelles', type: 'nombre', niv: 2, get: (E) => [compte(lettresDe(E[0]), estVoyelle)], q: 'tous', borne: [1, 4] },
    { id: 'nbC', t: 'le nombre de consonnes', type: 'nombre', niv: 2, get: (E) => [compte(lettresDe(E[0]), (l) => !estVoyelle(l))], q: 'tous', borne: [1, 5] },
  ],
  props: [
    { id: 'contient', t: 'contient la lettre…', type: 'mot', niv: 1, val: LETTRES, f: (m, v) => m.includes(v),
      dire: (g, vt) => `${verbe(['contient', 'contiennent', 'ne contient pas', 'ne contiennent pas'])(g)} la lettre ${vt}` },
    { id: 'double', t: 'contient une double lettre (comme « mm » dans pomme)', type: 'mot', niv: 2, f: (m) => /(.)\1/.test(m),
      dire: (g) => (g.neg ? 'ne contient pas de double lettre (comme « mm » dans pomme)' : 'contient une double lettre (comme « mm » dans pomme)') },
    { id: 'palindrome', t: 'se lit pareil dans les deux sens', type: 'mot', niv: 3, f: (m) => m === [...m].reverse().join(''),
      dire: (g) => (g.neg ? 'ne se lit pas pareil dans les deux sens' : 'se lit pareil dans les deux sens') },
    { id: 'ordreAlpha', t: 'a ses lettres dans l\'ordre de l\'alphabet', type: 'mot', niv: 3, f: (m) => tous(lettresDe(m), (l, i) => i === 0 || m[i - 1] <= l),
      dire: (g) => (g.neg ? 'n\'a pas ses lettres dans l\'ordre de l\'alphabet' : 'a ses lettres dans l\'ordre de l\'alphabet') },
    { id: 'memeBouts', t: 'commence et finit par la même lettre', type: 'mot', niv: 2, f: (m) => m[0] === m[m.length - 1],
      dire: (g) => (g.neg ? 'ne commence pas et ne finit pas par la même lettre' : 'commence et finit par la même lettre') },
    { id: 'revient', t: 'a une lettre qui revient', type: 'mot', niv: 2, f: (m) => new Set(m).size < m.length,
      dire: (g) => (g.neg ? 'n\'a aucune lettre qui revient' : 'a une lettre qui revient (au moins deux fois)') },
    { id: 'deuxVoyelles', t: 'a deux voyelles qui se suivent', type: 'mot', niv: 2, f: (m) => /[aeiouy]{2}/.test(m),
      dire: (g) => (g.neg ? 'n\'a jamais deux voyelles qui se suivent' : 'a deux voyelles qui se suivent') },
    { id: 'alterne', t: 'alterne voyelles et consonnes', type: 'mot', niv: 3, f: (m) => tous(lettresDe(m), (l, i) => i === 0 || estVoyelle(l) !== estVoyelle(m[i - 1])),
      dire: (g) => (g.neg ? 'n\'alterne pas voyelles et consonnes' : 'alterne voyelles et consonnes') },
    { id: 'plusConsonnes', t: 'a plus de consonnes que de voyelles', type: 'mot', niv: 2, f: (m) => compte(lettresDe(m), (l) => !estVoyelle(l)) > compte(lettresDe(m), estVoyelle),
      dire: (g) => (g.neg ? 'n\'a pas plus de consonnes que de voyelles' : 'a plus de consonnes que de voyelles') },
    { id: 'autant', t: 'a autant de voyelles que de consonnes', type: 'mot', niv: 3, f: (m) => 2 * compte(lettresDe(m), estVoyelle) === m.length,
      dire: (g) => (g.neg ? 'n\'a pas autant de voyelles que de consonnes' : 'a autant de voyelles que de consonnes') },
    { id: 'voyelle', t: 'est une voyelle', type: 'lettre', niv: 1, f: (l) => estVoyelle(l), dire: (g) => `${ETRE(g)} ${g.plur ? 'des voyelles' : 'une voyelle'}`,
      aide: 'les voyelles : a, e, i, o, u et y. Toutes les autres lettres sont des consonnes.' },
    { id: 'consonne', t: 'est une consonne', type: 'lettre', niv: 1, f: (l) => l !== '' && !estVoyelle(l), dire: (g) => `${ETRE(g)} ${g.plur ? 'des consonnes' : 'une consonne'}`,
      aide: 'les voyelles : a, e, i, o, u et y. Toutes les autres lettres sont des consonnes.' },
    { id: 'lettre', t: 'est la lettre…', type: 'lettre', niv: 1, val: LETTRES, f: (l, v) => l === v, dire: (g, vt) => `${ETRE(g)} ${g.plur ? 'des' : 'un'} ${vt}` },
    { id: 'avant', t: 'vient avant … dans l\'alphabet', type: 'lettre', niv: 3, val: LETTRES, f: (l, v) => l !== '' && l < v,
      dire: (g, vt) => `${verbe(['vient', 'viennent', 'ne vient pas', 'ne viennent pas'])(g)} avant le ${vt} dans l'alphabet` },
    ...propsNombre({ valeurs: val([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), chiffres: false, premiers: false, multiples: [2, 3] }),
  ],
  essais() {
    const synth = [];
    const L = 'abcdefghijklmnopqrstuvwxyz';
    for (const a of L) synth.push(a);
    for (const a of L) for (const b of L) synth.push(a + b);
    const alea = hasardGraine(77);
    for (let i = 0; i < 20000; i++) { const n = 3 + Math.floor(alea() * 7); let m = ''; for (let k = 0; k < n; k++) m += L[Math.floor(alea() * 26)]; synth.push(m); }
    return [MOTS, synth];
  },
  auHasard: (alea) => MOTS[Math.floor(alea() * MOTS.length)],
  texteEssai: (m) => m,
};

export const MONDES = { nombres: NOMBRES, tuiles: TUILES_MONDE, mots: MOTS_MONDE, cartes: CARTES, des: DES };
export const ORDRE_MONDES = ['nombres', 'tuiles', 'mots', 'cartes', 'des'];
export const NIVEAUX_ATELIER = [
  { n: 1, icone: '🌱', nom: 'facile' },
  { n: 2, icone: '🌿', nom: 'moyen' },
  { n: 3, icone: '🌶️', nom: 'dur' },
  { n: 4, icone: '🔥', nom: 'très dur' },
];

// Les essais d'un monde sont calculés une seule fois
const cacheEssais = new Map();
export function essaisDe(monde) {
  if (!cacheEssais.has(monde)) cacheEssais.set(monde, MONDES[monde].essais());
  return cacheEssais.get(monde);
}

// =====================================================================
// Une règle en briques : { m: monde, l: [[sujet, nié (0/1), propriété, valeur], …], c: ['et' | 'ou' | 'sauf', …] }
// =====================================================================
export const LIENS = { et: 'ET', ou: 'OU', sauf: 'SAUF SI' };

/** Les propriétés qui vont avec un sujet */
export function propsPour(monde, si) {
  const M = MONDES[monde]; const s = M.sujets[si];
  return M.props.map((p, i) => ({ p, i })).filter(({ p }) => p.type === s.type);
}

function fLigne(M, [si, neg, pi, vi]) {
  const s = M.sujets[si], p = M.props[pi];
  if (!s || !p || p.type !== s.type) throw new Error('ligne de briques impossible');
  const v = p.val ? p.val[vi].v : undefined;
  const ref = typeof v === 'string' && v[0] === '#' ? Number(v.slice(1)) : -1;
  const nie = !!neg;
  return (entree) => {
    const E = M.elements(entree);
    const x = ref >= 0 ? E[ref] : v;
    let k = 0; const vals = s.get(E);
    for (const e of vals) if (p.f(e, x, E) !== nie) k++;
    if (s.q === 'tous') return k === vals.length;
    if (s.q === 'un') return k >= 1;
    if (s.q === 'ex1') return k === 1;
    return k === 2;
  };
}

/** La fonction OUI/NON d'une règle en briques (lignes lues dans l'ordre : (L1 lien L2) lien L3), ou en arbre de blocs */
export function compiler(regle) {
  const M = MONDES[regle.m];
  if (regle.a) return compilerNoeud(M, regle.a);
  const fs = regle.l.map((l) => fLigne(M, l));
  return (entree) => {
    let r = fs[0](entree);
    for (let i = 1; i < fs.length; i++) {
      const lien = regle.c[i - 1];
      if (lien === 'et') r = r && fs[i](entree);
      else if (lien === 'ou') r = r || fs[i](entree);
      else r = r && !fs[i](entree);
    }
    return r;
  };
}

// =====================================================================
// Une règle en ARBRE (les blocs de l'atelier, comme dans Scratch) : { m: monde, a: nœud }
//   nœud = { t: 'l', l: [sujet, nié, propriété, valeur] }   une ligne (un bloc-condition)
//        | { t: 'et', e: [nœuds] }     TOUTES ces conditions (la pile de la machine est un « et »)
//        | { t: 'ou', e: [nœuds] }     AU MOINS UNE de ces conditions
//        | { t: 'sauf', e: [nœuds] }   SAUF SI (toutes ces conditions) : le contraire de « et »
// Les blocs en C vides ne comptent pas (comme s'ils n'étaient pas là).
// =====================================================================
export const PROFONDEUR_MAX = 8; // assez pour des blocs dans des blocs dans des blocs…
export const LIGNES_MAX = 24;
const OPS = new Set(['et', 'ou', 'sauf']);

/** Enlève les blocs en C vides (récursivement) ; null s'il ne reste rien */
export function nettoyerArbre(n) {
  if (!n) return null;
  if (n.t === 'l') return { t: 'l', l: [...n.l] };
  if (!OPS.has(n.t)) return null;
  const e = (n.e || []).map(nettoyerArbre).filter(Boolean);
  return e.length ? { t: n.t, e } : null;
}

function compilerNoeud(M, n) {
  if (n.t === 'l') return fLigne(M, n.l);
  const fs = (n.e || []).map((x) => compilerNoeud(M, x)).filter(Boolean);
  if (n.t === 'ou') return fs.length ? (t) => fs.some((f) => f(t)) : () => true;
  const tout = (t) => fs.every((f) => f(t));
  return n.t === 'sauf' ? (fs.length ? (t) => !tout(t) : () => true) : tout;
}

/** Toutes les lignes d'une règle (plate ou en arbre), dans l'ordre */
export function lignesDe(regle) {
  if (!regle.a) return regle.l;
  const t = [];
  const voir = (n) => { if (n.t === 'l') t.push(n.l); else (n.e || []).forEach(voir); };
  voir(regle.a);
  return t;
}

/**
 * La taille d'une règle : le nombre de blocs posés dans la machine 🤖 (une condition = 1 bloc, un bloc en C = 1 bloc,
 * plus ce qu'il contient). Les blocs en C vides ne comptent pas, la machine elle-même non plus.
 */
export function tailleRegle(regle) {
  const a = nettoyerArbre(versArbre(regle).a);
  if (!a) return 0;
  const compter = (n) => (n.t === 'l' ? 1 : 1 + n.e.reduce((s, x) => s + compter(x), 0));
  return a.t === 'et' ? a.e.reduce((s, x) => s + compter(x), 0) : compter(a);
}

/** Une règle plate (L1 lien L2 lien L3, de gauche à droite) → un arbre de blocs qui dit exactement pareil */
export function versArbre(regle) {
  if (regle.a) return { m: regle.m, a: JSON.parse(JSON.stringify(regle.a)) };
  const L = (l) => ({ t: 'l', l: [...l] });
  let n = { t: 'et', e: [L(regle.l[0])] }; // la pile de la machine
  for (let i = 1; i < regle.l.length; i++) {
    const lien = regle.c[i - 1];
    if (lien === 'et') n.e.push(L(regle.l[i]));
    else if (lien === 'sauf') n.e.push({ t: 'sauf', e: [L(regle.l[i])] });
    else { // OU : tout ce qu'il y a avant, OU la nouvelle ligne
      const avant = n.e.length === 1 && n.e[0].t !== 'sauf' ? n.e[0] : { t: 'et', e: n.e };
      const ou = avant.t === 'ou' ? avant : { t: 'ou', e: [avant] };
      ou.e.push(L(regle.l[i]));
      n = { t: 'et', e: [ou] };
    }
  }
  return { m: regle.m, a: n };
}

/** Le texte d'un nœud ; « dans » = le nœud parent ('racine', 'et', 'ou', 'sauf') */
function texteNoeud(m, n, dans) {
  if (n.t === 'l') return texteLigne(m, n.l);
  const e = n.e || [];
  if (e.length === 1 && n.t !== 'sauf') return texteNoeud(m, e[0], dans);
  if (n.t === 'ou') {
    const t = e.map((x) => texteNoeud(m, x, 'ou')).join(' OU ');
    return dans === 'racine' || dans === 'ou' ? t : `(${t})`;
  }
  if (n.t === 'sauf') { // seul (hors d'une pile) : « ce n'est pas vrai que (…) »
    const t = texteNoeud(m, { t: 'et', e }, 'sauf');
    return `ce n'est pas vrai que ${e.length > 1 ? `(${t})` : t}`;
  }
  // ET : les conditions, puis les « sauf si »
  const oui = e.filter((x) => x.t !== 'sauf'), non = e.filter((x) => x.t === 'sauf');
  let t = oui.length ? oui.map((x) => texteNoeud(m, x, 'et')).join(' ET ') : 'toujours OUI';
  for (const s of non) {
    const u = texteNoeud(m, { t: 'et', e: s.e }, 'sauf');
    t += `, SAUF SI ${s.e.length > 1 ? `(${u})` : u}`;
  }
  const simple = !non.length && (dans === 'racine' || dans === 'et');
  return simple || dans === 'racine' ? t : `(${t})`;
}

/** Une ligne en français */
export function texteLigne(monde, [si, neg, pi, vi]) {
  const M = MONDES[monde]; const s = M.sujets[si], p = M.props[pi];
  const v = p.val ? p.val[vi] : null;
  if (s.type === 'tout') {
    const t = p.dire({}, v ? v.t : '', v ? v.v : undefined);
    return neg ? `ce n'est pas vrai que ${t}` : t;
  }
  return `${s.t} ${p.dire({ fem: !!s.fem, plur: !!s.plur, neg: !!neg }, v ? v.t : '', v ? v.v : undefined)}`;
}
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** Toute la règle en français */
export function texteRegle(regle) {
  if (regle.a) {
    const a = nettoyerArbre(regle.a);
    return a ? texteNoeud(regle.m, a, 'racine').replace(/^(\(*)(.)/, (x, p, c) => p + c.toUpperCase()) : '(aucune condition)';
  }
  const L = regle.l.map((l) => texteLigne(regle.m, l));
  let t = L[0];
  for (let i = 1; i < L.length; i++) {
    const melange = i === 2 && regle.c[0] !== regle.c[1];
    t = `${melange ? `(${t})` : t} ${LIENS[regle.c[i - 1]]} ${L[i]}`;
  }
  return majuscule(t);
}
/** Les aides (mots savants) utilisées par une règle */
export function aidesRegle(regle) {
  const M = MONDES[regle.m];
  return [...new Set(lignesDe(regle).map(([, , pi]) => M.props[pi].aide).filter(Boolean))];
}

// ---------- Écrire des règles en abrégé (pour la bibliothèque) ----------
// « e1 pair », « chaque !pair », « tout monte », « max egal:#1 », reliées par « et », « ou », « sauf ».
export function lire(monde, texte) {
  const M = MONDES[monde];
  const morceaux = texte.trim().split(/\s+(et|ou|sauf)\s+/);
  const l = [], c = [];
  for (let i = 0; i < morceaux.length; i++) {
    if (i % 2) { c.push(morceaux[i]); continue; }
    const [sid, prop] = morceaux[i].split(/\s+/);
    const neg = prop.startsWith('!') ? 1 : 0;
    const [pid, vtxt] = prop.replace(/^!/, '').split(':');
    const si = M.sujets.findIndex((s) => s.id === sid);
    const pi = M.props.findIndex((p, k) => p.id === pid && si >= 0 && p.type === M.sujets[si].type && k >= 0);
    if (si < 0 || pi < 0) throw new Error(`brique inconnue « ${morceaux[i]} » (${monde})`);
    const p = M.props[pi];
    let vi = 0;
    if (p.val) {
      vi = p.val.findIndex((o) => String(o.v) === vtxt);
      if (vi < 0) throw new Error(`valeur inconnue « ${vtxt} » dans « ${morceaux[i]} » (${monde})`);
    }
    l.push([si, neg, pi, vi]);
  }
  return { m: monde, l, c };
}

// =====================================================================
// Comparer deux règles sur tous les cas (ou un très grand nombre)
// =====================================================================
/**
 * Un cas où la machine (fM) et l'idée (fI) ne sont pas d'accord, ou null si elles disent toujours pareil.
 * Dans chaque étage d'essais, on préfère un cas où la machine dit OUI et l'idée NON (celui qu'on ne pense pas à tester).
 */
export function desaccord(etages, fM, fI) {
  for (const etage of etages) {
    let autre = null;
    for (const t of etage) {
      const m = fM(t), i = fI(t);
      if (m && !i) return { t, machine: true, idee: false };
      if (m !== i && !autre) autre = { t, machine: m, idee: i };
    }
    if (autre) return autre;
  }
  return null;
}

/** La part de OUI sur un ensemble d'essais */
export function partDeOui(f, essais) { let k = 0; for (const t of essais) if (f(t)) k++; return k / essais.length; }

// =====================================================================
// Codes de partage : la règle + l'exemple, en une petite chaîne (un peu brouillée pour ne pas se lire d'un coup d'œil)
// =====================================================================
const b36 = (n) => n.toString(36);
function exempleVersTexte(monde, ex) {
  if (monde === 'mots') return encodeURIComponent(ex);
  if (monde === 'tuiles') return ex.map((x) => b36(TUILES.indexOf(x))).join('.');
  if (monde === 'cartes') return ex.map((x) => b36(CARTES_IDS.indexOf(x))).join('.');
  return ex.join('.');
}
function texteVersExemple(monde, s) {
  if (monde === 'mots') return decodeURIComponent(s);
  const t = s.split('.');
  if (monde === 'tuiles') return t.map((x) => TUILES[parseInt(x, 36)]);
  if (monde === 'cartes') return t.map((x) => CARTES_IDS[parseInt(x, 36)]);
  return t.map(Number);
}
const brouiller = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const debrouiller = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

/** machine = { regle, exemple, nom? } → code */
// Une règle en arbre : le 3e morceau commence par « A » et décrit l'arbre : e(…) o(…) s(…) et l3 = la 4e ligne.
const LETTRE_OP = { et: 'e', ou: 'o', sauf: 's' };
const OP_LETTRE = { e: 'et', o: 'ou', s: 'sauf' };
function arbreVersTexte(n, lignes) {
  if (n.t === 'l') { lignes.push(n.l); return `l${b36(lignes.length - 1)}`; }
  return `${LETTRE_OP[n.t]}(${n.e.map((x) => arbreVersTexte(x, lignes)).join(',')})`;
}
function texteVersArbre(s, lignes) {
  let i = 0; let profondeur = 0;
  const noeud = () => {
    const c = s[i];
    if (c === 'l') { i++; let k = ''; while (i < s.length && /[0-9a-z]/.test(s[i])) k += s[i++]; const l = lignes[parseInt(k, 36)]; if (!l) throw new Error('ligne'); return { t: 'l', l }; }
    if (!OP_LETTRE[c] || s[i + 1] !== '(') throw new Error('arbre');
    if (++profondeur > PROFONDEUR_MAX) throw new Error('trop profond');
    i += 2; const e = [];
    while (s[i] !== ')') { e.push(noeud()); if (s[i] === ',') i++; else if (s[i] !== ')') throw new Error('arbre'); }
    i++; profondeur--;
    return { t: OP_LETTRE[c], e };
  };
  const a = noeud();
  if (i !== s.length) throw new Error('arbre');
  return a;
}

export function coder({ regle, exemple, nom = '' }) {
  let lignes, liens;
  if (regle.a) {
    const t = []; const a = nettoyerArbre(regle.a);
    liens = `A${arbreVersTexte(a, t)}`;
    lignes = t.map((l) => l.map(b36).join('.')).join('_');
  } else {
    lignes = regle.l.map((l) => l.map(b36).join('.')).join('_');
    liens = regle.c.map((c) => c[0]).join('');
  }
  const brut = [ORDRE_MONDES.indexOf(regle.m), lignes, liens, exempleVersTexte(regle.m, exemple), encodeURIComponent(nom.slice(0, 30))].join('~');
  return brouiller(brut);
}
/** code → machine, ou null si le code est abîmé */
export function decoder(code) {
  try {
    const [mi, lignes, liens, ex, nom] = debrouiller(String(code).trim()).split('~');
    const m = ORDRE_MONDES[Number(mi)];
    if (!m) return null;
    const l = lignes.split('_').map((x) => x.split('.').map((y) => parseInt(y, 36)));
    let regle;
    if ((liens || '')[0] === 'A') { // une règle faite avec les blocs (arbre)
      if (l.length < 1 || l.length > LIGNES_MAX) return null;
      regle = { m, a: texteVersArbre(liens.slice(1), l) };
      if (regle.a.t !== 'et') return null;
    } else { // une règle des anciens menus (jusqu'à 3 lignes reliées par ET / OU / SAUF SI) : toujours lisible
      const c = (liens || '').split('').map((x) => ({ e: 'et', o: 'ou', s: 'sauf' }[x]));
      regle = { m, l, c };
      if (l.length < 1 || l.length > 3 || c.length !== l.length - 1 || c.some((x) => !x)) return null;
    }
    if (lignesDe(regle).some((x) => x.length !== 4 || x.some((y) => !Number.isInteger(y)))) return null;
    compiler(regle); texteRegle(regle); // lève une erreur si une brique n'existe pas
    const exemple = texteVersExemple(m, ex);
    if (!MONDES[m].valable(exemple)) return null;
    return { regle, exemple, nom: decodeURIComponent(nom || '') };
  } catch (e) { return null; }
}

// =====================================================================
// Le générateur de machines sans fin
// =====================================================================
const PLAN = { // nombre de lignes et liens permis selon le niveau
  1: { lignes: [1], liens: [] },
  2: { lignes: [1, 1, 2], liens: ['et'] },
  3: { lignes: [1, 2, 2], liens: ['et', 'ou', 'sauf'] },
  4: { lignes: [2, 2, 3], liens: ['et', 'ou', 'sauf'] },
};
const choisir = (alea, t) => t[Math.floor(alea() * t.length)];

/** Une ligne au hasard, avec des briques du niveau voulu (ou plus faciles) */
export function ligneAuHasard(monde, niveau, alea) {
  const M = MONDES[monde];
  const sujets = M.sujets.map((s, i) => ({ s, i })).filter(({ s }) => s.niv <= niveau);
  for (let essai = 0; essai < 50; essai++) {
    const { s, i: si } = choisir(alea, sujets);
    const props = M.props.map((p, i) => ({ p, i })).filter(({ p }) => p.type === s.type && p.niv <= niveau);
    if (!props.length) continue;
    const { p, i: pi } = choisir(alea, props);
    let vi = 0;
    if (p.val) {
      let options = p.val.map((o, k) => ({ o, k }));
      if (niveau < 2) options = options.filter(({ o }) => !(typeof o.v === 'string' && o.v[0] === '#'));
      if (s.borne) options = options.filter(({ o }) => typeof o.v !== 'number' || (o.v >= s.borne[0] && o.v <= s.borne[1]));
      if (!options.length) continue;
      vi = choisir(alea, options).k;
    }
    const neg = niveau >= 2 && alea() < 0.2 ? 1 : 0;
    return [si, neg, pi, vi];
  }
  return null;
}

/** Les « morceaux plus simples » d'une règle : chaque ligne seule, et la règle sans une de ses lignes */
function plusSimples(regle) {
  const r = [];
  for (const l of regle.l) r.push({ m: regle.m, l: [l], c: [] });
  if (regle.l.length === 3) for (let k = 0; k < 3; k++) {
    const l = regle.l.filter((_, i) => i !== k);
    const c = k === 0 ? [regle.c[1]] : k === 2 ? [regle.c[0]] : [regle.c[1]];
    r.push({ m: regle.m, l, c });
  }
  return r;
}

/** Un échantillon d'essais pour juger vite une règle (tout le monde pour les dés, un tirage fixe ailleurs) */
const cacheEchantillon = new Map();
export function echantillon(monde) {
  if (!cacheEchantillon.has(monde)) {
    const tous = essaisDe(monde).flat();
    if (tous.length <= 6000) cacheEchantillon.set(monde, tous);
    else {
      const alea = hasardGraine(99); const t = [];
      for (let i = 0; i < 6000; i++) t.push(tous[Math.floor(alea() * tous.length)]);
      if (monde === 'mots') t.push(...MOTS);
      cacheEchantillon.set(monde, t);
    }
  }
  return cacheEchantillon.get(monde);
}

/** Une règle n'est pas « bête » : ni toujours OUI ni toujours NON (au moins 2 % de chaque sur l'échantillon) */
export function regleAcceptable(regle) {
  const f = compiler(regle); const ech = echantillon(regle.m);
  const part = partDeOui(f, ech);
  if (part < 0.02 || part > 0.98) return false;
  // chaque ligne doit compter : aucune n'est (presque) toujours OUI ou toujours NON à elle seule
  if (regle.l.length > 1) for (const l of regle.l) { const p = partDeOui(compiler({ m: regle.m, l: [l], c: [] }), ech); if (p < 0.02 || p > 0.98) return false; }
  // pas une règle qui dit pareil qu'un de ses morceaux plus simples
  for (const s of plusSimples(regle)) {
    if (s.l.length === regle.l.length) continue;
    if (!desaccord([ech], f, compiler(s))) return false;
  }
  return true;
}

/** Une règle au hasard du niveau voulu */
export function regleAuHasard(monde, niveau, alea) {
  const plan = PLAN[niveau];
  for (let essai = 0; essai < 300; essai++) {
    const n = choisir(alea, plan.lignes);
    const l = []; for (let k = 0; k < n; k++) { const x = ligneAuHasard(monde, niveau, alea); if (x) l.push(x); }
    if (l.length !== n) continue;
    if (new Set(l.map(String)).size !== n) continue;
    const c = []; for (let k = 1; k < n; k++) c.push(choisir(alea, plan.liens));
    const regle = { m: monde, l, c };
    if (regleAcceptable(regle)) return regle;
  }
  return null;
}

/**
 * Une machine inventée : la règle, un exemple qui dit OUI, et 5 autres idées qui marchent aussi avec l'exemple
 * (mais qui se trompent ailleurs). Toujours la même machine pour la même graine.
 */
export function inventerMachine(monde, niveau, graine) {
  const alea = hasardGraine(graine);
  const ech = echantillon(monde);
  for (let essai = 0; essai < 40; essai++) {
    const regle = regleAuHasard(monde, niveau, alea);
    if (!regle) continue;
    const f = compiler(regle);
    // l'exemple : un cas qui dit OUI, choisi parmi plusieurs pour que le plus d'idées simples marchent aussi (un exemple « piégeux »)
    const oui = []; for (let k = 0; k < 4000 && oui.length < 12; k++) { const t = MONDES[monde].auHasard(alea); if (f(t)) oui.push(t); }
    if (!oui.length) continue;
    const idees = [];
    const exemple = oui[Math.floor(alea() * oui.length)];
    for (let k = 0; k < 400 && idees.length < 5; k++) {
      const autre = regleAuHasard(monde, alea() < 0.6 ? Math.min(niveau, 2) : niveau, alea);
      if (!autre) continue;
      const g = compiler(autre);
      if (!g(exemple)) continue;
      if (!desaccord([ech], f, g)) continue;
      if (idees.some((x) => !desaccord([ech], compiler(x), g))) continue;
      idees.push(autre);
    }
    if (idees.length < 4) continue;
    return { regle, exemple, idees };
  }
  return null;
}
