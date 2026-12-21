# language: fr
# Rayon Les robots — planche « ⚡ L'électricité » : le livre « Pousser et couler : tension et courant ».
# Code : rayons/robots/livres/tension-courant.js (modèle de l'eau, loi d'Ohm, mesures), rayons/robots/circuits/bac.js
#        (multimètre : 📏 Tension entre deux points, 🌊 Courant dans une pièce), solveur.js, pieces.js.
# Sur le plan de travail, un point se nomme (colonne, rangée) en comptant depuis le coin en haut à gauche.

Fonctionnalité: Pousser et couler : tension et courant
  La tension pousse, le courant coule, la résistance freine. On mesure avec le multimètre du plan de travail,
  on trace les points de la loi d'Ohm, et chaque mesure est précédée d'une hypothèse.

  Règle: Le calculateur donne les courants de la loi d'Ohm

    Scénario: Deux fois plus de piles, deux fois plus de courant
      Étant donné une résistance de 220 Ω branchée sur des piles rondes à la file
      Alors avec 4 piles le courant est le double de celui avec 2 piles, à 1 % près

    Scénario: Le défi du livre vaut 9 milliampères
      Étant donné une résistance de 1000 Ω branchée sur des piles rondes à la file
      Alors avec 6 piles le courant arrondi vaut 9 mA, un peu moins que 9 ÷ 1 000 ampère

  @navigateur
  Règle: Le modèle de l'eau : la pompe pousse, le passage étroit freine

    Contexte:
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « De l'eau dans des tuyaux »

    Scénario: Les curseurs attendent mon hypothèse
      Alors l'appli reste bloquée tant que mon hypothèse n'est pas verrouillée
      Et je lis « Pompe moyenne, passage moyen : l'eau tourne moyennement vite. » dans l'appli

    Scénario: Les deux réglages comptent
      Quand je choisis la carte « Une pompe plus forte » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que montrent les curseurs : Les deux. »
      Et la comparaison de mon hypothèse dit « Pompe forte et passage large : l'eau tourne le plus vite. »
      Et je lis « Pompe forte, passage large : l'eau tourne vite. » dans l'appli
      Quand je règle le curseur « Largeur du passage » de l'appli sur 1
      Alors je lis « Pompe forte, passage très étroit : l'eau tourne moyennement vite. » dans l'appli
      Quand je règle le curseur « Force de la pompe » de l'appli sur 1
      Alors je lis « Pompe douce, passage très étroit : l'eau tourne lentement. » dans l'appli

  @navigateur
  Règle: La tension se mesure entre deux points

    Contexte:
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « La tension, en volts »

    Scénario: Aux deux bouts d'un fil, presque 0 V
      Quand je choisis la carte « environ 4,5 V, comme la pile » de mon hypothèse
      Et je choisis la raison « La pile pousse partout pareil »
      Et je verrouille mon hypothèse
      Alors je lis « 0 V » sur le multimètre
      Et la comparaison de mon hypothèse dit « Le multimètre lit : presque 0 V. »
      Et le rappel de la règle dit « la tension se mesure entre deux points : entre les deux bouts d'un fil, presque aucune différence »

    Scénario: Je pose moi-même les deux fils du multimètre sur la pile
      Quand je choisis la carte « presque 0 V » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche, sur le plan de travail, le point (1, 2)
      Alors je lis « touche le 2ᵉ point (fil noir) » sur le multimètre
      Quand je touche, sur le plan de travail, le point (1, 3)
      Alors je lis « 4,33 V » sur le multimètre

  @navigateur
  Règle: En série, le même courant partout et la tension se partage

    Scénario: La deuxième lampe reçoit le même courant que la première
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « Le courant, en ampères »
      Quand je choisis la carte « plus faible : la première lampe en a mangé » de mon hypothèse
      Et je choisis la raison « Une lampe mange des électrons pour briller »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « L'ampèremètre lit : le même. »
      Et le rappel de la règle dit « Les lampes prennent de l'énergie, pas des électrons »
      Et je lis « 146,6 mA » sur le multimètre
      Quand je touche, sur le plan de travail, le trait entre le point (3, 1) et le point (4, 1)
      Alors je lis « 146,6 mA » sur le multimètre
      Quand je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (1, 3)
      Alors je lis « 146,6 mA » sur le multimètre
      Et je lis « dans : pile » sur le multimètre

    Scénario: Chaque lampe prend la moitié de la poussée
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « En série, les poussées se partagent »
      Quand je choisis la carte « environ 4,5 V chacune » de mon hypothèse
      Et je choisis la raison « Chaque lampe est branchée sur la pile »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le multimètre lit : environ la moitié chacune. »
      Et le rappel de la règle dit « Elles sont branchées à la file »
      Et je lis « 2,2 V » sur le multimètre

  @navigateur
  Règle: En parallèle, les courants s'ajoutent

    Scénario: La pile fournit la somme des deux lampes
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « En parallèle, les courants s'ajoutent »
      Quand je choisis la carte « le même » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « L'ampèremètre lit : environ le double (la somme des deux). »
      Et je lis « 549,8 mA » sur le multimètre
      Quand je touche, sur le plan de travail, le trait entre le point (3, 1) et le point (4, 1)
      Alors je lis « 274,9 mA » sur le multimètre

  @navigateur
  Règle: La loi d'Ohm : le courant est proportionnel à la tension

    Scénario: La série de mesures se trace après mon hypothèse
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « Plus on pousse, plus ça coule »
      Alors je ne lis pas encore « Les points sont alignés » dans la page de gauche
      Quand je choisis la carte « rester pareil » de mon hypothèse
      Et je choisis la raison « La résistance limite le courant, quoi qu'on fasse »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que montrent les mesures : doubler. »
      Et le rappel de la règle dit « si on pousse deux fois plus fort, il passe deux fois plus »
      Et je lis « 6 piles (9 V) et 220 Ω : l'ampèremètre lit 40,7 mA. » dans l'appli
      Et le graphique de la loi d'Ohm montre 5 points
      Et je lis « Les points sont alignés, sur une droite qui part de zéro » dans la page de gauche

    Scénario: Je mesure moi-même avec une plus grande résistance
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « Plus on pousse, plus ça coule »
      Quand je choisis la carte « doubler » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le graphique de la loi d'Ohm montre 5 points
      Quand je touche, dans l'appli, le bouton nommé exactement « 2 »
      Et je touche, dans l'appli, le bouton nommé exactement « 1 kΩ »
      Et je touche le bouton « 🌊 Mesurer le courant »
      Alors je lis « 2 piles (3 V) et 1 kΩ : l'ampèremètre lit 3 mA. » dans l'appli
      Et le graphique de la loi d'Ohm montre 6 points
      Quand je touche le bouton « Effacer »
      Alors le graphique de la loi d'Ohm montre 0 points

    Plan du scénario: Le défi « combien de milliampères ? » compare sans juger (<pari> mA)
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « La loi d'Ohm »
      Quand j'écris « <pari> » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 9 mA. <ecart> »
      Et la comparaison de mon hypothèse dit « Le calculateur du labo trouve 8,99 mA »

      Exemples:
        | pari | ecart                                                                            |
        | 9    | Tu étais proche : seulement 0,01 mA d'écart.                                     |
        | 20   | Il y a 11 mA d'écart : le résultat est plus petit que ce que tu pensais.         |
        | 1    | Il y a 7,99 mA d'écart : le résultat est plus grand que ce que tu pensais.       |

  @navigateur
  Règle: Le courant va du + au −, les électrons dans l'autre sens

    Scénario: Le bouton change de vue et de nom
      Étant donné le livre des robots « Pousser et couler : tension et courant » ouvert à la page « Le courant va du + au −… et les électrons ? »
      Quand je touche le bouton « 🔵 Montrer les électrons »
      Alors je peux maintenant toucher « ➡️ Montrer le sens du courant »
      Et le plan de travail montre les électrons
