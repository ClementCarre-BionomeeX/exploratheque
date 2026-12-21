# language: fr
# « Qui joue ? » : les joueurs de l'appareil.
# Code : commun/profils.js (window.Profils : la liste des joueurs, le joueur actif, le préfixe « joueur:<id>: »
#        ajouté en douce à tout ce que les livres gardent), commun/qui-joue.js (l'écran : choisir, ajouter, changer,
#        supprimer, sauver dans un fichier, ouvrir un joueur sauvé), commun/etagere.js (quand l'écran se montre).
# Pas de mot de passe, pas de compte : un prénom, un animal, une couleur. Tout reste sur l'appareil.

@navigateur
Fonctionnalité: Qui joue ?
  Plusieurs enfants partagent la même tablette : chacun a son joueur, avec ses livres lus,
  ses BD et ses carnets. On peut sauver un joueur dans un fichier pour le retrouver ailleurs.

  Règle: À la première visite, on demande qui joue

    Scénario: La première fois, « Joueur 1 » est déjà là, sans mot de passe
      Étant donné l'étagère de la bibliothèque ouverte pour la toute première fois
      Alors l'écran « Qui joue ? » est ouvert
      Et l'écran « Qui joue ? » dit « Touche ton nom. Chaque joueur a ses étoiles, ses BD et ses carnets à lui. »
      Et l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1
      Et l'écran « Qui joue ? » ne demande aucun mot de passe
      Et l'écran « Qui joue ? » dit « Les joueurs sont gardés sur cet appareil. »
      Quand dans « Qui joue ? », je touche le joueur « Joueur 1 »
      Alors l'écran « Qui joue ? » est fermé
      Et le bouton du joueur, en haut de la page, montre « Joueur 1 »

    Scénario: Avec un seul joueur, on ne redemande plus
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand j'ouvre le site dans un nouvel onglet
      Alors l'écran « Qui joue ? » est fermé

    Scénario: Avec deux joueurs, on redemande à chaque nouvelle visite
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Et je crée le joueur « Zoé » avec l'animal « 🐼 »
      Quand j'ouvre le site dans un nouvel onglet
      Alors l'écran « Qui joue ? » est ouvert
      Et l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1, 🐼 Zoé

  Règle: Un nouveau joueur, c'est un prénom, un animal et une couleur

    Scénario: Créer un joueur
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « Nouveau joueur »
      Alors l'écran « Qui joue ? » dit « Nouveau joueur »
      Et l'écran « Qui joue ? » dit « Ton animal »
      Et l'écran « Qui joue ? » dit « Ta couleur »
      Et l'écran « Qui joue ? » ne demande aucun mot de passe
      Quand dans « Qui joue ? », j'écris le nom « Zoé »
      Et dans « Qui joue ? », je choisis l'animal « 🐼 »
      Et dans « Qui joue ? », je touche « ✔ Créer »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1, 🐼 Zoé

    Scénario: Sans prénom, le joueur s'appelle « Joueur 2 »
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « Nouveau joueur »
      Et dans « Qui joue ? », je touche « ✔ Créer »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1, 🐼 Joueur 2

    Scénario: « Annuler » ne crée personne
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « Nouveau joueur »
      Et dans « Qui joue ? », j'écris le nom « Zoé »
      Et dans « Qui joue ? », je touche « Annuler »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1

  Règle: Chaque joueur a sa progression à lui

    Scénario: Le livre commencé par Joueur 1 n'est pas commencé pour Zoé
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je tire le livre « Comment marche une BD » de l'étagère
      Et je reviens à l'étagère par le bouton « 📚 Bibliothèque » du livre
      Alors le joueur « Joueur 1 » a 1 livre commencé sur son étagère
      Quand je crée le joueur « Zoé » avec l'animal « 🐼 »
      Et dans « Qui joue ? », je touche le joueur « Zoé »
      Alors le bouton du joueur, en haut de la page, montre « Zoé »
      Et le joueur « Zoé » a 0 livre commencé sur son étagère
      Quand je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche le joueur « Joueur 1 »
      Alors le joueur « Joueur 1 » a 1 livre commencé sur son étagère

    Scénario: Depuis un livre, je change de joueur et je reviens dans le même livre
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Et je crée le joueur « Zoé » avec l'animal « 🐼 »
      Et dans « Qui joue ? », je touche le joueur « Joueur 1 »
      Et le livre « Comment marche une BD » ouvert par son adresse, avec « #p5 » au bout
      Quand je touche le bouton du joueur, en haut de la page
      Alors l'écran « Qui joue ? » est ouvert
      Quand dans « Qui joue ? », je touche le joueur « Zoé »
      Alors je retrouve le livre « Comment marche une BD », et le bouton du joueur montre « Zoé »
      Et le livre est à la page « Les bulles »

    Scénario: Le bouton du joueur est aussi dans l'Atelier de chimie
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Et l'Atelier de chimie ouvert par son adresse
      Alors le bouton du joueur, en haut de la page, montre « Joueur 1 »

  Règle: « ⚙️ Gérer les joueurs » : changer, supprimer

    Scénario: Changer le nom et l'animal d'un joueur
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « ⚙️ Gérer les joueurs »
      Alors l'écran « Qui joue ? » dit « Touche ce que tu veux changer. »
      Quand sur la ligne du joueur « Joueur 1 », je touche « ✏️ Changer »
      Alors l'écran « Qui joue ? » dit « Changer le joueur »
      Quand dans « Qui joue ? », j'écris le nom « Capitaine Léo »
      Et dans « Qui joue ? », je choisis l'animal « 🦁 »
      Et dans « Qui joue ? », je touche « ✔ Garder »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦁 Capitaine Léo
      Et le bouton du joueur, en haut de la page, montre « Capitaine Léo »

    Scénario: On ne peut pas supprimer le dernier joueur
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « ⚙️ Gérer les joueurs »
      Alors la ligne du joueur « Joueur 1 » ne propose pas « 🗑️ Supprimer »

    Scénario: Supprimer un joueur demande confirmation, et « Non » ne supprime rien
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Et je crée le joueur « Zoé » avec l'animal « 🐼 »
      Quand dans « Qui joue ? », je touche « ⚙️ Gérer les joueurs »
      Et sur la ligne du joueur « Zoé », je touche « 🗑️ Supprimer »
      Alors l'écran « Qui joue ? » dit « Supprimer 🐼 Zoé ? »
      Et l'écran « Qui joue ? » dit « Ses étoiles, ses livres commencés, ses BD et ses carnets seront effacés de cet appareil. On ne pourra pas les retrouver (sauf si tu as « Sauvé » ce joueur dans un fichier). »
      Quand dans « Qui joue ? », je touche « Non, annuler »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1, 🐼 Zoé
      Quand sur la ligne du joueur « Zoé », je touche « 🗑️ Supprimer »
      Et dans « Qui joue ? », je touche « 🗑️ Oui, supprimer »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1

  Règle: Un joueur se sauve dans un fichier, et se rouvre depuis ce fichier

    Scénario: « 💾 Sauver » donne un fichier avec le joueur et sa progression, sans aucun secret
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je tire le livre « Comment marche une BD » de l'étagère
      Et je reviens à l'étagère par le bouton « 📚 Bibliothèque » du livre
      Et je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « ⚙️ Gérer les joueurs »
      Et je sauve le joueur « Joueur 1 » dans un fichier
      Alors je reçois le fichier de joueur « exploratheque-joueur-Joueur_1.json »
      Et ce fichier dit que c'est le joueur « Joueur 1 », avec l'animal « 🦊 »
      Et ce fichier contient sa progression dans le livre « Comment marche une BD »
      Et ce fichier ne contient ni mot de passe, ni clé de la famille

    Scénario: Un joueur sauvé se rouvre comme un nouveau joueur, avec sa progression
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je tire le livre « Comment marche une BD » de l'étagère
      Et je reviens à l'étagère par le bouton « 📚 Bibliothèque » du livre
      Et je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « ⚙️ Gérer les joueurs »
      Et je sauve le joueur « Joueur 1 » dans un fichier
      Et j'ouvre ce fichier avec « 📥 Ouvrir un joueur sauvé »
      Alors l'écran « Qui joue ? » dit « Ouvrir 🦊 Joueur 1 »
      Et l'écran « Qui joue ? » dit « En faire un nouveau joueur, ou mettre ces données à la place d'un joueur de cet appareil ? »
      Quand dans « Qui joue ? », je touche « ＋ Nouveau joueur »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1, 🦊 Joueur 1 (2)
      Quand dans « Qui joue ? », je touche « ✔ Fini »
      Et dans « Qui joue ? », je touche le joueur « Joueur 1 (2) »
      Alors le joueur « Joueur 1 (2) » a 1 livre commencé sur son étagère

    Scénario: Un joueur sauvé peut remplacer un joueur de l'appareil, après confirmation
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Et je crée le joueur « Zoé » avec l'animal « 🐼 »
      Quand dans « Qui joue ? », je touche « ⚙️ Gérer les joueurs »
      Et je sauve le joueur « Joueur 1 » dans un fichier
      Et j'ouvre ce fichier avec « 📥 Ouvrir un joueur sauvé »
      Et dans « Qui joue ? », je touche « 🐼 Zoé »
      Alors l'écran « Qui joue ? » dit « Remplacer 🐼 Zoé ? »
      Et l'écran « Qui joue ? » dit « Tout ce que Zoé a fait sur cet appareil sera remplacé par le fichier. »
      Quand dans « Qui joue ? », je touche « ✔ Oui, remplacer »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1, 🐼 Zoé

    Scénario: Un fichier qui n'est pas un joueur est refusé gentiment
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Quand je touche le bouton du joueur, en haut de la page
      Et dans « Qui joue ? », je touche « ⚙️ Gérer les joueurs »
      Et j'ouvre, avec « 📥 Ouvrir un joueur sauvé », un fichier qui n'est pas un joueur
      Alors l'écran « Qui joue ? » dit « Fichier non reconnu »
      Et l'écran « Qui joue ? » dit « Ce fichier n'est pas un joueur sauvé par L'Exploratheque. »
      Quand dans « Qui joue ? », je touche « D'accord »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1
