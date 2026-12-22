# language: fr
# Le labo des circuits et le labo de logique sur téléphone : la palette d'outils dans un tiroir.
# Code à écrire : rayons/robots/circuits/bac.js (palette .palette-bac), rayons/robots/logique/plan.js (56 boutons),
#                 commun/plan-zoom.js (boutons de caméra à 44 px), un tiroir commun.
# Cadrage : « Verdict par atelier » : jouables avec ajustement (déjà « toucher un outil, puis toucher un trait »).
# Contrat : CONTRAT.md, § 7.

@telephone @navigateur @a-faire
Fonctionnalité: Les labos (circuits, logique) : la palette dans un tiroir
  Sur téléphone, la rangée d'outils mange la place du plan de travail. Elle se range dans un tiroir : un toucher
  pour l'ouvrir, un toucher sur l'outil (le tiroir se referme), un toucher sur le plan pour poser.

  Règle: Le tiroir est fermé à l'arrivée, le plan de travail a toute la place

    Plan du scénario: « <labo> » sur un <écran>
      Étant donné un <écran>
      Et le livre « <labo> » ouvert à la page « <page> »
      Quand je touche l'onglet « Faire »
      Alors le tiroir est fermé
      Et le bouton du tiroir dit « <nom du tiroir> »
      Et l'appli ne défile pas
      Et rien ne dépasse en largeur
      Et le bandeau « plus confortable sur tablette » n'est pas à l'écran

      Exemples:
        | labo                 | page              | écran                       | nom du tiroir |
        | Le labo des circuits | Bienvenue au labo | petit téléphone en portrait | Outils        |
        | Le labo des circuits | Bienvenue au labo | petit téléphone en paysage  | Outils        |
        | Le labo de logique   | Le plan libre     | petit téléphone en portrait | Pièces        |
        | Le labo de logique   | Le plan libre     | petit téléphone en paysage  | Pièces        |

  Règle: Un toucher ouvre le tiroir, un toucher choisit, un toucher pose

    Plan du scénario: Je pose une pièce en trois touchers dans « <labo> »
      Étant donné un petit téléphone en portrait
      Et le livre « <labo> » ouvert à la page « <page> »
      Et je touche l'onglet « Faire »
      Et je compte mes touchers à partir de maintenant
      Quand je touche le bouton du tiroir
      Alors le tiroir est ouvert
      Et toutes les cibles du tiroir font au moins 44 px
      Quand je touche la première pièce du tiroir
      Alors le tiroir est fermé
      Et la pièce que j'ai choisie est « en main »
      Quand je touche un endroit libre du plan de travail
      Alors le plan de travail a une pièce de plus
      Et il m'a fallu 3 touchers au plus

      Exemples:
        | labo                 | page              |
        | Le labo des circuits | Bienvenue au labo |
        | Le labo de logique   | Le plan libre     |

    Scénario: « ✖ » repose ce que j'ai en main sans rien poser
      Étant donné un petit téléphone en portrait
      Et le livre « Le labo de logique » ouvert à la page « Le plan libre »
      Et je touche l'onglet « Faire »
      Quand je touche le bouton du tiroir
      Et je touche la première pièce du tiroir
      Et je touche « ✖ » à côté de ce que j'ai en main
      Alors je n'ai plus rien « en main »
      Quand je touche un endroit libre du plan de travail
      Alors le plan de travail a autant de pièces qu'avant

  Règle: La caméra du plan a ses boutons « + », « − » à 44 px (pincer et glisser restent en bonus)

    Plan du scénario: Les boutons de caméra de « <labo> »
      Étant donné un petit téléphone en paysage
      Et le livre « <labo> » ouvert à la page « <page> »
      Quand je touche l'onglet « Faire »
      Alors les boutons « + » et « − » du zoom sont à l'écran, et font au moins 44 px
      Et toutes les cibles à l'écran font au moins 44 px

      Exemples:
        | labo                 | page              |
        | Le labo des circuits | Bienvenue au labo |
        | Le labo de logique   | Le plan libre     |
