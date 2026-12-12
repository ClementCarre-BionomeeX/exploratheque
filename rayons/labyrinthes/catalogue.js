// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Labyrinthes. Un livre « bientot: true » apparaît grisé tant qu'il n'est pas écrit.
export default {
  id: 'labyrinthes',
  titre: 'Labyrinthes',
  couleur: 'var(--rayon-labyrinthes)',
  description: 'Comment fabriquer un labyrinthe parfait, et pourquoi chaque méthode marche à coup sûr.',
  planches: [
    { titre: 'Pour commencer', livres: [
      { id: 'secret', titre: 'Le secret des labyrinthes parfaits', couleur: '#1f5e43', icone: '🗝️' },
    ] },
    { titre: 'Les méthodes, de la plus simple à la plus difficile', livres: [
      { id: 'arbre-binaire', titre: 'L\'arbre binaire', couleur: '#3a8f5f' },
      { id: 'sidewinder', titre: 'Le serpentin', couleur: '#4b9a6a' },
      { id: 'aldous-broder', titre: 'La promenade au hasard', couleur: '#2f7d70' },
      { id: 'backtracker', titre: 'Le fil d\'Ariane', couleur: '#2a6f5a' },
      { id: 'chasse-et-tue', titre: 'Chasse et tue', couleur: '#5a8a3a' },
      { id: 'prim', titre: 'La tache qui pousse', couleur: '#3d7a3d' },
      { id: 'kruskal', titre: 'Les familles qui fusionnent', couleur: '#2f6a4f' },
      { id: 'wilson', titre: 'Le promeneur qui efface ses boucles', couleur: '#46806a' },
      { id: 'eller', titre: 'Ligne par ligne', couleur: '#5f7f3f' },
      { id: 'division', titre: 'La division', couleur: '#3a6f80' },
    ] },
    { titre: 'Labyrinthes bizarres', livres: [
      { id: 'automate', titre: 'Le labyrinthe qui pousse tout seul', couleur: '#7a6a2f' },
      { id: 'hilbert', titre: 'La courbe de Hilbert', couleur: '#6a5a8a' },
      { id: 'fractal', titre: 'Le labyrinthe fractal', couleur: '#5a4a7a' },
      { id: 'tresse', titre: 'Le labyrinthe tressé', couleur: '#7a4a5a' },
      { id: 'unicursal', titre: 'Le labyrinthe à un seul chemin', couleur: '#8a5a3a' },
    ] },
    { titre: 'Sortir du labyrinthe', livres: [
      { id: 'un-seul-chemin', titre: 'Un seul chemin', couleur: '#2f5f7a', icone: '🧀' },
      { id: 'main-sur-le-mur', titre: 'La main sur le mur', couleur: '#3a6a8a' },
      { id: 'tremaux', titre: 'La craie de Trémaux', couleur: '#44607f' },
      { id: 'culs-de-sac', titre: 'Boucher les culs-de-sac', couleur: '#4f6a6f' },
      { id: 'profondeur-largeur', titre: 'Le fil et l\'onde', couleur: '#2f6f8f' },
      { id: 'a-etoile', titre: 'A*, l\'onde avec une boussole', couleur: '#5a5a8f' },
      { id: 'course', titre: 'La course des chercheurs', couleur: '#3f4f7a', gros: true, icone: '🏁' },
    ] },
    { titre: 'Ateliers', livres: [
      { id: 'atelier-libre', titre: 'Atelier libre', couleur: '#2b4f3f', gros: true, icone: '🛠️' },
      { id: 'atelier-blocs', titre: 'Atelier à blocs', couleur: '#24483a', gros: true, icone: '🧩' },
    ] },
  ],
};
