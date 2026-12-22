# language: fr
# Rayon Villes — le livre « Le grand tour » (livre.html?l=villes/grand-tour).
# Code : rayons/villes/livres/grand-tour.js (les pages), rayons/villes/geo.js (les calculs), rayons/villes/jeu.js (relier au doigt, les films),
#        rayons/villes/carte.js (la carte), rayons/villes/donnees.js (les cartes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le grand tour
  La tournée du facteur : passer par toutes les villes et revenir. Pas de méthode magique, mais de bonnes idées.

  Règle: La tournée du facteur — je trace mon tour en touchant les villes dans l'ordre, puis je parie sur CE tour avant que le livre compare

    Scénario: Pas de pari sans tour complet : le verrou refuse tant que je n'ai pas touché toutes les villes
      Étant donné le livre « Le grand tour » ouvert à la page « La tournée du facteur »
      Quand je touche sur la carte, dans l'ordre, les villes « B, C »
      Et je choisis la carte « Oui, c'est le meilleur tour » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Trace d'abord ton tour complet sur la carte : touche toutes les villes. »
      Et mon hypothèse attend toujours d'être verrouillée

    Scénario: On ne repasse pas par une ville, et toucher la dernière ville revient en arrière
      Étant donné le livre « Le grand tour » ouvert à la page « La tournée du facteur »
      Quand je touche sur la carte, dans l'ordre, les villes « B, C »
      Alors les pastilles de la carte disent « A → B → C »
      Quand je touche sur la carte la ville « A »
      Alors la bulle du livre dit « Tu es déjà passé par A. Pour revenir en arrière, touche la dernière ville du tour. »
      Quand je touche sur la carte la ville « C »
      Alors les pastilles de la carte ne disent pas « A → B → C »
      Et les pastilles de la carte disent « A → B »

    Scénario: Mon tour est le meilleur : le facteur rentre tout seul à A, je parie « oui », et c'est bien ce qui se passe
      Étant donné le livre « Le grand tour » ouvert à la page « La tournée du facteur »
      Quand je touche sur la carte, dans l'ordre, les villes « B, F, E, D, C »
      Alors la bulle du livre dit « Tour complet : 26,3 km. Avant que je compare, ton hypothèse (à gauche) ! »
      Et les pastilles de la carte disent « A → B → F → E → D → C → A »
      Et la suite du texte « j'ai essayé tous les tours possibles » est maintenant visible
      Quand je choisis la carte « Oui, c'est le meilleur tour » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la comparaison de mon hypothèse dit « Ton tour : 26,3 km. Le meilleur : 26,3 km. »
      Et l'outil « Le meilleur tour » sous la carte est proposé

    Scénario: Mon tour n'est pas le meilleur : le livre donne l'écart, montre le meilleur tour, et un pari verrouillé fige mon tour
      Étant donné le livre « Le grand tour » ouvert à la page « La tournée du facteur »
      Quand je touche sur la carte, dans l'ordre, les villes « B, C, D, E, F »
      Alors la bulle du livre dit « Tour complet : 26,5 km. »
      Et l'outil « Le meilleur tour » sous la carte n'est pas proposé
      Quand je choisis la carte « Oui, c'est le meilleur tour » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton tour : 26,5 km. Le meilleur : 26,3 km. Il y a 0,2 km d'écart »
      Quand je touche sur la carte la ville « B »
      Alors la bulle du livre dit « Ton hypothèse sur ce tour est verrouillée. Pour en tracer un autre : ↺ Un autre tour. »
      Quand je touche l'outil « Le meilleur tour » sous la carte
      Alors la bulle du livre dit « Le meilleur tour : 26,3 km. »
      Quand je touche le bouton « ↺ Un autre tour »
      Alors une nouvelle manche de mon hypothèse est ouverte : plus de comparaison, les cartes se laissent choisir
      Et les pastilles de la carte ne disent pas « A → B »

  Règle: Défi, battre le plus proche voisin — même jeu sur une carte de 8 villes : je trace, je parie, le livre compare avec le tour du voisin

    Scénario: Je trace un tour dans l'ordre des lettres et je parie : le livre donne mon tour, celui du voisin et le meilleur
      Étant donné le livre « Le grand tour » ouvert à la page « Défi : bats le plus proche voisin »
      Alors la carte montre 8 villes
      Quand je choisis la carte « Non, le voisin fait aussi bien ou mieux » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Trace d'abord ton tour complet sur la carte : touche toutes les villes. »
      Quand je touche sur la carte, dans l'ordre, les villes « B, C, D, E, F, G, H »
      Alors la bulle du livre dit « Tour complet : »
      Quand je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le plus proche voisin : »
      Et la comparaison de mon hypothèse dit « Le meilleur : »

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Combien de tours ? » : je parie « 12 », et c'est ce qui arrive
      Étant donné le livre « Le grand tour » ouvert à la page « Combien de tours ? »
      Alors mon hypothèse demande « Avec 5 villes, combien de tours différents le facteur peut-il faire ? »
      Et le bouton « Remontre-moi les 12 tours » du texte est encore caché
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 tours. Le résultat : 12 tours. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi les 12 tours » du texte est maintenant visible

    Scénario: Page « Combien de tours ? » : je parie « 30 », et la comparaison m'explique l'écart
      Étant donné le livre « Le grand tour » ouvert à la page « Combien de tours ? »
      Alors mon hypothèse demande « Avec 5 villes, combien de tours différents le facteur peut-il faire ? »
      Et le bouton « Remontre-moi les 12 tours » du texte est encore caché
      Quand j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30 tours. Le résultat : 12 tours. Il y a 18 tours d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi les 12 tours » du texte est maintenant visible

    Scénario: Page « Une idée simple : le plus proche voisin » : je parie « Un peu plus long (moins de 10 % de trop) », et c'est ce qui arrive
      Étant donné le livre « Le grand tour » ouvert à la page « Une idée simple : le plus proche voisin »
      Alors mon hypothèse demande « Sur la carte de la tournée, le tour du plus proche voisin sera… »
      Et la suite du texte « Ici, le plus proche voisin fait 27,1 km, et le meilleur tour 26,3 km. Pas mal du tout ! » est encore cachée
      Quand je choisis la carte « Un peu plus long (moins de 10 % de trop) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un peu plus long (moins de 10 % de trop). C'est bien ce qui se passe ! Le voisin : 27,1 km ; le meilleur : 26,3 km, soit 3 % de trop. Mais ce n'est pas toujours aussi bien : page suivante ! »
      Et la suite du texte « Ici, le plus proche voisin fait 27,1 km, et le meilleur tour 26,3 km. Pas mal du tout ! » est maintenant visible

    Scénario: Page « Une idée simple : le plus proche voisin » : je parie « Le meilleur tour », et la comparaison m'explique l'écart
      Étant donné le livre « Le grand tour » ouvert à la page « Une idée simple : le plus proche voisin »
      Alors mon hypothèse demande « Sur la carte de la tournée, le tour du plus proche voisin sera… »
      Et la suite du texte « Ici, le plus proche voisin fait 27,1 km, et le meilleur tour 26,3 km. Pas mal du tout ! » est encore cachée
      Quand je choisis la carte « Le meilleur tour » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le meilleur tour. Ce qu'il fait : Un peu plus long (moins de 10 % de trop). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Le voisin : 27,1 km ; le meilleur : 26,3 km, soit 3 % de trop. »
      Et la suite du texte « Ici, le plus proche voisin fait 27,1 km, et le meilleur tour 26,3 km. Pas mal du tout ! » est maintenant visible

    Scénario: Page « Quand le voisin se trompe » : je parie « 38 », et c'est ce qui arrive
      Étant donné le livre « Le grand tour » ouvert à la page « Quand le voisin se trompe »
      Alors mon hypothèse demande « Regarde le tour du voisin jusqu'au bout (Étape ▶). Combien de % de trop fait-il, par rapport au meilleur tour ? »
      Et le bouton « Le plus proche voisin » du texte est encore caché
      Quand j'écris « 38 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 38 % de trop. Le résultat : 38 % de trop. Pile la bonne valeur ! »
      Et le bouton « Le plus proche voisin » du texte est maintenant visible

    Scénario: Page « Quand le voisin se trompe » : je parie « 10 », et la comparaison m'explique l'écart
      Étant donné le livre « Le grand tour » ouvert à la page « Quand le voisin se trompe »
      Alors mon hypothèse demande « Regarde le tour du voisin jusqu'au bout (Étape ▶). Combien de % de trop fait-il, par rapport au meilleur tour ? »
      Et le bouton « Le plus proche voisin » du texte est encore caché
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 % de trop. Le résultat : 38 % de trop. Il y a 28 % de trop d'écart : le résultat est plus grand que ce que tu pensais. »
      Et le bouton « Le plus proche voisin » du texte est maintenant visible

    Scénario: Page « Un grand mystère des maths » : je parie « 9830411,7190984 », et c'est ce qui arrive
      Étant donné le livre « Le grand tour » ouvert à la page « Un grand mystère des maths »
      Alors mon hypothèse demande « Et pour 25 villes, combien de temps faudrait-il à cet ordinateur ? »
      Et la suite du texte « Personne au monde ne connaît une méthode rapide qui trouve toujours le meilleur grand » est encore cachée
      Quand j'écris « 9830411,7190984 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9,8 millions d'années. Le résultat : 9,8 millions d'années. »
      Et la comparaison de mon hypothèse dit « Bien plus que l'âge des dinosaures (66 millions d'années, c'est à peine 7 fois plus) ! »
      Et la suite du texte « Personne au monde ne connaît une méthode rapide qui trouve toujours le meilleur grand » est maintenant visible

    # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : je parie exactement 9,8 millions d'années, et le livre répond « Presque pile ! »
      Étant donné le livre « Le grand tour » ouvert à la page « Un grand mystère des maths »
      Quand j'écris « 9830411,7190984 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 9,8 millions d'années. Presque pile ! »

    Scénario: Page « Un grand mystère des maths » : je parie « 100 », et la comparaison m'explique l'écart
      Étant donné le livre « Le grand tour » ouvert à la page « Un grand mystère des maths »
      Alors mon hypothèse demande « Et pour 25 villes, combien de temps faudrait-il à cet ordinateur ? »
      Et la suite du texte « Personne au monde ne connaît une méthode rapide qui trouve toujours le meilleur grand » est encore cachée
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 100 années. Le résultat : 9,8 millions d'années. Le résultat est 100 000 fois plus grand que ce que tu pensais. Avec des nombres aussi différents, c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 5 de plus. »
      Et la suite du texte « Personne au monde ne connaît une méthode rapide qui trouve toujours le meilleur grand » est maintenant visible

    Scénario: Page « L'astuce : décroiser » : je parie « Le meilleur tour (27,3 km) », et c'est ce qui arrive
      Étant donné le livre « Le grand tour » ouvert à la page « L'astuce : décroiser »
      Alors mon hypothèse demande « On décroise le tour du voisin, encore et encore, tant qu'il se croise. À la fin, on aura… »
      Et le bouton « Remontre-moi : on décroise le tour du voisin » du texte est encore caché
      Quand je choisis la carte « Le meilleur tour (27,3 km) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le meilleur tour (27,3 km). C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi : on décroise le tour du voisin » du texte est maintenant visible

    Scénario: Page « L'astuce : décroiser » : je parie « Un tour sans croisement, mais pas le meilleur », et la comparaison m'explique l'écart
      Étant donné le livre « Le grand tour » ouvert à la page « L'astuce : décroiser »
      Alors mon hypothèse demande « On décroise le tour du voisin, encore et encore, tant qu'il se croise. À la fin, on aura… »
      Et le bouton « Remontre-moi : on décroise le tour du voisin » du texte est encore caché
      Quand je choisis la carte « Un tour sans croisement, mais pas le meilleur » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un tour sans croisement, mais pas le meilleur. Sur cette carte : Le meilleur tour (27,3 km). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi : on décroise le tour du voisin » du texte est maintenant visible
