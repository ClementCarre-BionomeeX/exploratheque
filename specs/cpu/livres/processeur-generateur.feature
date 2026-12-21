# language: fr
# Livre « Mon processeur fabrique des labyrinthes » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/processeur-generateur.js, logique/atelier-generateur.js (l'atelier à blocs du
#        processeur v2), logique/compilateur.js (des blocs au code machine), logique/defis-generateur.js (le juge :
#        40 graines du dé), logique/prediction.js (l'hypothèse avant le juge), logique/vue-cpu2.js.
# Les règles du juge (programmes parfaits, programmes faux) sont dans specs/cpu/06-processeur-labyrinthe.feature.
# Les programmes de blocs sont chargés par l'API de l'atelier (pas de glisser-déposer Blockly) : voir QUESTIONS.md.

Fonctionnalité: Mon processeur fabrique des labyrinthes
  Les mêmes blocs que l'atelier des labyrinthes, mais un petit compilateur les traduit en instructions de mon
  processeur v2, et c'est lui qui casse les murs. Cinq défis, un compteur d'instructions et un mode libre.

  Règle: Cinq défis, jugés avec 40 graines du dé (moteur, sans navigateur)

    Scénario: Quatre défis pour fabriquer, un pour chercher
      Alors il y a 5 défis de génération : L'arbre binaire ; Le serpentin ; La promenade au hasard ; Le fil d'Ariane ; Trouver le chemin (Trémaux)
      Et le défi de génération « L'arbre binaire » est un défi pour fabriquer, avec 3 indices
      Et le défi de génération « Trouver le chemin (Trémaux) » est un défi pour chercher, avec 3 indices
      Et le juge des défis de génération essaie 40 graines du dé, et arrête un programme après 60000 instructions

  @navigateur
  Règle: Le compilateur traduit chaque bloc en instructions, et je peux suivre le lien dans les deux sens

    Scénario: L'exemple des couloirs : 2 blocs dans une boucle deviennent 25 instructions
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Des blocs au code machine »
      Alors le titre de l'atelier du processeur v2 dit « 🧩 Des blocs au code machine »
      Et le compteur du code machine dit « 🧮 25 instructions = 50 cases · 2 cases de travail · pile : 4 cases · 200 libres sur 256 »
      Et le code machine a 25 lignes d'instructions, et la première est « CHARGER LE NOMBRE 0 »
      Et le code machine range ses cases de travail : « 🗂️ cases de travail : 50 = K1, 51 = NBV »
      Et l'atelier dit « 🔒 Ton programme tourne sur le processeur v2 de l'usine : tu n'as pas encore fabriqué le tien »
      Et les boutons du juge (vérifier, indice, tout effacer) sont cachés

    Scénario: « Montre-moi » allume les instructions du bloc « pour chaque case »
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Des blocs au code machine »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « Le bloc pour chaque case devient 10 instructions : un compteur K (une case de travail) qui part de 0, « X ← K » pour placer le pion, puis « K + 1 », « K = 25 ? » et un saut qui remonte. Touche ⏯ Jouer, en bas. »
      Et le lien dit « 🔗 Ce bloc → 10 instructions (20 cases, à partir de la case 4). »
      Et 10 lignes du code machine sont allumées

    Scénario: Je fais tourner l'exemple : cinq couloirs, 20 murs cassés
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Des blocs au code machine »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur v2 de la page finit par s'arrêter, sans rien afficher
      Et le labyrinthe dessiné du processeur v2 a 20 murs cassés
      Et le bilan sous le labyrinthe dit « 🔢 504 instructions (1 512 tics) pour ce labyrinthe. »
      Et je lis « 🔨 Cinq couloirs. Pas parfait : rien ne relie les lignes. » dans la page de gauche

    Scénario: Le « si la pièce dit pile » devient HASARD 1 et des sauts
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Un compilateur en tout petit »
      Alors le compteur du code machine dit « 🧮 30 instructions = 60 cases »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « Le bloc si la pièce dit pile : HASARD 1 (0 ou 1), puis « SAUTER SI ZÉRO » vers le « sinon », et à la fin du « alors », un SAUTER par-dessus le « sinon ». »
      Et le lien dit « 🔗 Ce bloc → 3 instructions (6 cases »
      Et 3 lignes du code machine sont allumées

    Scénario: Le code machine nomme le sous-programme écrit par le compilateur
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Des blocs au code machine »
      Alors le code machine nomme le sous-programme « marquer la case X (et compter les cases marquées) »

    # CONSTATS cpu n° 3 : tant qu'un bloc est choisi, la 1re touche le lâche et l'explication ne reste qu'un instant ; elle ne tient qu'à la 2e touche.
    @bug
    Scénario: Défaut : il faut toucher deux fois une ligne de sous-programme pour que son explication reste
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Des blocs au code machine »
      Quand je touche la ligne de la case 48 dans le code machine
      Alors le lien dit « 🔗 Touche un bloc : ses instructions s'allument dans le code machine (et l'inverse). »
      Quand je touche la ligne de la case 48 dans le code machine
      Alors le lien dit « 🔗 Case 48 : RETOUR, dans le sous-programme « marquer la case X (et compter les cases marquées) » (écrit une fois par le compilateur, appelé par APPELER). »

  @navigateur
  Règle: Dans un défi, je dis d'abord combien de labyrinthes seront parfaits, puis le juge essaie 40 graines

    Scénario: Un défi commence vide, et un programme vide ne se laisse pas vérifier
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : l'arbre binaire »
      Alors le titre de l'atelier du processeur v2 dit « 🎯 L'arbre binaire Fabrique un labyrinthe parfait avec la méthode de l'arbre binaire : dans chaque case, casser le mur du nord OU celui de l'est (la pièce choisit), sans oublier les bords. »
      Et les boutons du juge (vérifier, indice, tout effacer) sont montrés
      Et le compteur du code machine dit « 🧮 3 instructions = 6 cases »
      Quand je touche le bouton « ✅ Vérifier mon programme »
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Ton programme est vide : accroche des blocs sous 🏁. »
      Et le juge du programme n'a encore rien dit
      Et mon hypothèse attend toujours d'être verrouillée

    Scénario: L'arbre binaire de référence : 40 labyrinthes parfaits sur 40
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : l'arbre binaire »
      Quand la solution de référence du défi « L'arbre binaire » est chargée dans l'atelier du processeur v2
      Alors le compteur du code machine dit « 🧮 44 instructions = 88 cases »
      Quand je touche le bouton « ✅ Vérifier mon programme »
      Alors mon hypothèse demande « Avant le juge : avec 40 graines du dé, combien de labyrinthes PARFAITS (tout relié, aucune boucle) ton programme va-t-il fabriquer ? »
      Et mon hypothèse rappelle « Un labyrinthe parfait de 25 cases a exactement 24 passages : un de moins, et une case est coupée ; un de plus, et il y a une boucle. »
      Et le juge du programme n'a encore rien dit
      Quand j'écris « 40 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🎉 40 labyrinthes fabriqués avec 40 graines différentes du dé : tous PARFAITS (tout relié, aucune boucle) ! En moyenne 760 instructions par labyrinthe. Touche ⏯ Jouer pour le voir sur le processeur. »
      Et la comparaison de mon hypothèse dit « Tu avais prévu que tout marcherait, et c'est le cas »
      Et le défi de génération « L'arbre binaire » est coché comme réussi
      Et je lis « 🎉 Ton processeur fabrique des labyrinthes parfaits ! Chaque case casse un seul mur, vers le nord ou l'est : 24 murs pour 25 cases (le coin E1 ne casse rien). » dans la page de gauche

    Scénario: L'arbre binaire qui oublie les bords : j'en attendais 40, aucun n'est parfait
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : l'arbre binaire »
      Quand le programme faux « sans les bords » du défi « L'arbre binaire » est chargé dans l'atelier du processeur v2
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « 40 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🤔 Avec le dé n° 1 (essai 1 sur 40), le labyrinthe n'est pas parfait : seulement 22 passages : des cases ne sont pas reliées (il en faut 24 pour 25 cases). Ce labyrinthe-là est prêt en bas : touche ⏯ Jouer pour regarder. »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 40 labyrinthes. Le résultat : 0 labyrinthe. »
      Et le défi de génération « L'arbre binaire » n'est pas coché
      Et la graine du dé affichée est 1

    Scénario: Le fil d'Ariane qui ne recule pas : 2 labyrinthes parfaits sur 40, par chance
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : le fil d'Ariane »
      Quand le programme faux « qui ne recule pas » du défi « Le fil d'Ariane » est chargé dans l'atelier du processeur v2
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🤔 Avec le dé n° 1 (essai 1 sur 40), le labyrinthe n'est pas parfait : seulement 19 passages »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 0 labyrinthe. Le résultat : 2 labyrinthes. »

    Scénario: Trouver le chemin : la question porte sur les 40 labyrinthes déjà faits
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : trouver le chemin (Trémaux) »
      Quand la solution de référence du défi « Trouver le chemin (Trémaux) » est chargée dans l'atelier du processeur v2
      Et je touche le bouton « ✅ Vérifier mon programme »
      Alors mon hypothèse demande « Avant le juge : dans combien des 40 labyrinthes ton programme va-t-il afficher le bon chemin, sans casser un mur ? »
      Quand j'écris « 40 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🎉 Dans les 40 labyrinthes, ton programme trouve et affiche le bon chemin, sans casser un seul mur ! En moyenne 2 319 instructions. »
      Et le défi de génération « Trouver le chemin (Trémaux) » est coché comme réussi
      Et je lis « 🎉 Ta souris trouve toujours le chemin : la pile, au moment où l'on arrive au fromage, EST le chemin. » dans la page de gauche

    Scénario: Chercher en cassant des murs est refusé
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : trouver le chemin (Trémaux) »
      Quand le programme faux « qui casse des murs » du défi « Trouver le chemin (Trémaux) » est chargé dans l'atelier du processeur v2
      Et je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « 40 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict dit « 🤔 Avec le dé n° 1 (essai 1 sur 40), ton programme a cassé 8 murs : pour chercher le chemin, on ne casse rien ! »

    Scénario: Les indices viennent un par un
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : la promenade au hasard »
      Quand je touche le bouton « 💡 Un indice »
      Alors 1 indice est montré
      Et le bouton des indices dit « 💡 Un autre indice (1/3) »
      Et je lis « Partir de la case de départ, la marquer. » dans l'appli
      Quand je touche les indices jusqu'au dernier
      Alors 3 indices sont montrés
      Et le bouton des indices dit « 💡 Plus d'indice »

    Scénario: « 🧽 Tout effacer » vide le programme du défi
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Défi : le serpentin »
      Quand la solution de référence du défi « Le serpentin » est chargée dans l'atelier du processeur v2
      Alors le compteur du code machine dit « 🧮 107 instructions = 214 cases »
      Quand je touche le bouton « 🧽 Tout effacer »
      Alors le compteur du code machine dit « 🧮 3 instructions = 6 cases »

  @navigateur
  Règle: Le compteur d'instructions compare les méthodes, après mon hypothèse

    Scénario: Je crois que le fil d'Ariane coûte le plus cher : c'est la promenade au hasard
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Le compteur d'instructions »
      Alors le graphique du compteur d'instructions est montré
      Et l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Et mon hypothèse demande « Pour fabriquer un labyrinthe 5 × 5, quelle méthode fera jouer le plus d'instructions au processeur (en moyenne) ? »
      Quand je choisis la carte « Le fil d'Ariane » de mon hypothèse
      Et je choisis la raison « Une pile et des retours en arrière, c'est plus compliqué »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le fil d'Ariane. Le compteur dit : La promenade au hasard. »
      Et la comparaison de mon hypothèse dit « La promenade au hasard : »
      Et la règle rappelée sous la comparaison dit « Plus compliqué à écrire, oui ; mais le fil d'Ariane ne passe que deux fois par case. Ce qui coûte, c'est de repasser souvent au même endroit. »
      Et l'appli n'attend plus mon hypothèse : elle se laisse toucher
      Et le graphique du compteur d'instructions a 4 barres : L'arbre binaire ; Le serpentin ; Le fil d'Ariane ; La promenade au hasard
      Et la plus longue barre du graphique est celle de « La promenade au hasard »
      Et la plus courte barre du graphique est celle de « L'arbre binaire »
      Et je lis « L'arbre binaire passe UNE fois dans chaque case, et fait très peu dans chacune : le moins de travail. » dans la page de gauche

    Scénario: En quittant la page du compteur, le graphique s'en va
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Le compteur d'instructions »
      Quand je tourne les pages jusqu'à « Ta méthode à toi »
      Alors le graphique du compteur d'instructions est caché

  @navigateur
  Règle: En mode libre, plus de juge : je change le dé et je regarde

    Scénario: Le mode libre part d'un petit programme, sans bouton du juge
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Ta méthode à toi »
      Alors le titre de l'atelier du processeur v2 dit « 🌍 Mode libre Tes blocs à toi : le compilateur traduit, le processeur v2 fabrique. »
      Et les boutons du juge (vérifier, indice, tout effacer) sont cachés
      Et le compteur du code machine dit « 🧮 21 instructions = 42 cases · 3 cases de travail · pile : 4 cases · 207 libres sur 256 »
      Et la graine du dé affichée est 1

    Scénario: « 🎲 Un autre dé » change la graine, donc le labyrinthe
      Étant donné le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Ta méthode à toi »
      Quand je touche le bouton « 🎲 Un autre dé »
      Alors la graine du dé affichée est un nombre de 1 à 9999

    Scénario: Avec tout l'arbre réussi, le programme tourne sur MON processeur v2
      Étant donné une bibliothèque du labo où tout l'arbre est réussi avec les montages de référence
      Et le livre « Mon processeur fabrique des labyrinthes » ouvert à la page « Ta méthode à toi »
      Alors l'atelier dit « 🧭 Ton programme tourne sur TON processeur v2, construit porte après porte ! »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur v2 de la page finit par s'arrêter, sans rien afficher
      Et le bilan sous le labyrinthe dit « 🔢 21 instructions (63 tics) pour ce labyrinthe. »
