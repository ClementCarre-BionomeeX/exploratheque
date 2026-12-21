# language: fr
# Planche « 🧠 Comment pense un ordinateur » — le processeur labyrinthe (« Ma souris a un processeur »)
# et le processeur v2 (« Mon processeur fabrique des labyrinthes »).
# Code : rayons/robots/logique/instructions.js (codes 8 à 11), souris.js (le périphérique), labyrinthe5.js,
#        emulateur.js (jugerSouris), emulateur2.js (le processeur v2), compilateur.js, defis-generateur.js.
# Les solutions de référence restent dans tests/robots-programmes-blocs.mjs et tests/robots-programmes-generateur.mjs.

Fonctionnalité: Le processeur labyrinthe : une souris pilotée par des octets
  Quatre codes libres du processeur pilotent une souris dans un labyrinthe 5 × 5 :
  AVANCER (8), TOURNER À GAUCHE (9), TOURNER À DROITE (10) et REGARDER (11).
  REGARDER met dans ACC 1 s'il y a un mur, 0 s'il y a un passage (ou 0 si la souris est sur le fromage) :
  « 0 = vas-y », que l'on teste avec SAUTER SI ZÉRO.
  Le processeur v2 (deux octets par instruction, 256 cases, une pile, un dé) sait en plus FABRIQUER des labyrinthes,
  avec les programmes en blocs de l'atelier des labyrinthes traduits par un petit compilateur.

  Règle: La souris sent les murs et se cogne (moteur, sans navigateur)

    Scénario: Les quatre capteurs, au début du virage
      # Les 4 premiers nombres : mur devant, mur à gauche, mur à droite, fromage (1 = pas encore sur le fromage) ;
      # le 5e est « mur devant » une fois tournée d'un quart de tour.
      Étant donné le labyrinthe tout fait « virage »
      Et le programme de référence de la souris « Les quatre capteurs »
      Quand le processeur va jusqu'au bout
      Alors l'écran a affiché 0, 1, 1, 1, 1
      Et la souris n'a pas bougé de la case A1

    Scénario: Avancer contre un mur, c'est « bonk » : la souris ne bouge pas à ce coup-là, puis repart
      Étant donné le labyrinthe tout fait « couloir »
      Et le programme de référence de la souris « Bonk ! »
      Quand le processeur va jusqu'au bout
      Alors la souris s'est cognée 1 fois
      Et la souris est en C3 après 2 pas, regardant vers l'est

    Scénario: Sur un processeur sans souris, un code libre (le 8, AVANCER) ne fait rien
      Étant donné le programme « AVANCER, CHARGER 15, AFFICHER, STOP » avec 9 dans la case 15
      Quand le processeur va jusqu'au bout
      Alors l'écran a affiché 9

  @navigateur
  Règle: Les défis de la souris, dans le livre « Ma souris a un processeur »

    Plan du scénario: La solution de référence de chaque défi est acceptée
      Étant donné le livre « Ma souris a un processeur » ouvert à la page « <page> »
      Quand la solution de référence est chargée pour le défi souris « <defi> »
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « <n> » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🎉 La souris trouve le fromage dans les <n> labyrinthes »
      Et la comparaison de mon hypothèse dit « Tu avais prévu que tout marcherait, et c'est le cas : tu connaissais ton programme avant le juge. »
      Et la réussite « defi-<defi> » est notée dans le livre

      Exemples:
        | page                               | defi        | n  |
        | Défi : sortir d'un couloir         | couloir     | 6  |
        | Défi : le virage                   | virage      | 5  |
        | Défi : la main droite sur le mur   | main-droite | 32 |
        | Défi : compter ses pas             | compter     | 11 |

    Scénario: Avancer quatre fois sans regarder ne suffit pas
      Étant donné le livre « Ma souris a un processeur » ouvert à la page « Défi : sortir d'un couloir »
      Quand le programme est chargé en blocs :
        """
        🐭 avancer d'une case
        🐭 avancer d'une case
        🐭 avancer d'une case
        🐭 avancer d'une case
        ⏹️ stop
        """
      Et je touche le bouton « ✅ Vérifier mon programme »
      Alors mon hypothèse demande « Avant le juge : dans combien des 6 labyrinthes du juge ta souris va-t-elle arriver au fromage et s'arrêter, sans jamais se cogner ? »
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🤔 Dans le labyrinthe 2 sur 6 (couloir de 2 pas), la souris arrive au fromage, mais elle s'est cognée 2 fois contre un mur (bonk !). Une bonne souris regarde avant d'avancer. »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 6 labyrinthes. Le résultat : 1 labyrinthe. »

  Règle: Le processeur v2 fabrique des labyrinthes parfaits (moteur, sans navigateur)

    Plan du scénario: Chaque méthode, compilée, fabrique 40 labyrinthes parfaits
      Étant donné la méthode « <methode> » de l'atelier à blocs des labyrinthes
      Quand le compilateur le traduit pour le processeur v2
      Alors la traduction n'a aucune erreur
      Quand le juge le fait tourner avec 40 graines différentes du dé
      Alors le juge dit « 40 labyrinthes fabriqués avec 40 graines différentes du dé : tous PARFAITS (tout relié, aucune boucle) ! »

      Exemples:
        | methode                 |
        | L'arbre binaire         |
        | Le serpentin            |
        | La promenade au hasard  |
        | Le fil d'Ariane         |

    Scénario: Trouver le chemin avec la craie de Trémaux, sans casser de mur
      Étant donné la solution de référence du défi de génération « tremaux »
      Quand le compilateur le traduit pour le processeur v2
      Et le juge le fait tourner avec 40 graines différentes du dé
      Alors le juge dit « Dans les 40 labyrinthes, ton programme trouve et affiche le bon chemin, sans casser un seul mur ! »

    Plan du scénario: Le juge refuse les programmes faux, en disant pourquoi
      Étant donné le programme faux « <nom> » du défi de génération « <defi> »
      Quand le compilateur le traduit pour le processeur v2
      Et le juge le fait tourner avec 40 graines différentes du dé
      Alors le juge refuse
      Et le juge dit notamment « <extrait> »

      Exemples:
        | defi          | nom                                  | extrait                                                                                   |
        | arbre-binaire | sans les bords                       | Avec le dé n° 1 (essai 1 sur 40), le labyrinthe n'est pas parfait : seulement 22 passages  |
        | aldous-broder | qui casse toujours vers la case d'avant | le labyrinthe n'est pas parfait : 38 passages : il y a une boucle                       |
        | aldous-broder | qui ne s'arrête jamais               | ton programme tourne encore après 60 000 instructions : une boucle qui ne s'arrête jamais ? |
        | backtracker   | qui ne recule pas                    | des cases ne sont pas reliées (il en faut 24 pour 25 cases)                                |
        | tremaux       | qui casse des murs                   | pour chercher le chemin, on ne casse rien !                                                |
