# language: fr
# Planche « 🧠 Comment pense un ordinateur » — le gros livre « Programmer mon processeur » (vague 5).
# Code : rayons/robots/livres/programmer-processeur.js, logique/atelier-processeur.js (l'atelier),
#        logique/blocs-processeur.js (les blocs), logique/assembleur.js (blocs → octets), logique/emulateur.js (le juge).
# Les solutions de référence des défis restent dans tests/robots-programmes-blocs.mjs : le site ne les donne jamais.

@navigateur
Fonctionnalité: Programmer mon processeur en blocs
  L'enfant écrit un programme avec des blocs-lignes, comme dans Scratch : un bloc = une instruction = un octet.
  Chaque bloc est traduit en direct dans le tableau des 16 cases de la mémoire, puis le programme tourne
  sur le processeur qu'il a fabriqué dans le labo (sinon sur celui de l'usine).

  Règle: Le binaire suit les blocs, en direct

    Scénario: Poser un bloc écrit son octet dans la case 0
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Ton programme à toi »
      Alors le compteur dit « 0 instruction + 0 donnée = 0 case sur 16 · 16 libres »
      Quand je touche le bloc « 📥 charger la case » dans la réserve
      Alors la case 0 de la mémoire contient l'octet 0001 1110, c'est-à-dire « CHARGER 14 »
      Quand je règle la case de ce bloc sur 5
      Alors la case 0 de la mémoire contient l'octet 0001 0101, c'est-à-dire « CHARGER 5 »
      Et le compteur dit « 1 instruction + 0 donnée = 1 case sur 16 · 15 libres »

    Scénario: Une étiquette ne prend pas de case, elle nomme la case suivante
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Des blocs aux octets »
      Alors la case 2 de la mémoire contient l'octet 0101 0101, c'est-à-dire « SAUTER 5 »
      Et la case 5 de la mémoire contient l'octet 0000 0000, c'est-à-dire « STOP »
      Et la case 14 de la mémoire contient le nombre 7
      Et la case 9 de la mémoire est vide
      Et le compteur dit « 6 instructions + 1 donnée = 7 cases sur 16 · 9 libres »

    Scénario: Toucher une case de la mémoire choisit son bloc, et l'inverse
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Des blocs aux octets »
      Quand je touche la case 2 dans le tableau de la mémoire
      Alors le bloc choisi est « ↪️ aller à fin »
      Et la ligne de la case 2 est allumée
      Et le lien dit « bloc touché → case 2 »

    Scénario: Un bloc posé au milieu décale les cases d'après
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Des blocs aux octets »
      Quand je touche la case 2 dans le tableau de la mémoire
      Et je touche le bloc « 📺 afficher » dans la réserve
      Alors la case 3 de la mémoire contient l'octet 0111 0000, c'est-à-dire « AFFICHER »
      Et la case 2 de la mémoire contient l'octet 0101 0110, c'est-à-dire « SAUTER 6 »
      Et le compteur dit « 7 instructions + 1 donnée = 8 cases sur 16 · 8 libres »

  Règle: Les erreurs sont dites avec des mots d'enfant, sous la mémoire

    Scénario: Sauter vers une étiquette qui n'existe pas
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Ton programme à toi »
      Quand le programme est chargé en blocs :
        """
        ↪️ aller à fin
        """
      Alors sous la mémoire il est écrit « « aller à fin » : il n'y a pas d'étiquette 📍 fin dans ton programme. Pose-la juste avant l'instruction où il faut sauter. »

    Scénario: Une donnée dans une case déjà prise par une instruction
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Ton programme à toi »
      Quand le programme est chargé en blocs :
        """
        📥 charger la case 14
        ⏹️ stop
        🔢 donnée 5 → case 1
        """
      Alors sous la mémoire il est écrit « La donnée 5 veut la case 1, mais une instruction y est déjà (les instructions prennent les cases 0 à 1). Choisis une case plus bas dans la mémoire. »

    Scénario: La même étiquette posée deux fois
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Ton programme à toi »
      Quand le programme est chargé en blocs :
        """
        📍 étiquette boucle
        📺 afficher
        📍 étiquette boucle
        ⏹️ stop
        """
      Alors sous la mémoire il est écrit « L'étiquette 📍 boucle est posée deux fois : un saut ne saurait pas où aller. Change le nom de l'une des deux. »

    Scénario: Plus de 16 instructions
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Ton programme à toi »
      Quand un programme est chargé, fait de 17 blocs « 📺 afficher »
      Alors sous la mémoire il est écrit « Trop d'instructions : la mémoire n'a que 16 cases (de 0 à 15), et il en faut aussi pour les nombres. »

    Scénario: Un bloc qui n'est pas accroché sous 🏁 ne compte pas
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Ton programme à toi »
      Quand un bloc « 📺 afficher » est posé à côté, sans être accroché
      Alors sous la mémoire il est écrit « 🧩 1 bloc n'est pas accroché sous 🏁 : il ne compte pas. »
      Et le compteur dit « 0 instruction + 0 donnée = 0 case sur 16 · 16 libres »

  Règle: Cinq défis : je prédis d'abord, puis le juge essaie plusieurs nombres de départ

    Scénario: « ✅ Vérifier » ne lance pas le juge tout de suite : il me demande d'abord ma prédiction
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Défi : la somme »
      Quand la solution de référence est chargée pour le défi « somme »
      Et je touche le bouton « ✅ Vérifier mon programme »
      Alors mon hypothèse me demande « Avant le juge : il fait tourner ton programme avec 4 jeux de nombres de départ. Avec combien va-t-il afficher ce qu'il faut, puis s'arrêter ? »
      Et ce qu'on sait déjà rappelle « Les nombres du juge : case 14 = 30, case 15 = 12 ; case 14 = 200, case 15 = 55 ; case 14 = 0, case 15 = 0 ; case 14 = 7, case 15 = 250. »
      Et le juge du programme n'a encore rien dit

    Plan du scénario: La solution de référence réussit chaque défi
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « <page> »
      Quand la solution de référence est chargée pour le défi « <defi> »
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « <essais> » comme hypothèse
      Et je choisis la raison « J'ai suivi mon programme ligne par ligne, avec les nombres du juge »
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🎉 Ton programme marche avec <essais> jeux de nombres différents ! »
      Et la comparaison de mon hypothèse dit « Pile la bonne valeur ! Tu avais prévu que tout marcherait, et c'est le cas : tu connaissais ton programme avant le juge. »
      Et le défi « <defi> » est coché comme réussi

      Exemples:
        | page                                  | defi       | essais |
        | Défi : compter jusqu'à 5              | compter    | 4      |
        | Défi : la somme                       | somme      | 4      |
        | Défi : additionner une liste          | liste      | 5      |
        | Défi : multiplier par des additions   | multiplier | 6      |
        | Défi : le compte à rebours            | rebours    | 5      |

    Scénario: Un programme qui donne un mauvais résultat, alors que je croyais qu'il marchait
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Défi : la somme »
      Quand le programme est chargé en blocs :
        """
        📥 charger la case 14
        📺 afficher
        ⏹️ stop
        """
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « 4 » comme hypothèse
      Et je choisis la raison « Je l'ai fait tourner (⏯) et regardé »
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🤔 Avec case 14 = 30, case 15 = 12, ton programme affiche 30 au lieu de 42. »
      # Un seul des 4 essais passe : 0 + 0, où afficher la case 14 suffit.
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 4 essais. Le résultat : 1 essai. Il y a 3 essais d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « Ton programme rate plus de cas que tu ne pensais : le juge montre le premier qui cloche. Rejoue ce cas toi-même pour voir ce qui s'y passe. »
      Et la règle rappelée sous la comparaison dit « Le faire tourner, c'est un bon essai… mais pour UN seul jeu de nombres (ou un seul labyrinthe). »
      Et le défi « somme » n'est pas coché

    Scénario: Un programme qui affiche le bon nombre mais ne s'arrête jamais
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Défi : la somme »
      Quand le programme est chargé en blocs :
        """
        📥 charger la case 14
        ➕ ajouter la case 15
        📺 afficher
        📍 étiquette boucle
        ↪️ aller à boucle
        """
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🤔 Avec case 14 = 30, case 15 = 12, ton programme affiche bien 42, mais il ne s'arrête jamais (il manque un STOP au bon endroit ?). »
      Et la comparaison de mon hypothèse dit « Tu savais déjà combien de cas clochaient : regarde lesquels (en rouge), ce sont eux qui disent quoi changer. »

    Scénario: Un programme vide ne se laisse pas vérifier : mon hypothèse reste ouverte
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Défi : la somme »
      Quand je touche le bouton « ✅ Vérifier mon programme »
      Et je verrouille mon hypothèse
      Alors la bulle dit « Ton programme est vide : accroche des blocs sous 🏁 « mon programme ». »
      Et le juge du programme n'a encore rien dit
      Et mon hypothèse attend toujours d'être verrouillée

    Scénario: Un programme qui a une erreur ne se laisse pas vérifier non plus
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Défi : la somme »
      Quand le programme est chargé en blocs :
        """
        ↪️ aller à fin
        """
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et je verrouille mon hypothèse
      Alors la bulle dit « Ton programme a une erreur (en rouge, sous la mémoire) : corrige-la d'abord. »
      Et le juge du programme n'a encore rien dit

    Scénario: Les indices arrivent un par un, sans donner le programme
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Défi : multiplier par des additions »
      Quand je touche le bouton « 💡 Un indice »
      Alors 1 indice est montré
      Et le bouton des indices dit « 💡 Un autre indice (1/4) »
      Quand je touche les indices jusqu'au dernier
      Alors le bouton des indices dit « 💡 Plus d'indice »

  Règle: Le programme tourne sur le processeur, avec ses sorties

    Scénario: Faire tourner la somme réussie : 42 sur l'écran, les LED et l'afficheur
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Défi : la somme »
      Quand la solution de référence est chargée pour le défi « somme »
      Et je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter et l'écran a affiché 42
      Et le petit écran montre 42
      Et les LED allumées forment 42 en binaire : 0010 1010
      Et l'afficheur 7 segments montre 42

    Scénario: L'exemple du saut : je prédis combien de nombres il affiche avant de le faire tourner
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Des blocs aux octets »
      Alors la partie « faire tourner » de l'atelier est floutée et ne se laisse pas toucher
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Il y a deux blocs AFFICHER, donc deux nombres »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 nombres. Le résultat : 1 nombre. »
      Et la comparaison de mon hypothèse dit « L'écran montre seulement 7 : le saut évite AJOUTER et le 2e AFFICHER. »
      Et la règle rappelée sous la comparaison dit « Compter les blocs ne suffit pas : il faut suivre le chemin du processeur. »
      Et la partie « faire tourner » de l'atelier est nette et se laisse toucher
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter et l'écran a affiché 7

    Scénario: Sans processeur fabriqué, le programme tourne sur celui de l'usine
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « robots/programmer-processeur » ouvert à la page « Des blocs aux octets »
      Alors l'atelier dit « Ton programme tourne sur le processeur de l'usine »

    Scénario: Avec tout l'arbre réussi, le programme tourne sur MON processeur
      Étant donné une bibliothèque du labo où tout l'arbre est réussi avec les montages de référence
      Et le livre « robots/programmer-processeur » ouvert à la page « Des blocs aux octets »
      Alors l'atelier dit « Ton programme tourne sur TON processeur »
      Et le processeur dessiné est marqué « ton processeur 💻 »

  Règle: Le programme de chaque page est gardé

    Scénario: Après rechargement, je retrouve mon programme
      Étant donné le livre « robots/programmer-processeur » ouvert à la page « Ton programme à toi »
      Quand je touche le bloc « 📥 charger la case » dans la réserve
      Et je règle la case de ce bloc sur 15
      Et j'attends l'enregistrement automatique
      Et je recharge la page
      Alors la case 0 de la mémoire contient l'octet 0001 1111, c'est-à-dire « CHARGER 15 »
