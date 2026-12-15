// SPDX-License-Identifier: LGPL-3.0-or-later
// L'arbre de l'atelier qui grandit : chaque niveau réussi devient une boîte (ou une porte) pour les niveaux d'après.
// Du bas (le transistor) vers le haut (le processeur). Les étages « bientôt » sont montrés fermés (vagues suivantes).
//
// Un niveau : {
//   id, etage, titre, icone, livre (id du livre qui l'explique),
//   apres: [ids]           niveaux à réussir avant (sinon il est fermé 🔒),
//   donne: { porte } | { boite: 'NOM', icone }   ce que la réussite débloque (une porte de base, ou la boîte de l'enfant),
//   transistors: true      niveau joué dans le livre-pont (circuit à transistors), pas sur le plan de travail,
//   entrees: [{ nom, largeur }], sorties: [{ nom, largeur }], horloge: true,
//   seulement: ['nonet']   pièces permises (sinon : tout ce qui est débloqué),
//   verif: { table: (e) => ({ S: … }) }                        vérifié par la table de vérité,
//        | { suite: [{…entrées, H}], attendu: [{ Q: 1 } | null] } vérifié par le chronogramme attendu,
//        | { suite, compte: 'N' }  la sortie N doit avancer de 1 à chaque tic (et ne pas bouger entre deux),
//   consigne, indices: [...] (du plus vague au plus précis, sans jamais donner le montage)
// }
// Les entrées sont posées à gauche, les sorties à droite, et ne bougent pas (ce sont les « broches » de la future boîte).

export const ETAGES = [
  { id: 'portes', titre: 'Les portes', icone: '🚪' },
  { id: 'aiguillages', titre: 'Les aiguillages', icone: '🔀' },
  { id: 'memoire', titre: 'La mémoire', icone: '🧠' },
  { id: 'calcul', titre: 'Le calcul', icone: '➕', bientot: true },
  { id: 'ordinateur', titre: 'L\'ordinateur', icone: '💻', bientot: true },
];

const bit = (x, k) => (x >> k) & 1;

/** Une suite d'instants d'horloge : chaque cycle = tac (H=0, on règle les entrées) puis tic (H=1, front montant) */
function cycles(entrees) {
  const s = [];
  for (const e of entrees) { s.push({ ...e, H: 0 }); s.push({ ...e, H: 1 }); }
  return s;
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
  // ---------- Étages suivants (vague 2 et après) ----------
  { id: 'additionneur', etage: 'calcul', titre: 'L\'additionneur', icone: '➕', bientot: true, apres: ['oux'] },
  { id: 'ual', etage: 'calcul', titre: 'L\'UAL (unité de calcul)', icone: '🧮', bientot: true, apres: ['additionneur'] },
  { id: 'ram', etage: 'ordinateur', titre: 'Le bus et la mémoire vive', icone: '🗂️', bientot: true, apres: ['registre8', 'dec'] },
  { id: 'processeur', etage: 'ordinateur', titre: 'Le processeur', icone: '💻', bientot: true, apres: ['ual', 'ram', 'compteur'] },
];

export const niveau = (id) => NIVEAUX.find((n) => n.id === id);

/** Les pièces fixes d'un niveau (ses entrées à gauche, ses sorties à droite, son horloge) */
export function piecesFixes(n) {
  const pieces = [];
  const ecart = 110;
  (n.entrees || []).forEach((e, k) => pieces.push({ id: `e-${e.nom}`, type: 'interrupteur', nom: e.nom, largeur: e.largeur || 1, x: 20, y: 40 + k * ecart, fixe: true }));
  if (n.horloge) pieces.push({ id: 'h', type: 'horloge', nom: 'H', x: 20, y: 40 + (n.entrees || []).length * ecart, fixe: true });
  (n.sorties || []).forEach((s, k) => pieces.push({ id: `s-${s.nom}`, type: 'lampe', nom: s.nom, largeur: s.largeur || 1, x: 440, y: 40 + k * (n.sorties.length > 3 ? 80 : ecart), fixe: true }));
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
export { bit, cycles };
