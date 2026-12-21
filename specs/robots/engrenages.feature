# language: fr
# Rayon Les robots — planche « ⚙️ Faire bouger » : le livre « Engrenages : vite ou fort ? ».
# Code : rayons/robots/livres/engrenages.js (deux roues, roue folle, simulateur, réducteur, défi, vélo),
#        rayons/robots/moteurs/calculs.js (paire, train, etages, solutionsDefi, ROUES).

Fonctionnalité: Engrenages : vite ou fort ?
  Deux roues dentées avancent du même nombre de dents, pas du même nombre de tours. Ce qu'on perd en
  vitesse, on le gagne en force — et l'inverse.

  Règle: Le rapport, c'est les dents du moteur divisées par les dents de la sortie (moteur, sans navigateur)

    Plan du scénario: <moteur> dents mènent <sortie> dents
      Étant donné une roue de <moteur> dents au moteur qui mène une roue de <sortie> dents
      Alors la roue menée fait <tours> tours pendant que celle du moteur en fait un
      Et la roue menée tourne <force> fois plus fort

      Exemples:
        | moteur | sortie | tours | force |
        | 12     | 24     | 0,5   | 2     |
        | 12     | 36     | 0,333 | 3     |
        | 36     | 12     | 3     | 0,333 |
        | 24     | 24     | 1     | 1     |

    Scénario: Deux voisines tournent en sens contraires
      Alors deux roues qui se touchent tournent en sens contraires

  Règle: Une roue au milieu change le sens, pas la vitesse (moteur, sans navigateur)

    Scénario: Trois roues à la file
      Étant donné des roues de « 16, 8, 24 » dents posées à la file
      Alors la dernière roue tourne dans le même sens que la première
      Et seules la première et la dernière roue comptent : la sortie fait 0,667 tour pour un tour du moteur

    Scénario: Deux roues à la file
      Étant donné des roues de « 16, 24 » dents posées à la file
      Alors la dernière roue tourne dans le sens inverse de la première

  Règle: Les étages d'un réducteur se multiplient (moteur, sans navigateur)

    Plan du scénario: <etages> étage(s) de 8 dents vers 40
      Étant donné un réducteur de <etages> étages où une roue de 8 dents mène une roue de 40 dents
      Alors la sortie du réducteur tourne <fois> fois moins vite et <fois> fois plus fort

      Exemples:
        | etages | fois |
        | 1      | 5    |
        | 2      | 25   |
        | 3      | 125  |

  Règle: Les solutions du défi parmi les huit roues de la boîte (moteur, sans navigateur)

    Scénario: Plusieurs paires donnent le même rapport
      Alors pour une sortie 3 fois plus lente que le moteur, la boîte de roues permet « 8 → 24, 12 → 36, 16 → 48 »
      Et pour une sortie 2 fois plus rapide que le moteur, la boîte de roues permet « 16 → 8, 24 → 12, 40 → 20, 48 → 24 »

  @navigateur
  Règle: Un tour de la petite, un demi-tour de la grande

    Contexte:
      Étant donné le livre « Engrenages : vite ou fort ? » ouvert à la page « Des roues qui ont des dents »

    Scénario: Les roues attendent mon hypothèse
      Alors je ne peux pas encore toucher « Un tour de la petite »

    Plan du scénario: Je parie « <pari> »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors à la question « Quand la petite roue », la comparaison dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « grande (24 dents) 0,50 tour » dans l'appli

      Exemples:
        | pari         | raison                                           | comparaison                     | rappel                                                    |
        | un demi-tour | La petite pousse 12 dents ; la grande en a 24    | C'est bien ce qui se passe !    | Ta raison était la bonne règle                            |
        | 1 tour       | Elles sont accrochées, donc elles tournent pareil | Ce qui se passe : un demi-tour. | elles avancent du même nombre de dents… pas du même nombre de tours |
        | 2 tours      | La petite pousse 12 dents ; la grande en a 24    | Ce qui se passe : un demi-tour. | Ta raison était la bonne règle                            |

  @navigateur
  Règle: Une roue glissée au milieu rend le sens du début

    Scénario: Deux contacts, deux inversions
      Étant donné le livre « Engrenages : vite ou fort ? » ouvert à la page « Chacune dans un sens »
      Alors je lis « Deux roues : quand la première tourne dans un sens, la seconde tourne dans l'autre. » dans l'appli
      Et je ne peux pas encore toucher « Ajouter / enlever une roue au milieu »
      Quand je choisis la carte « dans le sens inverse » de mon hypothèse
      Et je choisis la raison « Des roues dentées tournent toujours en sens contraires »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : dans le même sens que la première. »
      Et la règle rappelée sous la comparaison dit « la première et la dernière ne se touchent plus : il y a deux contacts entre elles »
      Et je lis « Chaque contact inverse le sens : deux contacts, deux inversions, on revient au sens du début. » dans la page de gauche
      Quand je touche le bouton « ➕ Ajouter / enlever une roue au milieu »
      Alors je lis « Deux roues : quand la première tourne dans un sens, la seconde tourne dans l'autre. » dans l'appli

  @navigateur
  Règle: Le simulateur échange vitesse et force

    Contexte:
      Étant donné le livre « Engrenages : vite ou fort ? » ouvert à la page « Petit mène grand : plus lent, plus fort »

    Scénario: 12 dents mènent 36 : trois fois plus lent, trois fois plus fort
      Alors je lis « moteur 6 000 tours/min roue de sortie 2 000 tours/min vitesse ÷ 3 force pour tourner × 3 » dans l'appli

    Scénario: En échangeant les roues, la sortie va trois fois plus vite
      Quand je choisis la carte « 3 fois plus lentement, et plus fort » de mon hypothèse
      Et je choisis la raison « Une grande roue est toujours plus forte »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : 3 fois plus vite, et moins fort. »
      Et la règle rappelée sous la comparaison dit « La grande roue n'est forte que si c'est elle qui est menée. »
      Et je lis « roue de sortie 18 000 tours/min vitesse × 3 force pour tourner ÷ 3 » dans l'appli
      Quand je choisis 24 dents pour la « Roue du moteur »
      Et je choisis 24 dents pour la « Roue de sortie »
      Alors je lis « roue de sortie 6 000 tours/min » dans l'appli

  @navigateur
  Règle: Trois étages : 125 fois plus lent

    Scénario: Je pensais « 15 fois »
      Étant donné le livre « Engrenages : vite ou fort ? » ouvert à la page « Le réducteur à étages »
      Alors je lis « étages 2 moteur 6 000 tours/min sortie 240 tours/min force × 25 » dans l'appli
      Quand j'écris « 15 » comme hypothèse
      Et je choisis la raison « Chaque étage divise encore par 5 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 125 fois. »
      Et je lis « Trois étages : 5 × 5 × 5 = 125 fois ! » dans la page de gauche
      Et je lis « étages 3 moteur 6 000 tours/min sortie 48 tours/min force × 125 » dans l'appli
      Quand je touche le bouton « 1 étage »
      Alors je lis « étages 1 moteur 6 000 tours/min sortie 1 200 tours/min force × 5 » dans l'appli

  @navigateur
  Règle: Le défi des engrenages se vérifie une seule fois

    Contexte:
      Étant donné le livre « Engrenages : vite ou fort ? » ouvert à la page « Défi des engrenages »

    Scénario: 12 dents vers 36 : exactement trois fois plus lent
      Alors je lis « Niveau 1 sur 5. La roue du robot doit tourner 3 fois plus lentement que le moteur. » dans l'appli
      Quand je choisis 12 dents pour la « Roue du moteur »
      Et je choisis 36 dents pour la « Roue de sortie »
      Et je touche le bouton « 🔒 Je vérifie mes roues »
      Alors je lis « Ton choix : 12 → 36. 12 ÷ 36 = 0,333 : c'est exactement ce qu'il fallait ! Une autre solution : 8 → 24. » dans l'appli
      Quand je touche le bouton « Niveau suivant ▶ »
      Alors je lis « Niveau 2 sur 5. Le ventilateur doit tourner 2 fois plus vite que le moteur. » dans l'appli

    Scénario: À l'envers, le défi montre le bon calcul
      Quand je choisis 36 dents pour la « Roue du moteur »
      Et je choisis 12 dents pour la « Roue de sortie »
      Et je touche le bouton « 🔒 Je vérifie mes roues »
      Alors je lis « Ton choix : 36 → 12. » dans l'appli
      Et je ne lis pas « c'est exactement ce qu'il fallait » dans l'appli
      Et je ne peux pas encore toucher « Je vérifie mes roues »

  @navigateur
  Règle: Les vitesses du vélo

    Scénario: Grand plateau, petit pignon : pour descendre
      Étant donné le livre « Engrenages : vite ou fort ? » ouvert à la page « Le vélo »
      Alors je lis « 1 tour de pédale 1,06 tours de roue pour ⛰️ monter (facile, lent) » dans l'appli
      Quand je touche le bouton « 50 dents »
      Et je touche le bouton « 11 dents »
      Alors je lis « 1 tour de pédale 4,55 tours de roue pour 🏁 descendre (dur, rapide) » dans l'appli
