# language: fr
# La règle « tout en un clic » (Clément, 22/12) : un toucher, sans défiler, sans geste à deux doigts, sans appui long.
# Code à écrire : commun/telephone.js, commun/style.css (bloc « TÉLÉPHONE ») ; les gestes existants restent en bonus.
# Cadrage : « La règle « tout en un clic » », point 8 (gestes). Contrat : CONTRAT.md, § 6.
# Les mesures livre par livre sont dans 20-invariants-echantillon.feature et 21-invariants-tous-les-livres.feature.

@telephone @navigateur @a-faire
Fonctionnalité: Tout en un toucher : aucun geste n'est le seul chemin
  « Il faut que tout soit dispo en un clic ; le défilement, l'appui sur plusieurs touches, tout ça c'est du bad
  design qui fait que les gens passent à autre chose. » Glisser, pincer, garder le doigt appuyé restent possibles,
  mais toujours avec un bouton qui fait la même chose.

  Règle: Les actions de tous les instants sont à UN toucher, depuis n'importe quelle page

    Plan du scénario: <action> en un toucher, sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert à la page « Les bulles »
      Et je compte mes touchers à partir de maintenant
      Quand je touche <bouton>
      Alors <résultat>
      Et il m'a fallu 1 toucher au plus

      Exemples:
        | action              | écran                       | bouton              | résultat                     |
        | Aller sur Faire     | petit téléphone en portrait | l'onglet « Faire »  | l'onglet « Faire » est ouvert |
        | Aller sur Faire     | petit téléphone en paysage  | l'onglet « Faire »  | l'onglet « Faire » est ouvert |
        | Page suivante       | petit téléphone en portrait | ▶ dans les barres   | je suis à la page 6          |
        | Page suivante       | petit téléphone en paysage  | ▶ dans les barres   | je suis à la page 6          |
        | Page précédente     | petit téléphone en portrait | ◀ dans les barres   | je suis à la page 4          |
        | Retour à l'étagère  | petit téléphone en portrait | 📚 dans les barres  | je suis sur l'étagère        |
        | Ouvrir le menu      | petit téléphone en paysage  | ☰ dans les barres   | le menu est ouvert           |

  Règle: Rien ne défile, ni le texte ni l'appli

    Plan du scénario: « <livre> », page « <page> », sur un <écran> : ni Lire ni Faire ne défile
      Étant donné un <écran>
      Et le livre « <livre> » ouvert à la page « <page> »
      Alors l'onglet « Lire » est ouvert
      Et le texte ne défile pas
      Quand je touche l'onglet « Faire »
      Alors l'appli ne défile pas
      Et rien ne dépasse en largeur

      Exemples:
        | livre                              | page                        | écran                       |
        | Comment marche une BD              | Une planche, des cases      | petit téléphone en portrait |
        | Comment marche une BD              | Une planche, des cases      | petit téléphone en paysage  |
        | Comment marche une BD              | Petit dictionnaire de la BD | petit téléphone en portrait |
        | Comment marche une BD              | Petit dictionnaire de la BD | grand téléphone en paysage  |
        | Le secret des labyrinthes parfaits | Le compteur magique         | petit téléphone en portrait |
        | Le secret des labyrinthes parfaits | Le compteur magique         | petit téléphone en paysage  |
        | Plus vite, moins vite, à l'envers  | Le pont en H                | grand téléphone en portrait |
        | Plus vite, moins vite, à l'envers  | Le pont en H                | grand téléphone en paysage  |

  Règle: Chaque cible fait au moins 44 px

    Plan du scénario: Les cibles de « <livre> », onglet par onglet, sur un <écran>
      Étant donné un <écran>
      Et le livre « <livre> » ouvert
      Alors l'onglet « Lire » est ouvert
      Et toutes les cibles à l'écran font au moins 44 px
      Quand je touche l'onglet « Faire »
      Alors toutes les cibles à l'écran font au moins 44 px

      Exemples:
        | livre                              | écran                       |
        | Comment marche une BD              | petit téléphone en portrait |
        | Comment marche une BD              | petit téléphone en paysage  |
        | Le secret des labyrinthes parfaits | petit téléphone en portrait |
        | Le chemin le plus court            | grand téléphone en portrait |

  Règle: Un mot expliqué s'ouvre d'un toucher, et sa bulle tient dans l'écran

    Scénario: Je touche « planche », la bulle l'explique sans sortir de l'écran
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Alors l'onglet « Lire » est ouvert
      Quand je touche le mot savant « planche »
      Alors une petite bulle explique : « Une page entière de bande dessinée. »
      Et la petite bulle du mot tient dans l'écran

  Règle: Le zoom se fait avec « + » et « − » ; pincer n'est qu'un bonus

    Plan du scénario: « + » et « − » dans « <atelier> »
      Étant donné un petit téléphone en portrait
      Et le livre « <atelier> » ouvert à la page « <page> »
      Quand je touche l'onglet « Faire »
      Alors les boutons « + » et « − » du zoom sont à l'écran, et font au moins 44 px

      Exemples:
        | atelier              | page              |
        | Le labo des circuits | Bienvenue au labo |
        | Le labo de logique   | Le plan libre     |
        | Atelier à blocs      | Le pion           |

  Règle: « Garde le doigt appuyé » a toujours un interrupteur à côté (voir 11-vitesse-sens.feature)

  Règle: Glisser-déposer a toujours « toucher pour choisir, toucher pour poser » (voir 08-ateliers-blocs.feature)
