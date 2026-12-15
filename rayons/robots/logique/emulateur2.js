// SPDX-License-Identifier: LGPL-3.0-or-later
// L'ordinateur de RÉFÉRENCE du PROCESSEUR V2 (étape B du processeur labyrinthe, choix C-L67 à C-L72) : le processeur
// v2 écrit directement en JavaScript, sans portes. C'est le juge : le PROCESSEUR-2 que l'enfant monte avec ses boîtes
// doit faire EXACTEMENT pareil, tic après tic (tests/robots-logique-check.mjs, partie 12). Module pur (aucun document).
//
// LE CYCLE : trois tics par instruction (une instruction = deux octets, instructions2.js) :
//   T0 chercher le code : l'adresse vient de CP, la RAM parle ; au tic, RI écoute et CP avance ;
//   T1 chercher le 2e octet : pareil, c'est RA (le registre d'argument) qui écoute ; CP avance encore ;
//   T2 exécuter : l'unité de contrôle UC-2 allume les bons signaux (signauxDe2). STOP allume ARRÊT.
//
// LES SIGNAUX DE L'UC-2 (SIGNAUX2) :
//   l'adresse de la RAM : AF (elle vient de CP), AX (on ajoute X à RA), AP (elle vient de la pile : la case LIBRE),
//                         AH (… la case du HAUT de la pile) ; sinon c'est RA ;
//   qui parle sur le bus : PR (la RAM), PA (ACC), PV (RA : le nombre écrit dans l'instruction), PX (X), PC (CP),
//                          PL (le labyrinthe), PD (le dé) ;
//   qui écoute : EI (RI), EV (RA), AV (CP avance), SA (CP saute), SB (… à l'adresse prise sur le bus, sinon RA),
//                EA (ACC), P (ACC prend tel quel), OP (0 +, 1 −), ER (la RAM), EE (l'écran), EX (X),
//                SM / SD (la pile monte / descend), LQ (la question au labyrinthe), LC (casser), LM (marquer),
//                DT (le dé roule), STOP.
//
// API : SIGNAUX2, LIGNES2, signauxDe2(code, z, rs, t0, t1, t2), ucAttendu2(e), decodeur2Attendu(e), adresseAttendue(e),
//   bus8Attendu(e), suiteCP8(), suiteACU2(n, graine), suitePile() ;
//   creerReference2(octets, { plan, graine }) → o { mem (256), cp, ri, ra, x, acc, rs, sp, phase, ecran, affiches,
//   tics, instructions, lab, de } ; pendant2(o) ; tic2(o) ; instruction2(o) ; executer2(octets, max, options)
//   PROGRAMMES2 : les programmes du juge du processeur v2 ; programme2(id)
import { INSTRUCTIONS2, BORD, assembler2 } from './instructions2.js';
import { creerDe, graineDe, valeurDe, tirer, creerLab2, poserPlan2, reponse2, agir2 } from './peripheriques2.js';
import { planVide } from './souris.js';
import { FIXES, parfait5 } from './labyrinthe5.js';

/** (copies de niveaux.js, pour ne pas s'importer l'un l'autre) L'UAL : OP 0 = +, 1 = − ; Rs = la retenue */
export function ualAttendu(A, B, OP) {
  const S = [(A + B) & 255, (A - B) & 255, A & B, A | B][OP];
  const Rs = OP === 0 ? (A + B) >> 8 : OP === 1 ? +(A >= B) : 0;
  return { S, Z: S === 0 ? 1 : 0, Rs };
}
function hasard(graine = 1) {
  let x = graine >>> 0 || 1;
  return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}

export const SIGNAUX2 = [
  { nom: 'AF', phrase: 'l\'adresse de la RAM vient de CP (pour chercher)' },
  { nom: 'AX', phrase: 'on ajoute X à l\'adresse écrite dans l\'instruction' },
  { nom: 'AP', phrase: 'l\'adresse vient de la pile (la case LIBRE)' },
  { nom: 'AH', phrase: '… ou la case du HAUT de la pile' },
  { nom: 'PR', phrase: 'la RAM parle sur le bus' },
  { nom: 'PA', phrase: 'ACC parle sur le bus' },
  { nom: 'PV', phrase: 'RA parle : le nombre écrit dans l\'instruction' },
  { nom: 'PX', phrase: 'X parle sur le bus' },
  { nom: 'PC', phrase: 'CP parle sur le bus (l\'adresse de retour)' },
  { nom: 'PL', phrase: 'le labyrinthe parle sur le bus' },
  { nom: 'PD', phrase: 'le dé parle sur le bus' },
  { nom: 'EI', phrase: 'RI écoute : il range le code' },
  { nom: 'EV', phrase: 'RA écoute : il range le 2e octet' },
  { nom: 'AV', phrase: 'CP avance de 1' },
  { nom: 'SA', phrase: 'CP saute' },
  { nom: 'SB', phrase: 'CP saute à l\'adresse prise sur le bus (sinon : à RA)' },
  { nom: 'EA', phrase: 'ACC écoute : il calcule avec le bus (ou le prend)' },
  { nom: 'P', phrase: 'ACC prend le nombre tel quel' },
  { nom: 'OP', largeur: 2, phrase: 'l\'opération de l\'UAL : 0 = plus, 1 = moins' },
  { nom: 'ER', phrase: 'la RAM écoute : elle range le bus' },
  { nom: 'EE', phrase: 'l\'écran écoute : il affiche le bus' },
  { nom: 'EX', phrase: 'X écoute : il prend le bus' },
  { nom: 'SM', phrase: 'la pile monte (un nombre de moins)' },
  { nom: 'SD', phrase: 'la pile descend (un nombre de plus)' },
  { nom: 'LQ', largeur: 2, phrase: 'la question au labyrinthe : 0 voisin, 1 mur, 2 marque' },
  { nom: 'LC', phrase: 'le labyrinthe casse un mur (au tic)' },
  { nom: 'LM', phrase: 'le labyrinthe écrit une marque (au tic)' },
  { nom: 'DT', phrase: 'le dé roule (au tic)' },
  { nom: 'STOP', phrase: 'arrêter le processeur' },
];
export const PHASES2 = ['chercher le code', 'chercher le 2e octet', 'exécuter'];

/** Les lignes du décodeur v2 : une par instruction (codes 0 à 25), leurs noms de lampes */
export const LIGNES2 = ['STOP', 'CHARGER', 'RANGER', 'ADD', 'SOUS', 'SAUT', 'SAUTZ', 'AFF', 'CHN', 'ADDN', 'SOUSN', 'SAUTR', 'CHX', 'RGX', 'VERSX', 'DEX',
  'HASARD', 'EMP', 'DEP', 'APPEL', 'RETOUR', 'VOISIN', 'MUR', 'CASSER', 'MARQUER', 'MARQUE'];
const L = Object.fromEntries(LIGNES2.map((n, k) => [n, k]));
export const decodeur2Attendu = (e) => Object.fromEntries(LIGNES2.map((nm, k) => [nm, +(e.CODE === k)]));

/** Les instructions où ACC prend le nombre tel quel (P), et celles où ACC écoute (EA) */
const PREND = new Set([L.CHARGER, L.CHN, L.CHX, L.DEX, L.HASARD, L.DEP, L.VOISIN, L.MUR, L.MARQUE]);
const CALCULE = new Set([L.ADD, L.SOUS, L.ADDN, L.SOUSN]);

/** Ce que l'UC-2 allume, pour un CODE (8 fils), les drapeaux Z et Rs, et le temps (T0, T1, T2) */
export function signauxDe2(code, z, rs, t0, t1, t2) {
  const l = code < LIGNES2.length ? code : -1;
  const e = (...ks) => +(!!t2 && ks.includes(l));
  const s = {
    AF: +(!!(t0 || t1)), AX: e(L.CHX, L.RGX), AP: e(L.EMP, L.DEP, L.APPEL, L.RETOUR), AH: e(L.DEP, L.RETOUR),
    PR: +(!!(t0 || t1)) | e(L.CHARGER, L.ADD, L.SOUS, L.CHX, L.DEP, L.RETOUR), PA: e(L.RANGER, L.AFF, L.RGX, L.VERSX, L.EMP),
    PV: e(L.CHN, L.ADDN, L.SOUSN), PX: e(L.DEX), PC: e(L.APPEL), PL: e(L.VOISIN, L.MUR, L.MARQUE), PD: e(L.HASARD),
    EI: +!!t0, EV: +!!t1, AV: +(!!(t0 || t1)),
    SA: e(L.SAUT, L.APPEL, L.RETOUR) | (z ? e(L.SAUTZ) : 0) | (rs ? e(L.SAUTR) : 0), SB: e(L.RETOUR),
    EA: +(!!t2 && (PREND.has(l) || CALCULE.has(l))), P: +PREND.has(l), OP: +(l === L.SOUS || l === L.SOUSN),
    ER: e(L.RANGER, L.RGX, L.EMP, L.APPEL), EE: e(L.AFF), EX: e(L.VERSX),
    SM: e(L.DEP, L.RETOUR), SD: e(L.EMP, L.APPEL),
    LQ: l === L.MUR ? 1 : l === L.MARQUE ? 2 : 0, LC: e(L.CASSER), LM: e(L.MARQUER), DT: e(L.HASARD), STOP: e(L.STOP),
  };
  return s;
}

/**
 * Le juge de l'UC-2 : la table attendue, sans ce qui n'a pas d'importance (P et OP quand ACC n'écoute pas, LQ quand
 * le labyrinthe ne parle pas ; tout, quand plusieurs temps sont allumés ensemble, ce qui n'arrive jamais).
 */
export function ucAttendu2(e) {
  if (e.T0 + e.T1 + e.T2 > 1) return {};
  const s = signauxDe2(e.CODE, e.Z, e.Rs, e.T0, e.T1, e.T2);
  if (!s.EA) { delete s.P; delete s.OP; }
  if (!s.PL) delete s.LQ;
  return s;
}

/** L'adresse de la RAM (boîte ADRESSE) : CP pour chercher ; la pile ; sinon RA (+ X) */
export const adresseAttendue = (e) => ({ AD: e.AF ? e.CP : e.AP ? (e.AH ? e.HAUT : e.LIBRE) : (e.RA + (e.AX ? e.X : 0)) & 255 });

/** Le grand bus (8 places, A à H) : chacun parle s'il a la parole ; deux à la fois (ou plus) → conflit */
export const PLACES8 = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
export function bus8Attendu(e) {
  let BUS = 0, n = 0;
  for (const x of PLACES8) if (e[`P${x}`]) { BUS |= e[x]; n++; }
  return { BUS, CONFLIT: n >= 2 ? 1 : 0 };
}

/** Une suite d'instants d'horloge : chaque pas = tac (H = 0) puis tic (H = 1) */
const cycles = (pas) => pas.flatMap((x) => [{ ...x, H: 0 }, { ...x, H: 1 }]);

/** Le compteur de programme de 8 fils : R (à 0) avant S (prendre N) avant A (avancer ; après 255 : 0) */
export function suiteCP8() {
  const brut = [{ R: 1 }, { A: 1 }, { A: 1 }, {}, { N: 200 }, { S: 1, N: 200 }, { A: 1 }, { S: 1, A: 1, N: 254 }, { A: 1 }, { A: 1 }, { A: 1 },
    { S: 1, N: 17 }, { A: 1, N: 99 }, { R: 1, S: 1, A: 1, N: 5 }, { A: 1 }, { S: 1, N: 128 }, { A: 1 }, { S: 1, N: 127 }, { A: 1 }, { R: 1 }];
  const pas = brut.map((x) => ({ N: 0, A: 0, S: 0, R: 0, ...x }));
  const attendu = [];
  let cp = null;
  for (const x of pas) {
    attendu.push(cp === null ? null : { CP: cp });
    if (x.R) cp = 0; else if (x.S) cp = x.N; else if (x.A && cp !== null) cp = (cp + 1) & 255;
    attendu.push(cp === null ? null : { CP: cp });
  }
  return { suite: cycles(pas), attendu };
}

/**
 * L'accumulateur à retenue (ACU-2) : comme l'ACU, plus la sortie Rs, la retenue GARDÉE : au tic, si ACC calcule (E et
 * pas P), Rs prend la retenue de l'UAL (plus : on a dépassé 255 ; moins : ACC était plus grand ou égal) ; sinon elle reste.
 */
export function suiteACU2(nHasard = 12, graine = 21) {
  const pas = [
    { N: 200, OP: 0, P: 1, E: 1 }, { N: 100, OP: 0, P: 0, E: 1 }, { N: 7, OP: 0, P: 1, E: 1 }, { N: 5, OP: 1, P: 0, E: 1 }, { N: 9, OP: 1, P: 0, E: 1 },
    { N: 0, OP: 0, P: 0, E: 0 }, { N: 3, OP: 0, P: 1, E: 1 }, { N: 3, OP: 1, P: 0, E: 1 }, { N: 255, OP: 0, P: 0, E: 1 }, { N: 1, OP: 0, P: 0, E: 1 },
  ];
  const h = hasard(graine);
  for (let k = 0; k < nHasard; k++) pas.push({ N: Math.floor(h() * 256), OP: Math.floor(h() * 2), P: h() < 0.2 ? 1 : 0, E: h() < 0.85 ? 1 : 0 });
  const attendu = [];
  let acc = null, rs = null;
  const vu = () => (acc === null ? null : { ACC: acc, Z: acc === 0 ? 1 : 0, ...(rs === null ? {} : { Rs: rs }) });
  for (const x of pas) {
    attendu.push(vu());
    if (x.E) {
      if (x.P) acc = x.N;
      else if (acc !== null) { const u = ualAttendu(acc, x.N, x.OP); rs = u.Rs; acc = u.S; }
    }
    attendu.push(vu());
  }
  return { suite: cycles(pas), attendu };
}

/** Le pointeur de pile : R le remet à 0 (pile vide) ; M (monter) +1 ; D (descendre) −1 ; HAUT = la valeur, LIBRE = HAUT − 1 */
export function suitePile() {
  const brut = [{ R: 1 }, { D: 1 }, { D: 1 }, {}, { D: 1 }, { M: 1 }, { D: 1 }, { M: 1 }, { M: 1 }, { M: 1 }, { M: 1 }, { D: 1 }, { R: 1, D: 1 }, { D: 1 }, { R: 1, M: 1 }, { M: 1 }];
  const pas = brut.map((x) => ({ M: 0, D: 0, R: 0, ...x }));
  const attendu = [];
  let sp = null;
  const vu = () => (sp === null ? null : { HAUT: sp, LIBRE: (sp - 1) & 255 });
  for (const x of pas) {
    attendu.push(vu());
    if (x.R) sp = 0; else if (sp !== null && x.M) sp = (sp + 1) & 255; else if (sp !== null && x.D) sp = (sp - 1) & 255;
    attendu.push(vu());
  }
  return { suite: cycles(pas), attendu };
}

// ======================= l'ordinateur de référence =======================

/** plan : le labyrinthe du périphérique (tout fermé par défaut) ; graine : celle du dé */
export function creerReference2(octets = [], { plan = null, graine = 1 } = {}) {
  const mem = new Array(256).fill(0);
  octets.slice(0, 256).forEach((x, k) => { mem[k] = x & 255; });
  return { mem, cp: 0, ri: 0, ra: 0, x: 0, acc: 0, rs: 0, sp: 0, phase: 0, ecran: 0, affiches: [], tics: 0, instructions: 0,
    lab: creerLab2(plan || planVide('tout fermé')), de: creerDe(graine) };
}
/** Ce qui se passe PENDANT le temps en cours (avant le tic) : signaux, adresse, bus */
export function pendant2(o) {
  const s = signauxDe2(o.ri, o.acc === 0 ? 1 : 0, o.rs, o.phase === 0, o.phase === 1, o.phase === 2);
  const adresse = s.AF ? o.cp : s.AP ? (s.AH ? o.sp : (o.sp - 1) & 255) : (o.ra + (s.AX ? o.x : 0)) & 255;
  const bus = (s.PR ? o.mem[adresse] : 0) | (s.PA ? o.acc : 0) | (s.PV ? o.ra : 0) | (s.PX ? o.x : 0) | (s.PC ? o.cp : 0)
    | (s.PL ? reponse2(o.lab, o.x, o.acc, s.LQ) : 0) | (s.PD ? valeurDe(o.de, o.ra) : 0);
  return { signaux: s, adresse, bus };
}
/** Un tic : chaque pièce qui écoute prend ce qu'il faut (avec les valeurs d'AVANT le tic), et on passe au temps suivant */
export function tic2(o) {
  if (o.phase < 0) return null;
  const { signaux: s, adresse, bus } = pendant2(o);
  const avant = { x: o.x, acc: o.acc };
  if (o.phase === 0) o.instructions++;
  const ri = s.EI ? bus : o.ri, ra = s.EV ? bus : o.ra, x = s.EX ? bus : o.x;
  const cp = s.SA ? (s.SB ? bus : o.ra) : s.AV ? (o.cp + 1) & 255 : o.cp;
  if (s.EA) {
    if (s.P) o.acc = bus;
    else { const u = ualAttendu(o.acc, bus, s.OP); o.rs = u.Rs; o.acc = u.S; }
  }
  if (s.ER) o.mem[adresse] = bus;
  if (s.EE) { o.ecran = bus; o.affiches.push(bus); }
  if (s.SM) o.sp = (o.sp + 1) & 255; else if (s.SD) o.sp = (o.sp - 1) & 255;
  agir2(o.lab, { c: avant.x, a: avant.acc, CA: s.LC, MQ: s.LM });
  if (s.DT) tirer(o.de);
  o.ri = ri; o.ra = ra; o.x = x; o.cp = cp;
  o.phase = s.STOP ? -1 : (o.phase + 1) % 3;
  o.tics++;
  return s;
}
export function instruction2(o) { do tic2(o); while (o.phase > 0); return o; }
/** Joue un programme depuis le début, jusqu'à STOP (ou max instructions) */
export function executer2(octets, max = 5000, options = {}) {
  const o = creerReference2(octets, options);
  for (let k = 0; k < max && o.phase >= 0; k++) instruction2(o);
  return o;
}
/** Remettre au début (comme R) : CP, le temps et la pile ; un nouveau labyrinthe et une nouvelle graine si on les donne */
export function remettre2(o, { plan, graine } = {}) {
  o.cp = 0; o.phase = 0; o.sp = 0; o.tics = 0; o.instructions = 0; o.affiches = [];
  if (plan) poserPlan2(o.lab, plan);
  if (graine !== undefined) graineDe(o.de, graine);
  return o;
}

// ======================= les programmes du juge du processeur v2 =======================
const A = assembler2;
/**
 * Chaque programme essaie une partie du processeur ; le juge les joue tous sur le montage de l'enfant et compare ce qui
 * s'affiche, l'arrêt, les 256 cases, et le labyrinthe à la fin. plan : un nom de FIXES (sinon tout fermé) ; graine : du dé.
 */
export const PROGRAMMES2 = [
  { id: 'v2-base', titre: 'Les instructions d\'avant, sur 256 cases', phrase: 'additionne les cases 200 et 201, range le total dans la case 250, compte à rebours 3, 2, 1',
    octets: A([['CHARGER', 200], ['ADDITIONNER', 201], ['RANGER', 250], ['AFFICHER'], ['CHARGER', 202], ['AFFICHER'], ['SOUSTRAIRE', 203], ['SAUTER SI ZÉRO', 18], ['SAUTER', 10], ['STOP']], { 200: 25, 201: 17, 202: 3, 203: 1 }) },
  { id: 'v2-nombres', titre: 'Des nombres dans l\'instruction, et la retenue', phrase: '200 + 100 dépasse 255 : la retenue s\'allume ; 5 − 9 : elle s\'éteint',
    octets: A([['CHARGER LE NOMBRE', 200], ['AJOUTER LE NOMBRE', 100], ['AFFICHER'], ['SAUTER SI RETENUE', 10], ['STOP'], ['CHARGER LE NOMBRE', 5], ['ENLEVER LE NOMBRE', 9], ['AFFICHER'], ['SAUTER SI RETENUE', 0], ['AFFICHER'], ['STOP']]) },
  { id: 'v2-x', titre: 'Le registre X : une boucle sur une liste', phrase: 'additionne les 5 nombres des cases 210 à 214 (case 210 + X), puis range 9 dans la case 220 + 3',
    octets: A([['CHARGER LE NOMBRE', 0], ['ACC → X'], ['RANGER', 230], ['CHARGER +X', 210], ['ADDITIONNER', 230], ['RANGER', 230], ['X → ACC'], ['AJOUTER LE NOMBRE', 1], ['ACC → X'], ['ENLEVER LE NOMBRE', 5], ['SAUTER SI ZÉRO', 24], ['SAUTER', 6],
      ['CHARGER', 230], ['AFFICHER'], ['CHARGER LE NOMBRE', 3], ['ACC → X'], ['CHARGER LE NOMBRE', 9], ['RANGER +X', 220], ['CHARGER +X', 220], ['AFFICHER'], ['X → ACC'], ['AFFICHER'], ['STOP']], { 210: 10, 211: 20, 212: 30, 213: 40, 214: 50 }) },
  { id: 'v2-pile', titre: 'La pile : empiler, dépiler, appeler, retour', phrase: 'empile 1, 2, 3 et les ressort à l\'envers ; appelle deux fois un petit sous-programme qui affiche 7',
    octets: A([['CHARGER LE NOMBRE', 1], ['EMPILER'], ['CHARGER LE NOMBRE', 2], ['EMPILER'], ['CHARGER LE NOMBRE', 3], ['EMPILER'], ['DÉPILER'], ['AFFICHER'], ['DÉPILER'], ['AFFICHER'], ['DÉPILER'], ['AFFICHER'],
      ['APPELER', 30], ['APPELER', 30], ['STOP'], ['CHARGER LE NOMBRE', 7], ['AFFICHER'], ['RETOUR']]) },
  { id: 'v2-hasard', titre: 'Le dé', phrase: 'lance le dé 4 fois (de 0 à 5), puis une fois de 0 à 255', graine: 7,
    octets: A([['HASARD', 5], ['AFFICHER'], ['HASARD', 5], ['AFFICHER'], ['HASARD', 5], ['AFFICHER'], ['HASARD', 5], ['AFFICHER'], ['HASARD', 255], ['AFFICHER'], ['STOP']]) },
  { id: 'v2-labyrinthe', titre: 'Le labyrinthe : voisins, murs, casser, marques', phrase: 'dans le couloir : regarde les voisins de C3, casse le mur sud de A1, écrit et relit des marques',
    plan: 'couloir', octets: A([['CHARGER LE NOMBRE', 12], ['ACC → X'], ['CHARGER LE NOMBRE', 0], ['VOISIN'], ['AFFICHER'], ['CHARGER LE NOMBRE', 1], ['MUR ?'], ['AFFICHER'], ['CHARGER LE NOMBRE', 0], ['MUR ?'], ['AFFICHER'],
      ['CHARGER LE NOMBRE', 0], ['ACC → X'], ['VOISIN'], ['AFFICHER'], ['CHARGER LE NOMBRE', 2], ['CASSER'], ['CHARGER LE NOMBRE', 2], ['MUR ?'], ['AFFICHER'], ['CHARGER LE NOMBRE', 42], ['MARQUER'], ['CHARGER LE NOMBRE', 5], ['ACC → X'], ['LIRE MARQUE'], ['AFFICHER'],
      ['CHARGER LE NOMBRE', 0], ['ACC → X'], ['LIRE MARQUE'], ['AFFICHER'], ['STOP']]) },
  { id: 'v2-libres', titre: 'Codes libres et grand saut', phrase: 'un code libre (200) ne fait rien ; un saut à la case 240, tout au bout de la mémoire',
    octets: A([['CHARGER LE NOMBRE', 9], [200, 33], ['SAUTER', 240], ['AFFICHER']], { 240: 7, 241: 0, 242: 0, 243: 0 }) },
];
export const programme2 = (id) => PROGRAMMES2.find((p) => p.id === id);
/** Les options (plan, graine) d'un programme du juge */
export const optionsDe2 = (p) => ({ plan: p.plan ? FIXES[p.plan]() : null, graine: p.graine || 1 });

/** Un programme au hasard (pour les tests) : n instructions de tous les codes (et quelques codes libres), des nombres */
export function programmeAuHasard2(graine, n = 40) {
  const h = hasard(graine);
  const lignes = [];
  for (let k = 0; k < n; k++) {
    const c = h() < 0.05 ? 26 + Math.floor(h() * 230) : 1 + Math.floor(h() * 25);
    let a = Math.floor(h() * 256);
    const i = INSTRUCTIONS2[c];
    if (i && i.arg === 'saut') a = 2 * Math.floor(h() * (n + 2)); // des sauts vers des instructions
    if (i && i.arg === 'nombre' && c === 16) a = Math.floor(h() * 8);
    if (c === 8 && h() < 0.5) a = Math.floor(h() * 4); // des directions
    lignes.push([c, a]);
  }
  lignes.push(['STOP']);
  const m = A(lignes);
  for (let k = 2 * lignes.length; k < 256; k++) if (h() < 0.3) m[k] = Math.floor(h() * 256);
  return m;
}
/** Un labyrinthe pour les tests : parfait (avec une graine) ou tout fermé */
export const planEssai2 = (g) => (g % 3 === 0 ? planVide('tout fermé') : parfait5(g, ['backtracker', 'prim', 'wilson'][g % 3]));
export { BORD };
