# language: fr
# Les applis trop grandes pour être seulement rétrécies : une variante « téléphone », en panneaux.
# Code à écrire : les livres du processeur (rayons/robots/livres/ual.js, registres.js, memoire-vive.js, processeur.js,
#   programmer-octets.js, processeur-v2.js…), rayons/energie/livres/machine.js, rayons/vivant/livres/fiches-especes.js.
# Cadrage : point 3 (réduire l'appli la rendrait illisible : échelle < 0,75), choix T4, « Verdict par atelier ».
#   Échelles nécessaires en 360×740 : fiches-especes 0,03 ; labo-logique et processeur-v2 0,13 ; machine à énergie 0,41.
# Contrat : CONTRAT.md, § 8.
# En attendant sa variante, une appli peut montrer le bandeau « 📱 Plus confortable sur tablette » (10-atelier-bd.feature) ;
# ces scénarios-ci décrivent la CIBLE : la variante est là, il n'y a plus de bandeau.

@telephone @navigateur @a-faire
Fonctionnalité: Les variantes « téléphone » : le processeur, la machine à énergie, les fiches d'espèces
  Une appli qu'il faudrait rétrécir à moins des trois quarts de sa taille devient illisible. Elle est alors rangée
  en panneaux : un seul à l'écran, les autres à un toucher. Rien ne défile, rien n'est caché sans bouton.

  Règle: Le processeur se range en panneaux (le programme, la mémoire, les registres…)

    Plan du scénario: « <livre> » sur un <écran>
      Étant donné un <écran>
      Et le livre « <livre> » ouvert
      Quand je touche l'onglet « Faire »
      Alors l'appli montre sa variante pour téléphone
      Et la variante range l'appli en au moins 2 panneaux, un seul à la fois
      Et chaque panneau de la variante s'ouvre en un toucher, et l'appli ne défile dans aucun
      Et rien ne dépasse en largeur
      Et le bandeau « plus confortable sur tablette » n'est pas à l'écran

      Exemples:
        | livre                       | écran                       |
        | L'UAL et l'accumulateur     | petit téléphone en portrait |
        | Registres et compteur       | petit téléphone en portrait |
        | La mémoire vive             | petit téléphone en portrait |
        | Le processeur               | petit téléphone en portrait |
        | Le processeur               | petit téléphone en paysage  |
        | Programmer en octets        | petit téléphone en portrait |
        | Le processeur labyrinthe    | petit téléphone en portrait |
        | Le processeur labyrinthe v2 | petit téléphone en portrait |
        | Le processeur labyrinthe v2 | petit téléphone en paysage  |

    Scénario: Un « Montre-moi » ouvre le panneau où il se passe quelque chose
      Étant donné un petit téléphone en portrait
      Et le livre « Le processeur » ouvert à la page « Le programme ET les nombres »
      Quand je touche le premier « Montre-moi » de la page
      Alors l'onglet « Faire » est ouvert
      Et l'appli montre sa variante pour téléphone
      Et l'appli ne défile pas

  Règle: La machine à énergie range son budget et ses défis dans des panneaux

    Plan du scénario: « La machine à énergie » sur un <écran>
      Étant donné un <écran>
      Et le livre « La machine à énergie » ouvert
      Quand je touche l'onglet « Faire »
      Alors l'appli montre sa variante pour téléphone
      Et la variante range l'appli en au moins 2 panneaux, un seul à la fois
      Et chaque panneau de la variante s'ouvre en un toucher, et l'appli ne défile dans aucun
      Et le bandeau « plus confortable sur tablette » n'est pas à l'écran

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |

  Règle: Les fiches d'espèces : une grille qu'on feuillette, pas une liste de 19 000 px

    Plan du scénario: La galerie des fiches sur un <écran>
      Étant donné un <écran>
      Et le livre « Les fiches des espèces » ouvert
      Quand je touche l'onglet « Faire »
      Alors l'appli montre sa variante pour téléphone
      Et l'appli ne défile pas
      Et toutes les cibles à l'écran font au moins 44 px
      Et la galerie des fiches se feuillette : « suivantes ▶ » montre d'autres fiches, sans défiler
      Et le bandeau « plus confortable sur tablette » n'est pas à l'écran

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |

    Scénario: « Montre-moi toutes les fiches » garde la grille en pages
      Étant donné un petit téléphone en portrait
      Et le livre « Les fiches des espèces » ouvert
      Quand je touche le premier « Montre-moi » de la page
      Alors l'onglet « Faire » est ouvert
      Et l'appli ne défile pas
