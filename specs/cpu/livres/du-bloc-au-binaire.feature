# language: fr
# Livre « Du bloc au binaire » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/du-bloc-au-binaire.js (trois langues, l'assembleur pas à pas, le petit compilateur,
#        le grand voyage), logique/assembleur.js (blocs → octets), logique/atelier-processeur.js (EXEMPLE).

Fonctionnalité: Du bloc au binaire : comment un programme devient des octets
  Un même programme s'écrit en trois langues : les blocs, le langage d'assemblage (des mots) et le langage
  machine (des octets). L'assembleur traduit en deux passages : il compte les cases et note les étiquettes,
  puis il écrit les octets.

  Règle: L'assembleur traduit les blocs en octets

    Scénario: Le programme d'exemple : une étiquette ne prend pas de case, une donnée va dans la sienne
      Quand l'assembleur traduit ce programme en blocs :
        """
        📥 charger la case 14
        📺 afficher
        ↪️ aller à fin
        ➕ ajouter la case 14
        📺 afficher
        📍 étiquette fin
        ⏹️ stop
        🔢 donnée 7 → case 14
        """
      Alors la traduction compte 6 instructions et 1 donnée, sans erreur
      Et l'étiquette « fin » nomme la case 5
      Et la mémoire traduite contient :
        | case | octet     | c'est…     |
        | 0    | 0001 1110 | CHARGER 14 |
        | 1    | 0111 0000 | AFFICHER   |
        | 2    | 0101 0101 | SAUTER 5   |
        | 3    | 0011 1110 | ADDITIONNER 14 |
        | 4    | 0111 0000 | AFFICHER   |
        | 5    | 0000 0000 | STOP       |
        | 14   | 0000 0111 | le nombre 7 |

    Scénario: Une boucle « tant que » n'est faite que d'étiquettes et de sauts
      Quand l'assembleur traduit ce programme en blocs :
        """
        📍 étiquette boucle
        📥 charger la case 14
        ❓ si zéro, aller à fin
        ➖ enlever la case 15
        📤 ranger dans la case 14
        ↪️ aller à boucle
        📍 étiquette fin
        """
      Alors la traduction compte 5 instructions et 0 donnée, sans erreur
      Et l'étiquette « boucle » nomme la case 0
      Et l'étiquette « fin » nomme la case 5
      Et la mémoire traduite contient :
        | case | octet     | c'est…           |
        | 1    | 0110 0101 | SAUTER SI ZÉRO 5 |
        | 4    | 0101 0000 | SAUTER 0         |

  @navigateur
  Règle: Dans le livre

    Scénario: Une ligne touchée s'allume dans les trois langues
      Étant donné le livre « robots/du-bloc-au-binaire » ouvert à la page « Un programme, trois langues »
      Quand je touche la case 2 de la colonne « langage machine »
      Alors l'appli du livre dit « Case 2 : le bloc ↪️ aller à fin s'écrit SAUTER 5, puis 0101 0101 (code 5 = SAUTER, adresse 5). »
      Et 3 lignes sont allumées, une dans chaque langue
      Quand je touche la case 9 de la colonne « langage machine »
      Alors l'appli du livre dit « Case 9 : rien n'y a été écrit, elle vaut 0000 0000 = STOP. »
      Quand je touche le bloc « 📍 étiquette fin » de la colonne des blocs
      Alors l'appli du livre dit « 📍 Une étiquette n'a pas d'octet : c'est juste un nom pour la case suivante. »
      Et le texte du livre dit « 👀 Une étiquette n'a pas d'octet, et une case vide vaut 0, c'est-à-dire STOP. »

    Scénario: Le premier passage : compter l'étiquette comme une ligne
      Étant donné le livre « robots/du-bloc-au-binaire » ouvert à la page « Deux passages »
      Alors l'appli du livre est floutée et ne se laisse pas toucher
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « J'ai compté toutes les lignes, étiquette comprise »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : case 6. Le résultat : case 5. »
      Et la comparaison de mon hypothèse dit « Cinq instructions avant l'étiquette (cases 0 à 4) : fin nomme la case 5, celle du STOP. »
      Et la règle rappelée sous la comparaison dit « Une étiquette n'a pas de case : elle ne compte pas. »
      # Verrouiller fait avancer l'assembleur de 7 étapes : il vient de passer l'étiquette, et compte le STOP.
      Et l'appli du livre dit « 1er passage (compter) : une instruction : elle prendra la case 5. »
      Et l'appli du livre dit « 📒 Le carnet des étiquettes fin = case 5 »

    Scénario: Le deuxième passage écrit les octets, jusqu'au bout
      Étant donné le livre « robots/du-bloc-au-binaire » ouvert à la page « Deux passages »
      Quand j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche 2 fois le bouton « ➡️ Étape suivante »
      Alors l'appli du livre dit « 2e passage (écrire) : CHARGER = code 1 = 0001 ; case 14 = 1110 → 0001 1110 dans la case 0 »
      Quand je touche 6 fois le bouton « ➡️ Étape suivante »
      Alors l'appli du livre dit « Fini ! Le programme est en mémoire, prêt pour le processeur. »
      Et le bouton « ➡️ Étape suivante » ne se laisse plus toucher
      Et le texte du livre dit « ✔️ Toutes les cases sont écrites : le programme est prêt. »

    Scénario: Un compilateur en tout petit : une ligne de vrai langage, plusieurs instructions
      Étant donné le livre « robots/du-bloc-au-binaire » ouvert à la page « Une ligne, plusieurs instructions »
      Alors l'appli du livre dit « 1 ligne → 3 instructions, donc 3 octets. »
      Quand je touche le bouton « tant que a ≠ 0 : a = a − 1 »
      Alors l'appli du livre dit « 1 ligne → 5 instructions, donc 5 octets. »
      Et l'appli du livre dit « a = case 14, et un 1 dans la case 15 »

    Scénario: Le grand voyage, avec un arbre encore vide
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « robots/du-bloc-au-binaire » ouvert à la page « Tu as construit un ordinateur »
      Alors l'appli du livre dit « 🌳 0 niveau sur 45 et 0 défi de programmation sur 5. L'arbre est complet : chaque case vide t'attend »

    Scénario: Le grand voyage, quand tout l'arbre du labo est réussi mais pas encore les programmes
      Étant donné une bibliothèque du labo où tout l'arbre est réussi avec les montages de référence
      Et le livre « robots/du-bloc-au-binaire » ouvert à la page « Tu as construit un ordinateur »
      Alors l'appli du livre dit « 🌳 45 niveaux sur 45 et 0 défi de programmation sur 5. »
