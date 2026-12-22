# language: fr
# Les pages d'accueil sur téléphone : l'étagère, les parcours. Ce sont des listes : elles défilent.
# Code à écrire : commun/etagere.js (rangée de raccourcis), commun/style.css (bloc « TÉLÉPHONE »), parcours.html.
# Cadrage : « Classement par composant », n° 6 ; choix T5 (les pages d'accueil défilent, une rangée de raccourcis
#   amène à chaque rayon en un toucher) ; choix T7 (l'Atelier de chimie est hors chantier). Contrat : CONTRAT.md, § 10.

@telephone @navigateur
Fonctionnalité: L'étagère et les parcours sur téléphone
  L'étagère range 193 livres dans 10 rayons : c'est une liste, elle défile de haut en bas (et seulement de haut en
  bas). Pour ne pas chercher, une rangée de raccourcis en haut amène à chaque rayon en un toucher.

  Règle: Rien ne dépasse en largeur (c'est déjà vrai aujourd'hui, ça doit le rester)

    Plan du scénario: L'étagère sur un <écran>
      Étant donné un <écran>
      Et l'étagère ouverte
      Alors rien ne dépasse en largeur

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |
        | grand téléphone en portrait |
        | grand téléphone en paysage  |

    Plan du scénario: La page « <page> » sur un <écran>
      Étant donné un <écran>
      Et la page « <page> » ouverte
      Alors rien ne dépasse en largeur

      Exemples:
        | page     | écran                       |
        | Parcours | petit téléphone en portrait |
        | Parcours | petit téléphone en paysage  |
        | Crédits  | petit téléphone en portrait |

  Règle: Chaque rayon est à un toucher

    @a-faire
    Plan du scénario: Les raccourcis des rayons sur un <écran>
      Étant donné un <écran>
      Et l'étagère ouverte
      Alors une rangée de raccourcis montre les 10 rayons, sans défiler de haut en bas
      Quand je touche le raccourci du rayon « <rayon> »
      Alors le titre de ce rayon est à l'écran
      Et il m'a fallu 1 toucher au plus

      Exemples:
        | écran                       | rayon             |
        | petit téléphone en portrait | Les robots        |
        | petit téléphone en portrait | Créer et raconter |
        | petit téléphone en paysage  | Le vivant         |
        | grand téléphone en portrait | L'énergie         |

  Règle: Chaque cible fait au moins 44 px

    @a-faire
    Plan du scénario: Les cibles de l'étagère sur un <écran>
      Étant donné un <écran>
      Et l'étagère ouverte
      Alors toutes les cibles à l'écran font au moins 44 px

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |

    @a-faire
    Scénario: Les cibles de la page des parcours
      Étant donné un petit téléphone en portrait
      Et la page « Parcours » ouverte
      Alors toutes les cibles à l'écran font au moins 44 px

  Règle: Tablette et ordinateur : pas de rangée de raccourcis en plus

    # Passe aujourd'hui : garde-fou.
    Plan du scénario: L'étagère habituelle sur <écran>
      Étant donné <écran>
      Et l'étagère ouverte
      Alors aucune rangée de raccourcis de rayons n'est à l'écran
      Et rien ne dépasse en largeur

      Exemples:
        | écran                   |
        | un ordinateur           |
        | une tablette en paysage |
