# language: fr
# Rayon Le vivant — « De la spore au calmar géant » (livre « vivant/zoom-tailles »).
# Code : rayons/vivant/livres/zoom-tailles.js (le zoom par pas de ×10, les barres à l'échelle, les deux hypothèses),
#        rayons/vivant/donnees/especes.json et reperes.json (les tailles), commun/lire-graphique.js.

@navigateur
Fonctionnalité: Le zoom des tailles, de 10 micromètres à 10 kilomètres
  Tous les êtres des fiches sont dessinés à la même échelle. Chaque appui sur ➕ ou ➖ rend tout dix fois plus
  grand ou dix fois plus petit.

  Règle: Chaque appui change l'échelle d'un facteur 10

    Scénario: Zoomer et dézoomer
      Étant donné le livre « De la spore au calmar géant » ouvert à la page « Un zoom pas comme les autres »
      Alors je lis « Toute la largeur = 100 µm » dans l'appli
      Quand je touche le bouton « ➖ ×10 » de l'appli
      Alors je lis « Toute la largeur = 1 mm » dans l'appli
      Quand je touche 2 fois le bouton « ➕ ÷10 » de l'appli
      Alors je lis « Toute la largeur = 10 µm » dans l'appli
      Quand je touche le bouton « ➕ ÷10 » de l'appli
      Alors je lis « Toute la largeur = 10 µm » dans l'appli

    Scénario: « Montre-moi cette échelle » règle le zoom de la page
      Étant donné le livre « De la spore au calmar géant » ouvert à la page « Les géants de la mer »
      Quand je touche le bouton « Montre-moi cette échelle » de la page de gauche
      Alors je lis « Toute la largeur = 100 m » dans l'appli
      Et je lis « Calmar géant · 13 m » dans l'appli

    Scénario: Toucher une barre écrit la taille en phrase
      Étant donné le livre « De la spore au calmar géant » ouvert à la page « Les géants de la mer »
      Alors l'aide « 📖 Comment lire le zoom des tailles » est déjà dépliée et explique en 5 points, dont « Chaque objet est une barre couchée »
      Quand je touche dans l'appli l'élément lisible « Calmar géant »
      Alors la phrase de lecture dit « Calmar géant : 13 m »

  Règle: Les deux questions du livre demandent une hypothèse avant la réponse

    Scénario: Le plus grand être vivant des fiches n'est ni la baleine ni le séquoia
      Étant donné le livre « De la spore au calmar géant » ouvert à la page « Bonus : le plus grand être vivant ? »
      Alors je ne lis pas « Ce n'est ni une baleine ni un arbre » dans la page de gauche
      Quand je choisis la carte « La baleine bleue » de mon hypothèse
      Et je choisis la raison « Dans l'eau, on peut devenir énorme »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le record : Un champignon : l'armillaire. »
      Et la comparaison de mon hypothèse dit « Sa colonie couvre 9,1 km², autant qu'un carré d'environ 3,02 km de côté : bien plus que le séquoia (116 m). »
      Et la règle rappelée sous la comparaison dit « C'est vrai pour les animaux : la baleine bleue est le plus grand animal. Mais un arbre, et surtout un champignon, n'ont pas à se déplacer. »
      Et je lis « Ce n'est ni une baleine ni un arbre » dans la page de gauche

    Scénario: Des spores en file : l'ordre de grandeur compte plus que le nombre exact
      Étant donné le livre « De la spore au calmar géant » ouvert à la page « Défi : des spores en file »
      Quand j'écris « 1 million » comme hypothèse
      Et je choisis la raison « Je divise la taille du calmar par celle d'une spore »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 million de spores. Le résultat : 1,3 million de spores. Tu étais très proche. »
      Et je lis « On divise : 13 m ÷ 10 µm = 1 300 000 spores ! » dans la page de gauche

    Scénario: Très loin du compte : on compte les zéros d'écart
      Étant donné le livre « De la spore au calmar géant » ouvert à la page « Défi : des spores en file »
      Quand j'écris « 1000 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat est 1 000 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « il y en a 3 de plus »
