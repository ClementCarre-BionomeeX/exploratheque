# language: fr
# « 💾 Mes projets » : la galerie, vue par ses boutons, et les projets de deux joueurs sur le même appareil.
# (La première ouverture avec sa copie de sécurité 🔒, les exemples, renommer / dupliquer / jeter sont dans
#  specs/ateliers/mes-projets.feature, avec l'atelier à blocs des labyrinthes.)
# Code : commun/projets.js (creerProjets, la galerie, boutonProjets), commun/profils.js (chaque joueur a son
#        propre stockage), commun/qui-joue.js (changer de joueur depuis un livre, puis y revenir).
# Choix de Clément : des emplacements DANS l'appli, comme Scratch, jamais des fichiers de l'appareil.
# Exemple : la fabrique de fiches du livre « Fabrique ton personnage ».

@navigateur
Fonctionnalité: Mes projets, pour chaque joueur
  Dans un atelier, mes projets sont rangés dans l'appli, dans mon joueur.
  Mon frère ou ma sœur, sur le même appareil, ne voit que les siens.

  Contexte:
    Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »

  Règle: La galerie dit toujours sur quel projet je travaille

    Scénario: Le projet ouvert s'enregistre tout seul
      Étant donné le livre « Fabrique ton personnage » ouvert par son adresse, sans numéro de page
      Alors le bouton 💾 dit « Mon projet »
      Quand j'ouvre la galerie 💾
      Alors la galerie 💾 dit « Tu travailles sur « Mon projet ». Il s'enregistre tout seul. »
      Et la galerie 💾 dit « Les projets restent sur cet appareil, dans ton joueur »
      Et la galerie 💾 montre ces projets : Mon projet
      Et dans la galerie 💾, le projet « Mon projet » est marqué « ✏️ ouvert en ce moment »

    Scénario: « Enregistrer sous… » fait un nouveau projet, qui devient le projet ouvert
      Étant donné le livre « Fabrique ton personnage » ouvert par son adresse, sans numéro de page
      Quand j'ouvre la galerie 💾
      Et dans la galerie 💾, je touche « 📄 Enregistrer sous… » et je nomme le projet « Ma copie »
      Alors le bouton 💾 dit « Ma copie »
      Et la galerie 💾 montre ces projets : Ma copie, Mon projet
      Et dans la galerie 💾, le projet « Ma copie » est marqué « ✏️ ouvert en ce moment »
      Quand dans la galerie 💾, je touche « 💾 Enregistrer »
      Alors la galerie 💾 dit « Tu travailles sur « Ma copie ». Il s'enregistre tout seul. ✓ Enregistré ! »

    Scénario: Je verrouille un projet moi-même : il porte le cadenas
      Étant donné le livre « Fabrique ton personnage » ouvert par son adresse, sans numéro de page
      Quand j'ouvre la galerie 💾
      Et dans la galerie 💾, sur le projet « Mon projet », je touche « 🔒 Verrouiller »
      Alors la galerie 💾 montre ces projets : 🔒 Mon projet
      Et la galerie 💾 dit « 🔒 = verrouillé : il s'ouvre en copie et ne change jamais. »

  Règle: Chaque joueur a ses projets à lui

    Scénario: Les projets de Joueur 1 ne sont pas ceux de Zoé
      Étant donné je crée le joueur « Zoé » avec l'animal « 🐼 »
      Et dans « Qui joue ? », je touche le joueur « Joueur 1 »
      Et le livre « Fabrique ton personnage » ouvert par son adresse, sans numéro de page
      Quand j'ouvre la galerie 💾
      Et dans la galerie 💾, je touche « 📄 Enregistrer sous… » et je nomme le projet « Le chevalier de Joueur 1 »
      Et je ferme la galerie 💾
      Et je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche le joueur « Zoé »
      Alors je retrouve le livre « Fabrique ton personnage », et le bouton du joueur montre « Zoé »
      Et le bouton 💾 dit « Mon projet »
      Quand j'ouvre la galerie 💾
      Alors la galerie 💾 montre ces projets : Mon projet
      Quand je ferme la galerie 💾
      Et je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche le joueur « Joueur 1 »
      Alors je retrouve le livre « Fabrique ton personnage », et le bouton du joueur montre « Joueur 1 »
      Et le bouton 💾 dit « Le chevalier de Joueur 1 »
      Quand j'ouvre la galerie 💾
      Alors la galerie 💾 montre ces projets : Le chevalier de Joueur 1, Mon projet
