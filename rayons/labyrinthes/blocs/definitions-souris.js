// SPDX-License-Identifier: LGPL-3.0-or-later
// Les blocs du mode « 🐭 Sortir » de l'atelier à blocs : la souris cherche le fromage dans un labyrinthe.
// Données pures (comme definitions.js) : l'interprète de la souris (interprete-souris.js) s'en sert aussi.
//
// Comme dans le mode « 🔨 Fabriquer », il n'y a AUCUN trou rond : chaque bloc est une ligne avec des menus ▾.
// La souris ne voit que les murs autour d'elle : tout se dit par rapport à ELLE (à droite, devant, à gauche,
// derrière), jamais avec le nord ou l'est. Les conditions ont deux menus : de quoi on parle (à droite, devant,
// le compteur, je…), puis ce qu'on en dit (il y a un passage, le couloir a 1 trait, vaut 0…).
// Les blocs de contrôle « Quand je lance », « répéter », « sortir de la boucle » et « arrêter » sont les mêmes
// que dans le mode Fabriquer (definitions.js).

export const COULEURS_SOURIS = {
  controle: '#8a5a33', souris: '#2f6db5', compteur: '#7d4fb3', craie: '#2f8a5f', carte: '#b5573a',
};

/** Les quatre côtés, par rapport au regard de la souris : combien de quarts de tour vers la droite */
export const COTES = [['à droite', 'droite'], ['devant', 'devant'], ['à gauche', 'gauche'], ['derrière', 'derriere']];
export const QUARTS = { devant: 0, droite: 1, derriere: 2, gauche: 3 };

const DE_COTE = [
  ['il y a un passage', 'passage'], ['il y a un mur', 'mur'],
  ['le couloir a 0 trait de craie', 'traits-0'], ['le couloir a 1 trait de craie', 'traits-1'], ['le couloir a 2 traits de craie', 'traits-2'],
  ['la case est déjà vue', 'vue'], ['la case n\'est pas encore vue', 'pas-vue'],
];

/** Les conditions des blocs « si » et « tant que » de la souris : SUJET puis COND */
export const CONDITIONS_SOURIS = {
  droite: { texte: 'à droite', options: DE_COTE },
  devant: { texte: 'devant', options: DE_COTE },
  gauche: { texte: 'à gauche', options: DE_COTE },
  derriere: { texte: 'derrière', options: DE_COTE },
  compteur: { texte: 'le compteur de virages', options: [
    ['vaut 0', 'zero'], ['ne vaut pas 0', 'pas-zero'], ['est plus grand que 0', 'positif'], ['est plus petit que 0', 'negatif'],
  ] },
  moi: { texte: 'je', options: [['ne suis pas sur le fromage 🧀', 'pas-fromage'], ['suis sur le fromage 🧀', 'fromage']] },
};
export const SUJETS_SOURIS = Object.entries(CONDITIONS_SOURIS).map(([k, v]) => [v.texte, k]);

/** « à droite il y a un passage », « le compteur de virages vaut 0 » */
export function texteConditionSouris(sujet, cond) {
  const s = CONDITIONS_SOURIS[sujet] || CONDITIONS_SOURIS.devant;
  const o = s.options.find((x) => x[1] === cond);
  return `${s.texte} ${o ? o[0] : cond}`;
}

export const TOURS = [['à droite ↻', 'droite'], ['à gauche ↺', 'gauche'], ['demi-tour ⟲', 'demi-tour']];
export const AJOUTS_COMPTEUR = [['+1', '1'], ['−1', '-1'], ['+2', '2'], ['−2', '-2']];
export const COTES_CRAIE = [['devant', 'devant'], ['derrière', 'derriere'], ['à droite', 'droite'], ['à gauche', 'gauche']];

const dd = (name, options) => ({ type: 'field_dropdown', name, options });
const S = (name) => ({ type: 'input_statement', name });
const instr = (couleur) => ({ previousStatement: null, nextStatement: null, colour: COULEURS_SOURIS[couleur], inputsInline: true });
const COND = [dd('SUJET', SUJETS_SOURIS), dd('COND', CONDITIONS_SOURIS.devant.options)];

export const BLOCS_SOURIS = [
  { type: 's_tant_que', message0: 'tant que %1 %2', args0: COND, message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait l\'intérieur tant que c\'est vrai.' },
  { type: 's_si', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], ...instr('controle'),
    tooltip: 'Fait l\'intérieur seulement si c\'est vrai.' },
  { type: 's_si_sinon', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], message2: 'sinon %1', args2: [S('SINON')], ...instr('controle'),
    tooltip: 'Si c\'est vrai : le premier morceau. Sinon : le deuxième.' },
  { type: 's_avancer', message0: '🐭 avancer d\'une case', ...instr('souris'),
    tooltip: 'La souris avance d\'une case, tout droit. S\'il y a un mur devant elle, elle se cogne et ne bouge pas.' },
  { type: 's_tourner', message0: 'tourner %1', args0: [dd('SENS', TOURS)], ...instr('souris'),
    tooltip: 'La souris tourne sur place, sans avancer.' },
  { type: 's_compteur', message0: 'ajouter %1 au compteur de virages', args0: [dd('N', AJOUTS_COMPTEUR)], ...instr('compteur'),
    tooltip: 'Le compteur de virages : un nombre que la souris garde dans sa tête. Par exemple +1 quand elle tourne à droite, −1 à gauche.' },
  { type: 's_compteur_zero', message0: 'remettre le compteur à 0', ...instr('compteur'),
    tooltip: 'Le compteur de virages revient à 0.' },
  { type: 's_craie', message0: 'tracer un trait de craie %1', args0: [dd('COTE', COTES_CRAIE)], ...instr('craie'),
    tooltip: 'Un trait de craie sur le sol du couloir de ce côté (à l\'entrée de la case d\'à côté). Sur un mur, il n\'y a pas de couloir : rien.' },
  // La vue d'en haut : la souris triche un peu, elle regarde la carte de tout le labyrinthe (comme les chercheurs « carte »)
  { type: 's_carte', message0: '🗺️ regarder la carte d\'en haut', ...instr('carte'),
    tooltip: 'La souris voit TOUT le labyrinthe d\'en haut, et cherche avec A* le plus court chemin de sa case jusqu\'au fromage. Le chemin est dessiné avec des flèches.' },
  { type: 's_vers_sortie', message0: '🐭 un pas sur le plus court chemin', ...instr('carte'),
    tooltip: 'La souris se tourne vers la case suivante du plus court chemin, et avance d\'une case. Il faut avoir regardé la carte avant !' },
];

export const TYPES_SOURIS = new Set(BLOCS_SOURIS.map((b) => b.type));
/** Les blocs de contrôle du mode Fabriquer que la souris utilise aussi */
export const COMMUNS = new Set(['quand_lancer', 'repeter', 'sortir', 'arreter']);
export const AVEC_CONDITION_SOURIS = new Set(['s_tant_que', 's_si', 's_si_sinon']);

const bloc = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });

/** La réserve de la souris */
export const FAMILLES_SOURIS = [
  { nom: '🔁 Contrôle', couleur: COULEURS_SOURIS.controle, blocs: [
    bloc('quand_lancer'),
    bloc('s_tant_que', { SUJET: 'moi', COND: 'pas-fromage' }),
    bloc('s_si', { SUJET: 'devant', COND: 'passage' }),
    bloc('s_si_sinon', { SUJET: 'droite', COND: 'passage' }),
    bloc('repeter', { N: 4 }),
    bloc('sortir'), bloc('arreter'),
  ] },
  { nom: '🐭 La souris', couleur: COULEURS_SOURIS.souris, blocs: [
    bloc('s_avancer'),
    bloc('s_tourner', { SENS: 'droite' }),
    bloc('s_tourner', { SENS: 'gauche' }),
    bloc('s_tourner', { SENS: 'demi-tour' }),
  ] },
  { nom: '🔢 Le compteur de virages', couleur: COULEURS_SOURIS.compteur, blocs: [
    bloc('s_compteur', { N: '1' }),
    bloc('s_compteur', { N: '-1' }),
    bloc('s_si', { SUJET: 'compteur', COND: 'zero' }),
    bloc('s_compteur_zero'),
  ] },
  { nom: '✏️ La craie', couleur: COULEURS_SOURIS.craie, blocs: [
    bloc('s_craie', { COTE: 'devant' }),
    bloc('s_si', { SUJET: 'devant', COND: 'traits-0' }),
    bloc('s_si', { SUJET: 'devant', COND: 'vue' }),
  ] },
  { nom: '🗺️ La vue d\'en haut', couleur: COULEURS_SOURIS.carte, blocs: [
    bloc('s_carte'),
    bloc('s_vers_sortie'),
  ] },
];
