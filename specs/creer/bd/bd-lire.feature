# language: fr
# Rayon « Créer et raconter » — livre « Comment marche une BD » (creer/bd-lire).
# Code : rayons/creer/livres/bd-lire.js (les douze pages et leurs petits jeux), rayons/creer/bd/format.js et
#        rendu.js (le dessin des planches), commun/hypothese.js (« 🔬 Mon hypothèse » en petit, noterHypothese).
# Les jeux tirés au hasard (une autre histoire à remettre dans l'ordre, le dictionnaire) ne sont pas décrits
# réponse par réponse : voir specs/commun/COUVERTURE.md.

@navigateur
Fonctionnalité: Comment marche une BD
  Je découvre les mots de la BD (case, gouttière, bulle, récitatif, plan, hors-champ) en jouant :
  je donne d'abord mon idée, une seule fois, puis le livre me montre la réponse.

  Règle: Une planche est faite de cases, de gouttières, de bulles et de récitatifs

    Scénario: Je n'ai qu'une touche pour montrer chaque partie de la planche
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Une planche, des cases »
      Alors la consigne de la planche dit « Touche une case. (une seule touche : réfléchis avant !) »
      Quand je touche une bulle de la planche
      Alors la bulle dit « 👍 Bien vu : c'est une case. »
      Quand je touche « Partie suivante ▶ »
      Alors la consigne de la planche dit « Touche la gouttière (l'espace blanc entre deux cases). »
      Quand je touche une bulle de la planche
      Alors la bulle dit « 🤔 Ce n'était pas la gouttière. La voici, entourée en rouge. »
      Et la bonne partie de la planche est entourée en rouge
      Quand je touche « Partie suivante ▶ »
      Et je touche une bulle de la planche
      Alors la bulle dit « 👍 Bien vu : c'est une bulle. »
      Quand je touche « Partie suivante ▶ »
      Et je touche le récitatif de la planche
      Alors la bulle dit « 👍 Bien vu : c'est le récitatif. »
      Quand je touche « Partie suivante ▶ »
      Et je touche le récitatif de la planche
      Alors la bulle dit « 🤔 Ce n'était pas la bande du bas. La voici, entourée en rouge. »
      Quand je touche « Voir le bilan ▶ »
      Alors la consigne de la planche dit « ✔ 3 parties sur 5 trouvées du premier coup. »
      Et « 📒 Tes hypothèses » du livre garde 1 hypothèse, dont 0 proche du résultat

  Règle: On lit de gauche à droite, puis on descend

    Scénario: Je numérote les six cases dans le bon ordre, puis je vérifie une seule fois
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Dans quel ordre lire ? »
      Alors le bouton « 🔒 Je vérifie mon ordre » ne peut pas encore être touché
      Quand je numérote les cases de la planche dans l'ordre 1, 2, 3, 4, 5, 6
      Et je touche « 🔒 Je vérifie mon ordre »
      Alors la consigne de la planche dit « 👍 Ton ordre : 6 cases sur 6 à la bonne place. Gauche → droite, puis on descend : c'est la règle, même avec des cases larges ou hautes. »
      Et le bouton « 🔒 Je vérifie mon ordre » ne peut plus être touché
      Et « 📒 Tes hypothèses » du livre garde 1 hypothèse, dont 1 proche du résultat

    Scénario: À l'envers, le livre compte les cases bien placées et montre les bons numéros en rouge
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Dans quel ordre lire ? »
      Quand je numérote les cases de la planche dans l'ordre 6, 5, 4, 3, 2, 1
      Et je touche « 🔒 Je vérifie mon ordre »
      Alors la consigne de la planche dit « 🤔 Ton ordre : 0 case sur 6 à la bonne place. »
      Et 6 numéros rouges corrigent la planche
      Et « 📒 Tes hypothèses » du livre garde 1 hypothèse, dont 0 proche du résultat

    Scénario: « La graine » se remet dans l'ordre de l'histoire
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Remets les cases dans l'ordre »
      Alors la consigne de la planche dit « « La graine » : numérote les cases dans l'ordre de l'histoire »
      Quand je numérote les cases de la planche dans l'ordre 2, 4, 1, 3
      Et je touche « 🔒 Je vérifie mon ordre »
      Alors la consigne de la planche dit « 👍 Ton ordre : 4 cases sur 4 à la bonne place. Les indices (ce que disent les personnages, leur humeur, ce qui a changé) mènent au bon ordre. »

  Règle: Entre deux cases, le temps passe dans la tête du lecteur

    Scénario: Quelques secondes entre le ballon en l'air et le ballon attrapé
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Le temps caché dans la gouttière »
      Alors dans l'appli, je lis « Combien de temps s'est passé entre ces deux cases ? »
      Quand je choisis la carte « Quelques secondes » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Le ballon est retombé, et le chien l'a attrapé. Personne n'a dessiné la chute : ta tête l'a imaginée toute seule ! »

    Scénario: « Des années » est une surprise, expliquée sans gronder
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Le temps caché dans la gouttière »
      Quand je choisis la carte « Des années » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🤔 Ton hypothèse : Des années. »
      Et la comparaison de mon hypothèse dit « La réponse : Quelques secondes »
      Et l'autre carte « Quelques secondes » de mon hypothèse ne peut plus être choisie

  Règle: Chaque texte a sa forme : bulle, récitatif, onomatopée

    Scénario: « Bonjour, madame ! » se dit dans une bulle de parole
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Les bulles »
      Alors dans l'appli, je lis « Quelle bulle pour cette phrase ? « Bonjour, madame ! » »
      Quand je choisis la carte « 💭 Pensée » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « La réponse : 💬 Parole. On parle normalement : bulle de parole, avec une pointe vers celui qui parle. »
      Quand je touche le bouton « Suivant ▶ » sous la planche
      Alors dans l'appli, je ne lis pas « Bonjour, madame ! »
      Et dans l'appli, je lis « Quelle bulle pour cette phrase ? »

    Scénario: « Pendant ce temps, au château… » est la voix du narrateur
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Le récitatif : la voix du narrateur »
      Quand je choisis la carte « 💬 Bulle » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🤔 Ton hypothèse : 💬 Bulle. La réponse : 📜 Récitatif. C'est le narrateur qui parle : il nous emmène ailleurs. Récitatif ! »

  Règle: La caméra choisit ce qu'on voit

    Scénario: Essayer la caméra explique chaque plan
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Les plans : près ou loin ? »
      Quand je règle la caméra de la planche sur « Gros plan »
      Alors la bulle dit « Gros plan : Le visage remplit la case : on voit ce que le personnage ressent. »

    Scénario: La peur de Lou se voit le mieux en gros plan
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Les plans : près ou loin ? »
      Alors dans l'appli, je lis « Lou a très peur. Quel plan montre le mieux sa peur ? »
      Quand je choisis la carte « Gros plan » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Le gros plan : son visage remplit la case, on voit ses yeux écarquillés. »

    Scénario: En contre-plongée, Tom paraît géant
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Les angles : d'en haut, d'en bas »
      Alors dans l'appli, je lis « Tom affronte un dragon : on veut qu'il paraisse courageux et immense. Quel angle ? »
      Quand je choisis la carte « ⬆️ Contre-plongée » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Vu d'en bas, Tom paraît géant et fort. »

  Règle: La taille des cases donne le rythme

    Scénario: Cinq petites cases se lisent plus vite qu'une grande
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « La taille des cases, c'est le temps »
      Alors dans l'appli, je lis « Quelle bande se lit le plus vite ? »
      Quand je choisis la carte « La bande du bas (cinq petites cases) » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Les petites cases s'enchaînent vite, tic, tac, tic, tac… DRIIING ! On sent l'impatience. »

  Règle: Le hors-champ, c'est ce qui existe en dehors de la case

    Scénario: Je parie sur qui parle, avec ma raison, avant que la caméra recule
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Le hors-champ : ce qu'on ne voit pas »
      Alors dans l'appli, je lis « Une bulle arrive de l'extérieur de la case… Qui parle ? »
      Et dans l'appli, je ne lis pas « Le voilà »
      Quand je choisis la carte « 🐶 Un petit animal » de mon hypothèse
      Et je choisis la raison « La pointe de la bulle descend tout près du sol »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 🐶 Un petit animal. C'est bien ce qui se passe ! La pointe de la bulle descend vers le sol »
      Et dans l'appli, je lis « Le voilà : un petit chien, juste à côté de la case. Il était hors-champ. »

    Scénario: Le dragon géant est une surprise : la caméra recule quand même
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Le hors-champ : ce qu'on ne voit pas »
      Quand je choisis la carte « 🐉 Un dragon géant » de mon hypothèse
      Et je choisis la raison « « Grrr », c'est un grognement »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 🐉 Un dragon géant. »
      Et dans l'appli, je lis « Le voilà : un petit chien, juste à côté de la case. Il était hors-champ. »

  Règle: Le petit dictionnaire fait réviser les mots

    Scénario: Une définition, trois mots, une seule réponse
      Étant donné le livre du rayon Créer « Comment marche une BD » ouvert à la page « Petit dictionnaire de la BD »
      Alors dans l'appli, je lis « Quel mot correspond à cette définition ? »
      Et mon hypothèse propose 3 cartes
      Quand je choisis la première carte de mon hypothèse
      Alors la comparaison de mon hypothèse compare mon mot avec le mot du dictionnaire
