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
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Alors ce livre a 18 pages
      Et la page montre au moins 1 photo, toutes chargées
      Et je lis dans l'appli du livre : « Jean-Baptiste Biot Image : Auguste Lemoine (?) (Public domain), Wikimedia Commons »

    Scénario: Les six indices de l'époque se retournent, puis c'est à moi de parier
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Quand je touche le bouton de la page de gauche « Montre-moi les indices »
      Alors je lis dans l'appli du livre : « 6. Un jour d'avril 1803 »
      Et je lis dans l'appli du livre : « Tous les indices sont retournés. À toi de parier ! »

    Scénario: Je parie juste, en disant sur quel indice je m'appuie
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Quand je touche dans l'appli le bouton « 🌌 Elles viennent de l'espace »
      Et je touche dans l'appli le bouton « l'indice 6 : Un jour d'avril 1803 »
      Et je touche dans l'appli le bouton « 🔒 Je verrouille ma réponse »
      Alors je lis dans l'appli du livre : « 🔒 Ta réponse : « 🌌 Elles viennent de l'espace » (parce que : l'indice 6 : Un jour d'avril 1803). »
      Et je lis dans l'appli du livre : « Pari verrouillé : « 🌌 Elles viennent de l'espace ». Tu sauras à la page suivante ce qui s'est passé… et si les savants de l'époque avaient vu juste ! »
      Quand je tourne jusqu'à la page « ☄️ Ce qui s'est passé » de ce livre
      Alors je lis dans l'appli du livre : « 👍 Ton pari « 🌌 Elles viennent de l'espace » tient, et tu t'appuyais sur l'indice 6 (« Un jour d'avril 1803 »). »
      Et je lis dans l'appli du livre : « Mais à l'époque, beaucoup de savants pariaient autrement, avec les mêmes indices ! »

    Scénario: Je parie comme les savants de l'époque : se tromper avec de bons indices n'est pas bête
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « 1. ☄️ Des pierres tombées du ciel ? »
      Quand je touche dans l'appli le bouton « ☁️ Elles se forment dans les nuages »
      Et je touche dans l'appli le bouton « 🔒 Je verrouille ma réponse »
      Et je tourne jusqu'à la page « ☄️ Ce qui s'est passé » de ce livre
      Alors je lis dans l'appli du livre : « 🤔 Ton pari : « ☁️ Elles se forment dans les nuages ». C'est ce que pensaient beaucoup de savants de l'époque ! Ce qui s'est passé : « 🌌 Elles viennent de l'espace ». »
      Et je lis dans l'appli du livre : « Se tromper avec de bons indices, ce n'est pas bête »

    # Défaut constaté (CONSTATS.md n° 5) : sans pari, la page demande de revenir parier… et donne la réponse dans la même phrase.
    @bug
    Scénario: Sans pari, la page « Ce qui s'est passé » me renvoie parier mais montre déjà la réponse
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « ☄️ Ce qui s'est passé »
      Alors je lis dans l'appli du livre : « Tu n'as pas encore parié : reviens à la page précédente pour faire ton hypothèse avant de lire la suite. Ce qui s'est passé : « 🌌 Elles viennent de l'espace ». »

  @navigateur
  Règle: Ce qui s'est passé : l'expérience de l'histoire, à refaire soi-même

    Scénario: Le dossier de Biot : des preuves d'un côté, de vieilles idées de l'autre
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « ☄️ Ce qui s'est passé »
      Quand je touche le bouton de la page de gauche « Montre-moi le dossier de Biot »
      Alors je lis dans l'appli du livre : « 6 cartes bien rangées sur 6. »
      Et je lis dans l'appli du livre : « Un avis, même partagé par beaucoup de savants, n'est pas une preuve. »

    Scénario: Lavoisier : le métal chauffé est plus lourd, contre la théorie du phlogistique
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « 🔥 Ce qui s'est passé »
      Alors le rappel « Ce qu'on sait » de mon hypothèse dit « Ce que prédit la théorie du phlogistique : plus léger : il a perdu son phlogistique. »
      Quand je choisis la carte « ⬇️ plus lourd » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Le métal chauffé est plus lourd ! Il n'a pas perdu quelque chose : il a pris quelque chose à l'air. »

    Scénario: La bactérie de l'estomac pousse plus lentement qu'on ne croyait
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « 🦠 Ce qui s'est passé »
      Quand j'écris « 2 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 4 jours. Il y a 2 jours d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « C'est la boîte oubliée de jeudi à lundi qui l'a montré : elle pousse plus lentement que les autres. »
      Et la règle rappelée après mon hypothèse est « Elle pousse peut-être plus lentement »

  @navigateur
  Règle: Le grand jeu de la frise : ranger les sept changements d'avis, puis une seule vérification

    Scénario: Tant que la frise n'est pas complète, je ne peux pas la vérifier
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « Le grand jeu de la frise »
      Quand je touche dans l'appli le bouton « 🔥 Lavoisier pèse le métal dans un bocal fermé »
      Alors dans l'appli, le bouton « 🔒 Je vérifie ma frise » est grisé

    Scénario: La frise exactement dans l'ordre gagne le trophée, et les dates s'écrivent
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « Le grand jeu de la frise »
      Quand je touche dans l'appli le bouton « 🔥 Lavoisier pèse le métal dans un bocal fermé »
      Et je touche dans l'appli le bouton « ☄️ Biot enquête sur les pierres de L'Aigle »
      Et je touche dans l'appli le bouton « 🔭 Neptune est vue là où Le Verrier l'avait calculée »
      Et je touche dans l'appli le bouton « 🍲 Pasteur reçoit un prix pour ses ballons »
      Et je touche dans l'appli le bouton « 🧩 les rayures du fond de l'océan sont expliquées »
      Et je touche dans l'appli le bouton « 🦠 l'expérience de Marshall est publiée »
      Et je touche dans l'appli le bouton « 🪐 Pluton devient une planète naine »
      Et je touche dans l'appli le bouton « 🔒 Je vérifie ma frise »
      Alors je lis dans l'appli du livre : « 🏆 Ta frise est exactement dans l'ordre ! »
      Et je lis dans l'appli du livre : « 1774 »
      Et je lis dans l'appli du livre : « 2006 »
      Et le trophée « frise » de ce livre est gagné

    Scénario: Une frise dans le désordre compte les cartes bien placées, sans trophée
      Étant donné le livre de science « Les savants qui avaient tort » ouvert à la page « Le grand jeu de la frise »
      Quand je touche dans l'appli le bouton « 🪐 Pluton devient une planète naine »
      Et je touche dans l'appli le bouton « ☄️ Biot enquête sur les pierres de L'Aigle »
      Et je touche dans l'appli le bouton « 🔭 Neptune est vue là où Le Verrier l'avait calculée »
      Et je touche dans l'appli le bouton « 🍲 Pasteur reçoit un prix pour ses ballons »
      Et je touche dans l'appli le bouton « 🧩 les rayures du fond de l'océan sont expliquées »
      Et je touche dans l'appli le bouton « 🦠 l'expérience de Marshall est publiée »
      Et je touche dans l'appli le bouton « 🔥 Lavoisier pèse le métal dans un bocal fermé »
      Et je touche dans l'appli le bouton « 🔒 Je vérifie ma frise »
      Alors je lis dans l'appli du livre : « 5 cartes sur 7 à la bonne place. Les dates, maintenant écrites, disent pourquoi chaque carte est à sa place »
      Et le trophée « frise » de ce livre n'est pas gagné
