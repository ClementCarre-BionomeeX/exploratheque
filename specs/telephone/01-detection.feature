# language: fr
# Reconnaître un téléphone : par la taille de l'écran et le doigt, jamais par le nom du navigateur.
# Code à écrire : commun/style.css (bloc « TÉLÉPHONE »), commun/telephone.js (matchMedia, estTelephone()).
# Cadrage : choix T1. La règle : (max-width: 600px), (max-height: 500px) and (pointer: coarse).
# Contrat : specs/telephone/CONTRAT.md, § 1.

@telephone @navigateur
Fonctionnalité: Le site reconnaît un téléphone à son écran
  Un écran étroit (600 px de large au plus) est un téléphone debout. Un écran peu haut (500 px au plus) qu'on touche
  du doigt est un téléphone couché. Tout le reste garde la double page habituelle. Le site ne demande jamais au
  navigateur comment il s'appelle.

  Règle: Un écran étroit, ou un écran bas et tactile, prend la mise en page téléphone

    @a-faire
    Plan du scénario: <appareil> (<largeur> × <hauteur>, <doigt>) est un téléphone
      Étant donné un écran de <largeur> × <hauteur>, <doigt>
      Et le livre « Comment marche une BD » ouvert
      Alors le site prend la mise en page téléphone

      Exemples:
        | appareil                                   | largeur | hauteur | doigt       |
        | Un petit téléphone debout                  | 360     | 740     | tactile     |
        | Un grand téléphone debout                  | 412     | 915     | tactile     |
        | Un petit téléphone couché                  | 740     | 360     | tactile     |
        | Un grand téléphone couché                  | 915     | 412     | tactile     |
        | Un très petit téléphone                    | 320     | 568     | tactile     |
        | Un écran de 600 px de large, juste à la limite | 600  | 960     | tactile     |
        | Un téléphone couché de 500 px de haut, juste à la limite | 900 | 500 | tactile |
        | Une fenêtre d'ordinateur rétrécie          | 500     | 800     | à la souris |

  Règle: Une tablette ou un ordinateur garde la double page habituelle

    Plan du scénario: <appareil> (<largeur> × <hauteur>, <doigt>) n'est pas un téléphone
      Étant donné un écran de <largeur> × <hauteur>, <doigt>
      Et le livre « Comment marche une BD » ouvert
      Alors le site prend la mise en page habituelle

      Exemples:
        | appareil                                         | largeur | hauteur | doigt       |
        | Un ordinateur                                    | 1280    | 800     | à la souris |
        | Une tablette couchée                             | 1024    | 768     | tactile     |
        | Une tablette debout                              | 800     | 1200    | tactile     |
        | Une petite tablette debout, 1 px au-dessus de la limite | 601 | 962   | tactile     |
        | Une tablette couchée, 1 px au-dessus de la limite | 960    | 501     | tactile     |
        | Une fenêtre d'ordinateur large mais basse (souris) | 1280  | 450     | à la souris |

  Règle: Le nom du navigateur ne compte pas

    Scénario: Un navigateur qui se dit « iPhone » sur un grand écran à souris garde la double page
      Étant donné un écran de 1280 × 800, à la souris, dans un navigateur qui se présente comme un iPhone
      Et le livre « Comment marche une BD » ouvert
      Alors le site prend la mise en page habituelle

    @a-faire
    Scénario: Un navigateur qui se dit « ordinateur de bureau » sur un petit écran tactile est un téléphone
      Étant donné un écran de 360 × 740, tactile, dans un navigateur qui se présente comme un ordinateur de bureau
      Et le livre « Comment marche une BD » ouvert
      Alors le site prend la mise en page téléphone

    Scénario: Le programme commun du site ne lit jamais le nom du navigateur
      Alors le programme du site ne lit jamais le nom du navigateur

    @a-faire
    Scénario: La règle est écrite une fois dans la feuille de style et une fois dans le programme, à l'identique
      Alors la règle de détection est la même dans la feuille de style et dans le programme

  Règle: Tourner l'appareil garde le téléphone, et garde ma page

    @a-faire
    Scénario: Un téléphone qu'on couche reste un téléphone, à la même page
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert à la page « Remets les cases dans l'ordre »
      Quand je tourne l'appareil
      Alors le site prend la mise en page téléphone
      Et je suis toujours à la page 3
      Et la barre de navigation est à gauche, sur toute la hauteur
      Quand je tourne l'appareil
      Alors la barre de navigation est en haut, sur toute la largeur
      Et je suis toujours à la page 3
