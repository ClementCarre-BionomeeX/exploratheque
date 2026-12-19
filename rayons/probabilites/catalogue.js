// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Probabilités (jeux de dés). Un livre « bientot: true » apparaît grisé tant qu'il n'est pas écrit.
export default {
  id: 'probabilites',
  titre: 'Probabilités : les dés',
  couleur: 'var(--rayon-probabilites)',
  description: 'Un lancer est imprévisible… mais beaucoup de lancers, eux, sont prévisibles !',
  planches: [
    { titre: 'Pour commencer', livres: [
      { id: 'fractions', titre: 'Fractions et pourcentages', couleur: '#d0702f', icone: '🍕', resume: '« 1 chance sur 6 », 2/12 = 1/6, quel pari est meilleur, et « 25 % » sur une grille de 100 cases.' },
    ] },
    { titre: 'Jeux de dés', livres: [
      { id: 'somme-deux-des', titre: 'La somme de deux dés', couleur: '#b8432f', icone: '🎲', resume: 'Deux dés, 36 cases : pourquoi le 7 sort plus que le 2 ou le 12.' },
      { id: 'au-moins', titre: 'Faire au moins…', couleur: '#c45a2a', resume: 'La chance de faire au moins un nombre, avec un ou deux dés.' },
      { id: 'meilleur-de-deux', titre: 'Le meilleur de deux dés', couleur: '#a8372f', resume: 'Garder le meilleur (ou le pire) de deux dés : avantage et désavantage.' },
      { id: 'attendre-le-6', titre: 'Combien de lancers pour un 6 ?', couleur: '#c0662f', resume: 'On lance jusqu\'au 6 : imprévisible une fois, mais 6 lancers en moyenne.' },
    ] },
    { titre: 'Les classiques', livres: [
      { id: 'classiques', titre: 'Le livre des classiques', couleur: '#8f2f2a', icone: '⭐', resume: 'D20 contre 3D6, 4D6 sans le plus petit, le D100, 2D3… comparés.' },
      { id: 'non-transitifs', titre: 'Les dés qui tournent en rond', couleur: '#9a4a3a', resume: 'Trois dés où chacun est battu par un autre, comme pierre-feuille-ciseaux.' },
    ] },
    { titre: 'Les dés eux-mêmes', livres: [
      { id: 'forme-des', titre: 'La forme des dés', couleur: '#7a3b52', icone: '🔷', resume: 'Pourquoi un dé est juste, les 5 solides de Platon (et pas un de plus), le D10, le D30 et les dés longs à 3, 5 ou 7 faces.' },
    ] },
    { titre: 'Atelier', livres: [
      { id: 'atelier-blocs', titre: 'Atelier à blocs des dés', couleur: '#6f2a20', gros: true, icone: '🧩', resume: 'Fabrique tes règles de dés avec des blocs : chances exactes, simulation, duels et défis.' },
    ] },
  ],
};
