# language: fr
# Rayon Les robots — planche « 🛠️ À fabriquer pour de vrai » : le livre « Pour aller plus loin ».
# Code : rayons/robots/livres/aller-plus-loin.js (cartes à programmer, pilote de moteur, calculette d'engrenages à imprimer),
#        rayons/robots/moteurs/calculs.js (diametrePrimitif, entraxe).

Fonctionnalité: Pour aller plus loin
  Trois cartes à programmer présentées à égalité, et une calculette pour dessiner des engrenages à
  imprimer : le module fois le nombre de dents donne le diamètre.

  Règle: Diamètre = module × dents ; les axes sont à la demi-somme des diamètres (moteur, sans navigateur)

    Scénario: Les roues de la calculette et celles de la question
      Alors avec un module de 1,5 mm, une roue de 12 dents a un diamètre de 18 mm
      Et avec un module de 1,5 mm, des roues de 12 et 36 dents ont leurs axes à 36 mm l'un de l'autre
      Et avec un module de 2 mm, des roues de 10 et 30 dents ont leurs axes à 40 mm l'un de l'autre

  @navigateur
  Règle: Les trois cartes sont comparées sans classement

    Scénario: micro:bit, Arduino, Raspberry Pi Pico
      Étant donné le livre « Pour aller plus loin » ouvert à la page « Trois cartes, à égalité »
      Alors je lis « Comparer, sans juger » dans l'appli
      Et je lis « Les trois font très bien l'affaire pour un premier robot. » dans l'appli

  @navigateur
  Règle: La calculette d'engrenages attend mon hypothèse, puis montre la question

    Contexte:
      Étant donné le livre « Pour aller plus loin » ouvert à la page « Des engrenages à imprimer »

    Scénario: Avant de parier, les curseurs sont bloqués sur l'exemple
      Alors le curseur « Module (mm) » de l'appli est bloqué
      Et je lis « diamètre roue A 18,0 mm diamètre roue B 54,0 mm entre les deux axes 36,0 mm rapport 0,33 » dans l'appli

    Scénario: 40 mm entre les axes
      Quand j'écris « 80 » comme hypothèse
      Et je choisis la raison « 2 × (10 + 30) ÷ 2 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 40 mm. Il y a 40 mm d'écart : le résultat est plus petit que ce que tu pensais. »
      Et je lis « diamètre roue A 20,0 mm diamètre roue B 60,0 mm entre les deux axes 40,0 mm rapport 0,33 » dans l'appli
      Quand je règle le curseur « Dents roue B » de l'appli sur 20
      Alors je lis « diamètre roue B 40,0 mm entre les deux axes 30,0 mm rapport 0,5 » dans l'appli
