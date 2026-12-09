// Les blocs de l'atelier à blocs (labyrinthes) : leurs formes, en français, pour Blockly.
// Données pures (pas besoin de Blockly pour lire ce fichier) : l'interprète s'en sert aussi
// pour savoir quels blocs sont des INSTRUCTIONS (ceux qu'on compte dans le défi « 5 blocs »).
//
// Types des valeurs (vérifiés par Blockly à l'emboîtement) :
//   'Case'   une case (ou « rien » au bord)     'Liste'  une liste de cases
//   'Nombre' un nombre                          'Boolean' vrai / faux (une condition)
// Une boîte (variable) peut tout contenir : pas de type.

export const COULEURS = {
  controle: '#8a5a33', cases: '#2f8a5f', actions: '#d07a00', memoire: '#c2477f',
  hasard: '#7d4fb3', conditions: '#2f6db5', nombres: '#5f7f3f',
};

const DIRS = [['nord ↑', 'nord'], ['est →', 'est'], ['sud ↓', 'sud'], ['ouest ←', 'ouest']];
const C = (name) => ({ type: 'input_value', name, check: 'Case' });
const L = (name) => ({ type: 'input_value', name, check: 'Liste' });
const N = (name) => ({ type: 'input_value', name, check: 'Nombre' });
const B = (name) => ({ type: 'input_value', name, check: 'Boolean' });
const S = (name) => ({ type: 'input_statement', name });
const instr = (couleur) => ({ previousStatement: null, nextStatement: null, colour: COULEURS[couleur], inputsInline: true });
const val = (sortie, couleur) => ({ output: sortie, colour: COULEURS[couleur], inputsInline: true });

export const BLOCS = [
  // ---------- Contrôle ----------
  { type: 'quand_lancer', message0: '🏁 Quand je lance le programme', nextStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme commence ici. Les blocs accrochés dessous sont faits l\'un après l\'autre.' },
  { type: 'repeter', message0: 'répéter %1 fois', args0: [N('N')], message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Fait les blocs de l\'intérieur plusieurs fois.' },
  { type: 'tant_que', message0: 'tant que %1', args0: [B('COND')], message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait l\'intérieur tant que la condition est vraie. Attention : elle doit finir par devenir fausse !' },
  { type: 'si', message0: 'si %1 alors', args0: [B('COND')], message1: '%1', args1: [S('ALORS')], ...instr('controle'),
    tooltip: 'Fait l\'intérieur seulement si la condition est vraie.' },
  { type: 'si_sinon', message0: 'si %1 alors', args0: [B('COND')], message1: '%1', args1: [S('ALORS')], message2: 'sinon %1', args2: [S('SINON')], ...instr('controle'),
    tooltip: 'Si la condition est vraie : le premier morceau. Sinon : le deuxième.' },
  { type: 'pour_chaque', message0: 'pour chaque case de %1', args0: [L('LISTE')], message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Fait l\'intérieur une fois pour chaque case de la liste, dans l\'ordre. À l\'intérieur, le bloc « cette case » donne la case du tour.' },
  { type: 'compter', message0: 'compter avec 📦 %1 de %2 à %3', args0: [{ type: 'field_variable', name: 'VAR', variable: 'n' }, N('DE'), N('A')], message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'La boîte prend les nombres l\'un après l\'autre (de… à…), et l\'intérieur est fait à chaque fois.' },
  { type: 'sortir', message0: 'sortir de la boucle', previousStatement: null, colour: COULEURS.controle,
    tooltip: 'Arrête la boucle (répéter, tant que, pour chaque…) dans laquelle on est, et continue après elle.' },
  { type: 'arreter', message0: '🛑 arrêter le programme', previousStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme s\'arrête tout de suite.' },

  // ---------- Cases ----------
  { type: 'case_depart', message0: 'case de départ', ...val('Case', 'cases'), tooltip: 'La case en haut à gauche (A1).' },
  { type: 'case_courante', message0: 'case courante', ...val('Case', 'cases'), tooltip: 'La case où est le pion bleu.' },
  { type: 'case_hasard', message0: '🎲 case au hasard', ...val('Case', 'hasard'), tooltip: 'Une case de la grille tirée au hasard.' },
  { type: 'case_voisine', message0: 'la case au %1 de %2', args0: [{ type: 'field_dropdown', name: 'DIR', options: DIRS }, C('CASE')], ...val('Case', 'cases'),
    tooltip: 'La voisine dans cette direction. Au bord, il n\'y en a pas : ça donne « rien ».' },
  { type: 'cette_case', message0: 'cette case', ...val('Case', 'cases'), tooltip: 'Dans « pour chaque case… » : la case du tour.' },
  { type: 'case_en', message0: 'la case colonne %1 ligne %2', args0: [N('COL'), N('LIG')], ...val('Case', 'cases'),
    tooltip: 'Colonne 1 = A (à gauche), ligne 1 = en haut.' },
  { type: 'voisins', message0: 'voisins %1 de %2', args0: [{ type: 'field_dropdown', name: 'SORTE', options: [
    ['non visités', 'non-visites'], ['visités', 'visites'], ['d\'une autre couleur', 'autre-couleur'], ['de la même couleur', 'meme-couleur'],
    ['tous', 'tous'], ['reliés (sans mur)', 'relies'], ['derrière un mur', 'murs']] }, C('CASE')], ...val('Liste', 'cases'),
    tooltip: 'La liste des voisins de la case (nord, est, sud, ouest) qui vont bien.' },
  { type: 'cases', message0: 'les cases %1 de la grille', args0: [{ type: 'field_dropdown', name: 'SORTE', options: [
    ['toutes', 'toutes'], ['non visitées', 'non-visitees'], ['visitées', 'visitees']] }], ...val('Liste', 'cases'),
    tooltip: 'Les cases de la grille, en lisant (ligne par ligne, de gauche à droite).' },
  { type: 'cases_ligne', message0: 'les cases de la ligne de %1', args0: [C('CASE')], ...val('Liste', 'cases'), tooltip: 'Toute la ligne de cette case, de gauche à droite.' },
  { type: 'cases_couleur', message0: 'les cases de %1 qui ont la couleur de %2', args0: [L('LISTE'), C('CASE')], ...val('Liste', 'cases'),
    tooltip: 'Seulement les cases de la liste qui ont la même couleur que cette case.' },

  // ---------- Actions ----------
  { type: 'aller', message0: 'aller en %1', args0: [C('CASE')], ...instr('actions'), tooltip: 'Le pion va dans cette case : elle devient la case courante.' },
  { type: 'casser', message0: 'casser le mur entre %1 et %2', args0: [C('A'), C('B')], ...instr('actions'), tooltip: 'Casse le mur entre deux cases qui se touchent.' },
  { type: 'casser_dir', message0: 'casser le mur %1 de %2', args0: [{ type: 'field_dropdown', name: 'DIR', options: [['du nord ↑', 'nord'], ['de l\'est →', 'est'], ['du sud ↓', 'sud'], ['de l\'ouest ←', 'ouest']] }, C('CASE')], ...instr('actions'),
    tooltip: 'Casse le mur de ce côté de la case (au bord, il n\'y a rien à casser).' },
  { type: 'avancer', message0: 'avancer vers %1 en cassant le mur', args0: [C('CASE')], ...instr('actions'),
    tooltip: 'Casse le mur entre la case courante et cette case, y va, et la marque. (Trois blocs en un !)' },
  { type: 'poser', message0: 'poser le mur entre %1 et %2', args0: [C('A'), C('B')], ...instr('actions'), tooltip: 'Remet un mur entre deux cases qui se touchent.' },
  { type: 'poser_dir', message0: 'poser le mur %1 de %2', args0: [{ type: 'field_dropdown', name: 'DIR', options: [['du nord ↑', 'nord'], ['de l\'est →', 'est'], ['du sud ↓', 'sud'], ['de l\'ouest ←', 'ouest']] }, C('CASE')], ...instr('actions'),
    tooltip: 'Remet le mur de ce côté de la case.' },
  { type: 'marquer', message0: 'marquer %1', args0: [C('CASE')], ...instr('actions'), tooltip: 'La case devient « visitée » (grise).' },
  { type: 'colorier_nouvelle', message0: 'colorier %1 avec une nouvelle couleur', args0: [C('CASE')], ...instr('actions'), tooltip: 'Une couleur que personne n\'a encore.' },
  { type: 'colorier_comme', message0: 'colorier %1 comme %2', args0: [C('CASE'), C('MODELE')], ...instr('actions'), tooltip: 'La première case prend la couleur de la deuxième.' },
  { type: 'repeindre', message0: 'toute la famille de %1 prend la couleur de %2', args0: [C('CASE'), C('MODELE')], ...instr('actions'),
    tooltip: 'Toutes les cases qui ont la couleur de la première case prennent la couleur de la deuxième : les deux familles n\'en font plus qu\'une.' },
  { type: 'numeroter', message0: 'écrire %1 dans %2', args0: [N('N'), C('CASE')], ...instr('actions'), tooltip: 'Écrit un nombre dans la case.' },

  // ---------- Mémoire ----------
  { type: 'empiler', message0: 'poser %1 sur la pile', args0: [C('CASE')], ...instr('memoire'), tooltip: 'Ajoute la case en haut de la pile.' },
  { type: 'depiler', message0: 'enlever le haut de la pile', ...instr('memoire'), tooltip: 'Enlève la case du haut de la pile.' },
  { type: 'haut_pile', message0: 'le haut de la pile', ...val('Case', 'memoire'), tooltip: 'La case en haut de la pile (rien si la pile est vide).' },
  { type: 'la_pile', message0: 'la pile', ...val('Liste', 'memoire'), tooltip: 'Toutes les cases de la pile, du bas vers le haut.' },
  { type: 'ajouter', message0: 'ajouter %1 à la liste', args0: [C('CASE')], ...instr('memoire'), tooltip: 'Ajoute la case au bout de la liste (si elle n\'y est pas déjà).' },
  { type: 'retirer', message0: 'retirer %1 de la liste', args0: [C('CASE')], ...instr('memoire'), tooltip: 'Enlève la case de la liste.' },
  { type: 'vider', message0: 'vider la liste', ...instr('memoire'), tooltip: 'La liste devient vide.' },
  { type: 'la_liste', message0: 'la liste', ...val('Liste', 'memoire'), tooltip: 'Toutes les cases de la liste.' },
  { type: 'retenir', message0: 'retenir %2 dans 📦 %1', args0: [{ type: 'field_variable', name: 'VAR', variable: 'boîte' }, { type: 'input_value', name: 'VAL' }], ...instr('memoire'),
    tooltip: 'Range une case (ou un nombre) dans une boîte, pour la retrouver plus tard.' },
  { type: 'boite', message0: '📦 %1', args0: [{ type: 'field_variable', name: 'VAR', variable: 'boîte' }], output: null, colour: COULEURS.memoire,
    tooltip: 'Ce qu\'il y a dans la boîte.' },

  // ---------- Hasard ----------
  { type: 'hasard_dans', message0: '🎲 prendre au hasard dans %1', args0: [L('LISTE')], ...val('Case', 'hasard'),
    tooltip: 'Une case de la liste, tirée au hasard (rien si la liste est vide).' },
  { type: 'piece', message0: '🪙 la pièce dit pile', ...val('Boolean', 'hasard'), tooltip: 'On lance une pièce : vrai si pile, faux si face.' },
  { type: 'hasard_entre', message0: '🎲 un nombre au hasard entre %1 et %2', args0: [N('DE'), N('A')], ...val('Nombre', 'hasard'), tooltip: 'Un nombre entier tiré au hasard.' },

  // ---------- Conditions ----------
  { type: 'est_visitee', message0: '%1 est visitée', args0: [C('CASE')], ...val('Boolean', 'conditions') },
  { type: 'existe', message0: '%1 existe', args0: [C('CASE')], ...val('Boolean', 'conditions'), tooltip: 'Faux si c\'est « rien » (par exemple la voisine au-delà du bord).' },
  { type: 'meme_case', message0: '%1 est la même case que %2', args0: [C('A'), C('B')], ...val('Boolean', 'conditions') },
  { type: 'meme_couleur', message0: '%1 et %2 ont la même couleur', args0: [C('A'), C('B')], ...val('Boolean', 'conditions') },
  { type: 'est_coloriee', message0: '%1 est coloriée', args0: [C('CASE')], ...val('Boolean', 'conditions') },
  { type: 'mur_entre', message0: 'il y a un mur entre %1 et %2', args0: [C('A'), C('B')], ...val('Boolean', 'conditions') },
  { type: 'est_vide', message0: '%1 est vide', args0: [L('LISTE')], ...val('Boolean', 'conditions') },
  { type: 'dans_liste', message0: '%1 est dans %2', args0: [C('CASE'), L('LISTE')], ...val('Boolean', 'conditions') },
  { type: 'toutes_visitees', message0: 'toutes les cases sont visitées', ...val('Boolean', 'conditions') },
  { type: 'et', message0: '%1 et %2', args0: [B('A'), B('B')], ...val('Boolean', 'conditions'), tooltip: 'Vrai si les deux sont vrais.' },
  { type: 'ou', message0: '%1 ou %2', args0: [B('A'), B('B')], ...val('Boolean', 'conditions'), tooltip: 'Vrai si au moins un des deux est vrai.' },
  { type: 'non', message0: 'pas %1', args0: [B('A')], ...val('Boolean', 'conditions'), tooltip: 'Le contraire : vrai devient faux, faux devient vrai.' },
  { type: 'comparer', message0: '%1 %2 %3', args0: [N('A'), { type: 'field_dropdown', name: 'OP', options: [['=', '='], ['≠', '≠'], ['<', '<'], ['>', '>'], ['≤', '≤'], ['≥', '≥']] }, N('B')], ...val('Boolean', 'conditions') },

  // ---------- Nombres ----------
  { type: 'nombre', message0: '%1', args0: [{ type: 'field_number', name: 'N', value: 1, precision: 1 }], ...val('Nombre', 'nombres') },
  { type: 'calcul', message0: '%1 %2 %3', args0: [N('A'), { type: 'field_dropdown', name: 'OP', options: [['+', '+'], ['−', '-'], ['×', '*']] }, N('B')], ...val('Nombre', 'nombres') },
  { type: 'colonne_de', message0: 'la colonne de %1', args0: [C('CASE')], ...val('Nombre', 'nombres'), tooltip: 'A = 1, B = 2…' },
  { type: 'ligne_de', message0: 'la ligne de %1', args0: [C('CASE')], ...val('Nombre', 'nombres'), tooltip: 'La ligne du haut = 1.' },
  { type: 'taille_grille', message0: 'la %1 de la grille', args0: [{ type: 'field_dropdown', name: 'QUOI', options: [['largeur', 'largeur'], ['hauteur', 'hauteur']] }], ...val('Nombre', 'nombres') },
  { type: 'combien', message0: 'nombre de cases dans %1', args0: [L('LISTE')], ...val('Nombre', 'nombres') },
  { type: 'nb_couleurs', message0: 'nombre de couleurs', ...val('Nombre', 'nombres'), tooltip: 'Combien de couleurs différentes il y a sur la grille (les cases pas coloriées ne comptent pas).' },
  { type: 'numero_de', message0: 'le numéro de %1', args0: [C('CASE')], ...val('Nombre', 'nombres') },
];

/** Les blocs « instructions » (ceux qui s'empilent) : ce sont eux qu'on compte dans les défis */
export const INSTRUCTIONS = new Set(BLOCS.filter((b) => 'previousStatement' in b).map((b) => b.type));

// ---------------------------------------------------------------------------
// La boîte à blocs (toolbox). Les cases à remplir arrivent avec une valeur toute prête
// (une « ombre » qu'on peut remplacer en posant un autre bloc dessus).
// ---------------------------------------------------------------------------
const ombre = (type, fields) => ({ shadow: { type, ...(fields ? { fields } : {}) } });
const ici = () => ombre('case_courante');
const nb = (n) => ombre('nombre', { N: n });
const bloc = (type, inputs, fields) => ({ kind: 'block', type, ...(inputs ? { inputs } : {}), ...(fields ? { fields } : {}) });

export const CATEGORIES = [
  { nom: 'Contrôle', couleur: COULEURS.controle, blocs: [
    bloc('quand_lancer'),
    bloc('repeter', { N: nb(10) }),
    bloc('tant_que', { COND: { block: { type: 'non', inputs: { A: { block: { type: 'toutes_visitees' } } } } } }),
    bloc('si'), bloc('si_sinon'),
    bloc('pour_chaque', { LISTE: { block: { type: 'cases', fields: { SORTE: 'toutes' } } } }),
    bloc('compter', { DE: nb(1), A: nb(5) }),
    bloc('sortir'), bloc('arreter'),
  ] },
  { nom: 'Cases', couleur: COULEURS.cases, blocs: [
    bloc('case_depart'), bloc('case_courante'), bloc('case_hasard'), bloc('cette_case'),
    bloc('case_voisine', { CASE: ici() }, { DIR: 'nord' }),
    bloc('voisins', { CASE: ici() }, { SORTE: 'non-visites' }),
    bloc('cases', null, { SORTE: 'toutes' }),
    bloc('cases_ligne', { CASE: ici() }),
    bloc('cases_couleur', { LISTE: { block: { type: 'cases_ligne', inputs: { CASE: ici() } } }, CASE: ici() }),
    bloc('case_en', { COL: nb(1), LIG: nb(1) }),
  ] },
  { nom: 'Actions', couleur: COULEURS.actions, blocs: [
    bloc('aller', { CASE: ombre('case_depart') }),
    bloc('casser', { A: ici() }),
    bloc('casser_dir', { CASE: ici() }, { DIR: 'est' }),
    bloc('avancer'),
    bloc('marquer', { CASE: ici() }),
    bloc('colorier_nouvelle', { CASE: ici() }),
    bloc('colorier_comme', { CASE: ici() }),
    bloc('repeindre'),
    bloc('numeroter', { N: nb(1), CASE: ici() }),
    bloc('poser', { A: ici() }),
    bloc('poser_dir', { CASE: ici() }, { DIR: 'est' }),
  ] },
  { nom: 'Mémoire', couleur: COULEURS.memoire, custom: 'MEMOIRE', blocs: [
    bloc('empiler', { CASE: ici() }), bloc('depiler'), bloc('haut_pile'), bloc('la_pile'),
    bloc('ajouter', { CASE: ici() }), bloc('retirer', { CASE: ici() }), bloc('vider'), bloc('la_liste'),
  ] },
  { nom: 'Hasard', couleur: COULEURS.hasard, blocs: [
    bloc('hasard_dans', { LISTE: { block: { type: 'voisins', fields: { SORTE: 'non-visites' }, inputs: { CASE: ici() } } } }),
    bloc('case_hasard'), bloc('piece'),
    bloc('hasard_entre', { DE: nb(1), A: nb(6) }),
  ] },
  { nom: 'Conditions', couleur: COULEURS.conditions, blocs: [
    bloc('est_visitee', { CASE: ici() }), bloc('existe'), bloc('est_vide'), bloc('toutes_visitees'),
    bloc('dans_liste'), bloc('meme_case'), bloc('meme_couleur'), bloc('est_coloriee', { CASE: ici() }),
    bloc('mur_entre'), bloc('et'), bloc('ou'), bloc('non'),
    bloc('comparer', { A: nb(1), B: nb(1) }),
  ] },
  { nom: 'Nombres', couleur: COULEURS.nombres, blocs: [
    bloc('nombre'), bloc('calcul', { A: nb(1), B: nb(1) }),
    bloc('colonne_de', { CASE: ici() }), bloc('ligne_de', { CASE: ici() }),
    bloc('taille_grille'), bloc('combien'), bloc('nb_couleurs'), bloc('numero_de', { CASE: ici() }),
  ] },
];
