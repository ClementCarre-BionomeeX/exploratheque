// SPDX-License-Identifier: LGPL-3.0-or-later
// Le format des instructions du PROCESSEUR V2 (étape B du « processeur labyrinthe », choix C-L67 à C-L70).
// Module pur (aucun document). Le processeur d'avant (16 cases, un octet par instruction : instructions.js) ne change pas.
//
// UNE INSTRUCTION = DEUX OCTETS, rangés l'un après l'autre dans la mémoire :
//   - le 1er octet : le CODE (8 fils : 0 à 255 ; 26 codes servent, les autres sont libres et ne font rien) ;
//   - le 2e octet : l'ADRESSE (une case de 0 à 255) ou le NOMBRE (0 à 255), selon l'instruction (il ne sert pas toujours).
// Le processeur a donc 256 cases (une RAM-256) et un compteur de programme de 8 fils (CP-8). Chaque instruction prend
// toujours trois tics : T0 chercher le code (RI), T1 chercher le 2e octet (RA), T2 exécuter. Code 0 = STOP.
//
//   INSTRUCTIONS2[code] = { code, nom, court, arg: 'case' | 'casex' | 'nombre' | 'saut' | null, famille, phrase(a) }
//   decoder2(code) → l'instruction (ou null : code libre) ; nom2(code, a) → « CHARGER 14 », « HASARD 3 », « CASSER »
//   lire2(code, a) → la phrase en mots ; DIRECTIONS (la direction des instructions du labyrinthe, dans ACC)
//   PILE_VIDE : la valeur du pointeur de pile au départ (0 : la pile commence tout en haut, à la case 255)

export const DIRECTIONS = ['nord', 'est', 'sud', 'ouest'];
export const FLECHES = ['↑', '→', '↓', '←'];
/** Le bord : la réponse de VOISIN quand il n'y a pas de case voisine de ce côté */
export const BORD = 255;
export const TAILLE2 = 256;
export const PILE_VIDE = 0;

const dir = 'la direction écrite dans ACC (0 nord, 1 est, 2 sud, 3 ouest)';
export const INSTRUCTIONS2 = [
  // les 8 instructions d'avant, avec une adresse de 8 fils
  { code: 0, nom: 'STOP', arg: null, famille: 'base', phrase: () => 'arrêter le programme' },
  { code: 1, nom: 'CHARGER', arg: 'case', famille: 'base', phrase: (a) => `mettre dans ACC le nombre de la case ${a}` },
  { code: 2, nom: 'RANGER', arg: 'case', famille: 'base', phrase: (a) => `ranger ACC dans la case ${a}` },
  { code: 3, nom: 'ADDITIONNER', arg: 'case', famille: 'base', phrase: (a) => `ajouter à ACC le nombre de la case ${a} (la retenue s'allume si on dépasse 255)` },
  { code: 4, nom: 'SOUSTRAIRE', arg: 'case', famille: 'base', phrase: (a) => `enlever à ACC le nombre de la case ${a} (la retenue s'allume si ACC était plus grand ou égal)` },
  { code: 5, nom: 'SAUTER', arg: 'saut', famille: 'base', phrase: (a) => `continuer le programme à la case ${a}` },
  { code: 6, nom: 'SAUTER SI ZÉRO', arg: 'saut', famille: 'base', phrase: (a) => `si ACC vaut 0, continuer à la case ${a}` },
  { code: 7, nom: 'AFFICHER', arg: null, famille: 'base', phrase: () => 'montrer ACC sur l\'écran' },
  // des nombres écrits dans l'instruction, et la retenue
  { code: 8, nom: 'CHARGER LE NOMBRE', court: 'CHARGER N', arg: 'nombre', famille: 'nombres', phrase: (a) => `mettre ${a} dans ACC` },
  { code: 9, nom: 'AJOUTER LE NOMBRE', court: 'AJOUTER N', arg: 'nombre', famille: 'nombres', phrase: (a) => `ajouter ${a} à ACC (retenue si on dépasse 255)` },
  { code: 10, nom: 'ENLEVER LE NOMBRE', court: 'ENLEVER N', arg: 'nombre', famille: 'nombres', phrase: (a) => `enlever ${a} à ACC (retenue si ACC était plus grand ou égal à ${a})` },
  { code: 11, nom: 'SAUTER SI RETENUE', arg: 'saut', famille: 'nombres', phrase: (a) => `si la retenue est allumée, continuer à la case ${a}` },
  // le registre X : « la case a + X »
  { code: 12, nom: 'CHARGER +X', arg: 'casex', famille: 'x', phrase: (a) => `mettre dans ACC le nombre de la case ${a} + X` },
  { code: 13, nom: 'RANGER +X', arg: 'casex', famille: 'x', phrase: (a) => `ranger ACC dans la case ${a} + X` },
  { code: 14, nom: 'ACC → X', arg: null, famille: 'x', phrase: () => 'copier ACC dans X' },
  { code: 15, nom: 'X → ACC', arg: null, famille: 'x', phrase: () => 'copier X dans ACC' },
  // le dé
  { code: 16, nom: 'HASARD', arg: 'nombre', famille: 'hasard', phrase: (a) => `lancer le dé : ACC prend un nombre au hasard de 0 à ${a}` },
  // la pile
  { code: 17, nom: 'EMPILER', arg: null, famille: 'pile', phrase: () => 'poser ACC sur la pile (dans la case libre juste sous le haut de la pile)' },
  { code: 18, nom: 'DÉPILER', arg: null, famille: 'pile', phrase: () => 'enlever le haut de la pile et le mettre dans ACC' },
  { code: 19, nom: 'APPELER', arg: 'saut', famille: 'pile', phrase: (a) => `poser l'adresse de retour (CP) sur la pile, puis continuer à la case ${a}` },
  { code: 20, nom: 'RETOUR', arg: null, famille: 'pile', phrase: () => 'reprendre l\'adresse de retour sur la pile, et y continuer' },
  // le périphérique labyrinthe (la case = X, la direction = ACC)
  { code: 21, nom: 'VOISIN', arg: null, famille: 'labyrinthe', phrase: () => `ACC ← le numéro de la case voisine de la case X, vers ${dir} (255 : c'est le bord)` },
  { code: 22, nom: 'MUR ?', arg: null, famille: 'labyrinthe', phrase: () => `ACC ← 1 s'il y a un mur entre la case X et sa voisine vers ${dir} (le bord compte comme un mur), 0 s'il y a un passage` },
  { code: 23, nom: 'CASSER', arg: null, famille: 'labyrinthe', phrase: () => `casser le mur de la case X vers ${dir}` },
  { code: 24, nom: 'MARQUER', arg: null, famille: 'labyrinthe', phrase: () => 'écrire ACC comme marque de la case X' },
  { code: 25, nom: 'LIRE MARQUE', arg: null, famille: 'labyrinthe', phrase: () => 'ACC ← la marque de la case X' },
];
export const NB_INSTRUCTIONS2 = INSTRUCTIONS2.length;
/** Les familles (couleurs du tableau des instructions) */
export const FAMILLES2 = {
  base: '📜 les 8 d\'avant', nombres: '🔢 des nombres et la retenue', x: '✖️ le registre X', hasard: '🎲 le dé', pile: '📚 la pile', labyrinthe: '🧭 le labyrinthe',
};

export const decoder2 = (code) => INSTRUCTIONS2[code & 255] || null;
/** Le code d'une instruction, par son nom (« CHARGER », « HASARD »…) */
export const codeDe2 = (nom) => INSTRUCTIONS2.findIndex((i) => i.nom === nom || i.court === nom);

/** Le nom court d'une instruction avec son 2e octet : « CHARGER 14 », « CHARGER 200 +X », « HASARD 3 », « CASSER » */
export function nom2(code, a = 0) {
  const i = decoder2(code);
  if (!i) return `(code libre ${code})`;
  if (!i.arg) return i.nom;
  if (i.arg === 'casex') return `${i.nom.replace(' +X', '')} ${a} +X`;
  if (i.arg === 'nombre' && i.court) return `${i.nom} ${a}`;
  return `${i.nom} ${a}`;
}
/** La phrase d'une instruction : « CHARGER 14 : mettre dans ACC le nombre de la case 14 » */
export function lire2(code, a = 0) {
  const i = decoder2(code);
  if (!i) return 'code libre : pas d\'instruction (rien à faire)';
  return `${nom2(code, a)} : ${i.phrase(a)}`;
}

/**
 * Un programme écrit en instructions : [['CHARGER LE NOMBRE', 3], ['AFFICHER'], …] et des nombres { 200: 25 }
 * → 256 octets (instruction k : cases 2k et 2k + 1). Un nom inconnu lève une erreur (pour les tests).
 */
export function assembler2(lignes, nombres = {}) {
  const m = new Array(TAILLE2).fill(0);
  lignes.forEach(([nom, a = 0], k) => {
    const c = typeof nom === 'number' ? nom : codeDe2(nom);
    if (c < 0) throw new Error(`instruction inconnue : ${nom}`);
    m[2 * k] = c & 255; m[2 * k + 1] = a & 255;
  });
  for (const [k, v] of Object.entries(nombres)) m[+k] = v & 255;
  return m;
}
