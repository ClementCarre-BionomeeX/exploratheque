// SPDX-License-Identifier: LGPL-3.0-or-later
// L'ordinateur de RÉFÉRENCE (vague 4) : le petit processeur de l'atelier écrit directement en JavaScript, sans portes.
// Il sert de juge : le processeur que l'enfant construit avec ses boîtes doit faire EXACTEMENT pareil, tic après tic
// (le test tests/robots-logique-check.mjs les compare sur toutes les instructions). Module pur (aucun document).
//
// LE CYCLE (choix C-L38, voir rayons/robots/QUESTIONS.md) : chaque instruction prend TROIS tics, un par temps :
//   T0 chercher  : l'adresse de la RAM vient de CP ; la RAM parle sur le bus ; au tic, RI écoute (prend l'octet) et
//                  CP avance de 1 ;
//   T1 décoder   : le décodeur lit le CODE de RI ; l'adresse de la RAM vient maintenant de ADR (la RAM montre la case
//                  dont parle l'instruction) ; au tic, rien n'est rangé ;
//   T2 exécuter  : l'unité de contrôle donne la parole et fait écouter les bonnes pièces (tableau signauxDe) ; au tic,
//                  elles prennent ce qu'il faut. Puis on revient à T0. STOP allume ARRÊT : plus aucun temps ne s'allume.
//
// LES SIGNAUX DE COMMANDE (les sorties de la boîte UC) :
//   PR  la RAM parle sur le bus          PA  ACC parle sur le bus
//   EI  RI écoute (range l'instruction)  AV  CP avance de 1        SA  CP saute (prend ADR)
//   EA  ACC écoute (calcule ou prend)    P   ACC prend le nombre tel quel (sinon : il calcule)
//   OP  l'opération de l'UAL (0 = +, 1 = −)                        ER  la RAM écoute (range le bus dans la case)
//   EE  l'écran écoute (affiche)         STOP  arrêter le processeur
//
// API :
//   SIGNAUX : la liste des signaux, dans l'ordre, avec leur phrase
//   signauxDe(code, z, t0, t2) → { PR, PA, EI, … } : ce que l'unité de contrôle doit allumer
//   ucAttendu({ CODE, Z, T0, T2 }) : pareil pour le juge (sans ce qui n'a pas d'importance : « peu importe »)
//   creerReference(octets) → ordi { mem, cp, ri, acc, phase (0, 1, 2 ; −1 = arrêté), ecran, affiches, tics }
//   remettre(ordi) ; tic(ordi) → signaux du tic ; instruction(ordi) ; executer(octets, max) → ordi
//   PROGRAMMES : les programmes de référence (juge du processeur, livres) ; programme(id)
import { coder } from './instructions.js';

export const SIGNAUX = [
  { nom: 'PR', phrase: 'la RAM parle sur le bus' },
  { nom: 'PA', phrase: 'ACC parle sur le bus' },
  { nom: 'EI', phrase: 'RI écoute : il range l\'instruction' },
  { nom: 'AV', phrase: 'CP avance de 1' },
  { nom: 'SA', phrase: 'CP saute à l\'adresse ADR' },
  { nom: 'EA', phrase: 'ACC écoute : il calcule avec le bus (ou le prend)' },
  { nom: 'P', phrase: 'ACC prend le nombre tel quel' },
  { nom: 'OP', largeur: 2, phrase: 'l\'opération de l\'UAL : 0 = plus, 1 = moins' },
  { nom: 'ER', phrase: 'la RAM écoute : elle range le bus dans la case' },
  { nom: 'EE', phrase: 'l\'écran écoute : il affiche le bus' },
  { nom: 'STOP', phrase: 'arrêter le processeur' },
];
export const PHASES = ['chercher', 'décoder', 'exécuter'];

/** Ce que l'unité de contrôle allume, pour une instruction (CODE), le drapeau Z et le temps (T0 ou T2) */
export function signauxDe(code, z, t0, t2) {
  const l = code < 8 ? code : -1; // codes 8 à 15 : libres, aucune ligne du décodeur ne s'allume
  const calc = l === 1 || l === 3 || l === 4;
  return {
    PR: +(t0 || (t2 && calc)), PA: +(t2 && (l === 2 || l === 7)), EI: +t0, AV: +t0,
    SA: +(t2 && (l === 5 || (l === 6 && !!z))), EA: +(t2 && calc), P: +(l === 1), OP: l === 4 ? 1 : 0,
    ER: +(t2 && l === 2), EE: +(t2 && l === 7), STOP: +(t2 && l === 0),
  };
}

/**
 * Le juge de l'unité de contrôle : la table attendue. Ce qui n'a pas d'importance n'est pas demandé (P et OP quand
 * ACC n'écoute pas ; tout, quand T0 et T2 sont allumés ensemble, ce qui n'arrive jamais) : plusieurs montages justes.
 */
export function ucAttendu(e) {
  if (e.T0 && e.T2) return {};
  const s = signauxDe(e.CODE, e.Z, e.T0, e.T2);
  if (!s.EA) { delete s.P; delete s.OP; }
  return s;
}

/** Le décodeur d'instructions : une ligne par instruction (codes 0 à 7), aucune pour les codes libres */
export const LIGNES = ['STOP', 'CHARGER', 'RANGER', 'ADD', 'SOUS', 'SAUT', 'SAUTZ', 'AFF'];
export const decodeurAttendu = (e) => Object.fromEntries(LIGNES.map((nm, k) => [nm, +(e.CODE === k)]));

/** Le séquenceur de référence : { phase 0/1/2, arret } ; au tic : R remet à T0, STOP arrête (pendant T2) */
export function sequenceurApres(s, { R = 0, STOP = 0 } = {}) {
  if (R) return { phase: 0, arret: false };
  if (s.arret) return s;
  if (STOP) return { phase: -1, arret: true };
  return { phase: (s.phase + 1) % 3, arret: false };
}
export const lampesSequenceur = (s) => ({ T0: +(s.phase === 0 && !s.arret), T1: +(s.phase === 1 && !s.arret), T2: +(s.phase === 2 && !s.arret), 'ARRÊT': +s.arret });

export function creerReference(octets = []) {
  const mem = new Array(16).fill(0);
  octets.slice(0, 16).forEach((x, k) => { mem[k] = x & 255; });
  return { mem, cp: 0, ri: 0, acc: 0, phase: 0, ecran: 0, affiches: [], tics: 0 };
}
export function remettre(o) { o.cp = 0; o.phase = 0; return o; }

/** Ce qui se passe PENDANT le temps en cours (avant le tic) : adresse, bus, signaux */
export function pendant(o) {
  const t0 = o.phase === 0, t2 = o.phase === 2;
  const s = signauxDe(o.ri >> 4, o.acc === 0, t0, t2);
  const adresse = t0 ? o.cp : o.ri & 15;
  const bus = (s.PR ? o.mem[adresse] : 0) | (s.PA ? o.acc : 0);
  return { signaux: s, adresse, bus };
}

/** Un tic : chaque pièce qui écoute prend ce qu'il faut, et on passe au temps suivant */
export function tic(o) {
  if (o.phase < 0) return null;
  const { signaux: s, adresse, bus } = pendant(o);
  const ri = s.EI ? bus : o.ri;
  const cp = s.SA ? o.ri & 15 : s.AV ? (o.cp + 1) & 15 : o.cp;
  if (s.EA) o.acc = s.P ? bus : (s.OP ? o.acc - bus : o.acc + bus) & 255; // l'UAL : OP 0 = plus, 1 = moins
  if (s.ER) o.mem[adresse] = bus;
  if (s.EE) { o.ecran = bus; o.affiches.push(bus); }
  o.ri = ri; o.cp = cp;
  o.phase = s.STOP ? -1 : (o.phase + 1) % 3;
  o.tics++;
  return s;
}
/** Une instruction entière : des tics jusqu'au prochain « chercher » (ou l'arrêt) */
export function instruction(o) { do tic(o); while (o.phase > 0); return o; }

/** Joue un programme depuis le début, jusqu'à STOP (ou max instructions) */
export function executer(octets, max = 300) {
  const o = creerReference(octets);
  for (let k = 0; k < max && o.phase >= 0; k++) instruction(o);
  return o;
}

/** Un programme écrit en instructions : [['CHARGER', 14], ['AFFICHER'], …] et des nombres { 14: 25 } */
export function assembler(lignes, nombres = {}) {
  const m = new Array(16).fill(0);
  const code = (nom) => ['STOP', 'CHARGER', 'RANGER', 'ADDITIONNER', 'SOUSTRAIRE', 'SAUTER', 'SAUTER SI ZÉRO', 'AFFICHER'].indexOf(nom);
  lignes.forEach(([nom, a = 0], k) => { m[k] = typeof nom === 'number' ? nom : coder(code(nom), a); });
  for (const [k, v] of Object.entries(nombres)) m[+k] = v & 255;
  return m;
}

/**
 * Les programmes de référence. Le juge du processeur les fait tous tourner sur le montage de l'enfant et compare ce
 * qui s'affiche, l'arrêt, et la mémoire à la fin. Les livres s'en servent comme exemples.
 */
export const PROGRAMMES = [
  { id: 'addition', titre: 'Additionner deux nombres', phrase: 'affiche 25 + 17',
    octets: assembler([['CHARGER', 14], ['ADDITIONNER', 15], ['AFFICHER'], ['STOP']], { 14: 25, 15: 17 }) },
  { id: 'rebours', titre: 'Compte à rebours', phrase: 'affiche 3, 2, 1, 0 (avec SAUTER SI ZÉRO)',
    octets: assembler([['CHARGER', 13], ['AFFICHER'], ['SOUSTRAIRE', 14], ['SAUTER SI ZÉRO', 5], ['SAUTER', 1], ['AFFICHER'], ['STOP']], { 13: 3, 14: 1 }) },
  { id: 'ranger', titre: 'Ranger puis relire', phrase: 'double 21 en le rangeant dans la case 15, puis le relit',
    octets: assembler([['CHARGER', 13], ['ADDITIONNER', 13], ['RANGER', 15], ['CHARGER', 14], ['CHARGER', 15], ['AFFICHER'], ['STOP']], { 13: 21, 14: 99 }) },
  { id: 'multiplier', titre: 'Multiplier par des additions (une boucle)', phrase: 'calcule 6 × 4 en ajoutant 6 quatre fois',
    octets: assembler([['CHARGER', 12], ['SAUTER SI ZÉRO', 9], ['SOUSTRAIRE', 14], ['RANGER', 12], ['CHARGER', 15], ['ADDITIONNER', 13], ['RANGER', 15], ['AFFICHER'], ['SAUTER', 0],
      ['CHARGER', 15], ['AFFICHER'], ['STOP']], { 12: 4, 13: 6, 14: 1, 15: 0 }) },
  { id: 'stop', titre: 'Une mémoire vide', phrase: 's\'arrête tout de suite (la case 0 vaut 0 : STOP)', octets: new Array(16).fill(0) },
  { id: 'sauts', titre: 'Sauts et codes libres', phrase: 'saute par-dessus des instructions ; un code libre (8 à 15) ne fait rien',
    octets: assembler([['CHARGER', 15], ['SAUTER', 3], ['AFFICHER'], [0x9c], ['SOUSTRAIRE', 15], ['SAUTER SI ZÉRO', 7], ['AFFICHER'], ['SOUSTRAIRE', 14], ['AFFICHER'], ['STOP']], { 14: 1, 15: 9 }) },
];
export const programme = (id) => PROGRAMMES.find((p) => p.id === id);

/**
 * Les défis de programmation (livre « Programmer en octets ») : le programme de l'enfant est joué sur l'ordinateur de
 * référence avec plusieurs nombres de départ (pour qu'il marche avec N'IMPORTE quels nombres, pas seulement ceux
 * qu'on voit) ; il doit afficher ce qu'on attend, puis s'arrêter. Le livre fait ensuite tourner son processeur.
 *   DEFIS[id] = { titre, consigne, cases: [14, 15] (les cases de départ), essais: [{ 14: 30, 15: 12 }, …], attendu(essai) → [affiches] }
 *   jugerProgramme(id, octets) → { ok, phrase }
 */
export const DEFIS = {
  somme: {
    titre: 'La somme', cases: [14, 15], depart: { 14: 30, 15: 12 },
    consigne: 'Affiche la somme des nombres des cases 14 et 15, puis arrête-toi.',
    essais: [{ 14: 30, 15: 12 }, { 14: 200, 15: 55 }, { 14: 0, 15: 0 }, { 14: 7, 15: 250 }],
    attendu: (e) => [(e[14] + e[15]) & 255],
  },
  rebours: {
    titre: 'Le compte à rebours', cases: [15], depart: { 15: 5 },
    consigne: 'Affiche le nombre de la case 15, puis chaque nombre en descendant jusqu\'à 0 (5, 4, 3, 2, 1, 0), puis arrête-toi.',
    essais: [{ 15: 5 }, { 15: 3 }, { 15: 1 }, { 15: 0 }, { 15: 9 }],
    attendu: (e) => Array.from({ length: e[15] + 1 }, (_, k) => e[15] - k),
    indices: ['Il faut afficher, puis enlever 1, puis recommencer : c\'est une boucle. Le haut de la boucle a besoin d\'une étiquette 📍.',
      'Pour enlever 1, il faut un 1 rangé dans une case : une donnée à toi, dans une case libre.',
      'Après le 0, il faut sortir de la boucle. « si zéro, aller à… » saute seulement quand ACC vaut 0 : regarde bien À QUEL MOMENT tu poses la question.',
      'Essaie avec 0 dans la case 15 : ton programme doit afficher 0, une seule fois, puis s\'arrêter.'],
  },
  // (vague 5 : « Programmer mon processeur », en blocs)
  compter: {
    titre: 'Compter jusqu\'à 5', cases: [15], depart: { 15: 5 },
    consigne: 'Affiche 1, 2, 3… jusqu\'au nombre de la case 15 (5 au départ : 1, 2, 3, 4, 5), puis arrête-toi.',
    essais: [{ 15: 5 }, { 15: 3 }, { 15: 1 }, { 15: 9 }],
    attendu: (e) => Array.from({ length: e[15] }, (_, k) => k + 1),
    indices: ['Il te faut un compteur : une case de nombres à toi, qui commence à 0, et un 1 rangé dans une autre case pour avancer.',
      'À chaque tour : prendre le compteur, ajouter 1, le ranger (sinon il est oublié au tour suivant), l\'afficher.',
      'Pour savoir si c\'est fini, enlève le nombre de la case 15 : quand le compteur l\'a atteint, ACC vaut 0.',
      'Attention : après « enlever », ACC ne vaut plus le compteur. C\'est pour ça qu\'il faut l\'avoir rangé avant.'],
  },
  liste: {
    titre: 'Additionner une liste', cases: [13, 14, 15], depart: { 13: 10, 14: 20, 15: 12 },
    consigne: 'Les cases 13, 14 et 15 forment une liste de trois nombres. Affiche leur somme, puis arrête-toi.',
    essais: [{ 13: 10, 14: 20, 15: 12 }, { 13: 1, 14: 2, 15: 3 }, { 13: 0, 14: 0, 15: 0 }, { 13: 100, 14: 100, 15: 100 }, { 13: 255, 14: 1, 15: 7 }],
    attendu: (e) => [(e[13] + e[14] + e[15]) & 255],
    indices: ['Pense à la somme de deux nombres : il y a juste un nombre de plus à ajouter.',
      'ACC garde le total au fur et à mesure : on le prend une fois, puis on ajoute les autres un par un.',
      '100 + 100 + 100 dépasse 255 : le processeur repart de 0 (il n\'a que 8 fils). Le juge attend ce que ferait le processeur.'],
  },
  multiplier: {
    titre: 'Multiplier par des additions', cases: [14, 15], depart: { 14: 6, 15: 4 },
    consigne: 'Notre processeur ne sait pas multiplier ! Affiche le nombre de la case 14 multiplié par celui de la case 15 (6 × 4 = 24) en faisant des additions, puis arrête-toi. Affiche seulement le résultat.',
    essais: [{ 14: 6, 15: 4 }, { 14: 3, 15: 0 }, { 14: 0, 15: 5 }, { 14: 7, 15: 7 }, { 14: 1, 15: 1 }, { 14: 9, 15: 3 }],
    attendu: (e) => [(e[14] * e[15]) & 255],
    indices: ['6 × 4, c\'est 6 + 6 + 6 + 6 : ajouter 6, quatre fois. Il faut donc une boucle, et un résultat qui grandit (une case à toi, qui commence à 0).',
      'Pour compter les tours, on peut se servir de la case 15 elle-même : lui enlever 1 à chaque tour, jusqu\'à 0.',
      'Regarde si c\'est fini AVANT d\'ajouter : avec 0 dans la case 15, le résultat doit être 0.',
      'Une seule instruction « afficher », une fois sortie de la boucle.'],
  },
};
DEFIS.somme.indices = ['ACC est la seule case où l\'on peut calculer : il faut d\'abord y mettre le premier nombre.',
  'Le deuxième nombre s\'ajoute directement depuis sa case.', 'Un programme qui ne s\'arrête pas continue de lire la mémoire… jusqu\'à tomber sur n\'importe quoi.'];

export function jugerProgramme(id, octets) {
  const d = DEFIS[id];
  for (const essai of d.essais) {
    const m = octets.slice(0, 16);
    for (const [k, v] of Object.entries(essai)) m[+k] = v;
    const o = executer(m, 400);
    const att = d.attendu(essai);
    const avec = Object.entries(essai).map(([k, v]) => `case ${k} = ${v}`).join(', ');
    const dit = (t) => (t.length ? t.slice(0, 10).join(', ') + (t.length > 10 ? '…' : '') : 'rien');
    if (o.affiches.slice(0, att.length + 1).join() !== att.join()) return { ok: false, phrase: `Avec ${avec}, ton programme affiche ${dit(o.affiches)} au lieu de ${dit(att)}.` };
    if (o.phase >= 0) return { ok: false, phrase: `Avec ${avec}, ton programme affiche bien ${dit(att)}, mais il ne s'arrête jamais (il manque un STOP au bon endroit ?).` };
  }
  return { ok: true, phrase: `Ton programme marche avec ${d.essais.length} jeux de nombres différents !` };
}
