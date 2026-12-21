# language: fr
# Le « livre ouvert » : la double page commune à tous les livres du site.
# Code : livre.html, commun/livre.js (navigation, chapitres, petits points, adresse #pN, mots savants, bulle,
#        Agrandir), commun/progression.js (la dernière page lue), commun/zoom-image.js (toucher une photo).
# Exemples pris dans « Comment marche une BD » (12 pages, 5 chapitres), « Raconter en images » (un mot savant,
# un « Montre-moi ») et « Une expérience honnête » (une photo).

@navigateur
Fonctionnalité: Le livre ouvert, en double page
  À gauche je lis, page après page ; à droite j'essaie. Le livre retient où j'en suis.

  Règle: On tourne les pages avec les boutons, le clavier ou les chapitres

    Scénario: La première page
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, sans numéro de page
      Alors le livre ouvert a pour titre « Comment marche une BD »
      Et le numéro de page dit « Page 1 sur 12 »
      Et le bouton « ◀ Précédent » du livre est grisé
      Et le bouton pour continuer dit « Suivant ▶ »
      Et l'adresse du livre finit par « #p1 »
      Et les petits points montrent 12 pages, dont 0 déjà vue et celle où je suis

    Scénario: Suivant, puis Précédent
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, sans numéro de page
      Quand je tourne la page avec « Suivant ▶ »
      Alors le livre est à la page « Dans quel ordre lire ? »
      Et le numéro de page dit « Page 2 sur 12 »
      Et l'adresse du livre finit par « #p2 »
      Quand je reviens d'une page avec « ◀ Précédent »
      Alors le livre est à la page « Une planche, des cases »
      Et les petits points montrent 12 pages, dont 1 déjà vue et celle où je suis

    Scénario: Les flèches du clavier tournent aussi les pages
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, sans numéro de page
      Quand j'appuie sur la flèche droite du clavier
      Et j'appuie sur la flèche droite du clavier
      Alors le numéro de page dit « Page 3 sur 12 »
      Quand j'appuie sur la flèche gauche du clavier
      Alors le numéro de page dit « Page 2 sur 12 »

    Scénario: Un onglet de chapitre mène à la première page du chapitre
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, sans numéro de page
      Alors les onglets de chapitres sont : Les bases, Le temps, Les textes, La caméra, Le rythme
      Et le chapitre allumé en haut de la page est « Les bases »
      Quand je touche l'onglet de chapitre « La caméra »
      Alors le livre est à la page « Les plans : près ou loin ? »
      Et le chapitre allumé en haut de la page est « La caméra »
      Et le numéro de page dit « Page 8 sur 12 »

  Règle: Le livre retient où j'en suis

    Scénario: L'adresse « #p5 » ouvre directement la page 5
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, avec « #p5 » au bout
      Alors le livre est à la page « Les bulles »
      Et le numéro de page dit « Page 5 sur 12 »

    Scénario: Rouvert sans numéro de page, le livre reprend à la dernière page lue
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, sans numéro de page
      Quand je tourne 3 pages avec « Suivant ▶ »
      Et je rouvre le livre « Comment marche une BD » par son adresse, sans numéro de page
      Alors le livre est à la page « Le temps caché dans la gouttière »
      Et les petits points montrent 12 pages, dont 3 déjà vues et celle où je suis

    Scénario: À la dernière page, « Suivant » devient « Autre activité » et ramène à l'étagère
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, avec « #p12 » au bout
      Alors le bouton pour continuer dit « 📚 Autre activité »
      Et le bouton « 📚 Bibliothèque » du livre ramène au rayon « #creer »
      Quand je touche le bouton pour continuer « 📚 Autre activité »
      Alors je suis sur l'étagère, devant le rayon « Créer et raconter »

  Règle: Le texte de gauche et l'appli de droite se parlent

    Scénario: Un mot savant s'explique quand on le touche
      Étant donné le livre « Raconter en images » ouvert par son adresse, sans numéro de page
      Quand je touche le mot savant « storyboard »
      Alors une petite bulle explique : « Le brouillon dessiné d'une BD (ou d'un film) : des cases rapides pour préparer l'histoire avant de la dessiner au propre. En français : « scénarimage ». »
      Quand je touche ailleurs dans la page
      Alors la petite bulle du mot a disparu

    Scénario: Ce que l'appli a dit ne reste pas sur la page suivante
      Étant donné le livre « Raconter en images » ouvert par son adresse, sans numéro de page
      Quand je touche le bouton « Montre-moi quelle phrase va dans quelle case »
      Alors la bulle du livre dit « Chaque case porte le numéro de sa phrase. »
      Quand je tourne la page avec « Suivant ▶ »
      Alors la bulle du livre est vide

    Scénario: « Agrandir » donne toute la place à l'appli, et le texte revient quand je veux
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, sans numéro de page
      Alors la barre du livre propose « ⤢ Agrandir »
      Quand je touche le bouton « ⤢ Agrandir » de la barre du livre
      Alors la page de gauche est cachée
      Et la barre du livre propose « 📖 Remettre le texte »
      Quand je touche le bouton « 📖 Remettre le texte » de la barre du livre
      Alors la page de gauche est visible

  Règle: Toucher une photo l'ouvre en grand

    Scénario: La photo s'ouvre avec sa légende et son crédit, puis se referme
      Étant donné le livre « Une expérience honnête » ouvert par son adresse, à la page « En aveugle : le cheval qui savait compter »
      Quand je touche la photo « Un cheval entouré d'une foule »
      Alors la photo s'ouvre en grand, avec « Photo : Karl Krall, domaine public, Wikimedia Commons »
      Et la photo s'ouvre en grand, avec « Touche l'image pour la refermer »
      Quand je touche la grande photo
      Alors la grande photo est refermée
      Quand je touche la photo « Un cheval entouré d'une foule »
      Et j'appuie sur la touche Échap
      Alors la grande photo est refermée
