# language: fr
# Livre « Qui suis-je ? » (rayon Atomes) : deviner un élément avec le moins d'indices possible.
# Code décrit : rayons/atomes/livres/qui-suis-je.js (indices, niveaux, hypothèse verrouillée, contradictions, score).
# L'élément à deviner est tiré au hasard : les étapes « le bon élément » / « un autre élément » lisent
# dans l'appli lequel est le bon, puis touchent vraiment la carte.
@navigateur
Fonctionnalité: Qui suis-je ? — devine l'élément avec le moins d'indices possible
  Je lis des indices, du plus difficile au plus facile. Moins j'en demande, plus je marque de points.
  Je n'ai droit qu'à une seule réponse par élément.

  Règle: Les indices arrivent un par un

    Scénario: Une manche commence avec un seul indice et six suspects
      Étant donné le livre des atomes « Qui suis-je ? » ouvert à la page « Devine qui je suis »
      Alors la liste « 📚 Les indices lus » montre 1 indice
      Et mon hypothèse propose 6 éléments
      Et l'appli de droite dit « Score : 0 · Record : 0 »
      Et le niveau « Facile » du quiz est choisi

    Scénario: Chaque indice demandé s'ajoute à la liste et aux raisons possibles
      Étant donné le livre des atomes « Qui suis-je ? » ouvert à la page « Devine qui je suis »
      Quand je touche « 💡 Un indice de plus »
      Et je touche « 💡 Un indice de plus »
      Alors la liste « 📚 Les indices lus » montre 3 indices
      Et les raisons de mon hypothèse reprennent les 3 indices lus

    Scénario: Le dernier indice donne presque le numéro
      Étant donné le livre des atomes « Qui suis-je ? » ouvert à la page « Devine qui je suis »
      Quand je demande tous les indices du quiz
      Alors le dernier indice lu dit « Mon numéro est entre »
      Et le bouton « 💡 Un indice de plus » du quiz est grisé

  Règle: Une seule réponse : moins j'ai lu d'indices, plus je marque

    Scénario: Trouvé au premier indice : le maximum de points
      Étant donné le livre des atomes « Qui suis-je ? » ouvert à la page « Devine qui je suis »
      Quand je choisis le bon élément du quiz
      Et je verrouille mon hypothèse
      Alors la comparaison du quiz dit « C'est bien » et « trouvé avec 1 indice : + » autant de points qu'il y avait d'indices
      Et le score du quiz a augmenté d'autant, et le record aussi
      Et le lien « Fiche : » de l'élément trouvé apparaît
      Et le bouton « 💡 Un indice de plus » du quiz est grisé
      Quand je touche « Élément suivant ▶ »
      Alors la liste « 📚 Les indices lus » montre 1 indice

    Scénario: Une mauvaise réponse explique pourquoi, sans donner de point
      Étant donné le livre des atomes « Qui suis-je ? » ouvert à la page « Devine qui je suis »
      Quand je choisis un autre élément que le bon dans le quiz
      Et je verrouille mon hypothèse
      Alors la comparaison du quiz nomme mon hypothèse et le bon élément
      Et elle montre l'indice qui ne collait pas, ou dit qu'il fallait un indice de plus
      Et l'appli de droite dit « Score : 0 · Record : 0 »

  Règle: Trois niveaux

    Scénario: Le niveau Expert tire parmi les 118 éléments
      Étant donné le livre des atomes « Qui suis-je ? » ouvert à la page « Devine qui je suis »
      Quand je touche « Expert »
      Alors le niveau « Expert » du quiz est choisi
      Et la liste « 📚 Les indices lus » montre 1 indice
