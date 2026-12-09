// Rayon Labyrinthes. Un livre « bientot: true » apparaît grisé tant qu'il n'est pas écrit.
export default {
  id: 'labyrinthes',
  titre: 'Labyrinthes',
  couleur: 'var(--rayon-labyrinthes)',
  description: 'Comment fabriquer un labyrinthe parfait, et pourquoi chaque méthode marche à coup sûr.',
  planches: [
    { titre: 'Pour commencer', livres: [
      { id: 'secret', titre: 'Le secret des labyrinthes parfaits', couleur: '#1f5e43', icone: '🗝️', bientot: true },
    ] },
    { titre: 'Les méthodes, de la plus simple à la plus difficile', livres: [
      { id: 'arbre-binaire', titre: 'L\'arbre binaire', couleur: '#3a8f5f', bientot: true },
      { id: 'sidewinder', titre: 'Le serpentin', couleur: '#4b9a6a', bientot: true },
      { id: 'aldous-broder', titre: 'La promenade au hasard', couleur: '#2f7d70', bientot: true },
      { id: 'backtracker', titre: 'Le fil d\'Ariane', couleur: '#2a6f5a', bientot: true },
      { id: 'chasse-et-tue', titre: 'Chasse et tue', couleur: '#5a8a3a', bientot: true },
      { id: 'prim', titre: 'La tache qui pousse', couleur: '#3d7a3d', bientot: true },
      { id: 'kruskal', titre: 'Les familles qui fusionnent', couleur: '#2f6a4f', bientot: true },
      { id: 'wilson', titre: 'Le promeneur qui efface ses boucles', couleur: '#46806a', bientot: true },
      { id: 'eller', titre: 'Ligne par ligne', couleur: '#5f7f3f', bientot: true },
      { id: 'division', titre: 'La division', couleur: '#3a6f80', bientot: true },
    ] },
    { titre: 'Labyrinthes bizarres', livres: [
      { id: 'automate', titre: 'Le labyrinthe qui pousse tout seul', couleur: '#7a6a2f', bientot: true },
      { id: 'hilbert', titre: 'La courbe de Hilbert', couleur: '#6a5a8a', bientot: true },
      { id: 'fractal', titre: 'Le labyrinthe fractal', couleur: '#5a4a7a', bientot: true },
      { id: 'tresse', titre: 'Le labyrinthe tressé', couleur: '#7a4a5a', bientot: true },
      { id: 'unicursal', titre: 'Le labyrinthe à un seul chemin', couleur: '#8a5a3a', bientot: true },
    ] },
    { titre: 'Ateliers', livres: [
      { id: 'atelier-libre', titre: 'Atelier libre', couleur: '#2b4f3f', gros: true, icone: '🛠️', bientot: true },
      { id: 'atelier-blocs', titre: 'Atelier à blocs', couleur: '#24483a', gros: true, icone: '🧩', bientot: true },
    ] },
  ],
};
