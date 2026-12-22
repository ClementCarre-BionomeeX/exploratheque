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
import { creerSouris, poserPlan, reponse, agir, resume as resumeSouris } from './souris.js';
import { FIXES, couloir, virage, tirage } from './labyrinthe5.js';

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
/**
 * Le processeur labyrinthe (choix C-L61) : l'unité de contrôle UC-SOURIS a 4 signaux de plus, pour le périphérique.
 * REGARDER : le périphérique parle sur le bus (PL), ACC écoute et le prend tel quel (EA et P, comme CHARGER).
 */
export const SIGNAUX_PERIPH = [
  { nom: 'MAV', phrase: 'la souris avance (au tic)' },
  { nom: 'MTG', phrase: 'la souris tourne à gauche (au tic)' },
  { nom: 'MTD', phrase: 'la souris tourne à droite (au tic)' },
  { nom: 'PL', phrase: 'le labyrinthe parle sur le bus (la réponse du capteur)' },
];
export const SIGNAUX_SOURIS = [...SIGNAUX, ...SIGNAUX_PERIPH];

/**
 * Ce que l'unité de contrôle allume, pour une instruction (CODE), le drapeau Z et le temps (T0 ou T2).
 * souris : l'unité de contrôle du processeur labyrinthe (UC-SOURIS : codes 8 à 11 en plus, 4 signaux de plus).
 */
export function signauxDe(code, z, t0, t2, souris = false) {
  const l = code < (souris ? 12 : 8) ? code : -1; // codes libres : aucune ligne du décodeur ne s'allume
  const calc = l === 1 || l === 3 || l === 4;
  const s = {
    PR: +(t0 || (t2 && calc)), PA: +(t2 && (l === 2 || l === 7)), EI: +t0, AV: +t0,
    SA: +(t2 && (l === 5 || (l === 6 && !!z))), EA: +(t2 && (calc || l === 11)), P: +(l === 1 || l === 11), OP: l === 4 ? 1 : 0,
    ER: +(t2 && l === 2), EE: +(t2 && l === 7), STOP: +(t2 && l === 0),
  };
  if (souris) Object.assign(s, { MAV: +(t2 && l === 8), MTG: +(t2 && l === 9), MTD: +(t2 && l === 10), PL: +(t2 && l === 11) });
  return s;
}

/**
 * Le juge de l'unité de contrôle : la table attendue. Ce qui n'a pas d'importance n'est pas demandé (P et OP quand
 * ACC n'écoute pas ; tout, quand T0 et T2 sont allumés ensemble, ce qui n'arrive jamais) : plusieurs montages justes.
 */
export function ucAttendu(e, souris = false) {
  if (e.T0 && e.T2) return {};
  const s = signauxDe(e.CODE, e.Z, e.T0, e.T2, souris);
  if (!s.EA) { delete s.P; delete s.OP; }
  return s;
}

/** Le décodeur d'instructions : une ligne par instruction (codes 0 à 7), aucune pour les codes libres */
export const LIGNES = ['STOP', 'CHARGER', 'RANGER', 'ADD', 'SOUS', 'SAUT', 'SAUTZ', 'AFF'];
export const decodeurAttendu = (e) => Object.fromEntries(LIGNES.map((nm, k) => [nm, +(e.CODE === k)]));
export const ucSourisAttendu = (e) => ucAttendu(e, true);
/** Le décodeur des codes de la souris : une ligne par instruction du labyrinthe (codes 8 à 11) */
export const LIGNES_SOURIS = ['AVANCER', 'GAUCHE', 'DROITE', 'REGARDER'];
export const decodeurSourisAttendu = (e) => Object.fromEntries(LIGNES_SOURIS.map((nm, k) => [nm, +(e.CODE === 8 + k)]));

/** Le séquenceur de référence : { phase 0/1/2, arret } ; au tic : R remet à T0, STOP arrête (pendant T2) */
export function sequenceurApres(s, { R = 0, STOP = 0 } = {}) {
  if (R) return { phase: 0, arret: false };
  if (s.arret) return s;
  if (STOP) return { phase: -1, arret: true };
  return { phase: (s.phase + 1) % 3, arret: false };
}
export const lampesSequenceur = (s) => ({ T0: +(s.phase === 0 && !s.arret), T1: +(s.phase === 1 && !s.arret), T2: +(s.phase === 2 && !s.arret), 'ARRÊT': +s.arret });

/**
 * souris : un plan de labyrinthe (souris.js), ou true (le couloir) : le processeur labyrinthe, avec son périphérique
 * (o.souris = l'état de la souris). Sans : le processeur d'avant (les codes 8 à 15 ne font rien).
 */
export function creerReference(octets = [], { souris = null } = {}) {
  const mem = new Array(16).fill(0);
  octets.slice(0, 16).forEach((x, k) => { mem[k] = x & 255; });
  const o = { mem, cp: 0, ri: 0, acc: 0, phase: 0, ecran: 0, affiches: [], tics: 0 };
  if (souris) o.souris = creerSouris(souris === true ? FIXES.couloir() : souris);
  return o;
}
export function remettre(o) { o.cp = 0; o.phase = 0; return o; }

/** Ce qui se passe PENDANT le temps en cours (avant le tic) : adresse, bus, signaux */
export function pendant(o) {
  const t0 = o.phase === 0, t2 = o.phase === 2;
  const s = signauxDe(o.ri >> 4, o.acc === 0, t0, t2, !!o.souris);
  const adresse = t0 ? o.cp : o.ri & 15;
  const bus = (s.PR ? o.mem[adresse] : 0) | (s.PA ? o.acc : 0) | (s.PL ? reponse(o.souris, o.ri & 15) : 0);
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
  if (o.souris) agir(o.souris, { AV: s.MAV, TG: s.MTG, TD: s.MTD });
  o.ri = ri; o.cp = cp;
  o.phase = s.STOP ? -1 : (o.phase + 1) % 3;
  o.tics++;
  return s;
}
/** Une instruction entière : des tics jusqu'au prochain « chercher » (ou l'arrêt) */
export function instruction(o) { do tic(o); while (o.phase > 0); return o; }

/** Joue un programme depuis le début, jusqu'à STOP (ou max instructions) */
export function executer(octets, max = 300, options = {}) {
  const o = creerReference(octets, options);
  for (let k = 0; k < max && o.phase >= 0; k++) instruction(o);
  return o;
}

/** Un programme écrit en instructions : [['CHARGER', 14], ['AFFICHER'], …] et des nombres { 14: 25 } */
export function assembler(lignes, nombres = {}) {
  const m = new Array(16).fill(0);
  const code = (nom) => ['STOP', 'CHARGER', 'RANGER', 'ADDITIONNER', 'SOUSTRAIRE', 'SAUTER', 'SAUTER SI ZÉRO', 'AFFICHER', 'AVANCER', 'TOURNER À GAUCHE', 'TOURNER À DROITE', 'REGARDER'].indexOf(nom);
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

/** Un essai du juge des défis : null s'il passe, sinon la phrase qui dit ce qui cloche */
function fauteProgramme(d, essai, octets) {
  const m = octets.slice(0, 16);
  for (const [k, v] of Object.entries(essai)) m[+k] = v;
  const o = executer(m, 400);
  const att = d.attendu(essai);
  const avec = Object.entries(essai).map(([k, v]) => `case ${k} = ${v}`).join(', ');
  const dit = (t) => (t.length ? t.slice(0, 10).join(', ') + (t.length > 10 ? '…' : '') : 'rien');
  if (o.affiches.slice(0, att.length + 1).join() !== att.join()) return `Avec ${avec}, ton programme ${o.affiches.length ? `affiche ${dit(o.affiches)}` : 'n\'affiche rien'} au lieu de ${dit(att)}.`;
  if (o.phase >= 0) return `Avec ${avec}, ton programme affiche bien ${dit(att)}, mais il ne s'arrête jamais (il manque un STOP au bon endroit ?).`;
  return null;
}
export function jugerProgramme(id, octets) {
  const d = DEFIS[id];
  for (const essai of d.essais) {
    const f = fauteProgramme(d, essai, octets);
    if (f) return { ok: false, phrase: f };
  }
  return { ok: true, phrase: `Ton programme marche avec ${d.essais.length} jeux de nombres différents !` };
}
/** Pour la prédiction (« hypothèse d'abord ») : combien des essais du juge passent, sans s'arrêter au premier raté */
export function compterProgramme(id, octets) {
  const d = DEFIS[id];
  return { total: d.essais.length, justes: d.essais.filter((e) => !fauteProgramme(d, e, octets)).length };
}

// ===================== Le processeur labyrinthe (étape A, choix C-L60 à C-L66) =====================

/**
 * Les programmes de référence du processeur labyrinthe : le juge du niveau « processeur-souris » les joue tous (avec
 * les 6 programmes d'avant) sur le montage de l'enfant, et compare aussi la souris à la fin (case, regard, pas, bosses).
 * plan : le nom d'un plan tout fait (labyrinthe5.js FIXES).
 */
export const PROGRAMMES_SOURIS = [
  { id: 'souris-regarder', titre: 'Les quatre capteurs', phrase: 'au début du virage : devant, à droite, à gauche, le fromage, puis devant après un quart de tour à droite', plan: 'virage',
    octets: assembler([['REGARDER', 0], ['AFFICHER'], ['REGARDER', 1], ['AFFICHER'], ['REGARDER', 2], ['AFFICHER'], ['REGARDER', 3], ['AFFICHER'], ['TOURNER À DROITE'], ['REGARDER', 0], ['AFFICHER'], ['STOP']]) },
  { id: 'souris-bonk', titre: 'Bonk !', phrase: 'tourne à gauche, se cogne au mur du nord, se retourne, avance deux fois', plan: 'couloir',
    octets: assembler([['TOURNER À GAUCHE'], ['AVANCER'], ['TOURNER À DROITE'], ['AVANCER'], ['AVANCER'], ['REGARDER', 0], ['AFFICHER'], ['STOP']]) },
  { id: 'souris-couloir', titre: 'Tout droit jusqu\'au fromage', phrase: 'avance jusqu\'au bout du couloir (une boucle), puis affiche le capteur du fromage', plan: 'couloir',
    octets: assembler([['REGARDER', 3], ['SAUTER SI ZÉRO', 4], ['AVANCER'], ['SAUTER', 0], ['REGARDER', 3], ['AFFICHER'], ['STOP']]) },
];
export const programmeSouris = (id) => PROGRAMMES_SOURIS.find((p) => p.id === id);

/**
 * Faire tourner un programme du processeur labyrinthe sur un plan, jusqu'à STOP (ou max instructions).
 * → { o (l'ordinateur de référence), souris (son état), fin: 'stop' | 'trop-long', instructions }
 */
export function promenade(octets, plan, max = 3000) {
  const o = creerReference(octets, { souris: plan });
  let k = 0;
  for (; k < max && o.phase >= 0; k++) instruction(o);
  return { o, souris: o.souris, fin: o.phase < 0 ? 'stop' : 'trop-long', instructions: k };
}

/** Les plans de chaque défi (toujours les mêmes : le juge refait les mêmes essais) */
const couloirs = () => [couloir({ y: 2, de: 0, a: 4 }), couloir({ y: 0, de: 2, a: 4 }), couloir({ y: 4, de: 3, a: 4 }), couloir({ y: 1, de: 0, a: 2 }), couloir({ y: 3, de: 1, a: 4 }), couloir({ y: 2, de: 4, a: 4, nom: 'déjà sur le fromage' })];
const virages = () => [virage({ y: 0, de: 0, x: 3, a: 4 }), virage({ y: 1, de: 0, x: 4, a: 4 }), virage({ y: 2, de: 1, x: 2, a: 3 }), virage({ y: 0, de: 0, x: 0, a: 4, nom: 'virage tout de suite' }), virage({ y: 3, de: 0, x: 4, a: 3, nom: 'tout droit, sans virage' })];
/** Les labyrinthes parfaits du juge de « la main droite » : deux faits à la main + des tirages de toutes les fabriques */
export const NB_PARFAITS_JUGE = 30;
export const parfaitsDuJuge = () => [FIXES.serpent(), FIXES.spirale(), ...tirage(NB_PARFAITS_JUGE, 11)];

/**
 * Les défis de la souris (livre « Ma souris a un processeur ») :
 *   DEFIS_SOURIS[id] = { titre, consigne, plans() (les labyrinthes du juge), compter (affiche le nombre de pas),
 *                        max (instructions au plus, par labyrinthe), indices, lien (un livre du rayon Labyrinthes) }
 *   jugerSouris(id, octets) → { ok, phrase, essais: [{ plan, souris, fin, affiches }] }
 *   Règle de tous les défis (choix C-L64) : la souris arrive sur le fromage, le programme s'arrête (STOP), et elle ne
 *   se cogne JAMAIS (sinon « avancer quatre fois » sortirait de tous les couloirs, grâce aux bonks).
 */
export const DEFIS_SOURIS = {
  couloir: {
    titre: 'Sortir d\'un couloir', plans: couloirs, max: 200,
    consigne: 'La souris est au début d\'un couloir tout droit, qui va vers l\'est. Fais-la avancer jusqu\'au fromage 🧀, sans jamais se cogner, puis arrête-toi. Attention : le juge essaie des couloirs de toutes les longueurs (et même un où elle est déjà sur le fromage).',
    indices: ['Tu ne connais pas la longueur du couloir : il faut une boucle (une étiquette 📍 et « aller à »).',
      'À chaque tour : d\'abord demander « 🧀 suis-je sur le fromage ? ». La réponse arrive dans ACC : 0 veut dire oui.',
      '« si zéro, aller à fin » juste après la question : on sort de la boucle quand ACC vaut 0. Sinon, avancer, et recommencer.'],
  },
  virage: {
    titre: 'Le virage', plans: virages, max: 300,
    consigne: 'Le couloir va vers l\'est, puis tourne vers la DROITE (ou pas du tout). Amène la souris au fromage, puis arrête-toi. Le virage n\'est jamais au même endroit.',
    indices: ['Reprends ton programme du couloir : il marche tant qu\'il n\'y a pas de mur devant.',
      'Avant d\'avancer, regarde devant : 0 = passage. « si zéro, aller à… » saute vers « avancer ».',
      'Si ce n\'est pas zéro, il y a un mur devant : c\'est le virage. Tourne à droite, puis avance.'],
  },
  'main-droite': {
    titre: 'La main droite sur le mur', plans: parfaitsDuJuge, max: 2000, lien: 'main-sur-le-mur',
    consigne: `Le grand défi : sortir de N'IMPORTE QUEL labyrinthe parfait 5 × 5 (le fromage est en E5). Garde la main droite sur le mur, comme dans le livre « La main sur le mur ». Le juge essaie ${NB_PARFAITS_JUGE + 2} labyrinthes, fabriqués par toutes les méthodes du rayon.`,
    indices: ['La règle de la main droite : si je peux aller à droite, je tourne à droite et j\'avance ; sinon, si je peux aller tout droit, j\'avance ; sinon, je tourne à gauche (et je recommence à regarder).',
      'Chaque « si je peux » devient deux blocs : « 👀 regarder… » puis « ❓ si zéro, aller à… » (0 = un passage).',
      'Après « tourner à gauche », ne va pas avancer tout de suite : retourne en haut de la boucle, il y a peut-être encore un mur devant (un cul-de-sac : deux quarts de tour).',
      'N\'oublie pas de demander « 🧀 suis-je sur le fromage ? » à chaque tour, au début de la boucle. Tout tient en 12 cases !'],
  },
  compter: {
    titre: 'Compter ses pas', plans: () => [...couloirs(), ...virages()], max: 400, compter: true,
    consigne: 'Couloir droit ou virage à droite : amène la souris au fromage, et AFFICHE le nombre de pas qu\'elle a faits (le dernier nombre affiché compte), puis arrête-toi.',
    indices: ['Il te faut un compteur : une donnée à toi, qui commence à 0, et une donnée 1 pour avancer de 1.',
      'Après chaque « avancer » : charger le compteur, ajouter 1, le ranger. Au fromage : charger le compteur et l\'afficher.',
      'Compte tes cases : le programme du virage (8 cases) + 5 instructions + 2 données… ça tient tout juste dans 16 cases. Ne gâche pas une case !'],
  },
};

const ou = (c) => `${String.fromCharCode(65 + (c % 5))}${Math.floor(c / 5) + 1}`;
/** Un labyrinthe du juge de la souris : l'essai, et la phrase qui dit ce qui cloche (null s'il passe) */
function essaiSouris(d, plan, octets, nom) {
  const r = promenade(octets, plan, d.max);
  const e = { plan, souris: resumeSouris(r.souris), fin: r.fin, affiches: r.o.affiches.slice(), instructions: r.instructions };
  const bosses = e.souris.bosses ? ` (et elle s'est cognée ${e.souris.bosses} fois)` : '';
  let faute = null;
  if (r.fin === 'trop-long') faute = `${nom}, ton programme tourne encore après ${d.max} instructions : la souris est en ${ou(e.souris.c)}${bosses}. Elle tourne en rond ? Il manque un STOP ?`;
  else if (e.souris.c !== plan.sortie) faute = `${nom}, ton programme s'arrête, mais la souris est en ${ou(e.souris.c)}, pas sur le fromage (${ou(plan.sortie)})${bosses}.`;
  else if (e.souris.bosses) faute = `${nom}, la souris arrive au fromage, mais elle s'est cognée ${e.souris.bosses === 1 ? 'une fois' : `${e.souris.bosses} fois`} contre un mur (bonk !). Une bonne souris regarde avant d'avancer.`;
  else if (d.compter) {
    const dernier = e.affiches.length ? e.affiches[e.affiches.length - 1] : null;
    if (dernier !== e.souris.pas) faute = `${nom}, la souris arrive au fromage en ${e.souris.pas} pas, mais ton programme affiche ${dernier === null ? 'rien' : dernier}${dernier === null ? '' : ' en dernier'}.`;
  }
  return { e, faute };
}
/** Pour la prédiction (« hypothèse d'abord ») : dans combien des labyrinthes du juge la souris réussit */
export function compterSouris(id, octets) {
  const d = DEFIS_SOURIS[id];
  const plans = d.plans();
  return { total: plans.length, justes: plans.filter((plan) => !essaiSouris(d, plan, octets, '').faute).length };
}
export function jugerSouris(id, octets) {
  const d = DEFIS_SOURIS[id];
  const plans = d.plans();
  const essais = [];
  for (const [k, plan] of plans.entries()) {
    const { e, faute } = essaiSouris(d, plan, octets, `Dans le labyrinthe ${k + 1} sur ${plans.length} (${plan.nom})`);
    essais.push(e);
    if (faute) return { ok: false, essais, phrase: faute };
  }
  const pas = essais.reduce((s, e) => s + e.souris.pas, 0);
  return { ok: true, essais, phrase: `La souris trouve le fromage dans les ${plans.length} labyrinthes (${pas} pas en tout) !` };
}
