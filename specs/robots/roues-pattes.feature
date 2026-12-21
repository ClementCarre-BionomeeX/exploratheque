# language: fr
# Rayon Les robots — planche « 🤖 Le cerveau du robot » : le livre « Roues, chenilles ou pattes ? ».
# Code : rayons/robots/livres/roues-pattes.js (rayonCercle, CIBLE_CERCLE, RAPPORT_PRESSION, pages),
#        rayons/robots/cerveau/robot.js (deplacer : deux roues indépendantes, ECART = 12 cm).

Fonctionnalité: Roues, chenilles ou pattes ?
  Un robot à deux roues n'a pas de volant : il tourne en faisant aller une roue plus vite que l'autre.
  Sur le sable, les chenilles étalent le poids ; sur les rochers, les pattes passent.

  Règle: Deux roues, deux vitesses : la roue lente est à l'intérieur du virage (moteur, sans navigateur)

    Plan du scénario: Roue gauche <gauche>, roue droite <droite>
      Étant donné un robot du simulateur dont la roue gauche va à <gauche> cm/s et la droite à <droite> cm/s
      Alors il tourne vers la <cote>
      Et il suit un cercle de <rayon> cm de rayon

      Exemples:
        | gauche | droite | cote   | rayon |
        | +10    | +20    | gauche | 18    |
        | +20    | +30    | gauche | 30    |
        | +10    | +30    | gauche | 12    |
        | +30    | +20    | droite | 30    |

    Scénario: Deux roues en sens contraires : il tourne sur place
      Étant donné un robot du simulateur dont la roue gauche va à −10 cm/s et la droite à +10 cm/s
      Alors il tourne sur place, sans avancer

  @navigateur
  Règle: Je devine le chemin avant de lancer

    Contexte:
      Étant donné le livre « Roues, chenilles ou pattes ? » ouvert à la page « Pas de volant ! »

    Plan du scénario: +10 à gauche, +20 à droite : je parie « <pari> »
      Quand à la question « Roue gauche à +10, roue droite à +20 », je choisis la carte « <pari> »
      Et je choisis la raison « <raison> »
      Et à la question « Roue gauche à +10, roue droite à +20 », je verrouille
      Alors à la question « Roue gauche à +10, roue droite à +20 », la comparaison dit « <comparaison> »
      Et à la question « Roue gauche à +10, roue droite à +20 », la comparaison dit « elle fait plus de chemin que la gauche, donc le robot tourne vers la gauche »
      Et la règle rappelée sous la comparaison dit « <rappel> »

      Exemples:
        | pari             | raison                                | comparaison                          | rappel                                                       |
        | tourner à gauche | Il tourne du côté de la roue lente    | C'est bien ce qui se passe !         | Ta raison était la bonne règle                               |
        | tourner à droite | Il tourne du côté de la roue rapide   | Ce qui se passe : tourner à gauche.  | elle pousse le robot vers l'autre côté, celui de la roue lente |

  @navigateur
  Règle: Le défi du cercle de 30 cm

    Contexte:
      Étant donné le livre « Roues, chenilles ou pattes ? » ouvert à la page « Dessiner un cercle »

    Scénario: Avant mon hypothèse, l'exemple +10 et +20 fait un cercle de 18 cm
      Alors je lis « Il suit un cercle de 18,0 cm de rayon (calculé). » dans l'appli

    Scénario: Un grand écart fait tourner serré : l'appli fait rouler mon pari, un cercle de 12 cm
      Quand je choisis la carte « +10 et +30 » de mon hypothèse
      Et je choisis la raison « Plus l'écart est grand, plus le cercle est grand »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : +20 et +30. »
      Et la comparaison de mon hypothèse dit « le cercle fait 30 cm. (+10 et +30 : 12 cm, plus serré.) »
      Et la règle rappelée sous la comparaison dit « C'est l'inverse : un grand écart fait tourner serré. »
      Et je lis « Il suit un cercle de 12,0 cm de rayon (calculé). » dans l'appli

    Scénario: Après mon hypothèse, je règle les roues moi-même
      Quand je choisis la carte « +20 et +30 » de mon hypothèse
      Et je choisis la raison « Il faut des vitesses plus proches que +10 et +20 (pas plus loin l'une de l'autre, mais plus grandes toutes les deux) »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Quand je choisis +10 pour la roue gauche
      Alors je lis « Il suit un cercle de 12,0 cm de rayon (calculé). » dans l'appli

  @navigateur
  Règle: Les chenilles étalent le poids

    Scénario: Même poids, mais pas la même surface
      Étant donné le livre « Roues, chenilles ou pattes ? » ouvert à la page « Les chenilles »
      Quand à la question « Deux robots de 2 kg sur du sable mou », je choisis la carte « pareil, même poids »
      Et je choisis la raison « Même poids, donc ils s'enfoncent pareil »
      Et à la question « Deux robots de 2 kg sur du sable mou », je verrouille
      Alors à la question « Deux robots de 2 kg sur du sable mou », la comparaison dit « Ce qui se passe : celui à chenilles. »
      Et la règle rappelée sous la comparaison dit « les chenilles l'étalent sur une bien plus grande surface »
      Et je lis « La grande surface des chenilles répartit mieux le poids que des roues » dans la page de gauche

  @navigateur
  Règle: Six pattes : toujours un triangle au sol

    Scénario: Comme un tabouret à trois pieds
      Étant donné le livre « Roues, chenilles ou pattes ? » ouvert à la page « Les pattes »
      Quand je choisis la carte « Il bouge trop vite pour avoir le temps de tomber » de mon hypothèse
      Et je choisis la raison « Comme un vélo : tant qu'on avance, on ne tombe pas »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Les trois pattes au sol font un triangle sous lui. »
      Et la règle rappelée sous la comparaison dit « le robot à six pattes tient même arrêté, une patte en l'air »
      Et je lis « comme un tabouret à trois pieds, il ne bascule pas » dans la page de gauche

  @navigateur
  Règle: Le jeu « Quel moyen pour quel terrain ? »

    Scénario: Dans un couloir bien plat, les roues
      Étant donné le livre « Roues, chenilles ou pattes ? » ouvert à la page « Quel moyen pour quel terrain ? »
      Quand à la question « Le couloir d'une maison, sol bien plat », je choisis la carte « 🦿 pattes »
      Alors à la question « Le couloir d'une maison, sol bien plat », la comparaison dit « Le meilleur choix : 🛞 roues. »
      Et à la question « Le couloir d'une maison, sol bien plat », la comparaison dit « Sur du plat, les roues sont simples, rapides et dépensent peu d'énergie. »
