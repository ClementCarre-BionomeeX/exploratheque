# language: fr
# Les deux barres du livre sur téléphone : ce qui reste visible, toujours, à un toucher.
# Code à écrire : commun/livre.js + commun/telephone.js (gabarit), commun/style.css (bloc « TÉLÉPHONE »).
# Cadrage : « Les barres (schéma) », choix T2 et T6. Contrat : CONTRAT.md, § 2.
#
#   PORTRAIT                                PAYSAGE
#   [📚] [📖 Lire] [🛠 Faire] [☰]   48 px    [📚]    |
#   ... la moitié active du livre ...       [Lire]  |  la moitié active du livre
#   (bulle du livre, s'il y en a une)       [Faire] |
#   [◀] Page 3/12 · 1/2  . . o . .  [▶]     [☰]     |  gouttière de 56 px
#                                 56 px     [◀] Page 3/12 · 1/2 . . o . . [▶]   44 px

@telephone @navigateur @a-faire
Fonctionnalité: Les barres du livre sur téléphone
  Debout, une barre en haut : 📚 Bibliothèque, 📖 Lire, 🛠 Faire, ☰. Couché, la hauteur est rare : ces quatre
  boutons passent dans une gouttière à gauche. Dans les deux sens, une barre en bas : ◀, le numéro de page, les
  points, ▶. Tout ce qui sert souvent est là, à un toucher, sans jamais défiler.

  Règle: Debout, la barre de navigation est en haut et la barre des pages en bas

    Plan du scénario: Les deux barres sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert
      Alors la barre de navigation est en haut, sur toute la largeur
      Et la barre de navigation fait au plus 48 px de haut
      Et la barre de navigation montre, de gauche à droite : « Bibliothèque », « Lire », « Faire », « Menu »
      Et la barre des pages est en bas, sur toute la largeur
      Et la barre des pages fait au plus 56 px de haut
      Et la barre des pages montre « ◀ », le numéro, les points et « ▶ »
      Et la barre des pages dit « Page 1/12 »
      Et les points de progression montrent 12 pages, dont la page 1 allumée
      Et rien ne dépasse en largeur

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | grand téléphone en portrait |

  Règle: Couché, les quatre boutons du haut passent dans une gouttière à gauche

    Plan du scénario: La gouttière et la barre des pages sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert
      Alors la barre de navigation est à gauche, sur toute la hauteur
      Et la barre de navigation fait au plus 56 px de large
      Et la barre de navigation montre, de haut en bas : « Bibliothèque », « Lire », « Faire », « Menu »
      Et la barre des pages est en bas, sur toute la largeur
      Et la barre des pages fait au plus 44 px de haut
      Et la barre des pages montre « ◀ », le numéro, les points et « ▶ »
      Et rien ne dépasse en largeur

      Exemples:
        | écran                      |
        | petit téléphone en paysage |
        | grand téléphone en paysage |

  Règle: Chaque bouton des barres fait au moins 44 px, pour un doigt

    Plan du scénario: Les cibles des barres sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert
      Alors toutes les cibles de la barre de navigation font au moins 44 px
      Et toutes les cibles de la barre des pages font au moins 44 px

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |
        | grand téléphone en portrait |
        | grand téléphone en paysage  |

  Règle: Ce que les onglets remplacent disparaît du téléphone

    Plan du scénario: Sur un <écran>, <ce qui disparaît>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert
      Alors <ce qui disparaît> à l'écran

      Exemples:
        | écran                       | ce qui disparaît                                                        |
        | petit téléphone en portrait | le bouton « ⤢ Agrandir » n'est plus                                     |
        | petit téléphone en portrait | le bouton « ▲ Replier » n'est plus                                      |
        | petit téléphone en portrait | le 📚 flottant n'est plus                                               |
        | petit téléphone en portrait | la barre du haut habituelle n'est plus                                  |
        | petit téléphone en portrait | les onglets de chapitre ne sont plus                                    |
        | petit téléphone en portrait | les boutons « ◀ Précédent » et « Suivant ▶ » sous le texte ne sont plus |
        | petit téléphone en portrait | le bouton du joueur n'est plus                                          |
        | petit téléphone en paysage  | le bouton « ⤢ Agrandir » n'est plus                                     |
        | petit téléphone en paysage  | le bouton « ▲ Replier » n'est plus                                      |
        | petit téléphone en paysage  | le 📚 flottant n'est plus                                               |
        | petit téléphone en paysage  | la barre du haut habituelle n'est plus                                  |

  Règle: ◀ et ▶ tournent les pages, en un toucher

    Scénario: ▶ avance, ◀ recule, le numéro et les points suivent
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert à la page « Le récitatif : la voix du narrateur »
      Alors la barre des pages montre « ◀ », le numéro, les points et « ▶ »
      Et les points de progression montrent 12 pages, dont la page 6 allumée
      Quand je touche ◀ dans les barres
      Alors je suis à la page 5
      Et les points de progression montrent 12 pages, dont la page 5 allumée

    Scénario: À la première page, ◀ est grisé
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Alors le bouton « ◀ » est grisé
      Et le bouton « ▶ » est actif

    Scénario: À la dernière sous-page de la dernière page, ▶ devient « 📚 Autre activité » et ramène à l'étagère
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert à la page « Petit dictionnaire de la BD »
      Quand je touche ▶ jusqu'à la dernière sous-page
      Alors le bouton « ▶ » dit « Autre activité »
      Quand je touche ▶ dans les barres
      Alors je suis sur l'étagère

    Scénario: 📚 ramène à l'étagère en un toucher
      Étant donné un petit téléphone en paysage
      Et le livre « Comment marche une BD » ouvert à la page « Les bulles »
      Quand je touche 📚 dans les barres
      Alors je suis sur l'étagère
      Et il m'a fallu 1 toucher au plus

  Règle: La bulle du livre se lit dans les deux onglets, juste au-dessus de la barre des pages

    Plan du scénario: La bulle sur l'onglet « <onglet> »
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je touche l'onglet « <onglet> »
      Et le livre dit « Bravo, tu as trouvé ! » dans sa bulle
      Alors la bulle du livre est à l'écran, juste au-dessus de la barre des pages
      Et la bulle à l'écran dit « Bravo, tu as trouvé ! »

      Exemples:
        | onglet |
        | Lire   |
        | Faire  |
