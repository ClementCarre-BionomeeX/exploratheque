# language: fr
# Les règles de l'atelier « La machine à énergie », vérifiées sans navigateur : les convertisseurs et ce qu'ils gardent,
# ce qu'est une chaîne juste, les quatre défis et leur budget en joules.
# Code : rayons/energie/livres/machine.js (CONV, SOURCES, DEFIS, valide, besoin), rayons/energie/calculs.js (departPour),
#        rayons/energie/livres/transformations.js (chaineValide, pour le livre « Rien ne se perd »).

Fonctionnalité: Les règles des chaînes de convertisseurs (moteur, sans navigateur)

  Règle: Onze convertisseurs, quatre sources, quatre défis (moteur, sans navigateur)

    Scénario: L'inventaire de l'atelier
      Alors l'atelier de l'énergie a 11 convertisseurs, 4 sources et 4 défis

    Scénario: Ce que chaque convertisseur reçoit, donne et garde
      Alors les convertisseurs de l'atelier gardent :
        | panneau solaire                  | lumière → électrique    | 20 % |
        | batterie (garder pour plus tard) | électrique → électrique | 85 % |
        | moteur électrique                | électrique → mouvement  | 80 % |
        | dynamo                           | mouvement → électrique  | 80 % |
        | muscles                          | chimique → mouvement    | 20 % |
        | éolienne                         | mouvement → électrique  | 40 % |
        | turbine de barrage               | hauteur → électrique    | 90 % |
        | treuil (monter une charge)       | mouvement → hauteur     | 90 % |
        | lampe LED                        | électrique → lumière    | 50 % |
        | ampoule à filament               | électrique → lumière    | 5 %  |
        | bouilloire                       | électrique → chaleur    | 90 % |

  Règle: Une chaîne est juste si chaque maillon reçoit la forme que le précédent donne, et si elle finit sur la forme voulue (moteur, sans navigateur)

    Plan du Scénario: De « <source> » vers l'énergie « <vers> », la chaîne « <chaîne> » est <verdict>
      Alors dans l'atelier de l'énergie, la chaîne « <chaîne> » partant de « <source> » pour arriver à de l'énergie « <vers> » est <verdict>

      Exemples:
        | source                  | chaîne                                             | vers     | verdict  |
        | biscuits                | muscles → treuil                                   | hauteur  | acceptée |
        | biscuits                | muscles                                            | hauteur  | refusée  |
        | biscuits                | panneau solaire                                    | hauteur  | refusée  |
        | biscuits                | rien                                               | chimique | refusée  |
        | lumière du Soleil       | panneau solaire → bouilloire                       | chaleur  | acceptée |
        | lumière du Soleil       | panneau solaire → batterie → batterie → bouilloire | chaleur  | acceptée |
        | vent                    | éolienne → lampe LED                               | lumière  | acceptée |
        | vent                    | dynamo → ampoule à filament                        | lumière  | acceptée |
        | eau d'un lac en hauteur | turbine de barrage → moteur électrique             | mouvement | acceptée |
        | eau d'un lac en hauteur | éolienne                                           | électrique | refusée |

  Règle: Les quatre défis : une source, un but en joules, et notre chaîne (moteur, sans navigateur)

    Plan du Scénario: Le défi « <défi> »
      Alors le défi « <défi> » de l'atelier part de « <source> », vise <but> joules d'énergie « <forme> », et notre chaîne est « <chaîne> »
      Et pour le défi « <défi> », la chaîne « <chaîne> » demande <départ> joules au départ

      Exemples:
        | défi                 | source            | but     | forme   | chaîne                                  | départ    |
        | Monter un seau       | biscuits          | 294,2   | hauteur | muscles → treuil                        | 1 634,4   |
        | Le thé au soleil     | lumière du Soleil | 334 720 | chaleur | panneau solaire → batterie → bouilloire | 2 187 712 |
        | Une heure de lumière | vent              | 12 600  | lumière | éolienne → batterie → lampe LED         | 74 117,6  |
        | Le phare du vélo     | biscuits          | 1 000   | lumière | muscles → dynamo → lampe LED            | 12 500    |

    Scénario: Deux défis imposent la batterie, deux n'imposent rien
      Alors le défi « Le thé au soleil » impose de passer par « batterie »
      Et le défi « Une heure de lumière » impose de passer par « batterie »
      Et le défi « Monter un seau » n'impose aucun convertisseur
      Et le défi « Le phare du vélo » n'impose aucun convertisseur

    Scénario: Chaque maillon de plus coûte des joules au départ
      Alors pour le défi « Monter un seau », la chaîne « muscles → dynamo → moteur électrique → treuil » demande 2 553,8 joules au départ
      Et pour le défi « Une heure de lumière », la chaîne « éolienne → batterie → ampoule à filament » demande 741 176 joules au départ
      Et pour le défi « Le phare du vélo », la chaîne « muscles → dynamo → ampoule à filament » demande 125 000 joules au départ

  Règle: Dans le livre « Rien ne se perd », une chaîne marche si les formes s'enchaînent du départ à l'arrivée (moteur, sans navigateur)

    Plan du Scénario: De l'énergie « <de> » à l'énergie « <vers> », « <chaîne> » <verdict>
      Alors dans « Rien ne se perd », la chaîne « <chaîne> » de l'énergie « <de> » à l'énergie « <vers> » <verdict>

      Exemples:
        | de       | vers      | chaîne                                                   | verdict        |
        | lumière  | mouvement | panneau solaire → moteur                                 | marche         |
        | lumière  | mouvement | panneau solaire → batterie (charger) → batterie (utiliser) → moteur | marche |
        | lumière  | mouvement | panneau solaire                                          | ne marche pas  |
        | lumière  | mouvement | moteur → panneau solaire                                 | ne marche pas  |
        | lumière  | lumière   | rien                                                     | ne marche pas  |
        | mouvement | lumière  | dynamo de vélo → lampe                                   | marche         |
