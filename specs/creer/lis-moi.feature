# language: fr
# Rayon « Créer et raconter » — « 🔊 Lis-moi » : la tablette lit la page de gauche à voix haute.
# Code : rayons/creer/lire.js (ajouterBoutonLire, lireTexte : la synthèse vocale du navigateur, en français).
# La voix elle-même ne s'entend pas dans un test : on écoute ce que le livre DEMANDE au navigateur de lire.

@navigateur
Fonctionnalité: « 🔊 Lis-moi », la lecture à voix haute
  Dans les livres du rayon « Créer et raconter », un bouton lit le texte de la page pour les enfants
  qui lisent encore lentement. Rien ne part sur Internet : c'est le navigateur qui parle.

  Règle: Le livre demande au navigateur de lire la page de gauche

    Scénario: Le bouton lit le texte de la page, sans les émojis ni les boutons
      Étant donné le livre « Raconter en images » ouvert à la page « D'une histoire écrite à des cases »
      Et j'écoute ce que le livre demande au navigateur de lire à voix haute
      Alors le bouton de lecture dit « 🔊 Lis-moi »
      Quand je touche le bouton de lecture « 🔊 Lis-moi »
      Alors le navigateur reçoit à lire, en français, un texte qui commence par « D'une histoire écrite à des cases »
      Et le texte à lire dit aussi « Tu as une histoire dans la tête, ou écrite en phrases. Pour en faire une BD, il faut la découper en cases. »
      Et le texte à lire dit aussi « D'une histoire écrite à des cases. Tu as une histoire »
      Et le texte à lire ne contient ni émoji, ni le nom des boutons « Montre-moi quelle phrase va dans quelle case »
      Et le bouton de lecture dit « ⏹ Arrêter »

    Scénario: Un deuxième appui arrête la lecture
      Étant donné le livre « Raconter en images » ouvert à la page « D'une histoire écrite à des cases »
      Et j'écoute ce que le livre demande au navigateur de lire à voix haute
      Quand je touche le bouton de lecture « 🔊 Lis-moi »
      Et je touche le bouton de lecture « ⏹ Arrêter »
      Alors le navigateur a reçu l'ordre de se taire
      Et le bouton de lecture dit « 🔊 Lis-moi »

    Scénario: Chaque page d'un livre du rayon a son bouton
      Étant donné le livre « Comment marche une BD » ouvert à la page « Les bulles »
      Alors le bouton de lecture dit « 🔊 Lis-moi »
      Quand je tourne les pages jusqu'à « Petit dictionnaire de la BD »
      Alors le bouton de lecture dit « 🔊 Lis-moi »
