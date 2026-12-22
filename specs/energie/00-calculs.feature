# language: fr
# Les calculs de physique du rayon ⚡ L'énergie, interrogés directement (sans écran) : les unités (joule, kilocalorie,
# kilowattheure, électronvolt, kJ/mol, kelvin), les chaînes de convertisseurs, la rampe du skateur, Carnot, compter
# les façons de ranger des billes, la boîte à deux compartiments, les deux blocs, et la façon d'écrire une énergie.
# Code : rayons/energie/calculs.js, rayons/energie/commun.js (joules, puissanceDix), rayons/energie/echelle.js,
#        rayons/energie/faits.js, rayons/energie/livres/sources.js, qualite.js, zero-absolu.js.
# (tests/energie-check.mjs vérifie déjà ces calculs et chaque fait sourcé : ici, on dit les règles en phrases.)

Fonctionnalité: Les calculs du rayon « L'énergie »
  Tous les nombres montrés dans les douze livres sortent de ces calculs.

  Règle: Le joule, et les autres unités d'énergie (moteur, sans navigateur)

    Scénario: Un joule, c'est monter d'un mètre la petite pomme de la source (101,97 g)
      Quand je calcule l'énergie pour monter d'un mètre la pomme de la source
      Alors le calcul de l'énergie donne 1,000 joule

    Scénario: Un enfant de 30 kg qui monte un étage de 3 m
      Quand je calcule l'énergie pour monter 30 kg de 3 m
      Alors le calcul de l'énergie donne 882,6 joules

    Scénario: Deux fois plus vite, c'est quatre fois plus d'énergie de mouvement
      Quand je calcule l'énergie de mouvement de 30 kg lancés à 2 m/s
      Alors le calcul de l'énergie donne exactement 60 joules
      Quand je calcule l'énergie de mouvement de 30 kg lancés à 4 m/s
      Alors le calcul de l'énergie donne exactement 240 joules

    Scénario: En bas d'une chute de 2 m, toute la hauteur est devenue de la vitesse
      Quand je calcule la vitesse en bas d'une chute de 2 m
      Alors le calcul de l'énergie donne 6,26 m/s

    Plan du Scénario: Les unités : <quoi>
      Quand <calcul>
      Alors le calcul de l'énergie donne <resultat>

      Exemples:
        | quoi                                         | calcul                                                 | resultat          |
        | une barre chocolatée de 280 kcal             | je convertis 280 kcal en joules                        | 1 171 520 joules  |
        | la nourriture d'un jour, 2 000 kcal          | je convertis 2 000 kcal en joules                      | 8 368 000 joules  |
        | un kilowattheure                             | je convertis 1 kWh en joules                           | 3 600 000 joules  |
        | 500 kJ/mol, pour un seul atome               | je convertis 500 kJ/mol en électronvolts pour un seul atome | 5,18 eV      |
        | un électronvolt par atome, pour une mole     | je convertis 1 électronvolt par atome en kJ/mol        | 96,485 kJ/mol     |
        | la glace qui fond                            | je convertis 0 °C en kelvins                           | 273,15 kelvins    |
        | le zéro absolu                               | je convertis −273,15 °C en kelvins                     | 0,00 kelvin       |
        | l'hydrogène liquide de Dewar                 | je convertis −252 °C en kelvins                        | 21,15 kelvins     |
        | ton corps                                    | je convertis 37 °C en kelvins                          | 310,15 kelvins    |

  Règle: La puissance : des joules chaque seconde (moteur, sans navigateur)

    Scénario: Une lampe LED de 7 W pendant 10 secondes reçoit 70 joules
      Quand je calcule l'énergie reçue par un appareil de 7 W en 10 secondes
      Alors le calcul de l'énergie donne exactement 70 joules

    Scénario: La LED de 7 W, 4 heures par jour pendant un an : un peu plus de 10 kWh
      Quand je calcule en kilowattheures l'énergie d'un appareil de 7 W allumé 4 heures par jour pendant un an
      Alors le calcul de l'énergie donne 10,22 kWh

    Scénario: L'ampoule de 60 W, pour la même lumière : près de 90 kWh
      Quand je calcule en kilowattheures l'énergie d'un appareil de 60 W allumé 4 heures par jour pendant un an
      Alors le calcul de l'énergie donne 87,6 kWh

    Scénario: 2 000 kcal par jour, c'est presque une ampoule de 100 W
      Quand je calcule la puissance de 2 000 kcal dépensées en une journée
      Alors le calcul de l'énergie donne 96,85 W

    Scénario: Faire bouillir un litre d'eau, de 20 °C à 100 °C
      Quand je calcule l'énergie pour chauffer 1 kg d'eau de 80 degrés
      Alors le calcul de l'énergie donne exactement 334 720 joules
      Quand je calcule le temps d'une bouilloire de 2 000 W pour chauffer 1 kg d'eau de 80 degrés
      Alors le calcul de l'énergie donne 167,36 secondes

    Scénario: Deux litres mettent deux fois plus longtemps
      Quand je calcule le temps d'une bouilloire de 2 000 W pour chauffer 2 kg d'eau de 80 degrés
      Alors le calcul de l'énergie donne 334,72 secondes

    Scénario: Un litre d'eau chaude et un litre d'eau froide donnent de l'eau tiède
      Quand je mélange 1 kg d'eau à 80 °C et 1 kg d'eau à 20 °C
      Alors le calcul de l'énergie donne exactement 50 °C

  Règle: Dans une chaîne de convertisseurs, les pertes se multiplient et rien ne disparaît (moteur, sans navigateur)

    Scénario: Soleil → panneau → batterie → moteur : il reste 13,6 joules sur 100
      Quand je fais passer 100 joules dans une chaîne dont les maillons gardent 20 %, 85 %, 80 %
      Alors il reste 13,6 joules au bout de la chaîne
      Et les maillons de la chaîne perdent, dans l'ordre, 80, 3, 3,4 joules
      Et le rendement total de la chaîne est 13,6 %
      Et ce qui reste au bout plus toutes les pertes redonne l'énergie du départ

    Scénario: Une seule ampoule à filament : 5 joules de lumière, 95 de chaleur
      Quand je fais passer 100 joules dans une chaîne dont les maillons gardent 5 %
      Alors il reste 5 joules au bout de la chaîne
      Et les maillons de la chaîne perdent, dans l'ordre, 95 joules
      Et ce qui reste au bout plus toutes les pertes redonne l'énergie du départ

    Scénario: Pour obtenir un but, on divise par tous les rendements
      Quand je cherche l'énergie de départ pour obtenir 294,2 joules au bout d'une chaîne dont les maillons gardent 20 %, 90 %
      Alors le calcul de l'énergie donne 1 634,4 joules

  Règle: Sur la rampe, hauteur, mouvement et chaleur s'échangent, leur total ne bouge pas (moteur, sans navigateur)

    Scénario: Sans frottement, le skateur remonte exactement à sa hauteur de départ
      Quand je lâche le skateur du modèle sur la rampe sans frottement, et je le suis pendant 10 secondes
      Alors le skateur part de 2,55 m de haut avec 750 joules
      Et à chaque instant, hauteur + mouvement + chaleur redonnent l'énergie du départ, au millionième près
      Et le skateur remonte de l'autre côté à sa hauteur de départ, au millimètre près
      Et aucune chaleur n'est produite

    Scénario: Avec du frottement, il remonte moins haut, et ce qui manque est devenu de la chaleur
      Quand je lâche le skateur du modèle sur la rampe avec un frottement de 0,1, et je le suis pendant 10 secondes
      Alors à chaque instant, hauteur + mouvement + chaleur redonnent l'énergie du départ, au millionième près
      Et la chaleur produite ne fait que grandir
      Et le skateur remonte moins haut que son départ, de plus de 5 %

  Règle: Le rendement maximal de Carnot ne dépend que des deux températures, en kelvins (moteur, sans navigateur)

    Plan du Scénario: De <chaud> °C à <froid> °C : <rendement> %
      Quand je calcule le rendement maximal de Carnot, en pourcentage, entre <chaud> °C et <froid> °C
      Alors le calcul de l'énergie donne <rendement> %

      Exemples:
        | chaud | froid | rendement |
        | 527   | 27    | 62,5      |
        | 627   | 27    | 66,7      |
        | 527   | -73   | 75,0      |
        | 100   | 20    | 21,4      |
        | 500   | 20    | 62,1      |
        | 20    | 20    | 0,0       |
        | 300   | 300   | 0,0       |

    Scénario: Refroidir de 100 degrés gagne plus que chauffer de 100 degrés
      Alors Carnot donne plus en refroidissant le froid de 100 degrés qu'en chauffant le chaud de 100 degrés, à partir de 527 °C et 27 °C

    Scénario: Jamais 100 %, tant que le froid est au-dessus du zéro absolu
      Alors le rendement de Carnot reste sous 100 % même avec 5000 °C de chaud et -273 °C de froid

  Règle: Compter les façons de ranger des billes à gauche ou à droite (moteur, sans navigateur)

    Scénario: Quatre billes : 1, 4, 6, 4, 1 façons, 16 en tout
      Alors les façons de ranger 4 billes, de 4 à gauche jusqu'à 0, sont 1, 4, 6, 4, 1
      Et toutes les façons de ranger 4 billes font 16, autant que la somme de toutes les colonnes

    Scénario: Dix billes : 252 façons d'en avoir cinq de chaque côté
      Quand je compte les façons de mettre 5 billes à gauche sur 10
      Alors je trouve exactement 252 façons

    Scénario: Cent billes : le nombre exact de façons « moitié-moitié »
      Quand je compte les façons de mettre 50 billes à gauche sur 100
      Alors je trouve exactement 100 891 344 545 564 193 334 812 497 256 façons
      Et ce nombre de façons s'écrit environ 1,01 × 10 puissance 29

    Scénario: Cent billes toutes à gauche : une seule façon, sur 2 puissance 100
      Quand je compte les façons de mettre 100 billes à gauche sur 100
      Alors je trouve exactement 1 façon
      Et toutes les façons de ranger 100 billes font 1 267 650 600 228 229 401 496 703 205 376, autant que la somme de toutes les colonnes

    Scénario: La chance de revoir dix billes toutes à gauche
      Alors la chance d'avoir les 10 billes à gauche est de 1 sur 1 024

  Règle: La boîte à deux compartiments et les deux blocs : le hasard suffit à étaler (moteur, sans navigateur)

    Scénario: Dix billes reviennent « toutes à gauche » une fois tous les 1 024 échanges, en moyenne
      Quand je laisse une boîte de 10 billes faire 2 000 000 échanges, avec un hasard fixé
      Alors je revois « toutes à gauche » en moyenne tous les 1 024 échanges, à 10 % près
      Et la boîte a compté chaque échange, et son compte de billes à gauche est juste

    Scénario: Quatre billes reviennent bien plus souvent : tous les 16 échanges
      Quand je laisse une boîte de 4 billes faire 400 000 échanges, avec un hasard fixé
      Alors je revois « toutes à gauche » en moyenne tous les 16 échanges, à 5 % près

    Scénario: Faire basculer une bille (pour rejouer un film) ne compte pas comme un échange
      Alors une boîte de 5 billes dont je fais basculer la bille n° 3 en garde 4 à gauche, sans compter d'échange

    Scénario: Un bloc chaud collé à un bloc froid : les grains se conservent, les deux finissent tièdes
      Quand je colle un bloc chaud de 4 000 grains contre un bloc froid de 500 grains, 500 atomes chacun, pendant 600 000 sauts au hasard fixé
      Alors les deux blocs ont toujours 4 500 grains à eux deux
      Et les deux blocs sont tièdes : moins de 1 grain d'écart par atome

  Règle: Une énergie s'écrit avec l'unité qui la rend lisible (moteur, sans navigateur)

    Plan du Scénario: <joules> joules s'écrit « <ecrit> »
      Alors l'énergie de <joules> joules s'écrit « <ecrit> »

      Exemples:
        | joules   | ecrit               |
        | 0        | 0 J                 |
        | 0.5      | 0,5 J               |
        | 1        | 1 J                 |
        | 1.96     | 2 J                 |
        | 883      | 883 J               |
        | 9000     | 9 000 J             |
        | 44721    | 44,7 kJ             |
        | 334720   | 335 kJ              |
        | 1200000  | 1,2 million de J    |
        | 8640000  | 8,6 millions de J   |
        | 1e9      | 1 milliard de J     |
        | 2.4e11   | 240 milliards de J  |
        | 6.2e20   | 6,2 × 10²⁰ J        |
        | 3.6e-19  | 3,6 × 10⁻¹⁹ J       |

    Plan du Scénario: <nombre> s'écrit en puissance de dix « <ecrit> »
      Alors le nombre <nombre> s'écrit en puissance de dix « <ecrit> »

      Exemples:
        | nombre   | ecrit        |
        | 3.8e26   | 3,8 × 10²⁶   |
        | 1.7e17   | 1,7 × 10¹⁷   |
        | 3.8e-11  | 3,8 × 10⁻¹¹  |
        | 9.96e5   | 1 × 10⁶      |
        | 0        | 0            |

  Règle: Les repères des livres sortent des faits sourcés (moteur, sans navigateur)

    Scénario: Chaque fait du rayon cite sa révision de Wikipédia
      Alors les 107 faits sourcés du rayon de l'énergie citent chacun une révision datée de Wikipédia

    Scénario: La règle des énergies monte du grain de lumière au Soleil
      Alors la règle des énergies a 17 repères, rangés du plus petit au plus grand, de « un grain de lumière visible » à « tout le Soleil, en 1 s »
      Et sur la règle des énergies, « monter un étage (enfant) » vaut 883 joules
      Et sur la règle des énergies, « une pile AA » vaut 9 000 joules
      Et sur la règle des énergies, « tout le Soleil, en 1 s » vaut 617 000 fois « toute l'humanité, en un an », arrondi au millier

    Scénario: Le mélange du monde en 2024
      Alors le mélange du monde fait 592 exajoules en tout, dont 86,6 % de combustibles fossiles

    Scénario: Le thé et la baignoire : la baignoire tiède garde cent fois plus de chaleur
      Alors au-dessus d'une pièce à 20 °C, 0,25 kg d'eau à 80 °C gardent 62 760 joules de chaleur
      Et au-dessus d'une pièce à 20 °C, 150 kg d'eau à 30 °C gardent 6 276 000 joules de chaleur

    Scénario: La règle du froid descend de la chambre au record de 2018
      Alors la règle du froid descend de « 🏠 une chambre (20 °C) » à « ❄️ record, 2018 », toujours plus froid
      Et sur la règle du froid, « 💧 Dewar, 1898 » est à 21,15 kelvins
      Et sur la règle du froid, « ❄️ record, 2018 » est à 3,8e-11 kelvin

  Règle: Un nombre géant s'écrit en puissance de dix, pas en vingt chiffres (moteur, sans navigateur)

    Scénario: Jusqu'à mille milliards on garde les mots, au-delà on écrit « × 10 puissance… »
      Alors le nombre 500000000000000 s'écrit pour un enfant « 500 mille milliards »
      Et le nombre 100000000000000000000 s'écrit pour un enfant « 1 × 10²⁰ »
      Et le nombre 1000000000000000000000000000000 s'écrit pour un enfant « 1 × 10³⁰ »
