// SPDX-License-Identifier: LGPL-3.0-or-later
// Les blocs de l'atelier à blocs (labyrinthes) : leurs formes, en français, pour Blockly.
// Données pures (pas besoin de Blockly pour lire ce fichier) : l'interprète s'en sert aussi.
//
// Refonte du 09/12 (« c'est pas facile de les naviguer quand il y a plein d'imbrications ») :
// il n'y a PLUS AUCUN petit trou rond où emboîter un bloc. Chaque bloc est une LIGNE toute prête,
// avec des menus déroulants (▾) ; les blocs s'empilent l'un sous l'autre. Les blocs en forme de C
// (répéter, tant que, si…) contiennent des lignes, et leur condition est un menu sur le bloc lui-même :
//   « tant que [la pile ▾] [n'est pas vide ▾] », « si [la case courante ▾] [a des voisins non visités ▾] ».
// Tout se passe autour du PION (la case courante) ; « la case d'avant » est la case où il était juste avant
// son dernier déplacement. Plus besoin de boîtes (variables).

export const COULEURS = {
  controle: '#8a5a33', pion: '#2f6db5', murs: '#d07a00', marques: '#2f8a5f',
  memoire: '#c2477f', salles: '#7d4fb3',
};

/** Où le pion peut aller (« aller en … », « avancer vers … ») */
export const LIEUX = [
  ['un voisin non visité 🎲', 'voisin-non-visite'],
  ['un voisin visité 🎲', 'voisin-visite'],
  ['un voisin 🎲 (n\'importe lequel)', 'voisin'],
  ['la case au nord ↑', 'nord'],
  ['la case à l\'est →', 'est'],
  ['la case au sud ↓', 'sud'],
  ['la case à l\'ouest ←', 'ouest'],
  ['la case de départ (A1)', 'depart'],
  ['une case au hasard 🎲', 'hasard'],
  ['une case visitée 🎲', 'visitee'],
  ['la première case non visitée', 'premiere-non-visitee'],
  ['le haut de la pile', 'haut-pile'],
  ['une case de la liste 🎲', 'liste'],
  ['la case d\'avant', 'avant'],
];
/** Les lieux tirés au hasard (🎲) : eux seuls ont le deuxième menu, le FILTRE */
export const LIEUX_HASARD = new Set(['voisin-non-visite', 'voisin-visite', 'voisin', 'hasard', 'visitee', 'liste']);
/**
 * Le filtre d'un tirage (deuxième menu de « aller en », sur la ligne du dessous) :
 * on ne tire qu'entre les cases qui vont bien. Pour les lieux sans hasard (nord, case d'avant…), la ligne est cachée.
 * « Autre couleur » : pas la même couleur (une case pas coloriée n'a la couleur de personne), comme la condition
 * « n'a pas la couleur de la case d'avant ».
 */
export const FILTRES = [
  ['n\'importe laquelle', 'tout'],
  ['qui a un voisin d\'une autre couleur', 'voisin-autre-couleur'],
  ['d\'une autre couleur que la case courante', 'autre-couleur'],
  ['qui n\'est pas visitée', 'non-visitee'],
  ['qui est visitée', 'visitee'],
  ['qui a un voisin non visité', 'voisin-non-visite'],
];
export const texteFiltre = (f) => (FILTRES.find((x) => x[1] === f) || FILTRES[0])[0];
/** Les murs de la case courante qu'on peut casser */
export const MURS_CASSER = [
  ['du nord ↑', 'nord'], ['de l\'est →', 'est'], ['du sud ↓', 'sud'], ['de l\'ouest ←', 'ouest'],
  ['vers la case d\'avant', 'avant'], ['vers un voisin visité 🎲', 'voisin-visite'], ['vers un voisin 🎲', 'voisin'],
  ['vers un voisin d\'une autre couleur 🎲', 'voisin-autre-couleur'],
];
export const MURS_POSER = [['du nord ↑', 'nord'], ['de l\'est →', 'est'], ['du sud ↓', 'sud'], ['de l\'ouest ←', 'ouest'], ['vers la case d\'avant', 'avant']];
export const COLORIAGES = [
  ['d\'une couleur neuve', 'nouvelle'], ['comme la case d\'avant', 'avant'],
  ['comme la case à l\'ouest ←', 'ouest'], ['comme la case au nord ↑', 'nord'],
];
export const MODELES = [['la case d\'avant', 'avant'], ['la case à l\'ouest ←', 'ouest'], ['la case au nord ↑', 'nord'], ['la case à l\'est →', 'est'], ['la case au sud ↓', 'sud']];
export const AJOUTS = [['la case courante', 'courante'], ['ses voisins non visités', 'voisins-non-visites']];
export const PARCOURS = [
  ['de la grille', 'toutes'], ['non visitée', 'non-visitees'], ['visitée', 'visitees'],
  ['de la ligne du pion', 'ligne'], ['de la liste', 'liste'],
];
export const SENS_COUPE = [['debout ↕', 'debout'], ['couché ↔', 'couche']];

/**
 * Les conditions des blocs « si » et « tant que » : deux menus, le sujet puis ce qu'on en dit.
 * La valeur du deuxième menu (COND) suffit à l'interprète (elle est unique).
 */
export const CONDITIONS = {
  case: { texte: 'la case courante', options: [
    ['a des voisins non visités', 'voisins-non-visites'],
    ['n\'a aucun voisin non visité', 'aucun-voisin-non-visite'],
    ['a des voisins visités', 'voisins-visites'],
    ['est visitée', 'visitee'], ['n\'est pas visitée', 'pas-visitee'],
    ['est coloriée', 'coloriee'], ['n\'est pas coloriée', 'pas-coloriee'],
    ['a la couleur de la case d\'avant', 'meme-couleur-avant'], ['n\'a pas la couleur de la case d\'avant', 'autre-couleur-avant'],
    ['a la couleur de la case à l\'ouest', 'meme-couleur-ouest'], ['n\'a pas la couleur de la case à l\'ouest', 'autre-couleur-ouest'],
    ['est dans la pile', 'dans-pile'], ['n\'est pas dans la pile', 'pas-dans-pile'],
    ['est le haut de la pile', 'haut-pile'], ['n\'est pas le haut de la pile', 'pas-haut-pile'],
    ['est dans la liste', 'dans-liste'], ['n\'est pas dans la liste', 'pas-dans-liste'],
    ['est au bord du nord ↑', 'bord-nord'], ['est au bord de l\'est →', 'bord-est'],
    ['est au bord du sud ↓', 'bord-sud'], ['est au bord de l\'ouest ←', 'bord-ouest'],
    ['n\'est pas au bord du nord ↑', 'pas-bord-nord'], ['n\'est pas au bord de l\'est →', 'pas-bord-est'],
    ['n\'est pas au bord du sud ↓', 'pas-bord-sud'], ['n\'est pas au bord de l\'ouest ←', 'pas-bord-ouest'],
    ['est la dernière de sa famille, sans porte au sud', 'doit-descendre'],
  ] },
  pile: { texte: 'la pile', options: [['n\'est pas vide', 'pile-pas-vide'], ['est vide', 'pile-vide']] },
  liste: { texte: 'la liste', options: [['n\'est pas vide', 'liste-pas-vide'], ['est vide', 'liste-vide']] },
  grille: { texte: 'la grille', options: [
    ['a encore des cases non visitées', 'reste-non-visitees'], ['a toutes ses cases visitées', 'toutes-visitees'],
    ['a encore plusieurs couleurs', 'plusieurs-couleurs'], ['n\'a plus qu\'une couleur', 'une-couleur'],
  ] },
  piece: { texte: 'la pièce 🪙', options: [['dit pile', 'pile'], ['dit face', 'face']] },
  salle: { texte: 'la salle', options: [
    ['peut être coupée (2 × 2 au moins)', 'salle-coupable'],
    ['est plus large que haute', 'salle-large'], ['est plus haute que large', 'salle-haute'], ['est carrée', 'salle-carree'],
  ] },
};
export const SUJETS = Object.entries(CONDITIONS).map(([k, v]) => [v.texte, k]);
/** Le sujet d'une condition (pour remplir le premier menu) */
export function sujetDe(cond) {
  for (const [k, v] of Object.entries(CONDITIONS)) if (v.options.some((o) => o[1] === cond)) return k;
  return 'case';
}
/** Le texte d'une condition, en français (« la pile n'est pas vide ») */
export function texteCondition(cond) {
  const s = CONDITIONS[sujetDe(cond)];
  const o = s.options.find((x) => x[1] === cond);
  return o ? `${s.texte} ${o[0]}` : cond;
}

const dd = (name, options) => ({ type: 'field_dropdown', name, options });
const S = (name) => ({ type: 'input_statement', name });
const instr = (couleur) => ({ previousStatement: null, nextStatement: null, colour: COULEURS[couleur], inputsInline: true });
// Les deux menus d'une condition (le deuxième dépend du premier : espace.js le rend « vivant »)
const COND = [dd('SUJET', SUJETS), dd('COND', CONDITIONS.case.options)];

export const BLOCS = [
  // ---------- Contrôle ----------
  { type: 'quand_lancer', message0: '🏁 Quand je lance le programme', nextStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme commence ici. Les blocs accrochés dessous sont faits l\'un après l\'autre.' },
  { type: 'repeter', message0: 'répéter %1 fois', args0: [{ type: 'field_number', name: 'N', value: 10, min: 0, max: 999, precision: 1 }],
    message1: '%1', args1: [S('FAIRE')], ...instr('controle'), tooltip: 'Fait les blocs de l\'intérieur plusieurs fois.' },
  { type: 'tant_que', message0: 'tant que %1 %2', args0: COND, message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait l\'intérieur tant que c\'est vrai. Attention : ça doit finir par devenir faux !' },
  { type: 'si', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], ...instr('controle'),
    tooltip: 'Fait l\'intérieur seulement si c\'est vrai.' },
  { type: 'si_sinon', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], message2: 'sinon %1', args2: [S('SINON')], ...instr('controle'),
    tooltip: 'Si c\'est vrai : le premier morceau. Sinon : le deuxième.' },
  // (la case à cocher sur une deuxième ligne : la réserve reste étroite)
  { type: 'pour_chaque', message0: 'pour chaque case %1 %2', args0: [dd('SORTE', PARCOURS), { type: 'input_dummy' }],
    message1: 'en même temps %1', args1: [{ type: 'field_checkbox', name: 'ENSEMBLE', checked: false }],
    message2: '%1', args2: [S('FAIRE')], ...instr('controle'), inputsInline: false,
    tooltip: 'Le pion va dans chaque case, dans l\'ordre (en lisant), et l\'intérieur est fait à chaque fois. Coche « en même temps » : toutes les cases regardent la même photo du plateau, et tout change d\'un seul coup (pas de pile, de liste, ni de pion qui part ailleurs).' },
  { type: 'sortir', message0: 'sortir de la boucle', previousStatement: null, colour: COULEURS.controle,
    tooltip: 'Arrête la boucle (répéter, tant que, pour chaque…) dans laquelle on est, et continue après elle.' },
  { type: 'arreter', message0: '🛑 arrêter le programme', previousStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme s\'arrête tout de suite.' },

  // ---------- Le pion ----------
  // (le filtre du tirage 🎲 sur une deuxième ligne, cachée quand le lieu n'est pas tiré au hasard : espace.js)
  { type: 'aller', message0: 'aller en %1 %2', args0: [dd('LIEU', LIEUX), { type: 'input_dummy', name: 'LIGNE1' }],
    message1: '↳ %1', args1: [dd('FILTRE', FILTRES)], ...instr('pion'), inputsInline: false,
    tooltip: 'Le pion saute dans cette case, sans rien casser : elle devient la case courante. Pour un tirage 🎲, la ligne du dessous dit parmi quelles cases on tire (par exemple : seulement celles qui ont un voisin d\'une autre couleur).' },
  { type: 'avancer', message0: 'avancer 🔨 vers %1', args0: [dd('LIEU', LIEUX)], ...instr('pion'),
    tooltip: 'Avancer en cassant le mur (🔨) : casse le mur entre la case courante et cette case (qui doit être juste à côté), y va, et la marque. Trois choses en un bloc !' },

  // ---------- Les murs ----------
  { type: 'casser', message0: 'casser le mur %1', args0: [dd('MUR', MURS_CASSER)], ...instr('murs'),
    tooltip: 'Casse un mur de la case courante. Au bord, il n\'y a rien à casser.' },
  { type: 'casser_familles', message0: 'casser un mur au hasard 🎲 %1', args0: [{ type: 'input_dummy' }], message1: 'entre deux familles différentes', ...instr('murs'), inputsInline: false,
    tooltip: 'Tire au hasard un mur parmi TOUS les murs qui séparent deux couleurs différentes (chacun a la même chance), le casse, et repeint toute la famille de la deuxième case comme la première : les deux familles fusionnent. C\'est exactement la méthode de Kruskal.' },
  { type: 'poser', message0: 'poser le mur %1', args0: [dd('MUR', MURS_POSER)], ...instr('murs'),
    tooltip: 'Remet un mur de la case courante.' },

  // ---------- Marques et couleurs ----------
  { type: 'marquer', message0: 'marquer la case courante', ...instr('marques'), tooltip: 'La case devient « visitée » (grise).' },
  { type: 'colorier', message0: 'colorier %1', args0: [dd('COMME', COLORIAGES)], ...instr('marques'),
    tooltip: 'Donne une couleur (une famille) à la case courante.' },
  { type: 'repeindre', message0: 'repeindre toute sa famille %1', args0: [{ type: 'input_dummy' }], message1: 'comme %1', args1: [dd('MODELE', MODELES)], ...instr('marques'), inputsInline: false,
    tooltip: 'Toutes les cases qui ont la couleur de la case courante prennent la couleur de l\'autre case : les deux familles n\'en font plus qu\'une.' },

  // ---------- Pile et liste ----------
  { type: 'empiler', message0: 'poser la case courante sur la pile', ...instr('memoire'), tooltip: 'Ajoute la case courante en haut de la pile.' },
  { type: 'depiler', message0: 'enlever le haut de la pile', ...instr('memoire'), tooltip: 'Enlève la case du haut de la pile.' },
  { type: 'ajouter', message0: 'ajouter %1 à la liste', args0: [dd('QUOI', AJOUTS)], ...instr('memoire'),
    tooltip: 'Ajoute au bout de la liste (une case déjà dans la liste n\'est pas ajoutée deux fois).' },
  { type: 'retirer', message0: 'retirer la case courante de la liste', ...instr('memoire'), tooltip: 'Enlève la case courante de la liste.' },
  { type: 'vider', message0: 'vider la liste', ...instr('memoire'), tooltip: 'La liste devient vide.' },

  // ---------- Les salles (la division) ----------
  { type: 'salle_grille', message0: 'poser la grande salle sur la pile', ...instr('salles'),
    tooltip: 'La grande salle, c\'est toute la grille. Une salle se range sur la pile avec ses deux coins : en haut à gauche, puis en bas à droite.' },
  { type: 'salle_prendre', message0: 'prendre la salle du haut de la pile', ...instr('salles'),
    tooltip: 'Enlève les deux coins du haut de la pile : c\'est la salle à couper. Le pion va dans son coin en haut à gauche.' },
  { type: 'salle_couper', message0: 'couper la salle par un mur %1', args0: [dd('SENS', SENS_COUPE)], message1: 'avec une porte 🎲', ...instr('salles'), inputsInline: false,
    tooltip: 'Pose un mur tout le long de la salle, à un endroit tiré au hasard, en laissant une porte (aussi au hasard).' },
  { type: 'salle_moities', message0: 'poser les deux moitiés sur la pile', ...instr('salles'),
    tooltip: 'Range les deux moitiés de la salle coupée sur la pile : celle du haut (ou de gauche) se retrouve au-dessus.' },
];

/** Les blocs « instructions » (tous sauf le chapeau 🏁) : ce sont eux qu'on compte dans les défis */
export const INSTRUCTIONS = new Set(BLOCS.filter((b) => 'previousStatement' in b).map((b) => b.type));
export const TYPES = new Set(BLOCS.map((b) => b.type));

// ---------------------------------------------------------------------------
// La réserve (toujours ouverte, à gauche) : un titre par famille, puis ses blocs tout prêts.
// ---------------------------------------------------------------------------
const bloc = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });
const cond = (type, c) => bloc(type, { SUJET: sujetDe(c), COND: c });

export const FAMILLES = [
  { nom: '🔁 Contrôle', couleur: COULEURS.controle, blocs: [
    bloc('quand_lancer'),
    bloc('repeter', { N: 10 }),
    cond('tant_que', 'pile-pas-vide'),
    cond('si', 'pile'),
    cond('si_sinon', 'visitee'),
    bloc('pour_chaque', { SORTE: 'toutes' }),
    bloc('sortir'), bloc('arreter'),
  ] },
  { nom: '🚶 Le pion', couleur: COULEURS.pion, blocs: [
    bloc('aller', { LIEU: 'depart' }),
    bloc('aller', { LIEU: 'hasard', FILTRE: 'tout' }),
    bloc('aller', { LIEU: 'hasard', FILTRE: 'voisin-autre-couleur' }),
    bloc('avancer', { LIEU: 'voisin-non-visite' }),
    bloc('avancer', { LIEU: 'est' }),
  ] },
  { nom: '🧱 Les murs', couleur: COULEURS.murs, blocs: [
    bloc('casser', { MUR: 'est' }),
    bloc('casser', { MUR: 'avant' }),
    bloc('casser_familles'),
    bloc('poser', { MUR: 'est' }),
  ] },
  { nom: '🎨 Marques et couleurs', couleur: COULEURS.marques, blocs: [
    bloc('marquer'),
    bloc('colorier', { COMME: 'nouvelle' }),
    bloc('repeindre', { MODELE: 'avant' }),
  ] },
  { nom: '📚 La pile et la liste', couleur: COULEURS.memoire, blocs: [
    bloc('empiler'), bloc('depiler'),
    bloc('ajouter', { QUOI: 'courante' }), bloc('retirer'), bloc('vider'),
  ] },
  { nom: '✂️ Les salles (division)', couleur: COULEURS.salles, blocs: [
    bloc('salle_grille'), bloc('salle_prendre'), bloc('salle_couper', { SENS: 'debout' }), bloc('salle_moities'),
  ] },
];
