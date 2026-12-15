// SPDX-License-Identifier: LGPL-3.0-or-later
// L'arbre de l'atelier qui grandit : chaque niveau réussi devient une boîte (ou une porte) pour les niveaux d'après.
// Du bas (le transistor) vers le haut (le processeur). Les étages « bientôt » sont montrés fermés (vagues suivantes).
//
// Un niveau : {
//   id, etage, titre, icone, livre (id du livre qui l'explique),
//   apres: [ids]           niveaux à réussir avant (sinon il est fermé 🔒),
//   donne: { porte } | { boite: 'NOM', icone, modele? }   ce que la réussite débloque (une porte de base, ou la boîte de
//                          l'enfant) ; modele : la boîte, une fois réussie, devient une mémoire rapide (moteur.js, C-L30),
//   xSorties: 640          (facultatif) où poser les lampes des sorties (440 par défaut) : de la place pour les gros montages
//   ySorties: 120          (facultatif) la hauteur de la première lampe (40 par défaut) : sous les boutons de la vue
//   transistors: true      niveau joué dans le livre-pont (circuit à transistors), pas sur le plan de travail,
//   entrees: [{ nom, largeur }], sorties: [{ nom, largeur }], horloge: true,
//   seulement: ['nonet']   pièces permises (sinon : tout ce qui est débloqué),
//   verif: { table: (e) => ({ S: … }) }                        vérifié par la table de vérité,
//        | { suite: [{…entrées, H}], attendu: [{ Q: 1 } | null] } vérifié par le chronogramme attendu,
//        | { suite, compte: 'N' }  la sortie N doit avancer de 1 à chaque tic (et ne pas bouger entre deux),
//        | { programmes: ['addition', …] }  (vague 4) le processeur doit jouer ces programmes de référence (emulateur.js)
//                                            comme l'ordinateur de référence : mêmes affichages, même arrêt, même mémoire
//   (une table peut laisser des sorties « peu importe » : la fonction ne les donne pas, le juge ne les regarde pas)
//   (au-delà de 12 fils d'entrée, le juge du navigateur essaie un paquet de cas choisis : casDe ; le test les essaie tous)
//   consigne, indices: [...] (du plus vague au plus précis, sans jamais donner le montage)
// }
// Les entrées sont posées à gauche, les sorties à droite, et ne bougent pas (ce sont les « broches » de la future boîte).

import { LIGNES2, SIGNAUX2, PLACES8, decodeur2Attendu, ucAttendu2, adresseAttendue, bus8Attendu, suiteCP8, suiteACU2, suitePile, PROGRAMMES2 } from './emulateur2.js';
import { LIGNES, SIGNAUX, decodeurAttendu, ucAttendu, sequenceurApres, lampesSequenceur, PROGRAMMES, PROGRAMMES_SOURIS, SIGNAUX_SOURIS, LIGNES_SOURIS, decodeurSourisAttendu, ucSourisAttendu } from './emulateur.js';

export const ETAGES = [
  { id: 'portes', titre: 'Les portes', icone: '🚪' },
  { id: 'aiguillages', titre: 'Les aiguillages', icone: '🔀' },
  { id: 'memoire', titre: 'La mémoire', icone: '🧠' },
  { id: 'calcul', titre: 'Le calcul', icone: '➕' },
  { id: 'memoire-vive', titre: 'Le bus et la mémoire vive', icone: '🗂️' },
  { id: 'programme', titre: 'Suivre un programme', icone: '👉' },
  { id: 'ordinateur', titre: 'L\'ordinateur', icone: '💻' },
  // (une suite : le grand voyage « du transistor au programme » de « Du bloc au binaire » s'arrête avant)
  { id: 'souris', titre: 'Le processeur labyrinthe', icone: '🐭', suite: true },
  // (étape B : un processeur plus grand, qui sait FABRIQUER des labyrinthes)
  { id: 'souris2', titre: 'Le processeur labyrinthe v2', icone: '🧭', suite: true },
];

const bit = (x, k) => (x >> k) & 1;

/** Une suite d'instants d'horloge : chaque cycle = tac (H=0, on règle les entrées) puis tic (H=1, front montant) */
function cycles(entrees) {
  const s = [];
  for (const e of entrees) { s.push({ ...e, H: 0 }); s.push({ ...e, H: 1 }); }
  return s;
}

/** Ce que doit donner l'UAL (OP : 0 = +, 1 = −, 2 = ET, 3 = OU) */
export function ualAttendu(A, B, OP) {
  const S = [(A + B) & 255, (A - B) & 255, A & B, A | B][OP];
  const Rs = OP === 0 ? (A + B) >> 8 : OP === 1 ? +(A >= B) : 0;
  return { S, Z: S === 0 ? 1 : 0, Rs };
}

/** Un petit hasard qui donne toujours la même suite (pour que le juge essaie les mêmes cas chaque fois) */
export function hasard(graine = 1) {
  let x = graine >>> 0 || 1;
  return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}

/**
 * Le chronogramme attendu de l'accumulateur : quelques calculs choisis, puis des calculs au hasard.
 * nHasard : combien de calculs au hasard (le test en joue des centaines).
 */
export function suiteAcu(nHasard = 10, graine = 7) {
  const pas = [
    { N: 5, OP: 0, P: 1, E: 1 }, { N: 3, OP: 0, P: 0, E: 1 }, { N: 8, OP: 1, P: 0, E: 1 }, { N: 99, OP: 0, P: 0, E: 0 },
    { N: 200, OP: 0, P: 0, E: 1 }, { N: 100, OP: 0, P: 0, E: 1 }, { N: 50, OP: 1, P: 0, E: 1 }, { N: 15, OP: 2, P: 0, E: 1 }, { N: 240, OP: 3, P: 0, E: 1 },
  ];
  const h = hasard(graine);
  for (let k = 0; k < nHasard; k++) pas.push({ N: Math.floor(h() * 256), OP: Math.floor(h() * 4), P: h() < 0.15 ? 1 : 0, E: h() < 0.8 ? 1 : 0 });
  const suite = cycles(pas), attendu = [];
  let acc = null;
  for (const x of pas) {
    attendu.push(acc === null ? null : { ACC: acc, Z: acc === 0 ? 1 : 0 });
    if (x.E) acc = x.P ? x.N : ualAttendu(acc, x.N, x.OP).S;
    attendu.push(acc === null ? null : { ACC: acc, Z: acc === 0 ? 1 : 0 });
  }
  return { suite, attendu };
}

/**
 * Le chronogramme attendu d'une mémoire (case, RAM) : pas = [{ AD, D, E, L }], chaque pas = un tac (H = 0 : on règle
 * les leviers) puis un tic (H = 1 : la case AD prend D si E vaut 1). S montre la case AD (0 si L vaut 0, pour une
 * mémoire qui « parle » sur un bus) ; null = « on ne regarde pas » (case jamais écrite : elle contient n'importe quoi).
 */
export function suiteMemoire(pas, { parle = false } = {}) {
  const suite = cycles(pas), attendu = [], mem = new Map();
  const lire = (x) => (parle && !x.L ? { S: 0 } : mem.has(x.AD || 0) ? { S: mem.get(x.AD || 0) } : null);
  for (const x of pas) {
    attendu.push(lire(x));
    if (x.E) mem.set(x.AD || 0, x.D);
    attendu.push(lire(x));
  }
  return { suite, attendu };
}

/**
 * Les écritures et lectures du juge d'une RAM de 2^ad cases : on écrit des nombres tous différents dans la case 0, les
 * cases 1, 2, 4, 8… (une par fil d'adresse : si un fil d'adresse est mal branché, deux de ces cases se confondent),
 * la dernière, et quelques autres ; un essai avec E = 0 (qui ne doit RIEN écrire) ; puis on relit tout, à l'envers.
 */
export function pasRam(ad) {
  const n = 2 ** ad;
  const adresses = [...new Set([0, ...Array.from({ length: ad }, (_, k) => 1 << k), n - 1, ...[5, 10, 37, 200].filter((x) => x < n)])];
  const pas = adresses.map((AD, i) => ({ AD, D: (37 * i + 11) & 255, E: 1 }));
  pas.push({ AD: 0, D: 222, E: 0 });
  for (const AD of adresses.slice().reverse()) pas.push({ AD, D: (AD * 7 + 3) & 255, E: 0 });
  return pas;
}

/** Le chronogramme attendu du compteur de programme : R (remettre à 0) avant S (sauter à N) avant A (avancer de 1) */
export function suiteCP() {
  const brut = [{ R: 1 }, { A: 1 }, { A: 1 }, { A: 1 }, {}, { N: 6 }, { A: 1 }, { S: 1, N: 9 }, { A: 1 }, { S: 1, A: 1, N: 14 }, { A: 1 }, { A: 1 },
    { A: 1, N: 3 }, { R: 1, A: 1, S: 1 }, { A: 1 }, { S: 1, N: 10 }, { R: 1 }];
  const pas = brut.map((x) => ({ N: 0, A: 0, S: 0, R: 0, ...x }));
  const suite = cycles(pas), attendu = [];
  let cp = null;
  for (const x of pas) {
    attendu.push(cp === null ? null : { CP: cp });
    if (x.R) cp = 0; else if (x.S) cp = x.N; else if (x.A && cp !== null) cp = (cp + 1) % 16;
    attendu.push(cp === null ? null : { CP: cp });
  }
  return { suite, attendu };
}

/** Le chronogramme attendu du registre d'instruction : au tic, si C vaut 1, il range l'octet I et le coupe en deux */
export function suiteRI() {
  const pas = [{ I: 0x1e, C: 1 }, { I: 0x35, C: 0 }, { I: 0x35, C: 1 }, { I: 0x70, C: 1 }, { I: 0xff, C: 0 }, { I: 0x00, C: 1 }, { I: 0xa9, C: 1 }, { I: 0x6c, C: 1 }];
  const suite = cycles(pas), attendu = [];
  let x = null;
  const lu = () => (x === null ? null : { CODE: x >> 4, ADR: x & 15 });
  for (const p of pas) { attendu.push(lu()); if (p.C) x = p.I; attendu.push(lu()); }
  return { suite, attendu };
}

/** Ce que doit donner le bus partagé : chacun parle s'il a la parole ; deux à la fois (ou plus) → conflit */
export function busAttendu(e) {
  const BUS = (e.PA ? e.A : 0) | (e.PB ? e.B : 0) | (e.PC ? e.C : 0);
  return { BUS, CONFLIT: e.PA + e.PB + e.PC >= 2 ? 1 : 0 };
}

/**
 * Le chronogramme attendu du séquenceur : R au début (avant, on ne sait pas où il en est), des tours de 3 temps, des R
 * au milieu d'un tour, et des STOP pendant T2 (comme dans le processeur). Calculé par le séquenceur de référence.
 */
export function suiteSequenceur() {
  const brut = 'R-----R--S--R-R--S-R--';
  const pas = [], attendu = [], suite = [];
  let s = null;
  for (const c of brut) {
    const x = { R: +(c === 'R'), STOP: +(c === 'S') };
    if (x.STOP && (!s || s.phase !== 2)) throw new Error('STOP seulement pendant T2');
    pas.push(x);
    suite.push({ ...x, H: 0 }); attendu.push(s && lampesSequenceur(s));
    s = sequenceurApres(s || { phase: 0, arret: false }, x);
    suite.push({ ...x, H: 1 }); attendu.push(lampesSequenceur(s));
  }
  return { suite, attendu };
}

/** Une RAM de 2^ad cases : niveau construit avec 4 mémoires de 2^(ad−2) cases (même plan à chaque étage) */
const ram = (id, ad, titre, icone, xSorties, apres, consigne, indices) => ({
  id, etage: 'memoire-vive', titre, icone, livre: 'memoire-vive', apres, horloge: true, xSorties,
  entrees: [{ nom: 'AD', largeur: ad }, { nom: 'D', largeur: 8 }, { nom: 'E' }], sorties: [{ nom: 'S', largeur: 8 }],
  donne: { boite: `RAM-${2 ** ad}`, icone, modele: { type: 'memoire', ad } },
  verif: suiteMemoire(pasRam(ad)), consigne, indices,
});

export const NIVEAUX = [
  // ---------- Étage 1 : les portes ----------
  { id: 't-non', etage: 'portes', titre: 'NON avec un transistor', icone: '🔁', livre: 'porte-transistor', transistors: true, apres: [],
    donne: { porte: 'non' }, consigne: 'Allume et éteins A : la lampe fait toujours le contraire.' },
  { id: 't-et', etage: 'portes', titre: 'NON-ET et ET avec deux transistors', icone: '🔗', livre: 'porte-transistor', transistors: true, apres: ['t-non'],
    donne: { porte: 'nonet', aussi: ['et'] }, consigne: 'Deux transistors l\'un après l\'autre.' },
  { id: 't-ou', etage: 'portes', titre: 'NON-OU et OU avec deux transistors', icone: '🔱', livre: 'porte-transistor', transistors: true, apres: ['t-non'],
    donne: { porte: 'nonou', aussi: ['ou'] }, consigne: 'Deux transistors côte à côte.' },
  { id: 'nand-non', etage: 'portes', titre: 'Un NON fait de NON-ET', icone: '♻️', livre: 'non-et', apres: ['t-et'], seulement: ['nonet'],
    entrees: [{ nom: 'A' }], sorties: [{ nom: 'S' }], verif: { table: (e) => ({ S: 1 - e.A }) }, donne: {},
    consigne: 'Avec seulement des NON-ET, fabrique une porte NON : S est toujours le contraire de A.',
    indices: ['Une porte NON-ET a deux entrées. Que se passe-t-il si les deux reçoivent la même chose ?', 'Regarde dans la table de NON-ET les lignes où A et B sont pareils.'] },
  { id: 'nand-et', etage: 'portes', titre: 'Un ET fait de NON-ET', icone: '♻️', livre: 'non-et', apres: ['nand-non'], seulement: ['nonet'],
    entrees: [{ nom: 'A' }, { nom: 'B' }], sorties: [{ nom: 'S' }], verif: { table: (e) => ({ S: e.A & e.B }) }, donne: {},
    consigne: 'Avec seulement des NON-ET, fabrique une porte ET.',
    indices: ['NON-ET, c\'est « ET, puis tout retourner ». Comment dé-retourner ?', 'Tu viens de fabriquer un NON avec un NON-ET : sers-t\'en.'] },
  { id: 'nand-ou', etage: 'portes', titre: 'Un OU fait de NON-ET', icone: '♻️', livre: 'non-et', apres: ['nand-non'], seulement: ['nonet'],
    entrees: [{ nom: 'A' }, { nom: 'B' }], sorties: [{ nom: 'S' }], verif: { table: (e) => ({ S: e.A | e.B }) }, donne: {},
    consigne: 'Avec seulement des NON-ET, fabrique une porte OU.',
    indices: ['La lampe doit rester éteinte dans UN seul cas : A et B tous les deux à 0.', 'Un NON-ET ne donne 0 que si ses deux entrées valent 1. Que faut-il donner à ses entrées quand A et B valent 0 ?', 'Essaie de retourner A et B AVANT d\'entrer dans un NON-ET.'] },
  { id: 'oux', etage: 'portes', titre: 'Le OU exclusif', icone: '⚖️', livre: 'non-et', apres: ['nand-et', 'nand-ou', 't-ou'],
    entrees: [{ nom: 'A' }, { nom: 'B' }], sorties: [{ nom: 'S' }], verif: { table: (e) => ({ S: e.A ^ e.B }) }, donne: { boite: 'OU-X', icone: '⚖️' },
    consigne: 'S s\'allume si A OU B est allumé, mais PAS les deux à la fois. (C\'est « l\'un ou l\'autre, pas les deux ».)',
    indices: ['C\'est comme un OU… sauf dans un cas. Lequel ?', 'Il faut un OU, et aussi quelque chose qui repère le cas « les deux à la fois ».', 'Une porte ET (ou NON-ET) sait repérer « les deux à la fois ».'] },
  // ---------- Étage 2 : les aiguillages ----------
  { id: 'mux', etage: 'aiguillages', titre: 'L\'aiguilleur (multiplexeur)', icone: '🔀', livre: 'aiguillages', apres: ['oux'],
    entrees: [{ nom: 'A' }, { nom: 'B' }, { nom: 'C' }], sorties: [{ nom: 'S' }], verif: { table: (e) => ({ S: e.C ? e.B : e.A }) }, donne: { boite: 'AIGUILLEUR', icone: '🔀' },
    consigne: 'C est le levier de l\'aiguillage : quand C vaut 0, S recopie A ; quand C vaut 1, S recopie B.',
    indices: ['Coupe le problème en deux : un chemin pour A, un chemin pour B.', 'Une porte ET laisse passer un signal seulement si son autre entrée vaut 1 : c\'est un robinet.', 'Le robinet de A doit être ouvert quand C vaut 0, celui de B quand C vaut 1. Puis on réunit les deux chemins.'] },
  { id: 'dec', etage: 'aiguillages', titre: 'Le décodeur', icone: '🔢', livre: 'aiguillages', apres: ['oux'],
    entrees: [{ nom: 'X' }, { nom: 'Y' }], sorties: [{ nom: 'S0' }, { nom: 'S1' }, { nom: 'S2' }, { nom: 'S3' }],
    verif: { table: (e) => { const n = e.X * 2 + e.Y; return { S0: +(n === 0), S1: +(n === 1), S2: +(n === 2), S3: +(n === 3) }; } }, donne: { boite: 'DÉCODEUR', icone: '🔢' },
    consigne: 'X et Y forment un numéro de 0 à 3 (X compte pour 2, Y pour 1). Une seule lampe s\'allume : celle qui porte ce numéro.',
    indices: ['Écris les 4 lignes : X=0 Y=0 → S0, X=0 Y=1 → S1, X=1 Y=0 → S2, X=1 Y=1 → S3.', 'Chaque lampe ne s\'allume que dans UNE ligne : c\'est un travail pour une porte ET.', 'Pour S0, il faut « X vaut 0 ET Y vaut 0 » : comment transformer un 0 en 1 ?'] },
  { id: 'mux4', etage: 'aiguillages', titre: 'L\'aiguilleur de bus (4 fils)', icone: '🚌', livre: 'aiguillages', apres: ['mux'],
    entrees: [{ nom: 'A', largeur: 4 }, { nom: 'B', largeur: 4 }, { nom: 'C' }], sorties: [{ nom: 'S', largeur: 4 }],
    verif: { table: (e) => ({ S: e.C ? e.B : e.A }) }, donne: { boite: 'AIGUILLEUR-4', icone: '🚌' },
    consigne: 'Même travail que l\'aiguilleur, mais A, B et S sont des BUS de 4 fils (des nombres de 0 à 15).',
    indices: ['Un bus, c\'est 4 fils rangés ensemble. Les pièces « séparer » et « regrouper » les ouvrent et les referment.', 'Chaque fil fait son propre petit aiguillage… et C commande tout le monde à la fois.'] },
  // ---------- Étage 3 : la mémoire ----------
  { id: 'clignotant', etage: 'memoire', titre: 'Le clignotant', icone: '⏱️', livre: 'horloge', apres: ['t-non'], horloge: true,
    entrees: [], sorties: [{ nom: 'G' }, { nom: 'D' }], donne: {},
    verif: { suite: [{ H: 0 }, { H: 1 }, { H: 0 }, { H: 1 }], attendu: [{ G: 1, D: 0 }, { G: 0, D: 1 }, { G: 1, D: 0 }, { G: 0, D: 1 }] },
    consigne: 'Deux lampes qui clignotent chacune leur tour : G allumée quand l\'horloge est à 0, D allumée quand elle est à 1.',
    indices: ['Une des deux lampes fait exactement comme l\'horloge.', 'L\'autre fait toujours le contraire.'] },
  { id: 'rs', etage: 'memoire', titre: 'La bascule RS', icone: '🤝', livre: 'memoire', apres: ['t-ou'],
    entrees: [{ nom: 'M' }, { nom: 'E' }], sorties: [{ nom: 'Q' }], donne: { boite: 'RS', icone: '🤝' },
    verif: { suite: [{ M: 1, E: 0 }, { M: 0, E: 0 }, { M: 0, E: 1 }, { M: 0, E: 0 }, { M: 1, E: 0 }, { M: 0, E: 0 }],
      attendu: [{ Q: 1 }, { Q: 1 }, { Q: 0 }, { Q: 0 }, { Q: 1 }, { Q: 1 }] },
    consigne: 'M (Mettre) allume Q, E (Effacer) l\'éteint ; quand on relâche les deux, Q doit SE SOUVENIR de ce qu\'il était.',
    indices: ['Il faut deux portes NON-OU qui se tiennent la main.', 'La sortie de chaque porte va dans une entrée de l\'autre.', 'Il reste une entrée libre à chaque porte : une pour M, une pour E. Laquelle sort Q ? Essaie !'] },
  { id: 'verrou', etage: 'memoire', titre: 'Le verrou D', icone: '🔓', livre: 'memoire', apres: ['rs', 'mux'],
    entrees: [{ nom: 'D' }, { nom: 'O' }], sorties: [{ nom: 'Q' }], donne: { boite: 'VERROU', icone: '🔓' },
    verif: { suite: [{ D: 1, O: 1 }, { D: 1, O: 0 }, { D: 0, O: 0 }, { D: 0, O: 1 }, { D: 1, O: 0 }, { D: 1, O: 1 }, { D: 1, O: 0 }, { D: 0, O: 0 }],
      attendu: [{ Q: 1 }, { Q: 1 }, { Q: 1 }, { Q: 0 }, { Q: 0 }, { Q: 1 }, { Q: 1 }, { Q: 1 }] },
    consigne: 'Quand O (Ouvert) vaut 1, Q recopie D. Quand O vaut 0, Q garde la dernière valeur, même si D change.',
    indices: ['Ta bascule RS sait garder. Il faut juste lui dire QUAND écouter.', 'Quand O vaut 1 : si D vaut 1 on Met, si D vaut 0 on Efface. Quand O vaut 0 : on ne touche à rien.', 'Deux portes ET peuvent servir de robinets pour M et E.'] },
  { id: 'bascule-d', etage: 'memoire', titre: 'La bascule D (au tic)', icone: '📸', livre: 'memoire', apres: ['verrou'], horloge: true,
    entrees: [{ nom: 'D' }], sorties: [{ nom: 'Q' }], donne: { boite: 'BASCULE-D', icone: '📸' },
    verif: { suite: [{ D: 1, H: 0 }, { D: 1, H: 1 }, { D: 0, H: 1 }, { D: 0, H: 0 }, { D: 1, H: 0 }, { D: 0, H: 0 }, { D: 0, H: 1 }, { D: 1, H: 1 }, { D: 1, H: 0 }, { D: 1, H: 1 }],
      attendu: [null, { Q: 1 }, { Q: 1 }, { Q: 1 }, { Q: 1 }, { Q: 1 }, { Q: 0 }, { Q: 0 }, { Q: 0 }, { Q: 1 }] },
    consigne: 'Q prend une photo de D seulement au moment où l\'horloge MONTE (le tic). Le reste du temps, même si D change, Q ne bouge pas.',
    indices: ['Un verrou ouvert laisse tout passer. Deux verrous à la file, comme les deux portes d\'un sas ?', 'Il ne faut JAMAIS que les deux portes du sas soient ouvertes en même temps.', 'Le premier verrou est ouvert quand l\'horloge vaut 0, le second quand elle vaut 1.'] },
  { id: 'registre4', etage: 'memoire', titre: 'Le registre de 4 bits', icone: '🗄️', livre: 'registres', apres: ['bascule-d', 'mux4'], horloge: true,
    entrees: [{ nom: 'D', largeur: 4 }, { nom: 'C' }], sorties: [{ nom: 'Q', largeur: 4 }], donne: { boite: 'REGISTRE-4', icone: '🗄️' },
    verif: { suite: cycles([{ D: 9, C: 1 }, { D: 5, C: 0 }, { D: 5, C: 0 }, { D: 12, C: 1 }, { D: 3, C: 0 }, { D: 15, C: 1 }]),
      attendu: [null, { Q: 9 }, { Q: 9 }, { Q: 9 }, { Q: 9 }, { Q: 9 }, null, { Q: 12 }, { Q: 12 }, { Q: 12 }, null, { Q: 15 }] },
    consigne: 'Un nombre de 0 à 15 rangé dans 4 bascules. Au tic, si C (Charger) vaut 1, Q prend la valeur de D ; si C vaut 0, Q garde son nombre.',
    indices: ['Une bascule D par fil : 4 bascules.', 'Une bascule D prend une photo à CHAQUE tic. Pour qu\'elle « garde », que faut-il lui montrer quand C vaut 0 ?', 'Ton aiguilleur de bus choisit entre deux nombres : le nouveau (D) et… l\'ancien (Q).'] },
  { id: 'registre8', etage: 'memoire', titre: 'Le registre de 8 bits', icone: '🗃️', livre: 'registres', apres: ['registre4'], horloge: true,
    entrees: [{ nom: 'D', largeur: 8 }, { nom: 'C' }], sorties: [{ nom: 'Q', largeur: 8 }], donne: { boite: 'REGISTRE-8', icone: '🗃️' },
    verif: { suite: cycles([{ D: 200, C: 1 }, { D: 7, C: 0 }, { D: 77, C: 1 }, { D: 255, C: 0 }]),
      attendu: [null, { Q: 200 }, { Q: 200 }, { Q: 200 }, null, { Q: 77 }, { Q: 77 }, { Q: 77 }] },
    consigne: 'Un octet : 8 fils, un nombre de 0 à 255. Fabrique-le avec deux registres de 4 bits.',
    indices: ['Les 4 petits fils (unités…) dans un registre, les 4 grands dans l\'autre.', 'Sépare le bus de 8 en 8 fils, puis regroupe-les par 4.'] },
  { id: 'compteur', etage: 'memoire', titre: 'Le compteur', icone: '🔢', livre: 'registres', apres: ['bascule-d', 'oux'], horloge: true,
    entrees: [], sorties: [{ nom: 'N', largeur: 4 }], donne: { boite: 'COMPTEUR', icone: '🔢' },
    // à l'allumage, un compteur sans remise à zéro part de n'importe quel nombre : on vérifie qu'il AVANCE de 1 à chaque tic
    verif: { suite: cycles(Array.from({ length: 17 }, () => ({}))), compte: 'N' },
    consigne: 'À chaque tic, N avance de 1 : 1, 2, 3… jusqu\'à 15, puis repart à 0.',
    indices: ['4 bascules D gardent le nombre ; il faut calculer « le nombre + 1 » et le leur montrer.', 'Le fil des unités change à CHAQUE tic : il prend le contraire de lui-même.', 'Un fil plus grand change seulement quand tous les fils plus petits valent 1 (comme 0111 → 1000). Le OU exclusif sait « changer ou pas ».'] },
  // ---------- Étage 4 : le calcul (vague 2) ----------
  { id: 'demi-add', etage: 'calcul', titre: 'Le demi-additionneur', icone: '½', livre: 'additionneur', apres: ['oux'],
    entrees: [{ nom: 'A' }, { nom: 'B' }], sorties: [{ nom: 'S' }, { nom: 'Rs' }], donne: { boite: 'DEMI-ADD', icone: '½' },
    verif: { table: (e) => ({ S: e.A ^ e.B, Rs: e.A & e.B }) },
    consigne: 'Additionne deux chiffres binaires A et B. S est le chiffre du résultat, Rs la retenue : en binaire, 1 + 1 = 10 (on écrit 0 et on retient 1).',
    indices: ['Écris les 4 lignes : 0 + 0, 0 + 1, 1 + 0, 1 + 1. Regarde la colonne S toute seule, puis la colonne Rs toute seule.', 'La colonne S ressemble beaucoup à une boîte que tu as déjà fabriquée.', 'La colonne Rs ne vaut 1 que dans une seule ligne : « les deux à la fois ».'] },
  { id: 'add-complet', etage: 'calcul', titre: 'L\'additionneur complet', icone: '➕', livre: 'additionneur', apres: ['demi-add'],
    entrees: [{ nom: 'A' }, { nom: 'B' }, { nom: 'Re' }], sorties: [{ nom: 'S' }, { nom: 'Rs' }], donne: { boite: 'ADD-1', icone: '➕' },
    verif: { table: (e) => { const n = e.A + e.B + e.Re; return { S: n & 1, Rs: n >> 1 }; } },
    consigne: 'Dans une addition posée, chaque colonne additionne TROIS chiffres : A, B, et la retenue Re qui arrive de la colonne d\'à côté. S est le chiffre de la colonne, Rs la retenue qui part vers la colonne suivante.',
    indices: ['Additionner trois chiffres, c\'est additionner les deux premiers… puis ajouter le troisième.', 'Deux demi-additionneurs à la file : le premier fait A + B, le second ajoute Re.', 'Chacun des deux demi-additionneurs peut donner une retenue (jamais les deux à la fois). Comment réunir deux fils de retenue en un seul ?'] },
  { id: 'add4', etage: 'calcul', xSorties: 640, titre: 'L\'additionneur de 4 bits', icone: '🧾', livre: 'additionneur', apres: ['add-complet'],
    entrees: [{ nom: 'A', largeur: 4 }, { nom: 'B', largeur: 4 }, { nom: 'Re' }], sorties: [{ nom: 'S', largeur: 4 }, { nom: 'Rs' }], donne: { boite: 'ADD-4', icone: '🧾' },
    verif: { table: (e) => { const n = e.A + e.B + e.Re; return { S: n & 15, Rs: n >> 4 }; } },
    consigne: 'Additionne deux nombres de 0 à 15. S est le résultat (de 0 à 15) et Rs la retenue qui sort quand ça dépasse 15. Exemple : 9 + 8 = 17 = 16 + 1, donc S = 1 et Rs = 1.',
    indices: ['Comme une addition posée : une colonne par fil, du fil 1 (à droite quand on écrit le nombre) au fil 8.', 'Un additionneur complet (ADD-1) par colonne : 4 en tout. Sépare A et B en fils, regroupe les 4 S.', 'La retenue Rs d\'une colonne entre dans le Re de la colonne d\'à côté (celle du fil deux fois plus grand). La première colonne reçoit le Re de la boîte, la dernière donne son Rs.'] },
  { id: 'add8', etage: 'calcul', xSorties: 900, titre: 'L\'additionneur de 8 bits', icone: '📟', livre: 'additionneur', apres: ['add4'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }, { nom: 'Re' }], sorties: [{ nom: 'S', largeur: 8 }, { nom: 'Rs' }], donne: { boite: 'ADD-8', icone: '📟' },
    verif: { table: (e) => { const n = e.A + e.B + e.Re; return { S: n & 255, Rs: n >> 8 }; } },
    consigne: 'Additionne deux octets (de 0 à 255). Comme pour le registre de 8 bits : deux additionneurs de 4 bits, l\'un pour les petits fils, l\'autre pour les grands.',
    indices: ['Sépare A et B en 8 fils, puis regroupe-les par 4 : les petits fils (1, 2, 4, 8) et les grands (16, 32, 64, 128).', 'La retenue ne doit pas se perdre entre les deux moitiés !', 'Le Rs de l\'additionneur des petits fils entre dans le Re de l\'additionneur des grands fils.'] },
  { id: 'non8', etage: 'calcul', xSorties: 640, titre: 'Retourner un octet', icone: '🔃', livre: 'soustraction', apres: ['add8'],
    entrees: [{ nom: 'A', largeur: 8 }], sorties: [{ nom: 'S', largeur: 8 }], donne: { boite: 'NON-8', icone: '🔃' },
    verif: { table: (e) => ({ S: 255 - e.A }) },
    consigne: 'Chaque fil de S fait le contraire du même fil de A : là où A a un 1, S a un 0, et l\'inverse. Exemple : A = 00000101 → S = 11111010.',
    indices: ['Un fil à la fois : sépare le bus, retourne chaque fil, regroupe.', 'Il faut 8 portes NON.'] },
  { id: 'sous8', etage: 'calcul', xSorties: 640, titre: 'Le soustracteur', icone: '➖', livre: 'soustraction', apres: ['non8'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }], sorties: [{ nom: 'S', largeur: 8 }, { nom: 'Rs' }], donne: { boite: 'SOUS-8', icone: '➖' },
    verif: { table: (e) => ({ S: (e.A - e.B) & 255, Rs: e.A >= e.B ? 1 : 0 }) },
    consigne: 'S = A − B, avec la ruse du compteur kilométrique : on ajoute à A le « retourné » de B, plus 1. Si B est plus grand que A, S fait le tour (3 − 5 donne 254, c\'est-à-dire −2). Rs vaut 1 quand A est au moins aussi grand que B.',
    indices: ['Soustraire B, c\'est ajouter « B retourné, plus 1 » (le livre explique pourquoi).', 'Ton NON-8 retourne B. Pour le « plus 1 », regarde l\'entrée Re de ton additionneur.', 'Il te faut un fil qui vaut toujours 1. Une entrée sans fil vaut 0… et la sortie d\'une porte NON dont l\'entrée n\'a pas de fil ?'] },
  { id: 'zero8', etage: 'calcul', xSorties: 760, titre: 'Le détecteur de zéro', icone: '0️⃣', livre: 'soustraction', apres: ['add8'],
    entrees: [{ nom: 'A', largeur: 8 }], sorties: [{ nom: 'Z' }], donne: { boite: 'ZÉRO', icone: '0️⃣' },
    verif: { table: (e) => ({ Z: e.A === 0 ? 1 : 0 }) },
    consigne: 'Z s\'allume seulement quand les 8 fils de A sont tous éteints, c\'est-à-dire quand A vaut 0.',
    indices: ['Une porte OU dit « au moins un des deux est allumé ».', 'Avec des OU, on sait si au moins un des 8 fils est allumé : 8 fils → 4 → 2 → 1, comme un tournoi.', 'Z est le contraire de « au moins un fil allumé ».'] },
  { id: 'comparer', etage: 'calcul', xSorties: 640, titre: 'Le comparateur', icone: '⚖️', livre: 'soustraction', apres: ['sous8', 'zero8'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }], sorties: [{ nom: 'EG' }, { nom: 'PP' }], donne: { boite: 'COMPARER', icone: '⚖️' },
    verif: { table: (e) => ({ EG: e.A === e.B ? 1 : 0, PP: e.A < e.B ? 1 : 0 }) },
    consigne: 'EG (égal) s\'allume quand A = B ; PP (plus petit) s\'allume quand A est plus petit que B.',
    indices: ['Deux nombres sont égaux quand leur différence vaut… ?', 'Ton soustracteur calcule A − B, et ton détecteur de zéro dit si un nombre vaut 0.', 'Le Rs du soustracteur vaut 1 quand A est au moins aussi grand que B. Et quand A est plus petit ?'] },
  { id: 'et8', etage: 'calcul', xSorties: 760, titre: 'ET bit à bit', icone: '🎯', livre: 'operations', apres: ['add8'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }], sorties: [{ nom: 'S', largeur: 8 }], donne: { boite: 'ET-8', icone: '🎯' },
    verif: { table: (e) => ({ S: e.A & e.B }) },
    consigne: 'Chaque fil de S est le ET des fils de même rang dans A et dans B (le fil 1 de S avec les fils 1 de A et de B, et ainsi de suite). Exemple : 1100 ET 1010 = 1000.',
    indices: ['Sépare A, sépare B, et associe les fils deux par deux : le fil 1 avec le fil 1, le fil 2 avec le fil 2…', 'Il faut 8 portes ET, puis on regroupe.'] },
  { id: 'ou8', etage: 'calcul', xSorties: 760, titre: 'OU bit à bit', icone: '🌈', livre: 'operations', apres: ['et8'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }], sorties: [{ nom: 'S', largeur: 8 }], donne: { boite: 'OU-8', icone: '🌈' },
    verif: { table: (e) => ({ S: e.A | e.B }) },
    consigne: 'Pareil que le ET bit à bit, mais avec des OU : chaque fil de S s\'allume si le fil de même rang est allumé dans A ou dans B. Exemple : 1100 OU 1010 = 1110.',
    indices: ['Exactement le même montage que ton ET-8…', '… avec des portes OU à la place des portes ET.'] },
  { id: 'decalage', etage: 'calcul', xSorties: 520, titre: 'Le décalage', icone: '⏩', livre: 'operations', apres: ['add8'],
    entrees: [{ nom: 'A', largeur: 8 }], sorties: [{ nom: 'G', largeur: 8 }, { nom: 'D', largeur: 8 }], donne: { boite: 'DÉCALER', icone: '⏩' },
    verif: { table: (e) => ({ G: (e.A << 1) & 255, D: e.A >> 1 }) },
    consigne: 'G pousse tous les fils de A d\'un cran vers les grands fils : ça multiplie par 2. D les pousse d\'un cran vers les petits fils : ça divise par 2 (on jette le reste). Exemple : A = 6 (00000110) → G = 12 (00001100), D = 3 (00000011).',
    indices: ['Pas besoin de porte : seulement des fils bien branchés !', 'Le fil 1 de A devient le fil 2 de G, le fil 2 de A devient le fil 4 de G…', 'Un fil qui ne reçoit rien vaut 0 : c\'est ce qui entre par le bout.'] },
  { id: 'mux8', etage: 'calcul', xSorties: 900, titre: 'L\'aiguilleur d\'octets', icone: '🚏', livre: 'ual', apres: ['add8', 'mux4'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }, { nom: 'C' }], sorties: [{ nom: 'S', largeur: 8 }], donne: { boite: 'AIGUILLEUR-8', icone: '🚏' },
    verif: { table: (e) => ({ S: e.C ? e.B : e.A }) },
    consigne: 'Comme ton aiguilleur de bus, mais pour des octets : C = 0 → S recopie A ; C = 1 → S recopie B. Fabrique-le avec deux aiguilleurs de 4 fils.',
    indices: ['Comme pour le registre de 8 bits : les petits fils d\'un côté, les grands de l\'autre.', 'C commande les deux aiguilleurs à la fois.'] },
  { id: 'selecteur', etage: 'calcul', xSorties: 760, titre: 'Le sélecteur à 4 voies', icone: '🎛️', livre: 'ual', apres: ['mux8'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }, { nom: 'C', largeur: 8 }, { nom: 'D', largeur: 8 }, { nom: 'OP', largeur: 2 }], sorties: [{ nom: 'S', largeur: 8 }],
    donne: { boite: 'SÉLECTEUR', icone: '🎛️' },
    verif: { table: (e) => ({ S: [e.A, e.B, e.C, e.D][e.OP] }) },
    consigne: 'OP est un numéro de 0 à 3, écrit sur 2 fils. S recopie A si OP = 0, B si OP = 1, C si OP = 2, D si OP = 3.',
    indices: ['Un aiguilleur choisit entre 2. Pour choisir entre 4, fais un tournoi : deux matchs, puis une finale.', 'Sépare OP en deux fils : le fil 1 choisit dans les deux matchs (A ou B ? C ou D ?), le fil 2 choisit en finale.'] },
  { id: 'ual', etage: 'calcul', xSorties: 1000, titre: 'L\'UAL (unité de calcul)', icone: '🧮', livre: 'ual', apres: ['selecteur', 'sous8', 'zero8', 'ou8'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'B', largeur: 8 }, { nom: 'OP', largeur: 2 }], sorties: [{ nom: 'S', largeur: 8 }, { nom: 'Z' }, { nom: 'Rs' }],
    donne: { boite: 'UAL', icone: '🧮' },
    verif: { table: (e) => ualAttendu(e.A, e.B, e.OP) },
    consigne: 'L\'unité de calcul fait 4 opérations, choisies par OP : 0 → A + B ; 1 → A − B ; 2 → A ET B ; 3 → A OU B. Le drapeau Z (zéro) s\'allume quand le résultat S vaut 0. Rs est la retenue de l\'addition (OP = 0) ou du soustracteur (OP = 1) ; pour ET et OU, Rs vaut 0.',
    indices: ['Fais faire les 4 calculs EN MÊME TEMPS par tes boîtes, puis choisis lequel sort.', 'Ton sélecteur à 4 voies choisit le résultat ; ton détecteur de zéro regarde S.', 'Pour Rs : un aiguilleur choisit entre la retenue de l\'addition et celle du soustracteur (avec le fil 1 de OP), puis une porte la coupe quand le fil 2 de OP vaut 1.'] },
  { id: 'acu', etage: 'calcul', xSorties: 900, titre: 'L\'accumulateur', icone: '🏺', livre: 'ual', apres: ['ual', 'registre8'], horloge: true,
    entrees: [{ nom: 'N', largeur: 8 }, { nom: 'OP', largeur: 2 }, { nom: 'P' }, { nom: 'E' }], sorties: [{ nom: 'ACC', largeur: 8 }, { nom: 'Z' }],
    donne: { boite: 'ACU', icone: '🏺' },
    verif: suiteAcu(),
    consigne: 'Le registre ACC garde un nombre, et l\'UAL calcule avec lui. Au tic, si E (Écrire) vaut 1 : ACC prend N tel quel quand P (Prendre) vaut 1, sinon le résultat de « ACC (opération OP) N ». Si E vaut 0, ACC ne bouge pas. Z s\'allume quand ACC vaut 0.',
    indices: ['ACC, c\'est ton registre de 8 bits ; son entrée C (Charger) peut être commandée par E.', 'L\'UAL calcule avec deux nombres : ACC (la sortie du registre, qui revient en arrière) et N.', 'Avant d\'entrer dans le registre, un aiguilleur d\'octets choisit entre le résultat de l\'UAL et N : c\'est le travail de P.'] },
  // ---------- Étage 5 : le bus et la mémoire vive (vague 3) ----------
  { id: 'robinet', etage: 'memoire-vive', xSorties: 640, titre: 'Je parle, je me tais', icone: '🚰', livre: 'bus', apres: ['et8'],
    entrees: [{ nom: 'D', largeur: 8 }, { nom: 'P' }], sorties: [{ nom: 'S', largeur: 8 }], donne: { boite: 'ROBINET-8', icone: '🚰' },
    verif: { table: (e) => ({ S: e.P ? e.D : 0 }) },
    consigne: 'Un robinet à octet : quand P (Parler) vaut 1, S recopie le nombre D ; quand P vaut 0, S vaut 0 (tous les fils éteints : « je me tais »).',
    indices: ['Une porte ET laisse passer un fil seulement si son autre entrée vaut 1.', 'Ton ET-8 fait 8 portes ET d\'un coup : il lui faut un octet dont les 8 fils valent tous P.', 'Une pièce « regrouper » peut recevoir le MÊME fil P sur ses 8 entrées.'] },
  { id: 'bus', etage: 'memoire-vive', xSorties: 900, titre: 'Le bus partagé', icone: '🚌', livre: 'bus', apres: ['robinet', 'ou8'],
    entrees: [{ nom: 'A', largeur: 8 }, { nom: 'PA' }, { nom: 'B', largeur: 8 }, { nom: 'PB' }, { nom: 'C', largeur: 8 }, { nom: 'PC' }],
    sorties: [{ nom: 'BUS', largeur: 8 }, { nom: 'CONFLIT' }], donne: { boite: 'BUS', icone: '🚌' },
    verif: { table: busAttendu },
    consigne: 'Trois nombres A, B, C veulent passer par le même chemin, le BUS. Seul celui qui a la parole (PA, PB ou PC à 1) parle sur le bus ; les autres se taisent. Si deux ou trois parlent en même temps, leurs nombres se mélangent (leurs OU) et la lampe CONFLIT s\'allume.',
    indices: ['Chaque nombre passe par son robinet (ROBINET-8), commandé par sa parole.', 'Un robinet fermé donne 0 : on peut réunir les trois robinets avec des OU-8 sans rien abîmer.', 'CONFLIT, c\'est « A et B parlent, OU A et C, OU B et C ».'] },
  { id: 'case', etage: 'memoire-vive', xSorties: 640, titre: 'Une case de mémoire', icone: '📥', livre: 'memoire-vive', apres: ['robinet', 'registre8'], horloge: true,
    entrees: [{ nom: 'D', largeur: 8 }, { nom: 'E' }, { nom: 'L' }], sorties: [{ nom: 'S', largeur: 8 }],
    donne: { boite: 'CASE', icone: '📥', modele: { type: 'memoire', ad: 0, parle: true } },
    verif: suiteMemoire([{ D: 42, E: 1, L: 1 }, { D: 7, E: 0, L: 1 }, { D: 7, E: 0, L: 0 }, { D: 99, E: 1, L: 0 }, { D: 5, E: 0, L: 1 }, { D: 0, E: 1, L: 1 }, { D: 255, E: 0, L: 1 }, { D: 128, E: 1, L: 1 }], { parle: true }),
    consigne: 'Une case garde un octet. Au tic, si E (Écrire) vaut 1, elle range le nombre D ; sinon elle le garde. Elle ne parle sur sa sortie S que quand L (Lire) vaut 1 ; sinon S vaut 0.',
    indices: ['Ranger un octet au tic, ton REGISTRE-8 sait déjà le faire : son C (Charger), c\'est E.', 'Pour parler seulement quand on le lui demande, il faut un robinet.'] },
  { id: 'ram4', etage: 'memoire-vive', xSorties: 900, titre: 'Quatre cases et une adresse', icone: '🏠', livre: 'memoire-vive', apres: ['case', 'dec', 'ou8'], horloge: true,
    entrees: [{ nom: 'AD', largeur: 2 }, { nom: 'D', largeur: 8 }, { nom: 'E' }], sorties: [{ nom: 'S', largeur: 8 }],
    donne: { boite: 'RAM-4', icone: '🏠', modele: { type: 'memoire', ad: 2 } },
    verif: suiteMemoire(pasRam(2)),
    consigne: 'Quatre cases numérotées 0, 1, 2, 3 : AD (l\'adresse) dit laquelle. Au tic, si E vaut 1, la case AD range D. S montre toujours le nombre de la case AD.',
    indices: ['Ton décodeur allume UN fil parmi 4 : celui de la case choisie.', 'Une case écrit seulement si E vaut 1 ET si c\'est elle qui est choisie. Et elle ne parle que si elle est choisie.', 'Les cases qui se taisent donnent 0 : des OU-8 réunissent les 4 sorties en une.'] },
  ram('ram', 4, 'La RAM de 16 cases', '🏘️', 1000, ['ram4', 'selecteur'],
    'Seize cases, de 0 à 15 : AD a maintenant 4 fils. Fabrique-la avec quatre RAM-4 : les 2 grands fils de AD choisissent la RAM-4, les 2 petits la case dedans.',
    ['Quatre RAM-4 : la première garde les cases 0 à 3, la deuxième 4 à 7, et ainsi de suite. Toutes reçoivent les 2 petits fils de AD.', 'Seule la RAM-4 choisie doit écrire : ton décodeur, avec les 2 grands fils de AD, et des portes ET avec E.', 'Pour lire, ton sélecteur à 4 voies choisit la sortie de la bonne RAM-4 avec les 2 grands fils de AD.']),
  ram('ram64', 6, 'La RAM de 64 cases', '🏙️', 1000, ['ram'],
    'Même plan, en 4 fois plus grand : 64 cases, AD a 6 fils. Quatre RAM-16, ton décodeur et ton sélecteur.',
    ['Exactement comme ta RAM-16 : 4 petites mémoires, un décodeur pour écrire, un sélecteur pour lire.', 'Les 4 petits fils de AD vont à toutes les RAM-16 ; les 2 grands choisissent laquelle.']),
  ram('ram256', 8, 'La RAM de 256 cases', '🌆', 1000, ['ram64'],
    'Encore une fois : 256 cases, AD a 8 fils (de 0 à 255). Quatre RAM-64.',
    ['Toujours le même plan : 4 mémoires, un décodeur, un sélecteur.', 'Les 6 petits fils de AD vont à toutes les RAM-64 ; les 2 grands choisissent laquelle.']),
  // ---------- Étage 6 : suivre un programme (vague 3) ----------
  { id: 'cp', etage: 'programme', xSorties: 900, titre: 'Le compteur de programme', icone: '👉', livre: 'suivre-programme', apres: ['registre4', 'add4', 'mux4'], horloge: true,
    entrees: [{ nom: 'N', largeur: 4 }, { nom: 'A' }, { nom: 'S' }, { nom: 'R' }], sorties: [{ nom: 'CP', largeur: 4 }],
    donne: { boite: 'CP', icone: '👉' }, verif: suiteCP(),
    consigne: 'CP dit le numéro de la case où lire l\'instruction suivante. Au tic : si R (Remettre) vaut 1, CP repart à 0 ; sinon si S (Sauter) vaut 1, CP prend N ; sinon si A (Avancer) vaut 1, CP avance de 1 (après 15 : 0). Sinon CP ne bouge pas.',
    indices: ['CP est rangé dans un REGISTRE-4. Il doit charger quand R, S ou A vaut 1.', 'Trois nombres possibles pour le tic : CP + 1 (ton ADD-4, et un fil qui vaut toujours 1), N, ou 0. Des aiguilleurs de bus choisissent.', 'R passe avant S, qui passe avant A : le dernier aiguilleur avant le registre est celui de R.'] },
  { id: 'ri', etage: 'programme', xSorties: 760, titre: 'Le registre d\'instruction', icone: '📜', livre: 'suivre-programme', apres: ['registre8'], horloge: true,
    entrees: [{ nom: 'I', largeur: 8 }, { nom: 'C' }], sorties: [{ nom: 'CODE', largeur: 4 }, { nom: 'ADR', largeur: 4 }],
    donne: { boite: 'RI', icone: '📜' }, verif: suiteRI(),
    consigne: 'Au tic, si C (Charger) vaut 1, le registre range l\'octet I (une instruction). Il le coupe en deux : CODE = les 4 grands fils (ce qu\'il faut faire), ADR = les 4 petits fils (sur quelle case).',
    indices: ['Ranger un octet au tic : ton REGISTRE-8.', 'Sépare sa sortie en 8 fils, et regroupe-les par 4 : les petits (1, 2, 4, 8) font ADR, les grands (16, 32, 64, 128) font CODE.'] },
  // ---------- Étage 7 : l'ordinateur (vague 4) ----------
  { id: 'sequenceur', etage: 'ordinateur', xSorties: 900, ySorties: 120, titre: 'Le séquenceur : un, deux, trois', icone: '🥁', livre: 'unite-controle', apres: ['cp', 'ri'], horloge: true,
    entrees: [{ nom: 'R' }, { nom: 'STOP' }], sorties: [{ nom: 'T0' }, { nom: 'T1' }, { nom: 'T2' }, { nom: 'ARRÊT' }],
    donne: { boite: 'SÉQUENCEUR', icone: '🥁' }, verif: suiteSequenceur(),
    consigne: 'Trois lampes T0, T1, T2 s\'allument chacune à son tour, une par tic : T0 → T1 → T2 → T0… (chercher, décoder, exécuter). Au tic, si R (Remettre) vaut 1, on repart à T0. Si STOP vaut 1 (pendant T2), ARRÊT s\'allume au tic et plus aucun temps ne s\'allume, jusqu\'au prochain R.',
    indices: ['Deux bascules D suffisent pour T1 et T2 : au tic, la bascule de T1 prend T0, celle de T2 prend T1. Une troisième bascule garde ARRÊT.', 'T0 n\'a pas besoin de bascule : T0 s\'allume quand ni T1, ni T2, ni ARRÊT ne sont allumés.', 'Pour R : chaque bascule doit prendre 0 quand R vaut 1 (une porte ET avec NON R devant son entrée D). ARRÊT prend « ARRÊT OU STOP », sauf si R.'] },
  { id: 'decodeur-instr', etage: 'ordinateur', xSorties: 760, ySorties: 120, titre: 'Le décodeur d\'instructions', icone: '🔍', livre: 'unite-controle', apres: ['dec', 'ri'],
    entrees: [{ nom: 'CODE', largeur: 4 }], sorties: LIGNES.map((nom) => ({ nom })),
    donne: { boite: 'DÉCODEUR-CODE', icone: '🔍' }, verif: { table: decodeurAttendu },
    consigne: `Une lampe par instruction : ${LIGNES.map((x, k) => `${k} → ${x}`).join(', ')}. Seule la lampe du CODE s'allume ; pour les codes libres (8 à 15), aucune.`,
    indices: ['Ton décodeur (2 fils → 4 lignes) sait déjà allumer une ligne parmi 4. Il en faut deux : un pour les 2 petits fils du CODE, un pour les 2 grands.', 'Range les 8 instructions dans une grille de 2 rangées × 4 colonnes : la colonne vient des petits fils, la rangée des grands. Une porte ET par case de la grille.', 'Les codes 8 à 15 ont le fil 8 allumé : le décodeur des grands fils les envoie sur ses lignes S2 et S3, que tu n\'utilises pas.'] },
  { id: 'uc', etage: 'ordinateur', xSorties: 900, ySorties: 120, titre: 'L\'unité de contrôle', icone: '🎼', livre: 'unite-controle', apres: ['decodeur-instr', 'sequenceur'],
    entrees: [{ nom: 'CODE', largeur: 4 }, { nom: 'Z' }, { nom: 'T0' }, { nom: 'T2' }], sorties: SIGNAUX.map((x) => ({ nom: x.nom, largeur: x.largeur })),
    donne: { boite: 'UC', icone: '🎼' }, verif: { table: ucAttendu },
    consigne: 'Le chef d\'orchestre : à partir du CODE de l\'instruction, du drapeau Z et du temps (T0 = chercher, T2 = exécuter), il allume les bons signaux, comme dans ta table de commande. Pendant T0 : PR, EI et AV. Pendant T2, selon l\'instruction : voir la table de commande du livre.',
    indices: ['Ton décodeur d\'instructions allume une ligne par instruction : chaque signal de T2, c\'est « T2 ET (une ou plusieurs lignes) ».', 'EA (ACC écoute) : T2 ET (CHARGER OU ADD OU SOUS). PR (la RAM parle) : T0, OU ce même EA. P, c\'est la ligne CHARGER ; le petit fil de OP, la ligne SOUS.', 'SA (CP saute) : T2 ET (SAUT, OU SAUTZ ET Z). EI et AV : T0 tout seul, un fil suffit.'] },
  { id: 'processeur', etage: 'ordinateur', xSorties: 1500, titre: 'Le processeur', icone: '💻', livre: 'processeur', apres: ['uc', 'acu', 'ram', 'bus'], horloge: true,
    entrees: [{ nom: 'R' }], sorties: [{ nom: 'ÉCRAN', largeur: 8 }, { nom: 'AFF' }, { nom: 'ARRÊT' }],
    donne: { boite: 'PROCESSEUR', icone: '💻' }, verif: { programmes: PROGRAMMES.map((x) => x.id) },
    consigne: 'Assemble tout : SÉQUENCEUR, UC, CP, RAM-16 (le programme ET les nombres), RI, ACU, le BUS, un aiguilleur pour l\'adresse et un REGISTRE-8 pour l\'écran. R remet le processeur au début. ÉCRAN montre le dernier nombre affiché, AFF s\'allume pendant qu\'on affiche, ARRÊT quand le programme est fini. Le juge range 6 programmes dans ta RAM-16 et regarde ce qu\'ils affichent.',
    indices: ['Le bus : la RAM parle sur son entrée A (PA ← PR de l\'UC), ACC sur son entrée B (PB ← PA de l\'UC). Tout ce qui écoute (RI, ACU, la RAM, l\'écran) prend le BUS.', 'L\'adresse de la RAM : pendant T0 c\'est CP, sinon c\'est ADR (l\'adresse écrite dans l\'instruction). Un aiguilleur de bus commandé par T0.', 'Chaque signal de l\'UC va sur la broche qui porte le même rôle : EI → C de RI, AV → A de CP, SA → S de CP (son N reçoit ADR), EA → E de l\'ACU, ER → E de la RAM, EE → C du registre de l\'écran, STOP → STOP du séquenceur. R va au séquenceur ET au CP.'] },
  // ---------- Étage 8 : le processeur labyrinthe (étape A, choix C-L60 à C-L64) ----------
  // Le périphérique LABYRINTHE est une boîte d'usine scellée (solutions.js boiteLabyrinthe), offerte dans cet étage.
  { id: 'decodeur-souris', etage: 'souris', xSorties: 760, ySorties: 120, titre: 'Le décodeur de la souris', icone: '🧭', livre: 'souris-processeur', apres: ['decodeur-instr'],
    entrees: [{ nom: 'CODE', largeur: 4 }], sorties: LIGNES_SOURIS.map((nom) => ({ nom })),
    donne: { boite: 'DÉCODEUR-SOURIS', icone: '🧭' }, verif: { table: decodeurSourisAttendu },
    consigne: `Quatre codes libres deviennent les ordres de la souris : 8 → AVANCER, 9 → GAUCHE, 10 → DROITE, 11 → REGARDER. Une lampe par ordre : seule celle du CODE s'allume (pour les autres codes, aucune).`,
    indices: ['Les codes 8 à 11 s\'écrivent 10xx : le grand fil (8) allumé, le fil 4 éteint. Les deux petits fils disent lequel des quatre.', 'Ton DÉCODEUR (2 fils → 4 lignes) s\'occupe des deux petits fils ; il reste à vérifier « fil 8 ET NON fil 4 ».', 'Une porte ET par ligne : la ligne du décodeur ET « c\'est bien un code de la souris ».'] },
  { id: 'uc-souris', etage: 'souris', xSorties: 900, ySorties: 120, titre: 'L\'unité de contrôle de la souris', icone: '🎻', livre: 'souris-processeur', apres: ['uc', 'decodeur-souris'],
    entrees: [{ nom: 'CODE', largeur: 4 }, { nom: 'Z' }, { nom: 'T0' }, { nom: 'T2' }], sorties: SIGNAUX_SOURIS.map((x) => ({ nom: x.nom, largeur: x.largeur })),
    donne: { boite: 'UC-SOURIS', icone: '🎻' }, verif: { table: ucSourisAttendu },
    consigne: 'Ton unité de contrôle, avec quatre signaux de plus pour le périphérique labyrinthe. Pendant T2 : AVANCER allume MAV, GAUCHE allume MTG, DROITE allume MTD. REGARDER fait parler le labyrinthe sur le bus (PL) et fait écouter ACC, qui prend le nombre tel quel (EA et P, comme pour CHARGER). Tout le reste comme avant.',
    indices: ['Ne refais pas tout : ta boîte UC donne déjà les 11 signaux d\'avant. Il suffit d\'en changer deux et d\'en ajouter quatre.', 'MAV, MTG, MTD, PL : chacun, c\'est « T2 ET une ligne de ton DÉCODEUR-SOURIS ».', 'EA : celui de l\'UC, OU (T2 ET REGARDER). P : celui de l\'UC, OU REGARDER.'] },
  { id: 'processeur-souris', etage: 'souris', xSorties: 1500, titre: 'Le processeur labyrinthe', icone: '🐭', livre: 'souris-processeur', apres: ['processeur', 'uc-souris'], horloge: true, souris: true,
    entrees: [{ nom: 'R' }], sorties: [{ nom: 'ÉCRAN', largeur: 8 }, { nom: 'AFF' }, { nom: 'ARRÊT' }],
    donne: { boite: 'PROCESSEUR-SOURIS', icone: '🐭' }, verif: { programmes: [...PROGRAMMES, ...PROGRAMMES_SOURIS].map((x) => x.id) },
    consigne: 'Ton processeur, avec l\'UC-SOURIS à la place de l\'UC, et le périphérique LABYRINTHE (boîte d\'usine 🔒, dans la réserve) branché dessus. Ses broches : AV, TG, TD (les ordres, pris au tic), Q (la question : 0 devant, 1 à droite, 2 à gauche, 3 le fromage) et S (la réponse, 1 = mur). Le juge joue les 6 programmes d\'avant ET 3 programmes de souris, et regarde aussi où finit la souris.',
    indices: ['Pars de ton montage du processeur : seule l\'UC change, et une pièce s\'ajoute.', 'La réponse du labyrinthe doit arriver dans ACC : elle passe par le BUS, qui a encore une place libre (C, avec sa parole PC).', 'La question, c\'est l\'adresse écrite dans l\'instruction : REGARDER 1 = « à droite ». Branche ADR de RI sur Q. Et MAV → AV, MTG → TG, MTD → TD.'] },
  // ---------- Étage 9 : le processeur labyrinthe v2 (étape B, choix C-L67 à C-L72) ----------
  // Deux périphériques d'usine scellés arrivent avec cet étage : le DÉ et le LABYRINTHE-2 (solutions.js).
  { id: 'cp8', etage: 'souris2', xSorties: 900, titre: 'Le compteur de programme de 8 fils', icone: '👉', livre: 'processeur-v2', apres: ['cp', 'add8', 'mux8'], horloge: true,
    entrees: [{ nom: 'N', largeur: 8 }, { nom: 'A' }, { nom: 'S' }, { nom: 'R' }], sorties: [{ nom: 'CP', largeur: 8 }],
    donne: { boite: 'CP-8', icone: '👉' }, verif: suiteCP8(),
    consigne: 'Le même compteur de programme que CP, mais avec 8 fils : il compte de 0 à 255 (après 255 : 0). Au tic : R remet à 0 ; sinon S prend N ; sinon A avance de 1 ; sinon rien.',
    indices: ['Exactement le plan de ton CP, en plus large : un REGISTRE-8 garde le nombre.', 'CP + 1 : ton ADD-8, avec une retenue d\'entrée (Re) qui vaut toujours 1.', 'Deux AIGUILLEUR-8 : le premier choisit entre CP + 1 et N (avec S), le second entre ça et 0 (avec R). Le registre charge si R, S ou A.'] },
  { id: 'acu2', etage: 'souris2', xSorties: 900, titre: 'L\'accumulateur qui garde la retenue', icone: '🏺', livre: 'processeur-v2', apres: ['acu', 'bascule-d', 'mux'], horloge: true,
    entrees: [{ nom: 'N', largeur: 8 }, { nom: 'OP', largeur: 2 }, { nom: 'P' }, { nom: 'E' }], sorties: [{ nom: 'ACC', largeur: 8 }, { nom: 'Z' }, { nom: 'Rs' }],
    donne: { boite: 'ACU-2', icone: '🏺' }, verif: suiteACU2(),
    consigne: 'Ton accumulateur, avec une lampe de plus : Rs, la RETENUE gardée. Au tic, quand ACC calcule (E vaut 1 et P vaut 0), Rs prend la retenue de l\'UAL : pour +, 1 si on a dépassé 255 ; pour −, 1 si ACC était plus grand ou égal à N. Quand ACC prend N tel quel (P), ou n\'écoute pas, Rs garde sa valeur.',
    indices: ['Pour ACC et Z, rien ne change : refais (ou recopie) ton accumulateur avec ses boîtes REGISTRE-8, UAL, AIGUILLEUR-8, ZÉRO.', 'La retenue se garde dans une BASCULE-D : au tic, elle prend ce qu\'il y a sur son D.', 'Sur le D de la bascule : un AIGUILLEUR qui choisit entre l\'ancienne retenue (la sortie de la bascule) et la retenue Rs de l\'UAL, quand « E ET NON P ».'] },
  { id: 'pile', etage: 'souris2', xSorties: 900, titre: 'Le pointeur de pile', icone: '📚', livre: 'processeur-v2', apres: ['registre8', 'add8', 'mux8'], horloge: true,
    entrees: [{ nom: 'M' }, { nom: 'D' }, { nom: 'R' }], sorties: [{ nom: 'HAUT', largeur: 8 }, { nom: 'LIBRE', largeur: 8 }],
    donne: { boite: 'PILE', icone: '📚' }, verif: suitePile(),
    consigne: 'La pile est rangée tout en haut de la mémoire, et descend. HAUT est la case du dernier nombre posé ; LIBRE = HAUT − 1, la case où ira le prochain. Au tic : R remet HAUT à 0 (pile vide) ; sinon M fait monter HAUT de 1 (on a enlevé un nombre) ; sinon D le fait descendre de 1 (on en a posé un). Après 255 vient 0, avant 0 vient 255.',
    indices: ['HAUT est gardé dans un REGISTRE-8, qui charge quand M, D ou R vaut 1.', 'HAUT + 1 : un ADD-8 avec Re = 1. HAUT − 1 : un ADD-8 qui ajoute 255 (huit fils allumés) : 255, c\'est −1 quand on n\'a que 8 fils !', 'LIBRE, c\'est HAUT − 1 : la même boîte sert deux fois. Puis deux AIGUILLEUR-8 : M choisit entre −1 et +1, R choisit 0.'] },
  { id: 'adresse', etage: 'souris2', xSorties: 900, titre: 'Le calculateur d\'adresse', icone: '🧮', livre: 'processeur-v2', apres: ['robinet', 'add8', 'mux8'],
    entrees: [{ nom: 'CP', largeur: 8 }, { nom: 'RA', largeur: 8 }, { nom: 'X', largeur: 8 }, { nom: 'HAUT', largeur: 8 }, { nom: 'LIBRE', largeur: 8 }, { nom: 'AF' }, { nom: 'AX' }, { nom: 'AP' }, { nom: 'AH' }],
    sorties: [{ nom: 'AD', largeur: 8 }], donne: { boite: 'ADRESSE', icone: '🧮' }, verif: { table: adresseAttendue },
    consigne: 'Quelle case la RAM doit-elle montrer ? Si AF vaut 1 : CP (on cherche l\'instruction). Sinon, si AP vaut 1 : la pile (HAUT si AH vaut 1, sinon LIBRE). Sinon : RA, l\'adresse écrite dans l\'instruction… plus X si AX vaut 1 (« la case RA + X »).',
    indices: ['RA + X : ton ADD-8. Mais X ne doit compter que si AX vaut 1 : un ROBINET-8 devant.', 'Ensuite, une cascade d\'aiguilleurs : AH choisit entre LIBRE et HAUT, AP entre RA (+ X) et la pile, AF entre tout ça et CP.', 'Le dernier aiguilleur avant AD est celui qui gagne toujours : AF.'] },
  { id: 'grand-bus', etage: 'souris2', xSorties: 1000, titre: 'Le grand bus : huit places', icone: '🚌', livre: 'processeur-v2', apres: ['bus'],
    entrees: PLACES8.flatMap((x) => [{ nom: x, largeur: 8 }, { nom: `P${x}` }]), sorties: [{ nom: 'BUS', largeur: 8 }, { nom: 'CONFLIT' }],
    donne: { boite: 'BUS-8', icone: '🚌' }, verif: { table: bus8Attendu },
    consigne: 'Le processeur v2 a sept pièces qui veulent parler sur le bus (la RAM, ACC, RA, X, CP, le labyrinthe, le dé) : il faut un bus à huit places, A à H. Seul celui qui a la parole parle ; deux ou plus à la fois : CONFLIT.',
    indices: ['Tu as déjà un BUS à trois places. Trois BUS font neuf places…', 'Chaque petit BUS dit son CONFLIT. Mais deux nombres de DEUX petits bus différents, c\'est aussi un conflit : réunis les trois petits bus dans un quatrième BUS !', 'La parole d\'un petit bus pour le quatrième : « l\'un des siens parle » (des OU). CONFLIT : l\'un des quatre conflits (des OU).'] },
  { id: 'decodeur2', etage: 'souris2', xSorties: 900, ySorties: 120, titre: 'Le décodeur v2 : 26 instructions', icone: '🔍', livre: 'processeur-v2', apres: ['decodeur-instr'],
    entrees: [{ nom: 'CODE', largeur: 8 }], sorties: LIGNES2.map((nom) => ({ nom })),
    donne: { boite: 'DÉCODEUR-2', icone: '🔍' }, verif: { table: decodeur2Attendu },
    consigne: `Le code a maintenant 8 fils. Une lampe par instruction : ${LIGNES2.map((x, k) => `${k} → ${x}`).join(', ')}. Seule la lampe du CODE s'allume ; pour les codes 26 à 255, aucune.`,
    indices: ['Trois DÉCODEUR (2 fils → 4 lignes) : un pour les fils 1 et 2, un pour 4 et 8, un pour 16 et 32. Les fils 64 et 128 doivent être éteints (un NON-OU).', 'Une grille : chaque lampe est « une ligne de chaque décodeur ET les grands fils éteints ». 25 = 16 + 8 + 1.', 'Pour aller plus vite : 16 portes ET pour les petits fils (une par case de la grille 4 × 4), puis une porte ET de plus par lampe.'] },
  { id: 'uc2', etage: 'souris2', xSorties: 1000, ySorties: 120, titre: 'L\'unité de contrôle v2', icone: '🎼', livre: 'processeur-v2', apres: ['decodeur2', 'uc'],
    entrees: [{ nom: 'CODE', largeur: 8 }, { nom: 'Z' }, { nom: 'Rs' }, { nom: 'T0' }, { nom: 'T1' }, { nom: 'T2' }], sorties: SIGNAUX2.map((x) => ({ nom: x.nom, largeur: x.largeur })),
    donne: { boite: 'UC-2', icone: '🎼' }, verif: { table: ucAttendu2 },
    consigne: 'Le chef d\'orchestre du processeur v2 : 29 signaux. Pendant T0 : AF, PR, EI, AV (chercher le code). Pendant T1 : AF, PR, EV, AV (chercher le 2e octet). Pendant T2 : les signaux de l\'instruction, comme dans la table de commande du livre.',
    indices: ['Comme pour ton UC : chaque signal de T2, c\'est « T2 ET (une ou plusieurs lignes de ton DÉCODEUR-2) ». AF et AV : T0 OU T1.', 'SA (CP saute) : T2 ET (SAUT, APPEL, RETOUR, SAUTZ ET Z, SAUTR ET Rs). P : les instructions où ACC prend le nombre tel quel. OP : SOUS ou SOUSN (le petit fil).', 'LQ (2 fils) : le petit fil = MUR, le grand = MARQUE. La table de commande du livre donne chaque signal.'] },
  { id: 'processeur2', etage: 'souris2', xSorties: 1700, titre: 'Le processeur labyrinthe v2', icone: '🧭', livre: 'processeur-v2', apres: ['processeur', 'ram256', 'cp8', 'acu2', 'pile', 'adresse', 'grand-bus', 'uc2'], horloge: true, v2: true,
    entrees: [{ nom: 'R' }], sorties: [{ nom: 'ÉCRAN', largeur: 8 }, { nom: 'AFF' }, { nom: 'ARRÊT' }],
    donne: { boite: 'PROCESSEUR-2', icone: '🧭' }, verif: { programmes2: PROGRAMMES2.map((x) => x.id) },
    consigne: 'Assemble le processeur v2 : SÉQUENCEUR, UC-2, CP-8, RAM-256, ADRESSE, BUS-8, ACU-2, PILE, quatre REGISTRE-8 (RI le code, RA le 2e octet, X, et l\'écran), un AIGUILLEUR-8 pour les sauts, et les deux périphériques d\'usine 🔒 : le DÉ et le LABYRINTHE-2. Le juge range 7 programmes dans ta RAM-256 et compare tout : affichages, arrêt, mémoire, labyrinthe.',
    indices: ['Tout ce qui écoute prend le BUS : RI (C ← EI), RA (C ← EV), X (C ← EX), ACC, la RAM, l\'écran. Sur le bus parlent : la RAM (PR), ACC (PA), RA (PV), X (PX), CP (PC), le labyrinthe (PL), le dé (PD).', 'ADRESSE reçoit CP, RA, X, HAUT et LIBRE de la PILE, et les signaux AF, AX, AP, AH ; sa sortie va sur AD de la RAM-256. CP saute à RA, sauf pour RETOUR (SB) : un AIGUILLEUR-8 devant N de CP-8.', 'Le labyrinthe : C ← X, A ← ACC, Q ← LQ, CA ← LC, MQ ← LM. Le dé : N ← RA, T ← DT. R remet le SÉQUENCEUR, CP-8 et la PILE.'] },
];

export const niveau = (id) => NIVEAUX.find((n) => n.id === id);

/** Les pièces fixes d'un niveau (ses entrées à gauche, ses sorties à droite, son horloge) */
export function piecesFixes(n) {
  const pieces = [];
  const ecart = 110;
  (n.entrees || []).forEach((e, k) => pieces.push({ id: `e-${e.nom}`, type: 'interrupteur', nom: e.nom, largeur: e.largeur || 1, x: 20, y: 40 + k * ecart, fixe: true }));
  if (n.horloge) pieces.push({ id: 'h', type: 'horloge', nom: 'H', x: 20, y: 40 + (n.entrees || []).length * ecart, fixe: true });
  // les gros montages (étage du calcul) ont leurs sorties plus loin, pour laisser la place aux boîtes
  (n.sorties || []).forEach((s, k) => pieces.push({ id: `s-${s.nom}`, type: 'lampe', nom: s.nom, largeur: s.largeur || 1, x: n.xSorties || 440, y: (n.ySorties || 40) + k * (n.sorties.length > 3 ? 80 : ecart), fixe: true }));
  return pieces;
}

/** Le plan de départ d'un niveau */
export const schemaDepart = (n) => ({ pieces: piecesFixes(n), fils: [] });

/** Toutes les combinaisons d'entrées d'un niveau (pour les tables affichées) */
export function combinaisons(n) {
  const ent = n.entrees || [];
  const bits = ent.reduce((s, e) => s + (e.largeur || 1), 0);
  const out = [];
  for (let k = 0; k < 2 ** bits; k++) {
    const vals = []; let reste = k;
    for (let i = ent.length - 1; i >= 0; i--) { const w = ent[i].largeur || 1; vals[i] = reste & ((1 << w) - 1); reste >>= w; }
    const e = {};
    ent.forEach((x, i) => { e[x.nom] = vals[i]; });
    out.push(e);
  }
  return out;
}
/**
 * Les cas que le juge essaie : toutes les combinaisons jusqu'à 12 fils d'entrée (4 096 lignes) ; au-delà, les valeurs
 * piégeuses (0, 1, 255, 128, 127…) croisées entre elles, puis des cas au hasard (toujours les mêmes), max en tout.
 * Le test tests/robots-logique-check.mjs, lui, essaie TOUTES les lignes des montages de référence.
 */
export const MAX_TOUS = 12;
export function casDe(n, max = 3000) {
  const ent = n.entrees || [];
  const bits = ent.reduce((s, e) => s + (e.largeur || 1), 0);
  if (bits <= MAX_TOUS) return combinaisons(n);
  const pieges = (w) => (w === 1 ? [0, 1] : [...new Set([0, 1, 2, (1 << w) - 1, (1 << w) - 2, 1 << (w - 1), (1 << (w - 1)) - 1, 0x55 & ((1 << w) - 1), 0xaa & ((1 << w) - 1)])]);
  // on croise les pièges des petites entrées (leviers) et des deux premiers bus ; les autres bus prennent des valeurs au hasard
  const h = hasard(12345);
  const auHasard = (w) => Math.floor(h() * (1 << w));
  let croises = [{}], bus = 0;
  for (const e of ent) {
    const w = e.largeur || 1;
    const vals = w <= 2 ? Array.from({ length: 1 << w }, (_, k) => k) : bus++ < 2 ? pieges(w) : null;
    croises = croises.flatMap((c) => (vals ? vals.map((v) => ({ ...c, [e.nom]: v })) : [{ ...c, [e.nom]: auHasard(w) }]));
  }
  const out = croises.slice(0, Math.floor(max / 2));
  while (out.length < max) { const c = {}; for (const e of ent) c[e.nom] = auHasard(e.largeur || 1); out.push(c); }
  return out;
}
export { bit, cycles };
