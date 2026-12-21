# language: fr
# Rayon Faire de la science, planche « 🔄 Changer d'avis » — « Les savants qui avaient tort » (livre « science/remise-en-question »).
# Code : rayons/science/livres/remise-en-question.js (les 18 pages : 7 enquêtes en deux pages chacune, le grand jeu de la frise),
#        rayons/science/histoire/histoire.js (les cartes à trier, la question à une seule réponse, la frise),
#        rayons/science/histoire/donnees/faits.json et photos.json (les faits et les portraits sourcés).

Fonctionnalité: Les savants qui avaient tort : sept enquêtes où la science a changé d'avis
  Pour chaque histoire (les pierres tombées du ciel, les continents, Pluton, le feu, la vie qui sort de rien, Neptune,
  la bactérie de l'estomac), je lis les indices de l'époque, je parie, puis je découvre ce qui s'est passé.

  @navigateur
  Règle: Une enquête : les indices, puis un seul pari, verrouillé avant de lire la suite

    Scénario: Le livre a dix-huit pages et chaque enquête montre un portrait crédité
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Alors ce livre a 18 pages
      Et la page montre au moins 1 photo, toutes chargées
      Et je lis « Jean-Baptiste Biot Image : Auguste Lemoine (?) (Public domain), Wikimedia Commons » dans l'appli

    Scénario: Les six indices de l'époque se retournent, puis c'est à moi de parier
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Quand je touche le bouton « Montre-moi les indices » de la page de gauche
      Alors je lis « 6. Un jour d'avril 1803 » dans l'appli
      Et je lis « Tous les indices sont retournés. À toi de parier ! » dans l'appli

    Scénario: Je parie juste, en disant sur quel indice je m'appuie
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Quand je touche le bouton « 🌌 Elles viennent de l'espace » de l'appli
      Et je touche le bouton « l'indice 6 : Un jour d'avril 1803 » de l'appli
      Et je touche le bouton « 🔒 Je verrouille ma réponse » de l'appli
      Alors je lis « 🔒 Ta réponse : « 🌌 Elles viennent de l'espace » (parce que : l'indice 6 : Un jour d'avril 1803). » dans l'appli
      Et je lis « Pari verrouillé : « 🌌 Elles viennent de l'espace ». Tu sauras à la page suivante ce qui s'est passé… et si les savants de l'époque avaient vu juste ! » dans l'appli
      Quand je tourne les pages jusqu'à « ☄️ Ce qui s'est passé »
      Alors je lis « 👍 Ton pari « 🌌 Elles viennent de l'espace » tient, et tu t'appuyais sur l'indice 6 (« Un jour d'avril 1803 »). » dans l'appli
      Et je lis « Mais à l'époque, beaucoup de savants pariaient autrement, avec les mêmes indices ! » dans l'appli

    Scénario: Je parie comme les savants de l'époque : se tromper avec de bons indices n'est pas bête
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Quand je touche le bouton « ☁️ Elles se forment dans les nuages » de l'appli
      Et je touche le bouton « 🔒 Je verrouille ma réponse » de l'appli
      Et je tourne les pages jusqu'à « ☄️ Ce qui s'est passé »
      Alors je lis « 🤔 Ton pari : « ☁️ Elles se forment dans les nuages ». C'est ce que pensaient beaucoup de savants de l'époque ! Ce qui s'est passé : « 🌌 Elles viennent de l'espace ». » dans l'appli
      Et je lis « Se tromper avec de bons indices, ce n'est pas bête » dans l'appli

    # CONSTATS vivant n° 1 : sans pari, la page demande de revenir parier… et donne la réponse dans la même phrase.
    @bug
    Scénario: Sans pari, la page « Ce qui s'est passé » me renvoie parier mais montre déjà la réponse
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « ☄️ Ce qui s'est passé »
      Alors je lis « Tu n'as pas encore parié : reviens à la page précédente pour faire ton hypothèse avant de lire la suite. Ce qui s'est passé : « 🌌 Elles viennent de l'espace ». » dans l'appli

  @navigateur
  Règle: Ce qui s'est passé : l'expérience de l'histoire, à refaire soi-même

    Scénario: Le dossier de Biot : des preuves d'un côté, de vieilles idées de l'autre
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « ☄️ Ce qui s'est passé »
      Quand je touche le bouton « Montre-moi le dossier de Biot » de la page de gauche
      Alors je lis « 6 cartes bien rangées sur 6. » dans l'appli
      Et je lis « Un avis, même partagé par beaucoup de savants, n'est pas une preuve. » dans l'appli

    Scénario: Lavoisier : le métal chauffé est plus lourd, contre la théorie du phlogistique
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « 🔥 Ce qui s'est passé »
      Alors mon hypothèse rappelle « Ce que prédit la théorie du phlogistique : plus léger : il a perdu son phlogistique. »
      Quand je choisis la carte « ⬇️ plus lourd » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Le métal chauffé est plus lourd ! Il n'a pas perdu quelque chose : il a pris quelque chose à l'air. »

    Scénario: La bactérie de l'estomac pousse plus lentement qu'on ne croyait
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « 🦠 Ce qui s'est passé »
      Quand j'écris « 2 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 4 jours. Il y a 2 jours d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « C'est la boîte oubliée de jeudi à lundi qui l'a montré : elle pousse plus lentement que les autres. »
      Et la règle rappelée sous la comparaison dit « Elle pousse peut-être plus lentement »

  @navigateur
  Règle: Le grand jeu de la frise : ranger les sept changements d'avis, puis une seule vérification

    Scénario: Tant que la frise n'est pas complète, je ne peux pas la vérifier
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « Le grand jeu de la frise »
      Quand je touche le bouton « 🔥 Lavoisier pèse le métal dans un bocal fermé » de l'appli
      Alors dans l'appli, le bouton « 🔒 Je vérifie ma frise » est grisé

    Scénario: La frise exactement dans l'ordre gagne le trophée, et les dates s'écrivent
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « Le grand jeu de la frise »
      Quand je touche le bouton « 🔥 Lavoisier pèse le métal dans un bocal fermé » de l'appli
      Et je touche le bouton « ☄️ Biot enquête sur les pierres de L'Aigle » de l'appli
      Et je touche le bouton « 🔭 Neptune est vue là où Le Verrier l'avait calculée » de l'appli
      Et je touche le bouton « 🍲 Pasteur reçoit un prix pour ses ballons » de l'appli
      Et je touche le bouton « 🧩 les rayures du fond de l'océan sont expliquées » de l'appli
      Et je touche le bouton « 🦠 l'expérience de Marshall est publiée » de l'appli
      Et je touche le bouton « 🪐 Pluton devient une planète naine » de l'appli
      Et je touche le bouton « 🔒 Je vérifie ma frise » de l'appli
      Alors je lis « 🏆 Ta frise est exactement dans l'ordre ! » dans l'appli
      Et je lis « 1774 » dans l'appli
      Et je lis « 2006 » dans l'appli
      Et la réussite « frise » est notée dans le livre

    Scénario: Une frise dans le désordre compte les cartes bien placées, sans trophée
      Étant donné le livre « Les savants qui avaient tort » ouvert à la page « Le grand jeu de la frise »
      Quand je touche le bouton « 🪐 Pluton devient une planète naine » de l'appli
      Et je touche le bouton « ☄️ Biot enquête sur les pierres de L'Aigle » de l'appli
      Et je touche le bouton « 🔭 Neptune est vue là où Le Verrier l'avait calculée » de l'appli
      Et je touche le bouton « 🍲 Pasteur reçoit un prix pour ses ballons » de l'appli
      Et je touche le bouton « 🧩 les rayures du fond de l'océan sont expliquées » de l'appli
      Et je touche le bouton « 🦠 l'expérience de Marshall est publiée » de l'appli
      Et je touche le bouton « 🔥 Lavoisier pèse le métal dans un bocal fermé » de l'appli
      Et je touche le bouton « 🔒 Je vérifie ma frise » de l'appli
      Alors je lis « 5 cartes sur 7 à la bonne place. Les dates, maintenant écrites, disent pourquoi chaque carte est à sa place » dans l'appli
      Et la réussite « frise » n'est pas notée dans le livre
