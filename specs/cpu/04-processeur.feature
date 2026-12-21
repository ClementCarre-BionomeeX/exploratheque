# language: fr
# Planche « 🧠 Comment pense un ordinateur » — le processeur (livres Suivre un programme, Unité de contrôle, Le processeur).
# Code : rayons/robots/logique/instructions.js (le format), emulateur.js (l'ordinateur de référence),
#        ordinateur.js (le processeur monté de boîtes), vue-cpu.js (la vue « tic par tic »), livres/processeur.js.

Fonctionnalité: Le processeur à 8 instructions, tic par tic
  Le processeur de l'atelier a 16 cases de mémoire pour son programme ET ses nombres, un accumulateur
  ACC, un compteur de programme CP et 8 instructions. Une instruction tient dans un octet : les 4 grands
  fils disent quoi faire (le code), les 4 petits fils disent sur quelle case (l'adresse).
  Chaque instruction prend trois tics : chercher, décoder, exécuter.

  Règle: Une instruction, c'est un octet : le code puis la case (moteur, sans navigateur)

    Plan du scénario: Écrire une instruction en binaire
      Quand j'écris l'instruction <instruction> en octet
      Alors j'obtiens l'octet <binaire>
      Et il se lit « <phrase> »

      Exemples:
        | instruction       | binaire   | phrase                                                                     |
        | CHARGER 14        | 0001 1110 | CHARGER 14 : mettre dans ACC le nombre de la case 14                       |
        | SAUTER SI ZÉRO 5  | 0110 0101 | SAUTER SI ZÉRO 5 : si ACC vaut 0, continuer à la case 5 (sinon, à la suivante) |
        | AFFICHER          | 0111 0000 | AFFICHER : montrer ACC sur l'écran                                         |
        | STOP              | 0000 0000 | STOP : arrêter le programme                                                |

  Règle: L'ordinateur de référence suit le cycle chercher, décoder, exécuter (moteur, sans navigateur)

    Scénario: Additionner 5 et 3, trois tics par instruction
      Étant donné le programme « CHARGER 14, ADDITIONNER 15, AFFICHER, STOP » avec 5 dans la case 14 et 3 dans la case 15
      Quand le processeur fait 1 tic
      Alors il est au temps « décoder », CP vaut 1 et ACC vaut 0
      Quand le processeur fait encore 2 tics
      Alors il est au temps « chercher », CP vaut 1 et ACC vaut 5
      Quand le processeur fait encore 3 tics
      Alors il est au temps « chercher », CP vaut 2 et ACC vaut 8
      Quand le processeur va jusqu'au bout
      Alors l'écran a affiché 8
      Et le processeur est arrêté après 12 tics

    Scénario: Une mémoire vide s'arrête tout de suite, car la case 0 vaut 0, et 0 se lit STOP
      Étant donné le programme de référence « Une mémoire vide »
      Quand le processeur va jusqu'au bout
      Alors l'écran n'a rien affiché
      Et le processeur est arrêté après 3 tics

    Plan du scénario: Les programmes de référence
      Étant donné le programme de référence « <programme> »
      Quand le processeur va jusqu'au bout
      Alors l'écran a affiché <affiches>
      Et le processeur est arrêté

      Exemples:
        | programme                                 | affiches           |
        | Additionner deux nombres                  | 42                 |
        | Compte à rebours                          | 3, 2, 1, 0         |
        | Ranger puis relire                        | 42                 |
        | Multiplier par des additions (une boucle) | 6, 12, 18, 24, 24  |
        | Sauts et codes libres                     | 255                |

  Règle: Le processeur monté avec les boîtes fait exactement comme l'ordinateur de référence (moteur, sans navigateur)

    Plan du scénario: Comparer tic après tic avec l'ordinateur de référence
      Étant donné le processeur de référence, monté avec les boîtes de tout l'arbre
      Et le programme de référence « <programme> » rangé dans sa RAM
      Alors ranger le programme a appuyé sur R : CP vaut 0 et le temps est « chercher »
      Mais ACC et l'écran sont restés ceux d'avant : R ne les remet pas à zéro
      Quand l'ordinateur de référence part du même ACC, du même RI et du même écran
      Et il tourne jusqu'à STOP
      Alors à chaque tic, son CP, son ACC et son écran sont ceux de l'ordinateur de référence
      Et il affiche les mêmes nombres

      Exemples:
        | programme                                 |
        | Compte à rebours                          |
        | Multiplier par des additions (une boucle) |

  @navigateur
  Règle: Dans le livre « Le processeur », je dis d'abord mon hypothèse, puis je regarde le processeur travailler

    Scénario: Tant que mon hypothèse n'est pas verrouillée, le processeur reste flou et intouchable
      Étant donné le livre « Le processeur » ouvert à la page « Une addition, tic par tic »
      Alors le processeur qui tourne est flouté et ne se laisse pas toucher
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « 3 tics par instruction, STOP compris »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! 4 instructions × 3 temps = 12 tics : même STOP doit être cherché et décodé avant d'arrêter l'horloge. »
      Et le processeur qui tourne est net et se laisse toucher

    Scénario: Une hypothèse à côté est comparée sans être jugée
      Étant donné le livre « Le processeur » ouvert à la page « Une addition, tic par tic »
      Quand j'écris « 4 » comme hypothèse
      Et je choisis la raison « Un tic par instruction »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 tics. Le résultat : 12 tics. Il y a 8 tics d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Un tic ne suffit pas : il faut d'abord chercher l'instruction dans la mémoire, puis la décoder, puis l'exécuter. »

    Scénario: Une addition, tic par tic
      Étant donné le livre « Le processeur » ouvert à la page « Une addition, tic par tic »
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « ↺ Au début »
      Et je touche 2 fois le bouton « ⏭️ Un tic »
      Alors le processeur est au temps « exécuter » de l'instruction CHARGER 14
      Et la RAM parle sur le bus : le bus porte 25
      Quand je touche 4 fois le bouton « ⏩ Une instruction »
      Alors le processeur est arrêté et l'écran a affiché 42
      Et le chronogramme a au moins 12 colonnes, une par tic

    Scénario: Sans processeur fabriqué, c'est celui de l'usine qui tourne
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le processeur » ouvert à la page « Une addition, tic par tic »
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le processeur dessiné est marqué « processeur de l'usine 🔒 »

    Scénario: Le compte à rebours à fond, après le piège du « un de plus »
      Étant donné le livre « Le processeur » ouvert à la page « Compter à rebours »
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « On part de 3, donc 3 nombres »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « L'écran montre 3, 2, 1, 0 : la boucle affiche 3, 2, 1, puis la case 5 affiche le 0. »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter et l'écran a affiché 3, 2, 1, 0

    Scénario: Dans la mémoire unique, un nombre peut se lire comme une instruction
      Étant donné le livre « Le processeur » ouvert à la page « Le programme ET les nombres »
      Quand je touche la case 14 du tableau « une seule mémoire »
      Alors la phrase sous la mémoire unique dit « Pour le programme, c'est le nombre 25. Mais si CP tombait dessus, le processeur le lirait comme l'instruction CHARGER 9 »
      Quand je touche la case 7 du tableau « une seule mémoire »
      Alors la phrase sous la mémoire unique dit « Case 7 : 0, c'est-à-dire STOP. Une mémoire vide arrête tout. »
