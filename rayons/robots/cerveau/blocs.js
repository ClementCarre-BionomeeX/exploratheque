// SPDX-License-Identifier: LGPL-3.0-or-later
// Les blocs de l'atelier du robot : leurs formes, en français, pour Blockly. Données pures : l'interprète s'en sert.
//
// Même règle que les ateliers à blocs des labyrinthes (refonte du 09/12) : AUCUN petit trou rond. Chaque bloc est
// une LIGNE toute prête avec des menus ▾ ; les blocs en C (répéter, si, tant que) contiennent des lignes, et leur
// condition est faite de deux menus sur le bloc lui-même : « si [le pare-chocs ▾] [est touché ▾] ».
// Le deuxième menu dépend du premier (extension « condition_robot » dans espace.js).
import { VITESSES } from './robot.js';

export const COULEURS = { controle: '#8a5a33', moteurs: '#2f6db5', attendre: '#2f8a5f' };

export const ALLURES = [['vite', 'rapide'], ['moyennement vite', 'moyen'], ['lentement', 'lent']];
/** Vitesse d'une roue (cm/s) pour le bloc « moteurs » */
export const ROUE = [
  ['vite en avant', '30'], ['moyen en avant', '20'], ['lent en avant', '10'], ['arrêté', '0'],
  ['lent en arrière', '-10'], ['moyen en arrière', '-20'], ['vite en arrière', '-30'],
];
export const SENS = [['à gauche ↺', 'gauche'], ['à droite ↻', 'droite']];
export const FACONS = [['sur place', 'place'], ['en virage', 'virage']];
export const DUREES = [['0,1 seconde', '0.1'], ['0,25 seconde', '0.25'], ['0,5 seconde', '0.5'], ['1 seconde', '1'], ['2 secondes', '2'], ['3 secondes', '3'], ['5 secondes', '5']];
export const FOIS = [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['10', '10']];

/** Les conditions : SUJET, puis ce qu'on en dit (COND) */
export const CONDITIONS = {
  choc: { texte: 'le pare-chocs', options: [['est touché', 'touche'], ['n\'est pas touché', 'libre'], ['est touché à gauche', 'gauche'], ['est touché à droite', 'droite']] },
  ligneG: { texte: 'le capteur de ligne gauche', options: [['voit noir', 'noir'], ['voit blanc', 'blanc']] },
  ligneD: { texte: 'le capteur de ligne droit', options: [['voit noir', 'noir'], ['voit blanc', 'blanc']] },
  us: { texte: 'l\'ultrason', options: [['mesure moins de 10 cm', 'moins-10'], ['mesure moins de 20 cm', 'moins-20'], ['mesure moins de 30 cm', 'moins-30'],
    ['mesure plus de 10 cm', 'plus-10'], ['mesure plus de 20 cm', 'plus-20'], ['mesure plus de 30 cm', 'plus-30'], ['n\'entend pas d\'écho', 'rien']] },
  lumiere: { texte: 'la lumière', options: [['est plus forte à gauche', 'gauche'], ['est plus forte à droite', 'droite'], ['est très forte (plus de 60)', 'forte']] },
};
export const SUJETS = Object.entries(CONDITIONS).map(([k, v]) => [v.texte, k]);

const dd = (name, options) => ({ type: 'field_dropdown', name, options });
const S = (name) => ({ type: 'input_statement', name });
const instr = (couleur) => ({ previousStatement: null, nextStatement: null, colour: COULEURS[couleur], inputsInline: true });
const COND = [dd('SUJET', SUJETS), dd('COND', CONDITIONS.choc.options)];

export const BLOCS = [
  { type: 'r_quand_lancer', message0: '🏁 Quand je lance le programme', nextStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme commence ici. Les blocs accrochés dessous se font dans l\'ordre.' },
  { type: 'r_avancer', message0: '⬆️ avancer %1', args0: [dd('ALLURE', ALLURES)], ...instr('moteurs'),
    tooltip: 'Les deux roues tournent en avant à la même vitesse. Le robot continue tant qu\'on ne change pas ses moteurs.' },
  { type: 'r_reculer', message0: '⬇️ reculer %1', args0: [dd('ALLURE', ALLURES)], ...instr('moteurs'),
    tooltip: 'Les deux roues tournent en arrière.' },
  { type: 'r_tourner', message0: 'tourner %1 %2', args0: [dd('SENS', SENS), dd('FACON', FACONS)], ...instr('moteurs'),
    tooltip: 'Sur place : une roue en avant, l\'autre en arrière. En virage : une roue rapide, l\'autre lente.' },
  // (sur deux lignes : en une seule, c'était le bloc le plus large, et la réserve devenait illisible à 1024 px)
  { type: 'r_moteurs', message0: 'roue gauche %1', args0: [dd('G', ROUE)], message1: 'roue droite %1', args1: [dd('D', ROUE)], ...instr('moteurs'), inputsInline: false,
    tooltip: 'Règle chaque roue toute seule.' },
  { type: 'r_arreter', message0: '⏹️ arrêter les moteurs', ...instr('moteurs'), tooltip: 'Les deux roues s\'arrêtent.' },
  { type: 'r_attendre', message0: '⏳ attendre %1', args0: [dd('DUREE', DUREES)], ...instr('attendre'),
    tooltip: 'Le cerveau ne fait rien pendant ce temps… mais les moteurs, eux, continuent de tourner !' },
  { type: 'r_attendre_que', message0: '⏳ attendre jusqu\'à ce que', message1: '%1 %2', args1: COND, ...instr('attendre'), inputsInline: false,
    tooltip: 'Le cerveau regarde le capteur sans arrêt, et passe à la suite dès que c\'est vrai. Les moteurs continuent.' },
  { type: 'r_repeter', message0: 'répéter %1 fois', args0: [dd('N', FOIS)], message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait l\'intérieur ce nombre de fois.' },
  { type: 'r_toujours', message0: 'répéter pour toujours', message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait l\'intérieur sans jamais s\'arrêter (jusqu\'à la fin de la mission).' },
  { type: 'r_si', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], ...instr('controle'),
    tooltip: 'Fait l\'intérieur seulement si c\'est vrai.' },
  { type: 'r_si_sinon', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], message2: 'sinon %1', args2: [S('SINON')], ...instr('controle'),
    tooltip: 'Si c\'est vrai : le premier morceau. Sinon : le deuxième.' },
  { type: 'r_tant_que', message0: 'tant que %1 %2', args0: COND, message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait l\'intérieur tant que c\'est vrai.' },
  { type: 'r_fin', message0: '🏁 fin du programme', previousStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme s\'arrête ici (et les moteurs aussi).' },
];
export const AVEC_CONDITION = new Set(['r_attendre_que', 'r_si', 'r_si_sinon', 'r_tant_que']);
export const TYPES = new Set(BLOCS.map((b) => b.type));

const bloc = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });
/** La réserve : un titre par famille, puis ses blocs */
export const FAMILLES = [
  { nom: '⚙️ Moteurs', blocs: [bloc('r_avancer', { ALLURE: 'moyen' }), bloc('r_reculer', { ALLURE: 'moyen' }), bloc('r_tourner', { SENS: 'gauche', FACON: 'place' }), bloc('r_moteurs', { G: '20', D: '10' }), bloc('r_arreter')] },
  { nom: '⏳ Attendre', blocs: [bloc('r_attendre', { DUREE: '1' }), bloc('r_attendre_que', { SUJET: 'us', COND: 'moins-20' })] },
  { nom: '🔁 Répéter et choisir', blocs: [bloc('r_repeter', { N: '4' }), bloc('r_toujours'), bloc('r_si', { SUJET: 'choc', COND: 'touche' }), bloc('r_si_sinon', { SUJET: 'ligneG', COND: 'noir' }), bloc('r_tant_que', { SUJET: 'us', COND: 'plus-20' })] },
  { nom: '🏁 Début et fin', blocs: [bloc('r_quand_lancer'), bloc('r_fin')] },
];
export const RESERVE = {
  kind: 'flyoutToolbox',
  contents: FAMILLES.flatMap((f) => [{ kind: 'label', text: f.nom, 'web-class': 'ab-titre-famille' }, ...f.blocs, { kind: 'sep', gap: 30 }]),
};

/** Les vitesses (cm/s) d'une allure */
export const allure = (a) => VITESSES[a] || VITESSES.moyen;
