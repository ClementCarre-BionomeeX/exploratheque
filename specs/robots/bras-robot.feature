# language: fr
# Rayon Les robots — planche « 🤖 Le cerveau du robot » : le livre « Le bras qui attrape ».
# Code : rayons/robots/livres/bras-robot.js (commande directe, viser un point, la balle et le gobelet),
#        rayons/robots/cerveau/bras.js (direct, inverse, portee, tombe ; bras de 10 cm, avant-bras de 8 cm).

Fonctionnalité: Le bras qui attrape
  Un bras à deux moteurs : des angles on calcule où est la main, et d'un point voulu on calcule les
  angles — deux façons de plier le bras, ou aucune si le point est trop loin.

  Règle: Des angles à la main (moteur, sans navigateur)

    Plan du scénario: Épaule <epaule>°, coude <coude>°
      Alors avec l'épaule à <epaule>° et le coude à <coude>°, la main est à <devant> cm devant et <haut> cm de haut

      Exemples:
        | epaule | coude | devant | haut |
        | 90     | 0     | 0      | 18   |
        | 0      | 90    | 10     | 8    |
        | 45     | 0     | 12,7   | 12,7 |
        | 60     | 45    | 2,9    | 16,4 |

  Règle: De la main aux angles : deux solutions, ou aucune (moteur, sans navigateur)

    Scénario: Coude en haut ou coude en bas
      Alors pour mettre la main à 10 cm devant et 8 cm de haut, le calcul propose « coude en haut » (épaule 77,3°, coude -90°) et « coude en bas » (épaule 0°, coude 90°)

    Plan du scénario: Le point (<x>, <y>) est <portee>
      Alors le point à <x> cm devant et <y> cm de haut est <portee> du bras

      Exemples:
        | x  | y | portee    |
        | 10 | 8 | à portée  |
        | 20 | 0 | trop loin |
        | 1  | 0 | trop près |

    Scénario: La balle lâchée au-dessus du gobelet y tombe
      Alors une balle lâchée à −10,5 cm tombe dans le gobelet
      Et une balle lâchée à 13 cm tombe sur la table

  @navigateur
  Règle: Je règle les angles, le livre calcule la main

    Scénario: La commande directe
      Étant donné le livre « Le bras qui attrape » ouvert à la page « Un moteur qui sait s'arrêter »
      Alors je lis « 💪 épaule 60° 💪 coude 45° ✋ main 2,9 cm devant, 16,4 cm de haut » dans l'appli
      Quand je règle le curseur « Angle Épaule » de l'appli sur 90
      Et je règle le curseur « Angle Coude » de l'appli sur 0
      Alors je lis « 💪 épaule 90° 💪 coude 0° ✋ main 0,0 cm devant, 18,0 cm de haut » dans l'appli

    Scénario: Où va la main ? Tout en haut
      Étant donné le livre « Le bras qui attrape » ouvert à la page « Des angles à la main »
      Quand à la question « Épaule à 90° (bras vers le haut) et coude à 0° », je choisis la carte « devant, à hauteur d'épaule »
      Et je choisis la raison « C'est le coude qui décide où va la main »
      Et à la question « Épaule à 90° (bras vers le haut) et coude à 0° », je verrouille
      Alors à la question « Épaule à 90° (bras vers le haut) et coude à 0° », la comparaison dit « Ce qui se passe : tout en haut. »
      Et à la question « Épaule à 90° (bras vers le haut) et coude à 0° », la comparaison dit « la main est à 10 + 8 = 18 cm au-dessus de l'épaule »
      Et la règle rappelée sous la comparaison dit « Le coude ne bouge que l'avant-bras ; c'est l'épaule qui oriente tout le bras. »
      Et je lis « ✋ main 0,0 cm devant, 18,0 cm de haut » dans l'appli

  @navigateur
  Règle: Je touche un point, le bras calcule ses angles

    Contexte:
      Étant donné le livre « Le bras qui attrape » ouvert à la page « Je veux la main ICI »

    Scénario: Deux façons de plier le bras
      Quand je choisis la carte « une seule » de mon hypothèse
      Et je choisis la raison « Les côtés du triangle sont connus, donc il n'y a qu'un triangle »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : deux. »
      Et la règle rappelée sous la comparaison dit « on peut le poser de deux façons : pointe (le coude) vers le haut, ou vers le bas »
      Et je lis « Il y a presque toujours deux façons d'atteindre le même point : coude en haut, ou coude en bas. » dans la page de gauche

    Scénario: La main va où je touche, et « L'autre solution » replie le coude de l'autre côté
      Quand je choisis la carte « deux » de mon hypothèse
      Et je choisis la raison « Le triangle épaule-coude-main peut se retourner : coude en haut ou coude en bas »
      Et je verrouille mon hypothèse
      Et je touche le dessin du bras à 0 cm devant et 14 cm de haut
      Alors je lis « (coude en haut). Les traits pointillés montrent les deux façons possibles. » dans l'appli
      Quand je touche le bouton « 🔁 L'autre solution »
      Alors je lis « (coude en bas). Les traits pointillés montrent les deux façons possibles. » dans l'appli

  @navigateur
  Règle: Hors du grand cercle, aucun angle ne marche

    Scénario: Le bras ne s'allonge pas
      Étant donné le livre « Le bras qui attrape » ouvert à la page « Trop loin, trop près »
      Quand je choisis la carte « Le bras tout tendu vers le point » de mon hypothèse
      Et je choisis la raison « Le bras se tend autant qu'il faut »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Aucun : c'est impossible. »
      Et la règle rappelée sous la comparaison dit « Un bras de robot ne s'allonge pas : tout tendu, il fait 18 cm, pas plus. »
      Et je lis « Aucun ! Le triangle est impossible » dans la page de gauche

  @navigateur
  Règle: La balle dans le gobelet

    Contexte:
      Étant donné le livre « Le bras qui attrape » ouvert à la page « La balle dans le gobelet »

    Scénario: Trop loin de la balle, la pince se ferme sur du vide
      Quand je touche le bouton « ✊ Attraper »
      Alors je lis « ✊ La pince se ferme… sur du vide. Approche la main plus près de la balle. » dans l'appli

  @navigateur
  Règle: Le bras sait où est sa main sans la regarder

    Scénario: Les capteurs d'angle suffisent
      Étant donné le livre « Le bras qui attrape » ouvert à la page « Les yeux fermés »
      Alors je lis « Les capteurs d'angle disent : épaule 60°, coude 45°. » dans l'appli
      Et je lis « Le cerveau calcule : la main est à 2,9 cm devant et 16,4 cm de haut, sans rien regarder. » dans l'appli
