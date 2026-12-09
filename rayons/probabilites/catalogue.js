// Rayon Probabilités (jeux de dés). Un livre « bientot: true » apparaît grisé tant qu'il n'est pas écrit.
export default {
  id: 'probabilites',
  titre: 'Probabilités : les dés',
  couleur: 'var(--rayon-probabilites)',
  description: 'Un lancer est imprévisible… mais beaucoup de lancers, eux, sont prévisibles !',
  planches: [
    { titre: 'Jeux de dés', livres: [
      { id: 'somme-deux-des', titre: 'La somme de deux dés', couleur: '#b8432f', icone: '🎲', bientot: true },
      { id: 'au-moins', titre: 'Faire au moins…', couleur: '#c45a2a', bientot: true },
      { id: 'meilleur-de-deux', titre: 'Le meilleur de deux dés', couleur: '#a8372f', bientot: true },
      { id: 'attendre-le-6', titre: 'Combien de lancers pour un 6 ?', couleur: '#c0662f', bientot: true },
    ] },
    { titre: 'Les classiques', livres: [
      { id: 'classiques', titre: 'Le livre des classiques', couleur: '#8f2f2a', icone: '⭐', bientot: true },
      { id: 'non-transitifs', titre: 'Les dés qui tournent en rond', couleur: '#9a4a3a', bientot: true },
    ] },
    { titre: 'Atelier', livres: [
      { id: 'atelier-blocs', titre: 'Atelier à blocs des dés', couleur: '#6f2a20', gros: true, icone: '🧩', bientot: true },
    ] },
  ],
};
