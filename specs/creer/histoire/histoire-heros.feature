# language: fr
# Rayon « Créer et raconter », planche « ✍️ Raconter une histoire » — livre « Le héros et ce qu'il veut ».
# Code : rayons/creer/livres/histoire-heros.js (les pages et la fiche), rayons/creer/histoire/commun.js
#        (le dessin du personnage, les fiches gardées sur l'appareil).

@navigateur
Fonctionnalité: Le héros et ce qu'il veut — la fiche personnage
  L'enfant découvre le protagoniste avec Plume la lapine, puis remplit la fiche de son propre héros :
  ce qu'il aime, ce qui lui fait peur, ce qu'il veut et pourquoi.

  Règle: Plume sert d'exemple

    Scénario: « Montre-moi un héros » ouvre la fiche de Plume
      Étant donné le livre « Le héros et ce qu'il veut » ouvert à la page « Qui est le héros ? »
      Alors je lis « Pas encore de fiche. Appuie sur ➕ Nouvelle fiche. » dans l'appli
      Quand je touche le bouton « Montre-moi un héros »
      Alors la bulle du livre dit « Voici Plume, une petite lapine. »
      Et je lis « Plume veut voir la mer parce que sa grand-mère lui en parle tous les soirs, mais a peur de l'eau profonde. » dans l'appli

    Scénario: Un héros n'est pas parfait : son défaut change, et l'histoire avec
      Étant donné le livre « Le héros et ce qu'il veut » ouvert à la page « Un héros n'est pas parfait »
      Quand je touche le bouton « Change le défaut de Plume »
      Alors la bulle du livre dit « Plume est maintenant têtue. »
      Et je lis « Un défaut têtue » dans l'appli
      Quand je touche le bouton « Change le défaut de Plume »
      Alors la bulle du livre dit « Plume est maintenant distraite. »

  Règle: Ma fiche se remplit en touchant des idées, et reste sur l'appareil

    Contexte:
      Étant donné le livre « Le héros et ce qu'il veut » ouvert à la page « À toi : ta fiche personnage »
      Et je touche le bouton « ➕ Nouvelle fiche »

    Scénario: Une fiche toute neuve
      Alors la bulle du livre dit « Une fiche toute neuve ! Commence par son nom. »
      Et je lis « Fiche personnage sans nom » dans l'appli

    Scénario: Le nom, le but et la peur font la phrase de mon héros
      Quand je touche l'idée « Lila »
      Et je touche l'idée « voir la mer »
      Et je touche l'idée « l'eau profonde »
      Alors je lis « Lila veut voir la mer, mais a peur de l'eau profonde. » dans l'appli
      Quand je recharge la page
      Alors je lis « Lila veut voir la mer, mais a peur de l'eau profonde. » dans l'appli

    Scénario: « Le noir », « les orages » : la phrase dit « peur du noir », « peur des orages »
      Quand je touche l'idée « Lila »
      Et je touche l'idée « voir la mer »
      Et je touche l'idée « le noir »
      Alors je lis « Lila veut voir la mer, mais a peur du noir. » dans l'appli
      Quand je touche l'idée « les orages »
      Alors je lis « Lila veut voir la mer, mais a peur des orages. » dans l'appli
      Quand je touche l'idée « être seul »
      Alors je lis « Lila veut voir la mer, mais a peur d'être seul. » dans l'appli

    Scénario: Je peux écrire moi-même au lieu de toucher une idée
      Quand j'écris « Capucine » dans le champ « Son nom »
      Et j'écris « réparer le vélo de son frère » dans le champ « Ce qu'il ou elle veut »
      Alors je lis « Capucine veut réparer le vélo de son frère » dans l'appli
