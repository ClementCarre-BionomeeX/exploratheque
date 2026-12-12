// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Villes : relier des villes sur une carte (les premiers pas vers les graphes).
export default {
  id: 'villes',
  titre: 'Villes et réseaux',
  couleur: 'var(--rayon-villes)',
  description: 'Relier des villes avec le moins de fil, trouver le chemin le plus court, faire le grand tour… et retrouver les méthodes des labyrinthes.',
  planches: [
    { titre: 'Relier', livres: [
      { id: 'relier', titre: 'Relier toutes les villes', couleur: '#b0702a', icone: '🏘️' },
      { id: 'moins-de-fil', titre: 'Le moins de fil possible', couleur: '#9a5f22' },
      { id: 'panne', titre: 'Le réseau qui résiste à une panne', couleur: '#8a4f2a', icone: '⚡' },
    ] },
    { titre: 'Les chemins', livres: [
      { id: 'chemin-court', titre: 'Le chemin le plus court', couleur: '#a0662f' },
      { id: 'grand-tour', titre: 'Le grand tour', couleur: '#7f5426' },
    ] },
    { titre: 'Défis de géomètre', livres: [
      { id: 'carrefour', titre: 'Le carrefour qui raccourcit', couleur: '#b35a3a' },
      { id: 'sans-lever', titre: 'Tracer sans lever le crayon', couleur: '#8f6a2a' },
    ] },
    { titre: 'Atelier', livres: [
      { id: 'atelier', titre: 'Atelier des villes', couleur: '#6e4a22', gros: true, icone: '🛠️' },
    ] },
  ],
};
