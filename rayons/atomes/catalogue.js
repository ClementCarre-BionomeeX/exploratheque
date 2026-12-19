// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Atomes. Un livre « bientot: true » apparaît grisé tant qu'il n'est pas écrit.
export default {
  id: 'atomes',
  titre: 'Atomes',
  couleur: 'var(--rayon-atomes)',
  description: 'Les briques de tout ce qui existe : les assembler, et faire connaissance avec chacune.',
  planches: [
    { titre: 'Les atomes', livres: [
      { id: 'atome', titre: 'C\'est quoi, un atome ?', couleur: '#3566a8', icone: '⚛️', resume: 'Du grain de sable au noyau : protons, neutrons, électrons en couches, et les atomes qui se tiennent la main.' },
      { id: 'atelier-chimie', titre: 'L\'atelier de chimie', couleur: '#2a6fb0', gros: true, icone: '⚗️', url: 'gros-livres/atelier-chimie/', resume: 'Assembler des atomes comme des Lego, construire des molécules, des cristaux…' },
      { id: 'tableau', titre: 'Le tableau des 118 éléments', couleur: '#1f5a94', gros: true, icone: '🧪', resume: 'Pourquoi le tableau a cette forme, le colorier propriété par propriété, et une fiche pour chacun des 118 éléments.' },
      { id: 'duel', titre: 'Le duel des éléments', couleur: '#3a7fc0', resume: 'Un jeu de cartes : quel élément fond le plus chaud, pèse le plus lourd… Cartes à imprimer.' },
      { id: 'qui-suis-je', titre: 'Qui suis-je ?', couleur: '#2a5f90', resume: 'Devine l\'élément caché à partir d\'indices.' },
    ] },
    { titre: '🏺 Avant les atomes', livres: [
      { id: 'materiaux-anciens', titre: 'Les matériaux des Anciens', couleur: '#c0782e', icone: '🏺', resume: 'Bronze, chaux, alun, verre : ce qu\'on fabriquait avant de connaître les éléments, et pourquoi l\'aluminium a été plus cher que l\'or.' },
    ] },
    { titre: '🌈 La lumière', livres: [
      { id: 'lumiere-couleurs', titre: 'La lumière et les couleurs', couleur: '#7a4fb0', icone: '🌈', resume: 'Le prisme de Newton, l\'arc-en-ciel, le ciel bleu, pourquoi une fraise est rouge, les écrans et les peintures, les photons, les LED et les papillons bleus.' },
    ] },
  ],
};
