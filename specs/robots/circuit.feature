# language: fr
# Rayon Les robots — planche « ⚡ L'électricité » : le livre « Le circuit qui fait le tour ».
# Code : rayons/robots/livres/circuit.js, rayons/robots/circuits/bac.js (le plan de travail), plans.js, solveur.js.
# Sur le plan de travail, un point se nomme (colonne, rangée) en comptant depuis le coin en haut à gauche.

@navigateur
Fonctionnalité: Le circuit qui fait le tour
  Une pile, une lampe, des fils : le courant ne passe que si le chemin fait une boucle complète.
  Le plan de travail calcule pour de vrai ce qui s'allume, et chaque page demande d'abord une hypothèse.

  Règle: Il faut une boucle complète pour que la lampe s'allume

    Contexte:
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « Allumer une lampe »

    Scénario: Avant mon hypothèse, le plan de travail est bloqué et la lampe éteinte
      Alors l'appli reste bloquée tant que mon hypothèse n'est pas verrouillée
      Et je lis « Fais d'abord ton hypothèse (page de gauche), puis l'appli s'ouvre. » sur le bandeau d'attente de l'appli
      Et aucune lampe du plan de travail n'est allumée

    Scénario: J'ai verrouillé, je pose le fil qui manque, et la comparaison arrive
      Quand je choisis la carte « Il revient à la pile, par le − » de mon hypothèse
      Et je choisis la raison « Avec un seul côté relié, elle reste éteinte : il faut un chemin de retour »
      Et je verrouille mon hypothèse
      Alors la bulle sous le texte dit « 🔒 Hypothèse verrouillée. Pose le fil qui manque et regarde les petits points jaunes. »
      Et l'appli s'est ouverte
      Et aucune comparaison n'est encore montrée
      Quand je touche, sur le plan de travail, le trait entre le point (4, 3) et le point (5, 3)
      Alors 1 lampe du plan de travail est allumée
      Et la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et je lis « Elle s'allume ! » dans la page de gauche

    Scénario: « Montre-moi » pose le fil à ma place
      Quand je touche le bouton « Montre-moi »
      Alors 1 lampe du plan de travail est allumée
      Et la réponse montrée sans hypothèse dit « Il revient à la pile, par le − »

  Règle: Une boucle coupée n'importe où arrête le courant partout

    Scénario: Je pensais que la lampe resterait allumée
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « Ouvert, fermé »
      Alors 1 lampe du plan de travail est allumée
      Quand je choisis la carte « reste allumée : la coupure est loin » de mon hypothèse
      Et je choisis la raison « La coupure est loin de la lampe »
      Et je verrouille mon hypothèse
      Alors aucune lampe du plan de travail n'est allumée
      Et la comparaison de mon hypothèse dit « Ce qui se passe : s'éteint tout de suite. Une surprise »
      Et le rappel de la règle dit « La distance ne compte pas : une boucle coupée n'importe où, c'est une boucle coupée partout. »
      Et je lis « Tout s'est arrêté : plus de petits points nulle part. » dans la page de gauche

    Scénario: J'enlève un fil puis je le remets
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « Ouvert, fermé »
      Quand je choisis la carte « s'éteint tout de suite » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors aucune lampe du plan de travail n'est allumée
      Quand je touche le bouton « 〰️ fil »
      Et je touche, sur le plan de travail, le trait entre le point (4, 3) et le point (5, 3)
      Alors 1 lampe du plan de travail est allumée
      Quand je touche le bouton « 🗑️ Enlever »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (2, 1)
      Alors aucune lampe du plan de travail n'est allumée

    Scénario: L'interrupteur ouvre et ferme la boucle
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « L'interrupteur »
      Alors aucune lampe du plan de travail n'est allumée
      Quand je touche, sur le plan de travail, le trait entre le point (2, 3) et le point (3, 3)
      Alors 1 lampe du plan de travail est allumée
      Et je lis « Fermé : la lampe brille. Ouvert : elle s'éteint. » dans la page de gauche
      Quand je touche, sur le plan de travail, le trait entre le point (2, 3) et le point (3, 3)
      Alors aucune lampe du plan de travail n'est allumée

  Règle: Un fil à côté de la lampe fait un court-circuit

    Contexte:
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « Le court-circuit »

    Scénario: Le courant prend le chemin facile
      Quand je choisis la carte « Par la lampe, comme avant » de mon hypothèse
      Et je choisis la raison « Le courant va toujours vers la lampe »
      Et je verrouille mon hypothèse
      Alors je lis « Court-circuit ! Le courant fait le tour sans rien traverser : la pile se vide et chauffe. » dans l'appli
      Et aucune lampe du plan de travail n'est allumée
      Et la comparaison de mon hypothèse dit « Ce que montre le labo : Presque tout par le fil. »
      Et le rappel de la règle dit « Le courant ne « sait » pas où est la lampe : il passe là où ça freine le moins. »
      Et je lis « C'est un court-circuit : un raccourci entre deux points » dans la page de gauche

    Scénario: J'enlève le raccourci et tout redevient normal
      Quand je choisis la carte « Presque tout par le fil » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors je lis « Court-circuit ! » dans l'appli
      Quand je touche le bouton « 🗑️ Enlever »
      Et je touche, sur le plan de travail, le trait entre le point (4, 1) et le point (4, 2)
      Alors 1 lampe du plan de travail est allumée
      Et je ne lis pas « Court-circuit ! » dans l'appli

  Règle: En série les lampes se partagent la poussée, en parallèle chacune la reçoit toute

    Scénario: Deux lampes en série brillent moins qu'une seule
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « L'une après l'autre : en série »
      Alors je ne lis pas encore « Elles brillent moins » dans la page de gauche
      Quand je choisis la carte « pareil » de mon hypothèse
      Et je choisis la raison « C'est le même courant que pour une lampe seule »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que mesure le labo : moins fort. »
      Et la comparaison de mon hypothèse dit « Chaque lampe brille à 24 % de son éclat normal. »
      Et le rappel de la règle dit « deux lampes freinent plus qu'une : ce courant est plus petit qu'avec une lampe seule »
      Et je lis « Elles brillent moins : la poussée de la pile doit traverser deux lampes » dans la page de gauche

    Scénario: En série, enlever une lampe éteint l'autre
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « L'une après l'autre : en série »
      Alors 2 lampes du plan de travail sont allumées
      Quand je touche le bouton « 🗑️ Enlever »
      Et je touche, sur le plan de travail, le trait entre le point (3, 1) et le point (4, 1)
      Alors aucune lampe du plan de travail n'est allumée

    Scénario: Deux lampes en parallèle brillent comme une seule
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « Chacune son chemin : en parallèle »
      Quand je choisis la carte « pareil » de mon hypothèse
      Et je choisis la raison « Chacune reçoit toute la poussée de la pile »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! Chaque lampe brille à 84 % de son éclat normal »
      Et je lis « Oui, pareil qu'une lampe seule ! » dans la page de gauche

    Scénario: En parallèle, enlever une lampe laisse l'autre allumée
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « Chacune son chemin : en parallèle »
      Alors 2 lampes du plan de travail sont allumées
      Quand je touche le bouton « Montre-moi : enlever une lampe »
      Alors 1 lampe du plan de travail est allumée

  Règle: Le va-et-vient : chacun des deux inverseurs allume ou éteint

    Contexte:
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « Le va-et-vient de l'escalier »

    Scénario: Toucher un seul inverseur change la lampe
      Alors aucune lampe du plan de travail n'est allumée
      Quand je choisis la carte « ne change pas : il faut toucher les deux » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors 1 lampe du plan de travail est allumée
      Et la comparaison de mon hypothèse dit « Ce qui se passe : change : allumée ↔ éteinte. »

    Scénario: Je bascule l'un, puis l'autre, puis le premier
      Quand je choisis la carte « change : allumée ↔ éteinte » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors 1 lampe du plan de travail est allumée
      Et je ne lis pas encore « Chacun des deux inverseurs peut allumer ou éteindre » dans la page de gauche
      Quand je touche, sur le plan de travail, le point (4, 2)
      Alors aucune lampe du plan de travail n'est allumée
      Quand je touche, sur le plan de travail, le point (2, 2)
      Alors 1 lampe du plan de travail est allumée
      Et je lis « Chacun des deux inverseurs peut allumer ou éteindre, quel que soit l'état de l'autre. Bravo ! » dans la page de gauche

  Règle: Le plan de travail libre reconnaît les défis réussis

    Contexte:
      Étant donné le livre des robots « Le circuit qui fait le tour » ouvert à la page « À toi de construire »

    Scénario: Une pile, une lampe et deux fils en carré : le défi 1 est réussi
      Quand je touche le bouton « 🔋 pile »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (1, 2)
      Et je touche le bouton « 💡 lampe »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (2, 1)
      Et je touche le bouton « 〰️ fil »
      Et je touche, sur le plan de travail, le trait entre le point (2, 1) et le point (2, 2)
      Alors aucune lampe du plan de travail n'est allumée
      Quand je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (2, 2)
      Alors 1 lampe du plan de travail est allumée
      Et la bulle sous le texte dit « ✔️ Défi 1 réussi ! »
      Et je lis « ✔️ Allume une lampe avec une pile. » dans la page de gauche

    Scénario: Un fil seul sur la pile : l'appli prévient du court-circuit et ne valide rien
      Quand je touche le bouton « 🔋 pile »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (1, 2)
      Et je touche le bouton « 〰️ fil »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (2, 1)
      Et je touche, sur le plan de travail, le trait entre le point (2, 1) et le point (2, 2)
      Et je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (2, 2)
      Alors je lis « Court-circuit ! » dans l'appli
      Et je ne lis pas encore « ✔️ Allume une lampe » dans la page de gauche
