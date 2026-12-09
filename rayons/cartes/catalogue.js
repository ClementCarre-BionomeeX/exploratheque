// Rayon Probabilités avec des cartes. Un livre « bientot: true » apparaît grisé tant qu'il n'est pas écrit.
export default {
  id: 'cartes',
  titre: 'Probabilités : les cartes',
  couleur: 'var(--rayon-cartes)',
  description: 'Un jeu de 52 cartes pour apprendre à compter les chances… et déjouer les pièges du hasard.',
  planches: [
    { titre: 'Compter les chances', livres: [
      { id: 'compter', titre: 'Compter les chances', couleur: '#6b3fa0', icone: '🃏', bientot: true },
      { id: 'et-ou-sauf', titre: 'Et, ou, sauf', couleur: '#7d4fb3', bientot: true },
      { id: 'je-sais-deja', titre: 'Je sais déjà quelque chose', couleur: '#5a3590', bientot: true },
      { id: 'deux-cartes', titre: 'Deux cartes de suite', couleur: '#8a5ab8', bientot: true },
      { id: 'combien-de-facons', titre: 'Combien de façons ?', couleur: '#4f2f80', bientot: true },
      { id: 'jeu-juste', titre: 'Est-ce un jeu juste ?', couleur: '#6a4a9a', bientot: true },
      { id: 'pieges', titre: 'Les pièges du hasard', couleur: '#3f2570', icone: '🪤', bientot: true },
    ] },
  ],
};
