// SPDX-License-Identifier: LGPL-3.0-or-later
// Écrire un programme à blocs en JavaScript court, et obtenir le JSON de Blockly.
// Sert à fabriquer les programmes des méthodes (programmes/fabriquer.mjs) et les petits
// programmes des « Montre-moi » du livre. Pas besoin de Blockly : c'est seulement des données.
//
//   import { programme, X } from './ecrire.js';
//   const json = programme([
//     X.marquer(),
//     X.tantQue('reste-non-visitees', [ X.avancer('voisin-non-visite') ]),
//   ]);
//
// Chaque bloc est une ligne : ses menus se donnent par leur valeur (voir definitions.js :
// LIEUX, MURS_CASSER, COLORIAGES, CONDITIONS…). Les blocs en C reçoivent une liste de lignes.

import { sujetDe } from './definitions.js';

const est = (b) => b && typeof b === 'object' && typeof b.type === 'string';

function bloc(type, { champs, corps } = {}) {
  const b = { type };
  if (champs) b.fields = { ...champs };
  const inputs = {};
  for (const [k, v] of Object.entries(corps || {})) if (v && v.length) inputs[k] = { block: chaine(v) };
  if (Object.keys(inputs).length) b.inputs = inputs;
  return b;
}
const cond = (c) => ({ SUJET: sujetDe(c), COND: c });

/** Relie une suite d'instructions (next) et renvoie la première */
function chaine(liste) {
  const l = liste.filter(Boolean);
  for (let i = l.length - 2; i >= 0; i--) l[i].next = { block: l[i + 1] };
  return l[0];
}

export const X = {
  // contrôle
  repeter: (n, corps) => bloc('repeter', { champs: { N: n }, corps: { FAIRE: corps } }),
  tantQue: (c, corps) => bloc('tant_que', { champs: cond(c), corps: { FAIRE: corps } }),
  si: (c, alors) => bloc('si', { champs: cond(c), corps: { ALORS: alors } }),
  siSinon: (c, alors, sinon) => bloc('si_sinon', { champs: cond(c), corps: { ALORS: alors, SINON: sinon } }),
  pourChaque: (sorte, corps) => bloc('pour_chaque', { champs: { SORTE: sorte }, corps: { FAIRE: corps } }),
  // la même, case « en même temps » cochée : toutes les cases à la fois, sur la même photo du plateau
  pourChaqueEnsemble: (sorte, corps) => bloc('pour_chaque', { champs: { SORTE: sorte, ENSEMBLE: 'TRUE' }, corps: { FAIRE: corps } }),
  sortir: () => bloc('sortir'),
  arreter: () => bloc('arreter'),
  // le pion
  // filtre (facultatif) : parmi quelles cases on tire, pour un lieu 🎲 (FILTRES : 'voisin-autre-couleur', 'autre-couleur'…)
  aller: (lieu, filtre) => bloc('aller', { champs: { LIEU: lieu, ...(filtre ? { FILTRE: filtre } : {}) } }),
  avancer: (lieu) => bloc('avancer', { champs: { LIEU: lieu } }),
  // les murs
  casser: (mur) => bloc('casser', { champs: { MUR: mur } }),
  poser: (mur) => bloc('poser', { champs: { MUR: mur } }),
  casserFamilles: () => bloc('casser_familles'),
  // marques et couleurs
  marquer: () => bloc('marquer'),
  colorier: (comme = 'nouvelle') => bloc('colorier', { champs: { COMME: comme } }),
  repeindre: (modele) => bloc('repeindre', { champs: { MODELE: modele } }),
  // pile et liste
  empiler: () => bloc('empiler'),
  depiler: () => bloc('depiler'),
  ajouter: (quoi = 'courante') => bloc('ajouter', { champs: { QUOI: quoi } }),
  retirer: () => bloc('retirer'),
  vider: () => bloc('vider'),
  // les salles (division)
  salleGrille: () => bloc('salle_grille'),
  sallePrendre: () => bloc('salle_prendre'),
  salleCouper: (sens) => bloc('salle_couper', { champs: { SENS: sens } }),
  salleMoities: () => bloc('salle_moities'),
};

/**
 * Le programme complet (JSON de Blockly) : le chapeau « Quand je lance » + les instructions.
 * Donne des identifiants stables (b1, b2…) aux blocs.
 */
export function programme(instructions, { x = 20, y = 20 } = {}) {
  const chapeau = { type: 'quand_lancer', x, y };
  const premier = chaine(instructions);
  if (premier) chapeau.next = { block: premier };
  let k = 0;
  (function numeroter(b) {
    if (!est(b)) return;
    b.id = `b${++k}`;
    for (const i of Object.values(b.inputs || {})) numeroter(i.block);
    if (b.next) numeroter(b.next.block);
  })(chapeau);
  return { blocks: { languageVersion: 0, blocks: [chapeau] } };
}
