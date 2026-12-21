// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon ⚡ L'énergie : ce qui permet de changer les choses, le joule et le watt, les pertes, d'où vient notre énergie,
// puis les lois de la chaleur (thermodynamique) : rien ne se perd, l'entropie, le moteur de Carnot, la vie, le zéro absolu.
export default {
  id: 'energie',
  titre: 'L\'énergie',
  couleur: 'var(--rayon-energie)',
  description: 'Ce qui fait bouger, chauffer, briller et pousser : les joules et les watts, les chaînes de transformations, les pertes, nos sources d\'énergie… puis les lois de la chaleur et l\'entropie.',
  planches: [
    { titre: '⚡ L\'énergie', livres: [
      { id: 'c-est-quoi', titre: 'C\'est quoi, l\'énergie ?', couleur: '#c4621a', icone: '⚡' },
      { id: 'transformations', titre: 'Rien ne se perd, tout se transforme', couleur: '#b5561a' },
      { id: 'joule', titre: 'Le joule', couleur: '#a84d18', bientot: true },
      { id: 'puissance', titre: 'Énergie et puissance', couleur: '#9a4515', bientot: true },
      { id: 'rendement', titre: 'Où va l\'énergie perdue ?', couleur: '#8c3e14', bientot: true },
      { id: 'sources', titre: 'D\'où vient notre énergie ?', couleur: '#7e3812', bientot: true },
      { id: 'machine', titre: 'La machine à énergie', couleur: '#6f3010', gros: true, icone: '🔧', bientot: true },
    ] },
    { titre: '🔥 Les lois de la chaleur (thermodynamique)', livres: [
      { id: 'entropie', titre: 'Du chaud vers le froid : l\'entropie', couleur: '#a8321e', icone: '🔥', bientot: true },
      { id: 'qualite', titre: 'L\'énergie de bonne qualité', couleur: '#962c1b', bientot: true },
      { id: 'moteur-thermique', titre: 'Le moteur à chaleur de Carnot', couleur: '#842718', bientot: true },
      { id: 'vie-entropie', titre: 'La vie et la flèche du temps', couleur: '#722215', bientot: true },
      { id: 'zero-absolu', titre: 'Le zéro absolu', couleur: '#3a4f7a', icone: '❄️', bientot: true },
    ] },
  ],
};
