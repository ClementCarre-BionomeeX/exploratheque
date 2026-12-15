// SPDX-License-Identifier: LGPL-3.0-or-later
// L'arbre de l'atelier qui grandit : chaque niveau réussi devient une boîte (ou une porte) pour les niveaux d'après.
// Du bas (le transistor) vers le haut (le processeur). Les étages « bientôt » sont montrés fermés (vagues suivantes).
//
// Un niveau : {
//   id, etage, titre, icone, livre (id du livre qui l'explique),
//   apres: [ids]           niveaux à réussir avant (sinon il est fermé 🔒),
//   donne: { porte } | { boite: 'NOM', icone }   ce que la réussite débloque (une porte de base, ou la boîte de l'enfant),
//   xSorties: 640          (facultatif) où poser les lampes des sorties (440 par défaut) : de la place pour les gros montages
//   transistors: true      niveau joué dans le livre-pont (circuit à transistors), pas sur le plan de travail,
//   entrees: [{ nom, largeur }], sorties: [{ nom, largeur }], horloge: true,
//   seulement: ['nonet']   pièces permises (sinon : tout ce qui est débloqué),
//   verif: { table: (e) => ({ S: … }) }                        vérifié par la table de vérité,
//        | { suite: [{…entrées, H}], attendu: [{ Q: 1 } | null] } vérifié par le chronogramme attendu,
//        | { suite, compte: 'N' }  la sortie N doit avancer de 1 à chaque tic (et ne pas bouger entre deux),
//   (au-delà de 12 fils d'entrée, le juge du navigateur essaie un paquet de cas choisis : casDe ; le test les essaie tous)
//   consigne, indices: [...] (du plus vague au plus précis, sans jamais donner le montage)
// }
// Les entrées sont posées à gauche, les sorties à droite, et ne bougent pas (ce sont les « broches » de la future boîte).

export const ETAGES = [
  { id: 'portes', titre: 'Les portes', icone: '🚪' },
  { id: 'aiguillages', titre: 'Les aiguillages', icone: '🔀' },
  { id: 'memoire', titre: 'La mémoire', icone: '🧠' },
  { id: 'calcul', titre: 'Le calcul', icone: '➕' },
  { id: 'ordinateur', titre: 'L\'ordinateur', icone: '💻', bientot: true },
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
  // ---------- Étages suivants (vague 3 et après) ----------
  { id: 'ram', etage: 'ordinateur', titre: 'Le bus et la mémoire vive', icone: '🗂️', bientot: true, apres: ['registre8', 'dec'] },
  { id: 'processeur', etage: 'ordinateur', titre: 'Le processeur', icone: '💻', bientot: true, apres: ['acu', 'ram', 'compteur'] },
];

export const niveau = (id) => NIVEAUX.find((n) => n.id === id);

/** Les pièces fixes d'un niveau (ses entrées à gauche, ses sorties à droite, son horloge) */
export function piecesFixes(n) {
  const pieces = [];
  const ecart = 110;
  (n.entrees || []).forEach((e, k) => pieces.push({ id: `e-${e.nom}`, type: 'interrupteur', nom: e.nom, largeur: e.largeur || 1, x: 20, y: 40 + k * ecart, fixe: true }));
  if (n.horloge) pieces.push({ id: 'h', type: 'horloge', nom: 'H', x: 20, y: 40 + (n.entrees || []).length * ecart, fixe: true });
  // les gros montages (étage du calcul) ont leurs sorties plus loin, pour laisser la place aux boîtes
  (n.sorties || []).forEach((s, k) => pieces.push({ id: `s-${s.nom}`, type: 'lampe', nom: s.nom, largeur: s.largeur || 1, x: n.xSorties || 440, y: 40 + k * (n.sorties.length > 3 ? 80 : ecart), fixe: true }));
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
