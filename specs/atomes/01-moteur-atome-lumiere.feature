# language: fr
# Rayon Atomes : les calculs purs derrière « C'est quoi, un atome ? » et « La lumière et les couleurs ».
# Code décrit : rayons/atomes/atome/calculs.js (couches, mains, charge, zoom, jeu « qui se tient la main »,
# neutrons), rayons/atomes/atome/noyaux.js (noyaux stables), rayons/atomes/lumiere/calculs.js (photon,
# diffusion, lampes, peintures). Pas de navigateur : les règles sont vérifiées directement sur le moteur.
Fonctionnalité: Les règles de l'atome et de la lumière
  Derrière les livres du rayon Atomes, il y a de petits calculs. Ils disent comment les électrons
  se rangent, combien de « mains » a un atome, si un noyau tient, et ce que devient la lumière.

  Règle: Les électrons se rangent par couches de 2, puis 8, puis 8 (moteur, sans navigateur)

    Plan du Scénario: Les couches de <atome>
      Quand je range les électrons de l'atome « <atome> »
      Alors ses couches sont « <couches> »
      Et il a <mains> pour se lier

      Exemples:
        | atome     | couches | mains                           |
        | hydrogène | 1       | 1 main                          |
        | hélium    | 2       | 0 main                          |
        | carbone   | 2, 4    | 4 mains                         |
        | azote     | 2, 5    | 3 mains                         |
        | oxygène   | 2, 6    | 2 mains                         |
        | néon      | 2, 8    | 0 main                          |
        | sodium    | 2, 8, 1 | aucune main (il préfère donner) |
        | chlore    | 2, 8, 7 | 1 main                          |

    Plan du Scénario: La charge de <protons> protons et <electrons> électrons
      Alors un atome de <protons> protons et <electrons> électrons est « <nom> »

      Exemples:
        | protons | electrons | nom                |
        | 6       | 6         | neutre             |
        | 11      | 10        | ion positif (+1)   |
        | 17      | 18        | ion négatif (−1)   |
        | 8       | 10        | ion négatif (−2)   |

  Règle: Dans une molécule, chaque atome tient toutes ses mains (moteur, sans navigateur)

    Plan du Scénario: Le niveau « <niveau> » a une solution
      Quand je cherche comment relier les atomes du niveau « <niveau> »
      Alors la solution utilise <paires> paires partagées et tous les atomes sont reliés
      Et la molécule obtenue s'écrit « <formule> »

      Exemples:
        | niveau                    | paires | formule |
        | Deux hydrogènes           | 1      | H₂      |
        | L'eau                     | 2      | H₂O     |
        | L'ammoniac                | 3      | NH₃     |
        | Le méthane                | 4      | CH₄     |
        | Deux oxygènes             | 2      | O₂      |
        | Un carbone, deux oxygènes | 4      | CO₂     |
        | Deux azotes               | 3      | N₂      |
        | Hydrogène et chlore       | 1      | HCl     |

    Scénario: Un hydrogène n'a qu'une main : pas de deuxième lien
      Étant donné les atomes du niveau « L'eau » avec l'oxygène déjà relié au premier hydrogène
      Alors je peux encore relier l'oxygène au deuxième hydrogène
      Mais je ne peux plus relier l'oxygène au premier hydrogène
      Et le niveau n'est pas fini : il reste 1 main libre à l'oxygène

  Règle: Le nombre de neutrons décide si le noyau tient (moteur, sans navigateur)

    Plan du Scénario: <neutrons> neutrons pour le <atome>
      Alors pour le noyau de « <atome> » avec <neutrons> neutrons, l'avis est « <avis> »

      Exemples:
        | atome       | neutrons | avis                                   |
        | carbone     | 6        | comme dans la nature                   |
        | carbone     | 8        | un peu trop de neutrons                |
        | carbone     | 12       | bien trop de neutrons                  |
        | oxygène     | 6        | un peu trop peu de neutrons            |
        | technétium  | 55       | aucun noyau stable pour cet élément    |

    Scénario: Pour le fer, « autant de neutrons que de protons » reste la règle la plus proche
      Quand j'estime 26 neutrons pour le noyau de « fer »
      Alors les noyaux stables du fer ont « 28, 30, 31, 32 » neutrons
      Et mon estimation est à 2 neutrons du plus proche, ce qui compte comme tout près
      Et la règle qui marche le mieux ici est « autant de neutrons que de protons »

  Règle: Le zoom va de 1 centimètre jusqu'au noyau, dix fois plus près à chaque étape (moteur, sans navigateur)

    Scénario: Huit zooms pour passer du centimètre à l'atome
      Alors la fenêtre de zoom n° 0 mesure « 1 centimètre »
      Et la fenêtre de zoom n° 8 mesure « 1 dix-millionième de millimètre (100 picomètres) »
      Et la fenêtre de zoom n° 8 est remplie par « un atome »
      Et la fenêtre de zoom n° 12 mesure « 1 cent-milliardième de millimètre (10 femtomètres) »
      Et toutes les tailles dessinées restent dans la fourchette de leur source

    Scénario: Si l'atome était un terrain de foot, le noyau serait un grain de quelques millimètres
      Alors le noyau d'un atome grand comme un terrain de 100 m mesurerait entre 1,6 et 3,8 mm

  Règle: La lumière : énergie, diffusion, lampes et peintures (moteur, sans navigateur)

    Scénario: Le violet porte plus d'énergie que le rouge, et l'air le diffuse davantage
      Alors un grain de lumière de 700 nm porte environ 1,77 eV
      Et un grain de lumière de 400 nm porte environ 3,10 eV
      Et l'air diffuse la lumière de 450 nm environ 5,9 fois plus que le rouge de 700 nm

    Plan du Scénario: <objet> sous la lampe <lampe>
      Alors sous la lampe « <lampe> », « <objet> » paraît « <couleur> »

      Exemples:
        | lampe   | objet          | couleur |
        | blanche | la fraise      | rouge   |
        | verte   | la fraise      | noir    |
        | rouge   | le citron      | rouge   |
        | bleue   | la neige       | bleu    |
        | blanche | le charbon     | noir    |
        | bleue   | le ballon bleu | bleu    |

    Plan du Scénario: Mélanger des lumières ajoute, mélanger des peintures enlève
      Alors les lumières « <a> » et « <b> » ensemble donnent « <lumiere> »
      Et les peintures « <p> » et « <q> » mélangées donnent « <peinture> »

      Exemples:
        | a     | b     | lumiere               | p       | q       | peinture |
        | rouge | verte | jaune                 | jaune   | cyan    | vert     |
        | rouge | bleue | magenta (rose-violet) | magenta | jaune   | rouge    |
        | verte | bleue | cyan (bleu-vert)      | cyan    | magenta | bleu     |

    Scénario: Les trois lumières font du blanc, les trois peintures font du noir
      Alors les trois lumières rouge, verte et bleue ensemble donnent « blanc »
      Et les trois peintures cyan, magenta et jaune mélangées donnent « noir »
