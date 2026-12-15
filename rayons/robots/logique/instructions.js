// SPDX-License-Identifier: LGPL-3.0-or-later
// Le format des instructions du petit processeur de l'atelier (vague 3, choix C-L32 ; la vague 4 le suit).
// Module pur (aucun document).
//
// UNE INSTRUCTION = UN OCTET, coupé en deux par le registre d'instruction (boîte RI) :
//   - les 4 grands fils (16, 32, 64, 128) : le CODE, ce qu'il faut faire (0 à 15 ; 8 codes servent, 8 sont libres) ;
//   - les 4 petits fils (1, 2, 4, 8) : l'ADRESSE, sur quelle case de la mémoire (0 à 15).
//   Exemple : 0001 1110 = code 1 (CHARGER), adresse 14 → « mets dans ACC le nombre de la case 14 ».
// Le processeur a donc 16 cases (une RAM-16) pour son programme ET ses nombres, un compteur de programme de 4 fils
// (boîte CP) et un accumulateur de 8 fils (boîte ACU). Le code 0 = STOP : une mémoire vide (tout à 0) arrête tout.
//
//   INSTRUCTIONS[code] = { code, nom, adresse (vrai si l'adresse sert), op (OP de l'UAL), phrase(adr) }
//   decoder(octet, souris?) → { code, adr, instr }   coder(code, adr) → octet   lire(octet) → la phrase en mots
//   jeu(souris) : les instructions d'un processeur (souris : + les 4 du labyrinthe, codes 8 à 11)
//   binaire(n, w) → '0001'   PROGRAMME_EXEMPLE : un compte à rebours (pour les livres et les tests)

export const INSTRUCTIONS = [
  { code: 0, nom: 'STOP', adresse: false, phrase: () => 'arrêter le programme' },
  { code: 1, nom: 'CHARGER', adresse: true, phrase: (a) => `mettre dans ACC le nombre de la case ${a}` },
  { code: 2, nom: 'RANGER', adresse: true, phrase: (a) => `ranger ACC dans la case ${a}` },
  { code: 3, nom: 'ADDITIONNER', adresse: true, op: 0, phrase: (a) => `ajouter à ACC le nombre de la case ${a}` },
  { code: 4, nom: 'SOUSTRAIRE', adresse: true, op: 1, phrase: (a) => `enlever à ACC le nombre de la case ${a}` },
  { code: 5, nom: 'SAUTER', adresse: true, phrase: (a) => `continuer le programme à la case ${a}` },
  { code: 6, nom: 'SAUTER SI ZÉRO', adresse: true, phrase: (a) => `si ACC vaut 0, continuer à la case ${a} (sinon, à la suivante)` },
  { code: 7, nom: 'AFFICHER', adresse: false, phrase: () => 'montrer ACC sur l\'écran' },
];

/**
 * Le processeur labyrinthe (étape A du « processeur labyrinthe », choix C-L60) : 4 des 8 codes libres pilotent le
 * périphérique « labyrinthe 5 × 5 » (logique/souris.js). Les codes 12 à 15 restent libres. Sur le processeur d'avant
 * (sans périphérique), ces codes ne font rien : ce sont toujours des codes libres pour lui.
 *   8 AVANCER            la souris avance d'une case (un mur devant : elle se cogne, « bonk », et ne bouge pas)
 *   9 TOURNER À GAUCHE   un quart de tour sur place
 *  10 TOURNER À DROITE   un quart de tour sur place
 *  11 REGARDER a         ACC ← la réponse du capteur a : a = 0 devant, 1 à droite, 2 à gauche (1 = un mur, 0 = un
 *                        passage) ; a = 3 sous les pattes (0 = je suis sur le fromage, 1 = pas encore).
 *                        Toujours « 0 = vas-y » : la réponse se teste avec SAUTER SI ZÉRO.
 */
export const COTES_REGARD = ['devant', 'à droite', 'à gauche', 'le fromage'];
export const INSTRUCTIONS_SOURIS = [
  { code: 8, nom: 'AVANCER', adresse: false, souris: true, phrase: () => 'la souris avance d\'une case (contre un mur : bonk, elle ne bouge pas)' },
  { code: 9, nom: 'TOURNER À GAUCHE', adresse: false, souris: true, phrase: () => 'la souris tourne d\'un quart de tour vers la gauche' },
  { code: 10, nom: 'TOURNER À DROITE', adresse: false, souris: true, phrase: () => 'la souris tourne d\'un quart de tour vers la droite' },
  { code: 11, nom: 'REGARDER', adresse: true, souris: true, phrase: (a) => ((a & 3) === 3 ? 'ACC ← 0 si la souris est sur le fromage, sinon 1'
    : `ACC ← 1 s'il y a un mur ${COTES_REGARD[a & 3]}, 0 s'il y a un passage`) },
];
/** Le jeu d'instructions d'un processeur : celui d'avant (8), ou le processeur labyrinthe (12) */
export const jeu = (souris = false) => (souris ? [...INSTRUCTIONS, ...INSTRUCTIONS_SOURIS] : INSTRUCTIONS);

export const coder = (code, adr = 0) => ((code & 15) << 4) | (adr & 15);
export const decoder = (octet, souris = false) => ({ code: (octet >> 4) & 15, adr: octet & 15, instr: jeu(souris)[(octet >> 4) & 15] || null });
export const binaire = (n, w = 8) => (n >>> 0).toString(2).padStart(w, '0').slice(-w);

/** La phrase d'un octet lu comme une instruction (« CHARGER 14 : mettre dans ACC… ») */
export function lire(octet, souris = false) {
  const { adr, instr } = decoder(octet, souris);
  if (!instr) return 'code libre : pas encore d\'instruction (rien à faire)';
  return `${instr.nom}${instr.adresse ? ` ${adr}` : ''} : ${instr.phrase(adr)}`;
}

/**
 * Un petit programme : un compte à rebours 3, 2, 1, 0. Cases 0 à 6 : les instructions ; case 13 : le nombre de
 * départ (3) ; case 14 : le pas (1). Les autres cases valent 0 (STOP, ou le nombre 0).
 */
export const PROGRAMME_EXEMPLE = (() => {
  const m = new Array(16).fill(0);
  [[1, 13], [7, 0], [4, 14], [6, 5], [5, 1], [7, 0], [0, 0]].forEach(([c, a], k) => { m[k] = coder(c, a); });
  m[13] = 3; m[14] = 1;
  return m;
})();
