# language: fr
# Rayon « Créer et raconter », planche « 🧑‍🎨 Créer un personnage » — livre « Le montrer plutôt que le dire ».
# Code : rayons/creer/livres/perso-montrer.js (dire/montrer, visage, posture, « d'accord » dit de six façons,
#        devinettes, composer une scène), commun/hypothese.js (une seule réponse par question).

@navigateur
Fonctionnalité: Le montrer plutôt que le dire — les sentiments d'un personnage
  Au lieu d'écrire « Lila est triste », on montre son visage, sa posture et sa façon de parler.

  Règle: Dire ou montrer

    Scénario: La même chose, dite puis montrée
      Étant donné le livre « Le montrer plutôt que le dire » ouvert à la page « Dire ou montrer ? »
      Alors je lis « 🗣️ On le DIT Lila est triste. » dans l'appli
      Et je lis « 🎬 On le MONTRE Lila pousse ses petits pois du bout de sa fourchette, sans un mot. » dans l'appli
      Quand je touche le bouton « Montre-moi un autre exemple »
      Alors je lis « 🗣️ On le DIT Tom est content. » dans l'appli

  Règle: « D'accord » dit de six façons : une seule réponse par question

    Contexte:
      Étant donné le livre « Le montrer plutôt que le dire » ouvert à la page « La façon de parler »

    Scénario: Une hypothèse confirmée, puis la question suivante
      Alors je lis « Question 1 sur 6 · 🔬 une seule réponse « D'accord !!! Trop bien ! » » dans l'appli
      Quand je choisis la carte « 😊 Joie » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Les points d'exclamation et « trop bien » sautent de joie. »
      Quand je touche le bouton « Question suivante ▶ »
      Alors je lis « Question 2 sur 6 · 🔬 une seule réponse « D'ACCORD. » (et il claque la porte) » dans l'appli

    Scénario: Une hypothèse différente est comparée sans être jugée
      Quand je choisis la carte « 😠 Colère » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🤔 Ton hypothèse : 😠 Colère. Les spécialistes diraient plutôt 😊 Joie. »
      Et les autres cartes de cette question ne peuvent plus être touchées

  Règle: Devine le sentiment : le texte ne l'écrit jamais

    Scénario: La comparaison cite la phrase qui l'aurait DIT
      Étant donné le livre « Le montrer plutôt que le dire » ouvert à la page « Jeu : devine le sentiment »
      Alors je lis « Question 1 sur 7 · 🔬 une seule réponse » dans l'appli
      Quand je choisis la carte « 😊 Joie » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le texte n'a jamais écrit le mot. Pour le dire, on aurait écrit : »

  Règle: Composer une scène : je prévois, puis je vérifie

    Contexte:
      Étant donné le livre « Le montrer plutôt que le dire » ouvert à la page « À toi : compose la scène »

    Scénario: Trois indices qui montrent la joie
      Quand je choisis le visage « 😊 Content », la posture « 🙌 Bondit, bras en l'air » et la réplique « Youpi ! On y va tout de suite ! »
      Et je choisis la carte « 3 sur 3 » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Bien prévu : 3 sur 3. »
      Et je lis « ✔ Parfait : le visage, le corps et la voix montrent tous la joie. Pas besoin de l'écrire ! » dans l'appli
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Sans rien composer, prévoir « 3 sur 3 » donne une surprise
      Quand je choisis la carte « 3 sur 3 » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🤔 Tu prévoyais 3 sur 3, le livre en compte 0. »
      Et je lis « 0 sur 3. Regarde encore : le visage, la posture, la réplique. » dans l'appli

    Scénario: « Montre-moi une scène réussie »
      Quand je touche le bouton « Montre-moi une scène réussie »
      Alors la bulle du livre dit « Visage, corps et voix disent tous la même chose : la fierté. »
