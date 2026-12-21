# language: fr
# Rayon Les robots — planche « ⚡ L'électricité » : le livre « La boîte des composants ».
# Code : rayons/robots/livres/composants.js (fiches, jeu des anneaux, calculatrice de la LED, quiz),
#        rayons/robots/circuits/pieces.js (seuils des LED, valeurs de la boîte), bac.js.
# Sur le plan de travail, un point se nomme (colonne, rangée) en comptant depuis le coin en haut à gauche.

Fonctionnalité: La boîte des composants
  Treize pièces et leurs fiches, les anneaux de couleur des résistances, la LED et sa résistance, la diode,
  la photorésistance, et un quiz : une seule réponse à chaque fois, puis l'explication.

  Règle: Les anneaux donnent deux chiffres puis un nombre de zéros (moteur, sans navigateur)

    Plan du scénario: Les anneaux d'une résistance de <ohms> Ω
      Alors les anneaux d'une résistance de <ohms> Ω sont « <couleurs> »

      Exemples:
        | ohms  | couleurs              |
        | 220   | rouge, rouge, marron  |
        | 470   | jaune, violet, marron |
        | 1000  | marron, noir, rouge   |
        | 47000 | jaune, violet, orange |
        | 10    | marron, noir, noir    |

  Règle: La résistance d'une LED se calcule, puis on prend la valeur de la boîte juste au-dessus (moteur, sans navigateur)

    Plan du scénario: Pile de <pile> V, LED à seuil <seuil> V, <mA> mA
      Alors pour une pile de <pile> V, un seuil de <seuil> V et <mA> mA, le calcul donne <calcul> Ω et la boîte <boite> Ω

      Exemples:
        | pile | seuil | mA | calcul | boite |
        | 9    | 1,8   | 20 | 360    | 470   |
        | 4,5  | 2,2   | 10 | 230    | 330   |
        | 9    | 3     | 2  | 3000   | 4700  |

  @navigateur
  Règle: Chaque pièce de la boîte a sa fiche

    Scénario: J'ouvre la fiche de la LED
      Étant donné le livre « La boîte des composants » ouvert à la page « Ouvre la boîte »
      Alors je ne lis pas « Les symboles servent à dessiner des schémas » dans la page de gauche
      Quand je touche le bouton « LED » de l'appli
      Alors je lis « À quoi ça sert : Une petite lumière qui ne laisse passer le courant que dans un sens. Il lui faut une résistance. » dans l'appli
      Et je lis « Dans un robot : Les yeux qui s'allument, les voyants, les capteurs de ligne. » dans l'appli
      Et je lis « Les symboles servent à dessiner des schémas » dans la page de gauche

  @navigateur
  Règle: Le jeu des anneaux : une seule réponse par résistance, puis la lecture

    Contexte:
      Étant donné le livre « La boîte des composants » ouvert à la page « Le jeu des anneaux »

    Scénario: Je lis bien les anneaux
      Quand je lis les anneaux de la résistance dessinée et je touche la valeur qu'ils donnent
      Alors la comparaison du jeu des anneaux dit « C'est bien ce qui se passe ! »
      Et la comparaison du jeu des anneaux donne la lecture couleur par couleur de cette valeur
      Et je lis « Bonnes réponses : 1 (5 pour la médaille) » dans l'appli

    Scénario: Je me trompe : la lecture est donnée et je ne peux pas retenter
      Quand je lis les anneaux de la résistance dessinée et je touche une autre valeur
      Alors la comparaison du jeu des anneaux dit « La lecture des anneaux donne : <valeur lue>. Une surprise »
      Et la comparaison du jeu des anneaux donne la lecture couleur par couleur de cette valeur
      Et les cartes du jeu des anneaux ne répondent plus
      Et je lis « Bonnes réponses : 0 (5 pour la médaille) » dans l'appli

    Scénario: Cinq bonnes lectures donnent la médaille
      Quand je lis juste cinq résistances de suite au jeu des anneaux
      Alors je lis « Bonnes réponses : 5 — tu sais lire les résistances ! 🏅 » dans l'appli
      Et je lis « 🏅 Cinq bonnes réponses : tu lis les résistances comme un électronicien ! » dans la page de gauche

  @navigateur
  Règle: Une LED seule grille, avec sa résistance elle brille

    Scénario: La LED seule sur 9 V grille
      Étant donné le livre « La boîte des composants » ouvert à la page « La LED : une lumière à sens unique »
      Alors la LED du plan de travail est éteinte
      Quand je choisis la carte « Elle brille très fort, sans souci » de mon hypothèse
      Et je choisis la raison « Une LED est faite pour s'allumer »
      Et je verrouille mon hypothèse
      Alors la LED du plan de travail a grillé
      Et la bulle du livre dit « 💥 La LED a grillé : beaucoup trop de courant ! Touche-la avec ✋ pour en mettre une neuve. »
      Et la comparaison de mon hypothèse dit « Ce qui se passe : Elle grille. »
      Et la règle rappelée sous la comparaison dit « Elle est faite pour quelques milliampères seulement. »
      Et je lis « 💥 Elle grille ! » dans la page de gauche

    Scénario: Avec 470 Ω, 15 milliampères ; retournée, elle s'éteint
      Étant donné le livre « La boîte des composants » ouvert à la page « Avec sa résistance »
      Quand je choisis la carte « Quelques milliampères (entre 2 et 20) » de mon hypothèse
      Et je choisis la raison « La résistance freine juste ce qu'il faut »
      Et je verrouille mon hypothèse
      Alors je lis « 15 mA » sur le multimètre
      Et la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la LED du plan de travail brille
      Quand je touche le bouton « 🔄 Retourner »
      Et je touche, sur le plan de travail, le trait entre le point (3, 1) et le point (4, 1)
      Alors la LED du plan de travail est éteinte
      Quand je touche, sur le plan de travail, le trait entre le point (3, 1) et le point (4, 1)
      Alors la LED du plan de travail brille

  @navigateur
  Règle: La calculatrice de la LED dit quand c'est impossible

    Contexte:
      Étant donné le livre « La boîte des composants » ouvert à la page « Calculer la résistance »

    # CONSTATS robots n° C1 : le livre demande à la calculatrice une pile « ronde » qui n'existe pas sous ce nom (elle s'appelle « aa ») ;
    #   la calculatrice plante, et la comparaison écrit « undefined ».
    @bug
    Scénario: Après le verrou, la comparaison écrit « undefined » et la calculatrice ne montre pas le cas impossible
      Quand je choisis la carte « Une toute petite résistance » de mon hypothèse
      Et je choisis la raison « La pile est faible, donc il faut peu de résistance »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul dit : undefined. »
      Et je ne lis pas « résultat impossible » dans l'appli
      Et je lis « (9 V − 1,8 V) ÷ 0,02 A = 360 Ω. » dans l'appli

    # CONSTATS robots n° C1 : la page lance une TypeError (composants.js, maj) ; ce que l'enfant voit ici est juste.
    @erreur-console
    Scénario: Je règle moi-même la pile ronde et la LED bleue : impossible
      Quand je choisis la carte « Aucune ne marche : elle ne s'allumera pas » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors l'appli n'attend plus mon hypothèse : elle se laisse toucher
      Quand je choisis « pile ronde 1,5 V » dans la liste « Pile : » de l'appli
      Et je choisis « bleue » dans la liste « LED : » de l'appli
      Alors je lis « résultat impossible » dans l'appli
      Et je lis « La pile (1,5 V) pousse moins fort que le seuil de la LED bleue (3 V dans notre modèle) : elle ne s'allumera pas, avec ou sans résistance. » dans l'appli

    # CONSTATS robots n° C1 : la page lance une TypeError (composants.js, maj) ; ce que l'enfant voit ici est juste.
    @erreur-console
    Scénario: Pile plate, LED verte, 10 mA : 230 Ω, donc 330 Ω dans la boîte
      Quand je choisis la carte « Une grande résistance » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je choisis « pile plate 4,5 V » dans la liste « Pile : » de l'appli
      Et je choisis « verte » dans la liste « LED : » de l'appli
      Et je choisis « 10 mA » dans la liste « Courant voulu : » de l'appli
      Alors je lis « calcul 230 Ω » dans l'appli
      Et je lis « dans la boîte, prends 330 Ω » dans l'appli

  @navigateur
  Règle: La diode est un clapet, la photorésistance un œil

    Scénario: Diode retournée, la lampe s'éteint ; retournée encore, elle se rallume
      Étant donné le livre « La boîte des composants » ouvert à la page « La diode, un clapet »
      Alors 1 lampe du plan de travail est allumée
      Quand je choisis la carte « brille pareil » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors aucune lampe du plan de travail n'est allumée
      Et la comparaison de mon hypothèse dit « Ce qui se passe : s'éteint. »
      Quand je touche, sur le plan de travail, le trait entre le point (2, 1) et le point (3, 1)
      Alors 1 lampe du plan de travail est allumée

    Scénario: Dans le noir, la LED s'éteint presque
      Étant donné le livre « La boîte des composants » ouvert à la page « Un œil très simple »
      Alors la LED du plan de travail brille
      Quand je choisis la carte « brille plus fort » de mon hypothèse
      Et je choisis la raison « La nuit, on a besoin de lumière »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : s'éteint presque. »
      Et la règle rappelée sous la comparaison dit « le circuit ne « sait » pas qu'il fait nuit : il freine plus, donc moins de courant »
      Et la LED du plan de travail brille à peine (moins de 30 % de son éclat)
      Et je lis « Dans le noir, la LED s'éteint presque » dans la page de gauche

  @navigateur
  Règle: Le quiz de la boîte : une réponse par question, puis l'explication

    Contexte:
      Étant donné le livre « La boîte des composants » ouvert à la page « Le quiz de la boîte »

    Scénario: Une réponse qui surprend
      Alors je lis « Question 1 sur 8 » dans l'appli
      Quand je choisis la carte « la pile » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « La réponse : la résistance. Une surprise »
      Et la comparaison de mon hypothèse dit « La résistance freine : c'est même son nom. »
      Quand je touche le bouton « Question suivante ▶ »
      Alors je lis « Question 2 sur 8 » dans l'appli

    Scénario: Huit bonnes réponses
      Quand je réponds au quiz de la boîte comme dans ce tableau :
        | la question | ma réponse | l'explication donnée |
        | Quelle pièce freine le courant ? | la résistance | La résistance freine : c'est même son nom. |
        | Une LED branchée à l'envers… | reste éteinte | Une LED ne laisse passer le courant que dans un sens. |
        | Pourquoi met-on une résistance avec une LED ? | pour qu'elle ne grille pas | Sans résistance, trop de courant passe dans la LED. |
        | Rouge, rouge, marron : combien d'ohms ? | 220 Ω | Rouge = 2, rouge = 2, marron = 1 zéro : 220 Ω. |
        | Quelle pièce est un clapet qui ne laisse passer que dans un sens ? | la diode | La diode, comme un clapet anti-retour. |
        | Quel capteur change avec la lumière ? | la photorésistance | La photorésistance freine moins quand il y a de la lumière. |
        | Quelle patte d'une LED va vers le + ? | la plus longue | La patte longue va vers le +. |
        | Le pare-chocs d'un robot, c'est souvent… | un bouton-poussoir | Quand le robot cogne, le poussoir se ferme : le cerveau le sent. |
      Alors je lis « 🏁 Fini : 8 sur 8 comme tu le pensais. Tu connais ta boîte ! » dans l'appli
