// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Les recettes de dés classiques (objets simples, sans fonction)
// =====================================================================
//  Chaque recette = { id, nom, des, regle, texte }
//    des   : tableau de dés (6 = D6, [2,2,4,4,9,9] = dé spécial)
//    regle : nom d'une règle du moteur (voir REGLES dans des.js)
//  Le moteur les calcule avec calculerRecette(recette).
//  L'atelier à blocs pourra ouvrir n'importe laquelle : ce sont de simples données.
//
//  Les « duels » du livre des classiques regroupent plusieurs recettes à comparer.
// =====================================================================

const n = (k, faces) => Array(k).fill(faces);

export const RECETTES = {
  d20: { id: 'd20', nom: '1D20', des: [20], regle: 'somme', texte: 'un seul dé à 20 faces' },
  '3d6': { id: '3d6', nom: '3D6', des: n(3, 6), regle: 'somme', texte: 'trois dés à 6 faces additionnés' },
  d18: { id: 'd18', nom: '1D18', des: [18], regle: 'somme', texte: 'un seul dé à 18 faces' },
  '2d9': { id: '2d9', nom: '2D9', des: n(2, 9), regle: 'somme', texte: 'deux dés à 9 faces additionnés' },
  '6d3': { id: '6d3', nom: '6D3', des: n(6, 3), regle: 'somme', texte: 'six dés à 3 faces additionnés' },
  '4d6-1': { id: '4d6-1', nom: '4D6 sans le plus petit', des: n(4, 6), regle: 'sommeSansPlusPetit', texte: 'quatre D6, on enlève le plus petit et on additionne les trois autres' },
  avantage: { id: 'avantage', nom: 'Avantage', des: n(2, 20), regle: 'plusGrand', texte: 'deux D20, on garde le plus grand' },
  desavantage: { id: 'desavantage', nom: 'Désavantage', des: n(2, 20), regle: 'plusPetit', texte: 'deux D20, on garde le plus petit' },
  d100: { id: 'd100', nom: '2D10 en D100', des: n(2, 10), regle: 'centaine', texte: 'un D10 pour les dizaines, un D10 pour les unités (00 = 100)' },
  '10d10': { id: '10d10', nom: '10D10', des: n(10, 10), regle: 'somme', texte: 'dix D10 additionnés' },
  d6: { id: 'd6', nom: '1D6', des: [6], regle: 'somme', texte: 'un seul dé à 6 faces' },
  '2d3': { id: '2d3', nom: '2D3', des: n(2, 3), regle: 'somme', texte: 'deux dés à 3 faces additionnés' },
};

export const DUELS = [
  { id: 'd20-3d6', titre: 'D20 contre 3D6', recettes: ['d20', '3d6'] },
  { id: 'cloches', titre: '1D18, 2D9, 3D6, 6D3', recettes: ['d18', '2d9', '3d6', '6d3'] },
  { id: '4d6', titre: '4D6 sans le plus petit contre 3D6', recettes: ['4d6-1', '3d6'] },
  { id: 'avantage', titre: 'Avantage et désavantage', recettes: ['d20', 'avantage', 'desavantage'] },
  { id: 'd100', titre: '2D10 en D100 contre 10D10', recettes: ['d100', '10d10'] },
  { id: 'd6-2d3', titre: 'D6 contre 2D3', recettes: ['d6', '2d3'] },
];
