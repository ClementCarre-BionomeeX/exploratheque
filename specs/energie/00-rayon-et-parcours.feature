# language: fr
# Le rayon ⚡ L'énergie sur l'étagère : ses deux planches, ses douze livres, ses sept formes d'énergie, ses faits
# sourcés, ses liens vers les autres rayons, et ses deux parcours (« ⚡ Comprendre l'énergie », « 🔥 Les lois de la chaleur »).
# Code : rayons/energie/catalogue.js, rayons/energie/formes.js, rayons/energie/faits.js, rayons/energie/livres/*.js,
#        rayons/parcours.js, rayons/parcours/prerequis.js, commun/parcours-graphe.js, commun/parcours-livre.js.

Fonctionnalité: Le rayon « L'énergie » et ses deux parcours
  Douze livres sur deux planches : l'énergie d'abord (jusqu'à l'atelier « La machine à énergie »),
  puis les lois de la chaleur (jusqu'au zéro absolu). Chaque planche a son parcours.

  Règle: Le rayon range douze livres sur deux planches (moteur, sans navigateur)

    Scénario: Les deux planches et leurs livres, dans l'ordre de l'étagère
      Alors le rayon de l'énergie s'appelle « L'énergie » et range 12 livres sur 2 planches
      Et la planche « ⚡ L'énergie » du rayon de l'énergie porte, dans l'ordre :
        | C'est quoi, l'énergie ?             |
        | Rien ne se perd, tout se transforme |
        | Le joule                            |
        | Énergie et puissance                |
        | Où va l'énergie perdue ?            |
        | D'où vient notre énergie ?          |
        | La machine à énergie                |
      Et la planche « 🔥 Les lois de la chaleur (thermodynamique) » du rayon de l'énergie porte, dans l'ordre :
        | Du chaud vers le froid : l'entropie |
        | L'énergie de bonne qualité          |
        | Le moteur à chaleur de Carnot       |
        | La vie et la flèche du temps        |
        | Le zéro absolu                      |

    Scénario: L'atelier est le seul gros livre, et chaque livre porte le titre de l'étagère
      Alors le seul gros livre du rayon de l'énergie est « La machine à énergie »
      Et chaque livre du rayon de l'énergie porte sur sa couverture le titre de l'étagère

    Plan du Scénario: « <livre> » : <pages> pages, dont <hypotheses> avec « 🔬 Mon hypothèse » dans le texte
      Alors le livre de l'énergie « <livre> » a <pages> pages, dont <hypotheses> demandent une hypothèse d'abord

      Exemples:
        | livre                               | pages | hypotheses |
        | C'est quoi, l'énergie ?             | 7     | 4          |
        | Rien ne se perd, tout se transforme | 7     | 4          |
        | Le joule                            | 7     | 6          |
        | Énergie et puissance                | 7     | 6          |
        | Où va l'énergie perdue ?            | 6     | 5          |
        | D'où vient notre énergie ?          | 6     | 5          |
        | La machine à énergie                | 6     | 0          |
        | Du chaud vers le froid : l'entropie | 7     | 6          |
        | L'énergie de bonne qualité          | 5     | 4          |
        | Le moteur à chaleur de Carnot       | 6     | 5          |
        | La vie et la flèche du temps        | 5     | 4          |
        | Le zéro absolu                      | 5     | 4          |

    Scénario: Sept formes d'énergie, avec les mêmes icônes dans tous les livres
      Alors les 7 formes d'énergie du rayon sont : 🏃 mouvement, 🏔️ hauteur, 🔥 chaleur, 💡 lumière, 🍪 chimique, ⚡ électrique, ⚛️ nucléaire

    Scénario: Aucun lien du rayon ne mène à un livre qui n'existe pas
      Alors chaque lien d'un livre de l'énergie vers un autre livre mène à un livre de la bibliothèque

  Règle: Le parcours « Comprendre l'énergie » mène à l'atelier (moteur, sans navigateur)

    Scénario: Onze livres, dont cinq empruntés aux rayons Atomes et Robots
      Étant donné le parcours « Comprendre l'énergie »
      Alors ce parcours a 11 livres, et son but est « La machine à énergie »
      Et ses étages, du bas vers le haut, sont :
        | C'est quoi, un atome ? + C'est quoi, l'énergie ?                |
        | L'atelier de chimie + Rien ne se perd, tout se transforme       |
        | C'est quoi, l'électricité ? + Le joule                          |
        | Le circuit qui fait le tour                                     |
        | Pousser et couler : tension et courant                          |
        | Énergie et puissance                                            |
        | Où va l'énergie perdue ?                                        |
        | La machine à énergie                                            |

    Scénario: Chaque livre de la planche dit pourquoi il faut avoir lu le précédent
      Alors avant « Rien ne se perd, tout se transforme », il faut avoir lu « C'est quoi, l'énergie ? », parce que : « les formes d'énergie, qui passent de l'une à l'autre »
      Et avant « Le joule », il faut avoir lu « Rien ne se perd, tout se transforme », parce que : « Joule et la conservation : l'énergie de hauteur qu'on mesure en joules »
      Et avant « Énergie et puissance », il faut avoir lu « Le joule », parce que : « un watt, c'est un joule par seconde »
      Et avant « Énergie et puissance », il faut avoir lu « Pousser et couler : tension et courant », parce que : « watts = volts × ampères »
      Et avant « Où va l'énergie perdue ? », il faut avoir lu « Énergie et puissance », parce que : « la LED de 7 W et l'ampoule de 60 W qui éclairent autant »
      Et avant « La machine à énergie », il faut avoir lu « Où va l'énergie perdue ? », parce que : « multiplier les rendements des convertisseurs d'une chaîne »

    Scénario: « D'où vient notre énergie ? » se lit après « Le joule », mais n'est dans aucun des deux parcours
      Alors avant « D'où vient notre énergie ? », il faut avoir lu « Le joule », parce que : « les exajoules et les puissances de 10 de la règle des énergies »
      Et après « Le joule », on peut lire : Énergie et puissance ; D'où vient notre énergie ?

    Scénario: Quand tout le parcours est lu, plus rien n'est conseillé
      Étant donné le parcours « Comprendre l'énergie »
      Quand j'ai lu jusqu'au bout : C'est quoi, un atome ? ; C'est quoi, l'énergie ? ; L'atelier de chimie ; Rien ne se perd, tout se transforme ; C'est quoi, l'électricité ? ; Le joule ; Le circuit qui fait le tour ; Pousser et couler : tension et courant ; Énergie et puissance ; Où va l'énergie perdue ?
      Alors le livre « La machine à énergie » est « prêt à lire »
      Et le livre suivant conseillé est « La machine à énergie »
      Quand j'ai lu jusqu'au bout : La machine à énergie
      Alors plus aucun livre n'est conseillé : le parcours est fini
      Et j'ai lu 11 livres de ce parcours

  Règle: Le parcours « Les lois de la chaleur » mène au zéro absolu (moteur, sans navigateur)

    Scénario: Treize livres : les dés et les cartes préparent l'entropie
      Étant donné le parcours « Les lois de la chaleur »
      Alors ce parcours a 13 livres, et son but est « Le zéro absolu »
      Et ses étages, du bas vers le haut, sont :
        | Fractions et pourcentages + C'est quoi, l'énergie ?                                    |
        | La somme de deux dés + Compter les chances + Rien ne se perd, tout se transforme       |
        | Et, ou, sauf                                                                           |
        | Je sais déjà quelque chose                                                             |
        | Deux cartes de suite                                                                   |
        | Combien de façons ?                                                                    |
        | Du chaud vers le froid : l'entropie                                                    |
        | L'énergie de bonne qualité                                                             |
        | Le moteur à chaleur de Carnot                                                          |
        | Le zéro absolu                                                                         |

    Scénario: L'entropie demande le premier principe, les dés et les rangements
      Alors avant « Du chaud vers le froid : l'entropie », il faut avoir lu « Rien ne se perd, tout se transforme », parce que : « le premier principe (rien ne se perd) avant le second »
      Et avant « Du chaud vers le froid : l'entropie », il faut avoir lu « La somme de deux dés », parce que : « le 7 sort plus souvent parce qu'il a plus de façons : l'idée de l'entropie »
      Et avant « Du chaud vers le froid : l'entropie », il faut avoir lu « Combien de façons ? », parce que : « compter les rangements, comme les façons de ranger les billes »

    Scénario: De l'entropie au zéro absolu, chaque livre s'appuie sur le précédent
      Alors avant « L'énergie de bonne qualité », il faut avoir lu « Du chaud vers le froid : l'entropie », parce que : « l'énergie qui s'éparpille et l'entropie qui grandit »
      Et avant « Le moteur à chaleur de Carnot », il faut avoir lu « L'énergie de bonne qualité », parce que : « la chaleur à 20 °C ne fait rien tourner : il faut du chaud et du froid »
      Et avant « Le zéro absolu », il faut avoir lu « Le moteur à chaleur de Carnot », parce que : « le kelvin, qui compte depuis le zéro absolu »

    Scénario: « La vie et la flèche du temps » demande la qualité de l'énergie et les watts du corps
      Alors avant « La vie et la flèche du temps », il faut avoir lu « L'énergie de bonne qualité », parce que : « manger de l'énergie de bonne qualité, rendre de la chaleur tiède »
      Et avant « La vie et la flèche du temps », il faut avoir lu « Énergie et puissance », parce que : « le corps au repos, environ 100 W »
      Et après « L'énergie de bonne qualité », on peut lire : Le moteur à chaleur de Carnot ; La vie et la flèche du temps

  @navigateur
  Règle: À la dernière page d'un livre, « Et maintenant ? » montre sa place dans le parcours

    Scénario: La fin de « Le joule » propose les deux livres suivants
      Étant donné le livre « Le joule » ouvert à la page « Ce qu'il faut retenir »
      Alors la fin du livre dit « 🧭 Et maintenant ? »
      Et la fin du livre dit « Avant ce livre : « Rien ne se perd, tout se transforme » »
      Et la fin du livre dit « Après ce livre, tu peux lire : « Énergie et puissance », « D'où vient notre énergie ? » »
      Et la fin du livre dit « Dans le parcours ⚡ « Comprendre l'énergie » : 1 / 11 livres. »

    Scénario: La fin de « Le zéro absolu », but du parcours des lois de la chaleur
      Étant donné le livre « Le zéro absolu » ouvert à la page « Les trois principes »
      Alors la fin du livre dit « Avant ce livre : « Le moteur à chaleur de Carnot » »
      Et la fin du livre dit « Dans le parcours 🔥 « Les lois de la chaleur » : 1 / 13 livres. »
      Et la fin du livre dit « 👉 Livre suivant du parcours : Fractions et pourcentages »

    Scénario: « D'où vient notre énergie ? » n'annonce aucun parcours
      Étant donné le livre « D'où vient notre énergie ? » ouvert à la page « Ce qu'il faut retenir »
      Alors la fin du livre dit « Avant ce livre : « Le joule » »
      Et la fin du livre de l'énergie n'annonce aucun parcours
