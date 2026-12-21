# language: fr
# Rayon Probabilités : les dés — le livre « Fractions et pourcentages » (livre.html?l=probabilites/fractions).
# Code : rayons/probabilites/livres/fractions.js (les pages, les défis), fractions/appli.js (les faces du dé, la découpe,
#        les deux paris, la grille de 100 cases, les trios), fractions/calculs.js (comparer, memeBas, surCent, compter).

Fonctionnalité: Fractions et pourcentages
  Une fraction est une part d'un tout : en haut ce qu'on prend, en bas toutes les parts. Deux fractions peuvent être
  égales, on les compare, et « pour cent » veut dire « sur 100 ». Dans les défis, je propose tout, puis « 🔒 Je vérifie »
  une seule fois.

  Règle: Les calculs comptent vraiment les cas (sans navigateur)

    Plan du scénario: Une chance comptée cas par cas
      Quand le calcul des fractions compte les cas du pari « <pari> »
      Alors il trouve <gagnants> cas qui gagnent sur <tous>, soit <pourcent>

      Exemples:
        | pari                             | gagnants | tous | pourcent  |
        | Faire 6 avec un dé               | 1        | 6    | ≈ 16,7 %  |
        | Faire 7 avec deux dés (la somme) | 6        | 36   | ≈ 16,7 %  |
        | Tirer un cœur ♥                  | 13       | 52   | 25 %      |
        | Tirer une figure (valet, dame ou roi) | 12  | 52   | ≈ 23,1 %  |
        | Faire au moins 15 avec un D20    | 6        | 20   | 30 %      |

    Plan du scénario: Comparer deux fractions en les écrivant avec le même nombre en bas
      Quand le calcul des fractions compare <a> et <b>
      Alors il les réécrit <a2> et <b2>, et la plus grande est <verdict>

      Exemples:
        | a    | b    | a2    | b2    | verdict    |
        | 2/5  | 3/8  | 16/40 | 15/40 | la première |
        | 1/3  | 1/4  | 4/12  | 3/12  | la première |
        | 2/12 | 1/6  | 1/6   | 1/6   | aucune      |
        | 3/10 | 3/13 | 39/130 | 30/130 | la première |

    Plan du scénario: Une fraction « sur 100 »
      Alors la fraction <fraction> s'écrit sur 100 : <sur100>

      Exemples:
        | fraction | sur100              |
        | 1/4      | 25                  |
        | 3/20     | 15                  |
        | 1/6      | ça ne tombe pas juste |
        | 1/3      | ça ne tombe pas juste |

  @navigateur
  Règle: Les faces qui gagnent sur toutes les faces

    Contexte:
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « « 1 chance sur 6 » »

    Scénario: Aucune face choisie, puis je touche le 5 et le 6
      Alors je lis « Aucune face ne gagne : 0 chance sur 6, c'est impossible (0 %). » dans l'appli
      Quand je touche la face 5 du dé des fractions
      Et je touche la face 6 du dé des fractions
      Alors la lecture des fractions dit « 2/6 = 1/3 »
      Et la lecture des fractions dit « 2 faces qui gagnent sur 6 faces : 1 chance sur 3, soit ≈ 33,3 %. »
      Et je lis « Tu peux toucher les faces toi-même, et changer de dé » dans la page de gauche
      Quand je touche la face 5 du dé des fractions
      Alors la lecture des fractions dit « 1 face qui gagne sur 6 faces : 1 chance sur 6, soit ≈ 16,7 %. »

    Scénario: « Montre-moi un nombre pair », puis je passe au D12
      Quand je touche le bouton « Montre-moi « un nombre pair » »
      Alors la bulle du livre dit « 2, 4 et 6 : 3 faces sur 6. C'est la moitié du dé ! »
      Et la lecture des fractions dit « 3/6 = 1/2 »
      Quand je choisis le dé « D12 » des fractions
      Alors je lis « Aucune face ne gagne : 0 chance sur 12 » dans l'appli

  @navigateur
  Règle: Découper une forme et colorier la bonne part, une seule vérification par défi

    Contexte:
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « Découpe toi-même »

    Scénario: La moitié de la tablette
      Alors je lis « Défi 1 sur 5 : colorie la moitié de la tablette. » dans l'appli
      Et la lecture de la découpe est voilée
      Quand je coupe la forme en 2 parts avec le bouton « + »
      Et je colorie la part 1 de la forme
      Et je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « Ta découpe : 1 part prise sur 2 → 1/2. C'est bien ce que demandait le défi ! »
      Et la lecture de la découpe n'est plus voilée
      Et la découpe est figée : je ne peux plus colorier ni recouper
      Quand je touche le bouton « Défi suivant ▶ »
      Alors je lis « Défi 2 sur 5 : colorie les trois quarts de la tablette. » dans l'appli

    Scénario: 2 parts sur 4, c'est la même quantité que la moitié
      Quand je coupe la forme en 4 parts avec le bouton « + »
      Et je colorie la part 1 de la forme
      Et je colorie la part 3 de la forme
      Et je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « Ta découpe : 2 parts sur 4 → 2/4. Le défi demandait 1/2 : c'est la même quantité, écrite avec d'autres nombres ! »

    Scénario: Une découpe qui ne va pas
      Quand je coupe la forme en 3 parts avec le bouton « + »
      Et je colorie la part 1 de la forme
      Et je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « Ta découpe : 1 part sur 3 → 1/3. Le défi demandait 1/2 : couper en 2 parts pareilles (le nombre du bas) »

  @navigateur
  Règle: Recouper ou regrouper ne change pas la quantité

    Scénario: 1/6 recoupé en deux devient 2/12
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « 2 sur 12 = 1 sur 6 »
      Quand je touche le bouton « ✂ Recouper chaque part en 2 »
      Alors la bulle du livre dit « Avant : 1/6. Après : 2/12. Le haut et le bas ont été multipliés par 2. »
      Et la lecture des fractions dit « 2/12 = 1/6 »
      Et je lis « On n'a rien mangé de plus ! » dans la page de gauche
      Quand je touche le bouton « 🧲 Regrouper »
      Alors la lecture des fractions dit « 1 part colorée sur 6 parts »
      Quand je touche le bouton « 🧲 Regrouper »
      Alors la bulle du livre dit « On ne peut plus regrouper : aucun nombre (à part 1) ne divise à la fois 1 et 6. »

    Scénario: Colorier autant que le modèle, avec plus de parts
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « Simplifier »
      Alors je lis « Défi 1 sur 5 : colorie autant que le modèle (1/3), mais avec 6 parts. » dans l'appli
      Quand je colorie la part 1 de la forme
      Et je colorie la part 2 de la forme
      Et je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « 2/6 = 1/3 : on a multiplié le haut et le bas par 2. Même quantité ! »
      Et je lis « Tu as trouvé une fraction égale ! » dans la page de gauche

  @navigateur
  Règle: Quel pari est meilleur ? Je choisis d'abord, les barres se dévoilent ensuite

    Contexte:
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « Quel pari est meilleur ? »

    Scénario: Faire 6 avec un dé contre tirer un as
      Alors je lis « Faire 6 avec un dé » dans l'appli
      Et je lis « Tirer un as » dans l'appli
      Et je lis « Choisis d'abord, sans calculer si tu veux. Les barres se dévoilent après. » dans l'appli
      Et je ne lis pas « 1 faces sur 6 » dans l'appli
      Quand je touche le bouton « A est meilleur »
      Alors la lecture des fractions dit « Ton pari : A est meilleur. C'est bien ça. A est meilleur. Même nombre en haut (1) : celle qui a le plus petit nombre en bas a les plus grosses parts. En pourcentage : ≈ 16,7 % contre ≈ 7,7 %. »
      Et je lis « 4 cartes sur 52 : 4/52 = 1/13 ≈ 7,7 % » dans l'appli
      Et je lis « Paris tombés juste : 1 sur 1 » dans l'appli
      Et les trois réponses du pari sont grisées

    Scénario: Un pari piégé : c'est pareil
      Quand je réponds aux paris dans l'ordre « A est meilleur, A est meilleur »
      Alors je lis « Faire un nombre pair avec un dé » dans l'appli
      Et je lis « Tirer une carte rouge » dans l'appli
      Quand je touche le bouton « B est meilleur »
      Alors la lecture des fractions dit « Ton pari : B est meilleur. Une surprise : C'est pareil ! Même nombre en bas (2) : on compare juste le haut, 1 et 1. En pourcentage : 50 % contre 50 %. »
      Et je lis « Paris tombés juste : 2 sur 3 » dans l'appli

    Scénario: Six paris tombés juste réussissent le défi
      Quand je réponds aux paris dans l'ordre « A est meilleur, A est meilleur, Pareil, A est meilleur, A est meilleur, Pareil »
      Alors la bulle du livre dit « Défi réussi : 6 paris tombés juste sur 6 ! »
      Et le livre a gardé 6 hypothèses en mémoire

  @navigateur
  Règle: Sur la grille de 100 cases, une case = 1 %

    Contexte:
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « Colorie un pourcentage »

    Scénario: 25 %, c'est 25 cases, n'importe où
      Alors je lis « Défi 1 sur 6 : colorie 25 %. » dans l'appli
      Quand je glisse le doigt sur les 2 premières lignes de la grille de 100 cases
      Et je touche 5 cases de la ligne 4 de la grille de 100 cases
      Et je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « 25 cases sur 100 = 25 % = 1/4. C'est bien ça ! »
      Et je lis « ce qui compte, c'est combien il y en a » dans la page de gauche
      Quand je touche le bouton « Défi suivant ▶ »
      Alors je lis « Défi 2 sur 6 : colorie la fraction 1/2. » dans l'appli

    Scénario: Il en manque
      Quand je glisse le doigt sur les 2 premières lignes de la grille de 100 cases
      Et je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « Tu as colorié 20 cases. Il en fallait 25 : 1/4 = 25 sur 100 = 25 %. Il en manquait 5. »

  @navigateur
  Règle: Quand ça ne tombe pas juste, on arrondit et on écrit « ≈ »

    Scénario: Un sixième sur la grille
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « Quand ça ne tombe pas juste »
      Alors la lecture des fractions dit « 1/6 ne tombe pas juste sur 100 : 1 ÷ 6 ≈ 0,1667… donc 16 cases pleines et un morceau de case : ≈ 16,7 %. »
      Quand je touche le bouton « Montre-moi 3/7 »
      Alors la lecture des fractions dit « 3/7 ne tombe pas juste sur 100 : 3 ÷ 7 ≈ 0,4286… donc 42 cases pleines et un morceau de case : ≈ 42,9 %. »

    Scénario: Les trois écritures : fraction, nombre à virgule, pourcentage
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « Le nombre à virgule »
      Alors la lecture des fractions dit « 1/4 = 25/100 : 25 cases sur 100, donc 25 %. En nombre à virgule : 0,25. »
      Quand je touche le bouton « Montre-moi 0,75 »
      Alors la lecture des fractions dit « 3/4 = 75/100 : 75 cases sur 100, donc 75 %. En nombre à virgule : 0,75. »

  @navigateur
  Règle: Les trios : une fraction, un dessin et un pourcentage qui valent la même chose

    Contexte:
      Étant donné le livre « Fractions et pourcentages » ouvert à la page « Trouve les trios »

    Scénario: Je pose les quatre bons trios, puis je vérifie
      Alors le bouton « 🔒 Je vérifie » des trios n'est pas encore proposé
      Quand je pose les 4 trios qui valent la même chose
      Alors la lecture des fractions dit « 4 trios proposés sur 4. Tu es sûr ? Touche « 🔒 Je vérifie ». »
      Quand je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « Manche 1 : 4 trios sur 4 valent bien la même chose. »
      Quand je touche le bouton « Manche suivante ▶ »
      Alors la lecture des fractions dit « Touche une fraction, un dessin et un pourcentage : ils forment un trio (numéroté). »

    Scénario: Deux trios mélangés sont expliqués, sans « faux, réessaie »
      Quand je pose les 4 trios en échangeant les pourcentages de 1/2 et de 1/4
      Et je touche le bouton « 🔒 Je vérifie »
      Alors la bulle du livre dit « Manche 1 : 2 trios sur 4 valent bien la même chose. »
      Et la lecture des fractions dit « 1/2 = 50 %, le dessin montre 1 part sur 2 (50 %), et la tuile dit 25 %. »

    Scénario: Toucher une tuile numérotée défait son trio
      Quand je pose le trio de la fraction 1/2
      Alors la lecture des fractions dit « 1 trio proposé sur 4. »
      Quand je touche la tuile de la fraction 1/2
      Alors la lecture des fractions dit « 0 trio proposé sur 4. »
