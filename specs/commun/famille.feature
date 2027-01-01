# language: fr
# « 👪 Réglages de la famille » : brancher l'appareil sur le dossier privé de la famille. Ici, seulement ce qui
# marche SANS réseau et sans clé : la question pour les parents, l'écran d'explication, le refus d'une fausse clé.
# Code : commun/famille.js (l'écran), commun/synchro.js (connecter : la forme de la clé est vérifiée AVANT tout
#        appel ; branche() ; rien ne part tant qu'aucune clé n'est gardée), commun/profils.js (marqueSynchro).
# Pendant ces scénarios, tout appel qui sortirait du site est surveillé et coupé : il ne doit y en avoir aucun.
# La synchronisation elle-même (lire et écrire le dossier sur GitHub) n'est pas décrite ici : voir COUVERTURE.md.

@navigateur
Fonctionnalité: Réglages de la famille, sans réseau
  Sans clé, tout reste sur l'appareil. Les réglages sont derrière une petite question pour les parents,
  pour que les enfants ne s'y perdent pas.

  Contexte:
    Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
    Et je touche le bouton du joueur, en haut de la page
    Et dans « Qui joue ? », je touche « 👪 Réglages de la famille »

  Règle: Sans clé de la famille, rien ne quitte l'appareil

    Scénario: Une multiplication garde la porte
      Alors l'écran « Qui joue ? » dit « Pour les parents : combien font »
      Quand je réponds faux à la question pour les parents
      Alors l'écran « Qui joue ? » dit « Ce n'est pas ça. Demande à un parent ! »
      Et l'écran « Qui joue ? » ne dit pas « Coller la clé ici »

    Scénario: « Annuler » revient à la liste des joueurs
      Quand dans « Qui joue ? », je touche « Annuler »
      Alors l'écran « Qui joue ? » propose ces joueurs : 🦊 Joueur 1

    Scénario: La bonne réponse ouvre l'explication en trois étapes
      Quand je réponds juste à la question pour les parents
      Alors l'écran « Qui joue ? » dit « Un dossier privé sur GitHub garde les joueurs de la famille ; chaque appareil branché s'y retrouve. »
      Et l'écran « Qui joue ? » dit « Le dossier privé (c'est celui des livres dont tu es le héros : livre-hero-sauvegardes). »
      Et l'écran « Qui joue ? » dit « La clé : ouvrir GitHub pour créer la clé ↗ »
      Et l'écran « Qui joue ? » dit « Coller la clé ici »
      Et l'écran « Qui joue ? » dit « La clé reste dans ce navigateur, jamais dans le site. »
      Et l'écran « Qui joue ? » dit « Sans clé, tout reste sur l'appareil comme avant. »
      Et le champ de la clé de la famille cache ce qu'on y écrit
      Et rien n'est parti vers Internet

    Scénario: Ce qui n'a pas la forme d'une clé est refusé sur place, sans rien envoyer
      Quand je réponds juste à la question pour les parents
      Et j'écris « bonjour » à la place de la clé de la famille, puis je touche « Brancher »
      Alors l'écran « Qui joue ? » dit « Pas encore : ce n'est pas une clé GitHub (elle commence par github_pat_). »
      Et l'appareil n'est branché sur aucun dossier de famille
      Et rien n'est parti vers Internet

    Scénario: Tant que l'appareil n'est pas branché, rien ne part et rien ne le prétend
      Quand je réponds juste à la question pour les parents
      Et dans « Qui joue ? », je touche « ✔ Fini »
      Alors l'écran « Qui joue ? » dit « Les joueurs sont gardés sur cet appareil. Pour les retrouver aussi sur la tablette ou un autre ordinateur, un parent peut brancher la synchronisation dans « 👪 Réglages de la famille ». »
      Et le bouton du joueur ne porte aucune marque de synchronisation
      Et l'appareil n'est branché sur aucun dossier de famille
      Et rien n'est parti vers Internet
