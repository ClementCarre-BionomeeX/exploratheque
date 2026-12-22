# language: fr
# L'atelier de bande dessinée sur téléphone : rangé en panneaux, sans bandeau.
# Code : commun/telephone.js, rayons/creer/livres/atelier-bd.js, rayons/creer/bd/atelier.js.
# Changé le 22/12 (A-SIGNALER n° 6) : le cadrage prévoyait un bandeau « 📱 Plus confortable sur tablette » ; le fil
#   téléphone a fait mieux, une variante en 4 panneaux (✏️ Dessiner, 🎨 Réglages, 📄 Pages, 💾 Ma BD) qui tient à l'écran.
#   Contrat : CONTRAT.md, § 8 (variantes).

@telephone @navigateur
Fonctionnalité: L'atelier de BD sur téléphone : quatre panneaux, rien ne défile
  Dessiner une planche A4 sur un téléphone : l'atelier se range en panneaux. Chaque panneau s'ouvre d'un toucher,
  et la feuille comme la colonne d'outils tiennent dans l'écran, en portrait comme couché.

  Règle: L'atelier se range en panneaux à un toucher, sans bandeau

    Plan du scénario: L'atelier de BD sur un <écran>
      Étant donné un <écran>
      Et le livre « L'atelier de bande dessinée » ouvert
      Quand je touche l'onglet « Faire »
      Alors l'appli montre sa variante pour téléphone
      Et la variante range l'appli en au moins 2 panneaux, un seul à la fois
      Et chaque panneau de la variante s'ouvre en un toucher, et l'appli ne défile dans aucun
      Et rien ne dépasse en largeur
      Et le bandeau « plus confortable sur tablette » n'est pas à l'écran

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |
        | grand téléphone en portrait |
        | grand téléphone en paysage  |

  Règle: Ni la tablette ni l'ordinateur ne voient de bandeau

    Plan du scénario: Pas de bandeau sur <écran>
      Étant donné <écran>
      Et le livre « L'atelier de bande dessinée » ouvert
      Alors le site prend la mise en page habituelle
      Et aucun bandeau « tablette » n'est dans la page

      Exemples:
        | écran                    |
        | un ordinateur            |
        | une tablette en paysage  |
        | une tablette en portrait |
