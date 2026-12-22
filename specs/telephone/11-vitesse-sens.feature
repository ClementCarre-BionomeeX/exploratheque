# language: fr
# « Plus vite, moins vite, à l'envers » : le bouton « ⚡ Appuie (garde le doigt) » est doublé d'un interrupteur.
# Code à écrire : rayons/robots/livres/vitesse-sens.js (aLaMain : .gros-bouton-rob).
# Cadrage : point 8 (un « garde le doigt appuyé »), « Verdict par atelier » : jouable, à doubler (l'appui long est
#   interdit par la règle « tout en un clic »). Contrat : CONTRAT.md, § 9.

@telephone @navigateur @a-faire
Fonctionnalité: Allumer le moteur sans garder le doigt appuyé
  À la page « Allumer, éteindre… à la main », on allume le moteur en gardant le doigt sur un gros bouton. Sur un
  téléphone, un interrupteur « Marche / Arrêt » fait la même chose : un toucher allume, un toucher éteint.

  Règle: Un interrupteur double le bouton à tenir

    Plan du scénario: L'interrupteur sur un <écran>
      Étant donné un <écran>
      Et le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Allumer, éteindre… à la main »
      Quand je touche ▶ jusqu'à la sous-page de ma boîte d'hypothèse
      Et je choisis la carte « la moitié du temps » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors l'onglet « Faire » est ouvert
      Et l'appli a un interrupteur « Marche »
      Et l'interrupteur est sur arrêt
      Quand je touche l'interrupteur
      Alors l'interrupteur est sur marche
      Et le moteur tourne, sans que je garde le doigt sur l'écran
      Quand je touche l'interrupteur
      Alors l'interrupteur est sur arrêt
      Et le moteur ne tourne plus, sans que je garde le doigt sur l'écran

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |

    Scénario: Changer de page éteint le moteur
      Étant donné un petit téléphone en portrait
      Et le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Allumer, éteindre… à la main »
      Quand je touche ▶ jusqu'à la sous-page de ma boîte d'hypothèse
      Et je choisis la carte « la moitié du temps » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche l'interrupteur
      Et je touche ▶ dans les barres
      Et je touche ◀ dans les barres
      Et je touche l'onglet « Faire »
      Alors l'interrupteur est sur arrêt

    Scénario: L'appli de cette page tient à l'écran, avec son interrupteur
      Étant donné un petit téléphone en paysage
      Et le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Allumer, éteindre… à la main »
      Quand je touche l'onglet « Faire »
      Alors l'appli ne défile pas
      Et toutes les cibles à l'écran font au moins 44 px
