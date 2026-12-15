// SPDX-License-Identifier: LGPL-3.0-or-later
// Les blocs de l'atelier « Programmer mon processeur » (vague 5) : leurs formes, en français, pour Blockly. Données
// pures (l'assembleur, logique/assembleur.js, dit ce que chaque bloc devient en octet).
//
// Même règle que les autres ateliers à blocs : AUCUN petit trou rond, aucun bloc en C. Un bloc = une LIGNE toute
// prête avec ses menus ▾ (la case, l'étiquette) = UNE instruction = UN octet de la mémoire. La boucle se fait comme
// dans la machine : une étiquette 📍 et un bloc « aller à ».
import { ETIQUETTES, DEPART, ETIQUETTE, DONNEE } from './assembleur.js';

export const COULEURS = { memoire: '#2f6db5', calcul: '#1f7f8c', sauts: '#7a4bb0', sortie: '#8a5a33', donnees: '#2f8a5f', etiquette: '#c46a12', debut: '#5a4636' };

const CASES = Array.from({ length: 16 }, (_, k) => [String(k), String(k)]);
const dd = (name, options) => ({ type: 'field_dropdown', name, options });
const ligne = (couleur) => ({ previousStatement: null, nextStatement: null, colour: COULEURS[couleur], inputsInline: true });
const CASE = dd('CASE', CASES);
const ETIQ = dd('ETIQ', ETIQUETTES.map((e) => [e, e]));

export const BLOCS = [
  { type: DEPART, message0: '🏁 mon programme', nextStatement: null, colour: COULEURS.debut,
    tooltip: 'Le programme commence ici. Chaque bloc accroché dessous devient un octet de la mémoire : le premier dans la case 0, puis 1, 2…' },
  { type: 'p_charger', message0: '📥 charger la case %1', args0: [CASE], ...ligne('memoire'),
    tooltip: 'CHARGER : ACC prend le nombre de cette case. (Code 0001.)' },
  { type: 'p_ranger', message0: '📤 ranger dans la case %1', args0: [CASE], ...ligne('memoire'),
    tooltip: 'RANGER : le nombre d\'ACC est rangé dans cette case (son ancien nombre est effacé). (Code 0010.)' },
  { type: 'p_ajouter', message0: '➕ ajouter la case %1', args0: [CASE], ...ligne('calcul'),
    tooltip: 'ADDITIONNER : ACC ← ACC + le nombre de cette case. (Code 0011.)' },
  { type: 'p_enlever', message0: '➖ enlever la case %1', args0: [CASE], ...ligne('calcul'),
    tooltip: 'SOUSTRAIRE : ACC ← ACC − le nombre de cette case. (Code 0100.)' },
  { type: ETIQUETTE, message0: '📍 étiquette %1', args0: [ETIQ], ...ligne('etiquette'),
    tooltip: 'Une étiquette ne prend pas de case : elle donne un nom à la case de l\'instruction qui la suit, pour y sauter.' },
  { type: 'p_aller', message0: '↪️ aller à %1', args0: [ETIQ], ...ligne('sauts'),
    tooltip: 'SAUTER : la prochaine instruction sera celle qui suit l\'étiquette. (Code 0101.)' },
  { type: 'p_si_zero', message0: '❓ si zéro, aller à %1', args0: [ETIQ], ...ligne('sauts'),
    tooltip: 'SAUTER SI ZÉRO : si ACC vaut 0, on saute à l\'étiquette ; sinon, on continue juste en dessous. (Code 0110.)' },
  { type: 'p_afficher', message0: '📺 afficher', ...ligne('sortie'),
    tooltip: 'AFFICHER : le nombre d\'ACC va sur les sorties (LED, afficheur, petit écran). (Code 0111.)' },
  { type: 'p_stop', message0: '⏹️ stop', ...ligne('sortie'),
    tooltip: 'STOP : le processeur s\'arrête. (Code 0000 : une case vide, c\'est aussi STOP !)' },
  { type: DONNEE, message0: '🔢 donnée %1 → case %2', args0: [{ type: 'field_number', name: 'VALEUR', value: 0, min: 0, max: 255, precision: 1 }, CASE], ...ligne('donnees'),
    tooltip: 'Un nombre (de 0 à 255) rangé dans une case avant que le programme démarre. Ce n\'est pas une instruction : mets-le dans une case que les instructions n\'utilisent pas (en bas de la mémoire).' },
];
export const TYPES = new Set(BLOCS.map((b) => b.type));

const bloc = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });
/** La réserve : un titre par famille, puis ses blocs */
export const FAMILLES = [
  { nom: '📥 Mémoire et calcul', blocs: [bloc('p_charger', { CASE: '14' }), bloc('p_ranger', { CASE: '13' }), bloc('p_ajouter', { CASE: '15' }), bloc('p_enlever', { CASE: '15' })] },
  { nom: '↪️ Étiquettes et sauts', blocs: [bloc(ETIQUETTE, { ETIQ: 'boucle' }), bloc('p_aller', { ETIQ: 'boucle' }), bloc('p_si_zero', { ETIQ: 'fin' })] },
  { nom: '📺 Afficher et arrêter', blocs: [bloc('p_afficher'), bloc('p_stop')] },
  { nom: '🔢 Données', blocs: [bloc(DONNEE, { VALEUR: 1, CASE: '15' })] },
  { nom: '🏁 Début', blocs: [bloc(DEPART)] },
];
export const RESERVE = {
  kind: 'flyoutToolbox',
  contents: FAMILLES.flatMap((f) => [{ kind: 'label', text: f.nom, 'web-class': 'ab-titre-famille' }, ...f.blocs, { kind: 'sep', gap: 30 }]),
};

/** Définit les blocs dans Blockly (une seule fois) */
export function definirBlocs(B) {
  if (B.Blocks[DEPART]) return;
  B.common.defineBlocksWithJsonArray(BLOCS);
}
