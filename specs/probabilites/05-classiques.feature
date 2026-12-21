# language: fr
# Rayon Probabilités : les dés — « Le livre des classiques » (livre.html?l=probabilites/classiques).
# Code : rayons/probabilites/livres/classiques.js, moteur/classiques.js (les recettes et les duels),
#        moteur/comparateur.js (les chances exactes côte à côte), moteur/simulation.js, moteur/hypothese-des.js.

@navigateur
Fonctionnalité: Les dés célèbres, comparés
  D20 contre 3D6, 4D6 sans le plus petit, l'avantage, le D100, 2D3 : le comparateur met leurs chances exactes
  côte à côte, une colonne par résultat, une barre par façon de lancer.

  Règle: Le comparateur lit les chances exactes, sans rien lancer

    Contexte:
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « Deux façons de tirer un nombre »

    Scénario: Les deux recettes du duel « D20 contre 3D6 »
      Alors l'appli de droite dit « 1D20 : un seul dé à 20 faces. Moyenne 10,5. »
      Et l'appli de droite dit « 3D6 : trois dés à 6 faces additionnés. Moyenne 10,5. »

    Plan du scénario: Je touche une colonne du comparateur
      Quand je touche la colonne <colonne> du comparateur
      Alors la phrase sous le comparateur dit « <phrase> »

      Exemples:
        | colonne | phrase                                              |
        | 18      | Faire 18 → 1D20 : 1/20 = 5 % · 3D6 : 1/216 ≈ 0,5 %  |
        | 10      | Faire 10 → 1D20 : 1/20 = 5 % · 3D6 : 1/8 = 12,5 %   |
        | 20      | Faire 20 → 1D20 : 1/20 = 5 % · 3D6 : impossible     |

    Scénario: L'aide du comparateur
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « Une colonne = un résultat (écrit dessous). Dans chaque colonne, il y a une barre par façon de lancer »
      Et l'aide dépliée explique « Ici, on ne lance pas : les barres sont les chances exactes »

    Scénario: Je choisis un autre duel
      Quand je choisis le duel « D6 contre 2D3 » du livre des classiques
      Alors l'appli de droite dit « 2D3 : deux dés à 3 faces additionnés. Moyenne 4. »
      Et l'appli de droite dit « Simuler : 1D6 »
      Quand je simule la recette « 2D3 » avec son bouton « 🎲 Simuler »
      Alors l'appli de droite dit « Simuler : 2D3 »

    Scénario: « 🧩 Atelier » ouvre la recette en blocs
      Quand je touche le lien « 🧩 Atelier » de la recette « 3D6 »
      Alors l'atelier à blocs des dés s'ouvre avec la règle « 3D6 : somme »

  Règle: Le D20 est plat, 3D6 fait une bosse

    Scénario: Pour faire exactement 18, je prends les 3D6… et c'est le D20 qu'il fallait
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « Faire 18 »
      Alors le comparateur du livre des classiques est voilé
      Quand je choisis la carte « Les 3D6 » de mon hypothèse
      Et je choisis la raison « 18 est le maximum de 3D6, c'est fait pour »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Le D20. Une surprise »
      Et l'explication de mon hypothèse dit « 18 : 1/20 = 5 % avec le D20, 1/216 ≈ 0,5 % avec 3D6. »
      Et la règle rappelée sous ma comparaison dit « une seule façon sur 216 (6 + 6 + 6) »
      Et le comparateur du livre des classiques n'est plus voilé
      Quand je touche « Montre-moi le 18 en simulant 3D6 »
      Alors l'appli de droite dit « Simuler : 3D6 »

    Scénario: Les bords et le milieu
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « Les bords et le milieu »
      Alors le tableau des chances du comparateur donne, pour « au moins 16 » :
        | 1D20 | 1/4 = 25 %     |
        | 3D6  | 5/108 ≈ 4,6 %  |
      Quand je touche « Montre-moi « 10 ou 11 » »
      Alors le tableau des chances du comparateur donne, pour « 10 ou 11 » :
        | 1D20 | 1/10 = 10 % |
        | 3D6  | 1/4 = 25 %  |

    Scénario: Plus on additionne de dés, plus la bosse est haute et étroite
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « Plus de dés, plus au milieu »
      Quand je choisis la carte « 3D6 » de mon hypothèse
      Et je choisis la raison « Le plus grand dé fait les plus grandes bosses »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : 6D3. Une surprise »
      Et la règle rappelée sous ma comparaison dit « c'est le nombre de dés additionnés qui fait la bosse »
      Et l'appli de droite dit « 6D3 : six dés à 3 faces additionnés. Moyenne 12. »
      Et l'appli de droite dit « Simuler : 6D3 »

  Règle: Les autres classiques

    Scénario: 4D6 sans le plus petit : la moyenne monte un peu
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « 4D6 sans le plus petit »
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « Un peu plus que 3D6 : on enlève toujours le plus petit »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12. Le résultat : 12,2. »
      Et la comparaison de mon hypothèse me trouve proche du résultat
      Et le tableau des chances du comparateur donne, pour « au moins 15 » :
        | 4D6 sans le plus petit | 25/108 ≈ 23,1 %   |
        | 3D6                    | 5/54 ≈ 9,3 %     |

    Scénario: Avantage et désavantage au D20
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « Avantage et désavantage »
      Alors le tableau des chances du comparateur donne, pour « au moins 11 » :
        | 1D20        | 1/2 = 50 % |
        | Avantage    | 3/4 = 75 % |
        | Désavantage | 1/4 = 25 % |

    Scénario: Dix D10 ne font pas un D100
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « Un D100 avec deux D10 »
      Quand je choisis la carte « Oui, comme le D100 » de mon hypothèse
      Et je choisis la raison « Il va de 10 à 100 comme l'autre »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Non, il tombe surtout au milieu. Une surprise »
      Et la règle rappelée sous ma comparaison dit « ce qui compte, c'est combien de façons donnent chaque nombre »
      Et l'appli de droite dit « Simuler : 10D10 »

    Scénario: Deux D3 : le 4 sort le plus souvent
      Étant donné le livre de dés « Le livre des classiques » ouvert à la page « Un D6, ou deux D3 ? »
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « Tous pareils, comme un D6 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6. Le résultat : 4. »
      Et la règle rappelée sous ma comparaison dit « les sommes du milieu ont plus de façons de tomber »
      Et le compteur des lancers indique « 100 lancers »
      Et la phrase sous le comparateur dit « Faire 4 → 1D6 : 1/6 ≈ 16,7 % · 2D3 : 1/3 ≈ 33,3 % »
