// SPDX-License-Identifier: LGPL-3.0-or-later
// Les blocs du livre « Programmer avec des blocs » : le petit bac à sable où un robot marche sur une grille.
// Données pures (pas besoin de Blockly pour lire ce fichier) : l'interprète (bac.js) s'en sert aussi.
//
// Ce livre est l'introduction commune des ateliers à blocs : il prend les MÊMES mots et les MÊMES couleurs.
//   - contrôle (🏁, répéter, si, tant que) : la couleur « controle » des labyrinthes et du robot ;
//   - bouger : le bleu du pion, de la souris et des moteurs ;
//   - l'étoile : le vert des marques et de la craie ;
//   - la boîte (une variable) : le violet du « compteur de virages » de la souris.
// Les couleurs sont lues dans les fichiers des ateliers (pas recopiées) : si un atelier change, ce livre suit.
// Même règle que les ateliers : aucun petit trou rond, chaque bloc est une LIGNE avec des menus ▾, et la condition
// d'un « si » ou d'un « tant que » est faite de deux menus : « si [devant ▾] [il y a un mur ▾] ».
import { COULEURS as COULEURS_LABY } from '../../labyrinthes/blocs/definitions.js';
import { COULEURS_SOURIS, TOURS, AJOUTS_COMPTEUR } from '../../labyrinthes/blocs/definitions-souris.js';

export const COULEURS = {
  controle: COULEURS_LABY.controle,
  bouger: COULEURS_LABY.pion,
  etoile: COULEURS_LABY.marques,
  boite: COULEURS_SOURIS.compteur,
};

export const DEPART = 'b_quand_lancer';
export const FOIS = ['2', '3', '4', '5', '6', '7', '8', '9', '10'].map((n) => [n, n]);
export { TOURS };
export const AJOUTS = AJOUTS_COMPTEUR.slice(0, 2); // +1 et −1

const DE_COTE = [['il y a un passage', 'passage'], ['il y a un mur', 'mur']];
/** Les conditions : de quoi on parle (SUJET), puis ce qu'on en dit (COND) */
export const CONDITIONS = {
  devant: { texte: 'devant', options: DE_COTE },
  droite: { texte: 'à droite', options: DE_COTE },
  gauche: { texte: 'à gauche', options: DE_COTE },
  ici: { texte: 'ici', options: [['il y a une étoile ⭐', 'etoile'], ['il n\'y a pas d\'étoile', 'pas-etoile']] },
  boite: { texte: 'la boîte 📦', options: [['vaut 0', 'zero'], ['ne vaut pas 0', 'pas-zero'], ['est plus grande que 0', 'positive']] },
};
export const SUJETS = Object.entries(CONDITIONS).map(([k, v]) => [v.texte, k]);

/** « devant il y a un mur » */
export function texteCondition(sujet, cond) {
  const s = CONDITIONS[sujet] || CONDITIONS.devant;
  const o = s.options.find((x) => x[1] === cond) || s.options[0];
  return `${s.texte} ${o[0]}`;
}

const dd = (name, options) => ({ type: 'field_dropdown', name, options });
const S = (name) => ({ type: 'input_statement', name });
const instr = (couleur) => ({ previousStatement: null, nextStatement: null, colour: COULEURS[couleur], inputsInline: true });
// Le deuxième menu au départ : TOUTES les réponses. Avec seulement « il y a un passage / il y a un mur », Blockly
// sortirait le début commun (« il y a un ») du menu, et ce morceau resterait affiché quand le premier menu change.
const TOUTES = Object.values(CONDITIONS).flatMap((c) => c.options).filter((o, i, l) => l.findIndex((x) => x[1] === o[1]) === i);
const COND = [dd('SUJET', SUJETS), dd('COND', TOUTES)];

export const BLOCS = [
  { type: DEPART, message0: '🏁 Quand je lance le programme', nextStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme commence ici. Les blocs accrochés dessous sont faits l\'un après l\'autre, de haut en bas.' },
  { type: 'b_avancer', message0: '🤖 avancer d\'une case', ...instr('bouger'),
    tooltip: 'Le robot avance d\'une case, tout droit. S\'il y a un mur devant lui : bonk !' },
  { type: 'b_tourner', message0: 'tourner %1', args0: [dd('SENS', TOURS)], ...instr('bouger'),
    tooltip: 'Le robot tourne sur place, sans avancer.' },
  { type: 'b_ramasser', message0: '⭐ ramasser l\'étoile', ...instr('etoile'),
    tooltip: 'Le robot ramasse l\'étoile de sa case. S\'il n\'y en a pas, c\'est une erreur.' },
  { type: 'b_repeter', message0: 'répéter %1 fois', args0: [dd('N', FOIS)], message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait les blocs de l\'intérieur ce nombre de fois.' },
  { type: 'b_si', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], ...instr('controle'),
    tooltip: 'Fait l\'intérieur seulement si c\'est vrai. Sinon, passe directement à la suite.' },
  { type: 'b_si_sinon', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], message2: 'sinon %1', args2: [S('SINON')], ...instr('controle'),
    tooltip: 'Si c\'est vrai : le premier morceau. Sinon : le deuxième. Jamais les deux.' },
  { type: 'b_tant_que', message0: 'tant que %1 %2', args0: COND, message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Regarde si c\'est vrai ; si oui, fait l\'intérieur, puis regarde encore… Attention : ça doit finir par devenir faux !' },
  { type: 'b_ajouter', message0: 'ajouter %1 à la boîte 📦', args0: [dd('N', AJOUTS)], ...instr('boite'),
    tooltip: 'La boîte garde un nombre. Ce bloc lui ajoute 1 (ou lui enlève 1).' },
  { type: 'b_zero', message0: 'remettre la boîte 📦 à 0', ...instr('boite'),
    tooltip: 'La boîte revient à 0.' },
];
export const AVEC_CONDITION = new Set(['b_si', 'b_si_sinon', 'b_tant_que']);
export const TYPES = new Set(BLOCS.map((b) => b.type));
/** Les blocs qu'on compte (tous sauf le chapeau 🏁) */
export const INSTRUCTIONS = new Set(BLOCS.filter((b) => 'previousStatement' in b).map((b) => b.type));

const bloc = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });
/** Les familles de la réserve ; chaque page ne montre que celles dont elle a besoin (liste de noms) */
export const FAMILLES = {
  debut: { nom: '🏁 Le début', blocs: [bloc(DEPART)] },
  bouger: { nom: '🤖 Bouger', blocs: [bloc('b_avancer'), bloc('b_tourner', { SENS: 'droite' }), bloc('b_tourner', { SENS: 'gauche' })] },
  etoile: { nom: '⭐ L\'étoile', blocs: [bloc('b_ramasser')] },
  repeter: { nom: '🔁 Répéter', blocs: [bloc('b_repeter', { N: '4' })] },
  si: { nom: '❓ Choisir', blocs: [bloc('b_si', { SUJET: 'ici', COND: 'etoile' }), bloc('b_si_sinon', { SUJET: 'devant', COND: 'passage' })] },
  tantQue: { nom: '⏳ Tant que', blocs: [bloc('b_tant_que', { SUJET: 'devant', COND: 'passage' })] },
  boite: { nom: '📦 La boîte', blocs: [bloc('b_ajouter', { N: '1' }), bloc('b_zero')] },
};
/** La réserve Blockly (flyoutToolbox) avec ces familles */
export function reserve(noms) {
  return {
    kind: 'flyoutToolbox',
    contents: noms.flatMap((n) => [{ kind: 'label', text: FAMILLES[n].nom, 'web-class': 'ab-titre-famille' }, ...FAMILLES[n].blocs, { kind: 'sep', gap: 30 }]),
  };
}
