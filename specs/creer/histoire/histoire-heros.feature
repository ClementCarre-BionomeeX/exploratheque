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
      Étant donné le livre du rayon Créer « Le héros et ce qu'il veut » ouvert à la page « Qui est le héros ? »
      Alors dans l'appli, je lis « Pas encore de fiche. Appuie sur ➕ Nouvelle fiche. »
      Quand je touche « Montre-moi un héros »
      Alors la bulle dit « Voici Plume, une petite lapine. »
      Et dans l'appli, je lis « Plume veut voir la mer parce que sa grand-mère lui en parle tous les soirs, mais a peur de l'eau profonde. »

    Scénario: Un héros n'est pas parfait : son défaut change, et l'histoire avec
      Étant donné le livre du rayon Créer « Le héros et ce qu'il veut » ouvert à la page « Un héros n'est pas parfait »
      Quand je touche « Change le défaut de Plume »
      Alors la bulle dit « Plume est maintenant têtue. »
      Et dans l'appli, je lis « Un défaut têtue »
      Quand je touche « Change le défaut de Plume »
      Alors la bulle dit « Plume est maintenant distraite. »

  Règle: Ma fiche se remplit en touchant des idées, et reste sur l'appareil

    Contexte:
      Étant donné le livre du rayon Créer « Le héros et ce qu'il veut » ouvert à la page « À toi : ta fiche personnage »
      Et je touche « ➕ Nouvelle fiche »

    Scénario: Une fiche toute neuve
      Alors la bulle dit « Une fiche toute neuve ! Commence par son nom. »
      Et dans l'appli, je lis « Fiche personnage sans nom »

    Scénario: Le nom, le but et la peur font la phrase de mon héros
      Quand je touche l'idée « Lila »
      Et je touche l'idée « voir la mer »
      Et je touche l'idée « l'eau profonde »
      Alors dans l'appli, je lis « Lila veut voir la mer, mais a peur de l'eau profonde. »
      Quand je recharge la page
      Alors dans l'appli, je lis « Lila veut voir la mer, mais a peur de l'eau profonde. »

    Scénario: Je peux écrire moi-même au lieu de toucher une idée
      Quand j'écris « Capucine » dans le champ « Son nom »
      Et j'écris « réparer le vélo de son frère » dans le champ « Ce qu'il ou elle veut »
      Alors dans l'appli, je lis « Capucine veut réparer le vélo de son frère »
