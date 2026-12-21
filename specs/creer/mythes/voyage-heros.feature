# language: fr
# Rayon « Créer et raconter », planche « 📜 Mythes, légendes et genres » — livre « Le voyage du héros ».
# Code : rayons/creer/livres/voyage-heros.js (les 8 étapes avec Thésée et Plume, les archétypes, « qui est qui »,
#        mon voyage → BD), rayons/creer/mythes/commun.js.

@navigateur
Fonctionnalité: Le voyage du héros — huit étapes et huit rôles
  Du monde ordinaire au retour : le même chemin se retrouve dans le mythe de Thésée et dans l'histoire de Plume.
  Les personnages y jouent des rôles (les archétypes) : héros, mentor, gardien du seuil, ombre…

  Règle: Le voyage en 8 étapes, avec deux histoires

    Contexte:
      Étant donné le livre du rayon Créer « Le voyage du héros » ouvert à la page « Le voyage en 8 étapes »

    Scénario: Chaque étape s'explique, avec l'exemple de Thésée
      Quand je touche la carte « La grande épreuve » de l'appli
      Alors dans l'appli, je lis « Le moment le plus difficile : tout se joue. »
      Et dans l'appli, je lis « Au centre du labyrinthe, il affronte le Minotaure. »

    Scénario: Les mêmes étapes avec Plume
      Quand je touche la carte « Plume (histoire inventée) » de l'appli
      Alors dans l'appli, je lis « Plume la lapine vit dans un terrier tranquille, au bord de la forêt. »

  Règle: Les archétypes

    Scénario: L'ombre
      Étant donné le livre du rayon Créer « Le voyage du héros » ouvert à la page « Les archétypes »
      Quand je touche la carte « L'ombre » de l'appli
      Alors dans l'appli, je lis « Le côté sombre : souvent le grand adversaire. »

  Règle: Qui est qui chez Plume ? Une seule réponse par personnage

    Contexte:
      Étant donné le livre du rayon Créer « Le voyage du héros » ouvert à la page « Qui est qui chez Plume ? »

    Scénario: Un rôle donné à un personnage est comparé à celui que verrait Vogler
      Quand je donne le rôle « 🦸 » à « Zaza la mouette »
      Alors à côté de « Zaza la mouette », je lis « 🤔 Ton hypothèse : 🦸 héros. Vogler y verrait plutôt 🧙 mentor. »
      Quand je donne le rôle « 🦸 » à « Plume »
      Alors à côté de « Plume », je lis « 👍 🦸 héros : ton hypothèse tient. »

    Scénario: Un personnage peut jouer plusieurs rôles
      Quand je donne le rôle « 🃏 » à « Grignot, qui vole le sac puis devient ami »
      Alors à côté de « Grignot », je lis « 👍 🃏 filou : ton hypothèse tient. »

    Scénario: Quand les sept personnages ont leur rôle, le livre fait le compte
      Quand je donne le rôle « 🦸 » aux 7 personnages
      Alors la bulle dit « 1 rôle sur 7 comme Vogler. »
      Et la bulle dit « Un même personnage peut jouer plusieurs rôles. »

  Règle: Mon voyage du héros devient une BD

    Scénario: Huit étapes à écrire, puis l'atelier
      Étant donné le livre du rayon Créer « Le voyage du héros » ouvert à la page « Ton voyage du héros »
      Quand j'écris « Mina vit dans une cabane au bord du lac. » dans le champ « On découvre le héros dans sa vie de tous les jours. »
      Et je touche le bouton « 🎨 En faire une BD dans l'atelier » qui ouvre l'atelier
      Alors l'atelier de bande dessinée s'ouvre sur une BD de 8 cases qui raconte « Mina vit dans une cabane au bord du lac. »
