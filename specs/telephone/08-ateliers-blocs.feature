# language: fr
# Les huit ateliers à blocs sur téléphone : la réserve dans un tiroir, toucher pour choisir, toucher pour poser.
# Code à écrire : commun/reserve-blocs.js et les espaces Blockly (rayons/labyrinthes/blocs/espace.js,
#   rayons/probabilites/moteur/atelier-blockly.js, rayons/robots/cerveau/espace.js, rayons/science/methode/blocs-machines.js,
#   les ateliers du processeur).
# Cadrage : point 8 (la réserve prend 299 px sur 300 : aucune place pour le programme en portrait ; glisser-déposer
# seul), « Verdict par atelier » : variante nécessaire. Contrat : CONTRAT.md, § 7.
# Les huit : labyrinthes, dés, robot (deux), processeur (trois), machines mystères.

@telephone @navigateur @a-faire
Fonctionnalité: Les ateliers à blocs : la réserve dans un tiroir « ➕ Blocs »
  Aujourd'hui la réserve de blocs prend toute la largeur d'un téléphone, et il faut faire glisser un bloc pour le
  poser. Sur téléphone, la réserve se range dans un tiroir. Je touche « ➕ Blocs », je touche un bloc (il est « en
  main »), je touche l'endroit du programme où le poser. Faire glisser reste possible, en bonus.

  Règle: La réserve est rangée, le programme a la place

    Plan du scénario: « <atelier> » sur un <écran>
      Étant donné un <écran>
      Et le livre « <atelier> » ouvert
      Quand je touche l'onglet « Faire »
      Alors le tiroir est fermé
      Et le bouton du tiroir dit « Blocs »
      Et le programme occupe au moins 90 % de la largeur de l'appli
      Et l'appli ne défile pas
      Et rien ne dépasse en largeur

      Exemples:
        | atelier                                 | écran                       |
        | Atelier à blocs                         | petit téléphone en portrait |
        | Atelier à blocs                         | petit téléphone en paysage  |
        | Atelier à blocs des dés                 | petit téléphone en portrait |
        | Atelier à blocs des dés                 | petit téléphone en paysage  |
        | Programmer avec des blocs               | petit téléphone en portrait |
        | Programmer avec des blocs               | petit téléphone en paysage  |
        | L'atelier du robot                      | petit téléphone en portrait |
        | L'atelier du robot                      | petit téléphone en paysage  |
        | Programmer mon processeur               | petit téléphone en portrait |
        | Programmer mon processeur               | petit téléphone en paysage  |
        | Ma souris a un processeur               | petit téléphone en portrait |
        | Ma souris a un processeur               | petit téléphone en paysage  |
        | Mon processeur fabrique des labyrinthes | petit téléphone en portrait |
        | Mon processeur fabrique des labyrinthes | petit téléphone en paysage  |

    Scénario: L'atelier des machines mystères, une fois ses blocs montrés
      Étant donné un petit téléphone en portrait
      Et le livre « L'atelier des machines mystères » ouvert à la page « Écrire une règle avec des blocs »
      # Le texte de cette page est long : le « Montre-moi » est sur une sous-page suivante, atteinte par ▶.
      Quand j'avance avec ▶ jusqu'au premier « Montre-moi » de la page, sans défiler, et je le touche
      Alors l'onglet « Faire » est ouvert
      Et le tiroir est fermé
      Et le bouton du tiroir dit « Blocs »
      Et le programme occupe au moins 90 % de la largeur de l'appli
      Et l'appli ne défile pas

  Règle: Toucher pour choisir, toucher pour poser

    Plan du scénario: Je pose un bloc sans le faire glisser, dans « <atelier> »
      Étant donné un petit téléphone en portrait
      Et le livre « <atelier> » ouvert
      Et je touche l'onglet « Faire »
      Et je compte mes touchers à partir de maintenant
      Quand je touche le bouton du tiroir
      Alors le tiroir est ouvert
      Quand je touche le premier bloc du tiroir
      Alors le tiroir est fermé
      Et le bloc que j'ai choisi est « en main »
      Quand je touche un endroit libre du programme
      Alors le programme a un bloc de plus
      Et je n'ai plus rien « en main »
      Et il m'a fallu 3 touchers au plus

      Exemples:
        | atelier                                 |
        | Atelier à blocs                         |
        | Atelier à blocs des dés                 |
        | Programmer avec des blocs               |
        | L'atelier du robot                      |
        | Programmer mon processeur               |
        | Ma souris a un processeur               |
        | Mon processeur fabrique des labyrinthes |

    Scénario: Dans l'atelier des machines mystères aussi
      Étant donné un petit téléphone en portrait
      Et le livre « L'atelier des machines mystères » ouvert à la page « Écrire une règle avec des blocs »
      # Le texte de cette page est long : le « Montre-moi » est sur une sous-page suivante, atteinte par ▶.
      Et j'avance avec ▶ jusqu'au premier « Montre-moi » de la page, sans défiler, et je le touche
      Quand je touche le bouton du tiroir
      Et je touche le premier bloc du tiroir
      Et je touche un endroit libre du programme
      Alors le programme a un bloc de plus

    Scénario: « ✖ » repose le bloc que j'ai en main
      Étant donné un petit téléphone en portrait
      Et le livre « Atelier à blocs » ouvert
      Et je touche l'onglet « Faire »
      Quand je touche le bouton du tiroir
      Et je touche le premier bloc du tiroir
      Et je touche « ✖ » à côté de ce que j'ai en main
      Alors je n'ai plus rien « en main »
      Quand je touche un endroit libre du programme
      Alors le programme a autant de blocs qu'avant

  Règle: Jeter un bloc sans le faire glisser jusqu'à la corbeille

    Scénario: Je touche un bloc, puis « 🗑 »
      Étant donné un petit téléphone en portrait
      Et le livre « Atelier à blocs » ouvert
      Et je touche l'onglet « Faire »
      Et je touche le bouton du tiroir
      Et je touche le premier bloc du tiroir
      Et je touche un endroit libre du programme
      Quand je touche le dernier bloc du programme, puis « 🗑 »
      Alors le programme a un bloc de moins

  Règle: Le zoom du programme a ses boutons

    Scénario: « + » grossit les blocs, « − » les rapetisse
      Étant donné un petit téléphone en portrait
      Et le livre « Atelier à blocs » ouvert
      Et je touche l'onglet « Faire »
      Alors les boutons « + » et « − » du zoom sont à l'écran, et font au moins 44 px
      Quand je touche « + » du zoom
      Alors les blocs du programme sont plus gros
      Quand je touche « − » du zoom
      Alors les blocs du programme sont plus petits

  Règle: Mon travail s'enregistre tout seul (voir 12-mes-projets.feature)
