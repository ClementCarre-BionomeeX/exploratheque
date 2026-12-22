# language: fr
# Livre « Le joule » (planche ⚡ L'énergie) : un joule = monter une petite pomme d'un mètre ; des estimations
# (un sac de pommes, l'escalier, une barre chocolatée, une pile) ; la règle des énergies ; l'électronvolt et le kJ/mol.
# Code : rayons/energie/livres/joule.js, rayons/energie/echelle.js (la règle), rayons/energie/calculs.js,
#        rayons/energie/commun.js (joules, puissanceDix), commun/hypothese.js (les hypothèses en nombres).

@navigateur
Fonctionnalité: Le joule
  L'unité de l'énergie, de la pomme au Soleil : j'estime d'abord, le livre calcule ensuite.

  Règle: Page « Une pomme, un mètre » : dix pommes demandent dix fois plus d'énergie

    Scénario: Avant mon hypothèse, une seule pomme sur l'étagère et les deux curseurs grisés
      Étant donné le livre « Le joule » ouvert à la page « Une pomme, un mètre »
      Alors le curseur « Nombre de pommes » de l'appli attend mon hypothèse : il est grisé
      Et le curseur « Hauteur » de l'appli attend mon hypothèse : il est grisé
      Et l'appli de l'énergie affiche « pommes » : « 1 »
      Et l'appli de l'énergie affiche « masse » : « 102 g »
      Et l'appli de l'énergie affiche « énergie » : « 1 J »
      Et mon hypothèse rappelle « 1 pomme, 1 mètre : 1 joule. »
      Et le nombre de mon hypothèse est « 25 joules »
      Et je lis « Plus précisément, une pomme de 101,97 grammes » dans la page de gauche

    Scénario: J'écris 10 joules : l'appli pose dix pommes à un mètre
      Étant donné le livre « Le joule » ouvert à la page « Une pomme, un mètre »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « 10 fois plus lourd, 10 fois plus d'énergie »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 joules. Le résultat : 10 joules. »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « 10 fois plus lourd, 10 fois plus d'énergie ». »
      Et l'appli de l'énergie affiche « pommes » : « 10 »
      Et l'appli de l'énergie affiche « masse » : « 1 020 g »
      Et l'appli de l'énergie affiche « énergie » : « 10 J »
      Et je lis « Dix pommes, c'est dix fois plus lourd : il faut dix fois plus d'énergie, environ 10 joules. » dans la page de gauche

    # CONSTATS energie n° 4 : j'écris exactement la valeur affichée (10 joules pour 10 joules), et le livre répond « seulement 0 joule d'écart » au lieu de « Pile la bonne valeur ! » (le résultat exact est 9,9998 J).
    @bug
    Scénario: Défaut : 10 joules pour 10 joules, et le livre parle de « 0 joule d'écart »
      Étant donné le livre « Le joule » ouvert à la page « Une pomme, un mètre »
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 joules. Le résultat : 10 joules. Tu étais proche : seulement 0 joule d'écart. »

    Scénario: Je pense qu'un mètre, c'est toujours 1 joule
      Étant donné le livre « Le joule » ouvert à la page « Une pomme, un mètre »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Un mètre, c'est toujours 1 joule »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 joule. Le résultat : 10 joules. Il y a 9 joules d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Le mètre compte, mais la masse aussi : chaque pomme demande son joule. »

    Scénario: Après mon hypothèse, les curseurs sont à moi : trois mètres, trois fois plus
      Étant donné le livre « Le joule » ouvert à la page « Une pomme, un mètre »
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le curseur « Hauteur » de l'appli est libéré
      Quand je règle le curseur « Hauteur » de l'appli sur 3
      Alors l'appli de l'énergie affiche « énergie » : « 30 J »
      Quand je règle le curseur « Nombre de pommes » de l'appli sur 20
      Alors l'appli de l'énergie affiche « masse » : « 2 039 g »
      Et l'appli de l'énergie affiche « énergie » : « 60 J »
      Quand je règle le curseur « Hauteur » de l'appli sur 0
      Alors l'appli de l'énergie affiche « énergie » : « 0 J »

  Règle: Page « Monter l'escalier » : une estimation en ordres de grandeur

    Scénario: Je touche le repère « 300 » : le livre dit de combien de fois je suis loin, sans me gronder
      Étant donné le livre « Le joule » ouvert à la page « Monter l'escalier »
      Alors mon hypothèse demande « Combien de joules pour monter un étage (3 m) quand on pèse 30 kg ? »
      Et mon hypothèse rappelle « 30 kg, c'est environ 294 pommes. »
      Et l'appli de l'énergie n'affiche pas encore « énergie »
      Quand je touche le bouton « 300 »
      Alors le nombre de mon hypothèse est « 300 joules »
      Quand je choisis la raison « Je compte les marches »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 300 joules. Le résultat : 883 joules. Le résultat est 2,9 fois plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Les marches ne changent rien : seule la hauteur totale compte. »
      Et l'appli de l'énergie affiche « énergie » : « 30 × 9,81 × 3 ≈ 883 J »

    Scénario: J'écris 883 : pile la bonne valeur
      Étant donné le livre « Le joule » ouvert à la page « Monter l'escalier »
      Quand j'écris « 883 » comme hypothèse
      Et je choisis la raison « 300 pommes, montées de 3 m »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 883 joules. Le résultat : 883 joules. Pile la bonne valeur ! »
      Et l'appli de l'énergie affiche « masse » : « 30 kg »
      Et l'appli de l'énergie affiche « hauteur » : « 3 m »
      Et je lis « Presque mille pommes montées d'un mètre ! » dans la page de gauche

    Scénario: Le bouton « ×10 » fait passer mon hypothèse de 100 à 1 000 joules : très proche
      Étant donné le livre « Le joule » ouvert à la page « Monter l'escalier »
      Alors le nombre de mon hypothèse est « 100 joules »
      Quand je touche le bouton « ×10 »
      Alors le nombre de mon hypothèse est « 1 000 joules »
      Quand je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 000 joules. Le résultat : 883 joules. Tu étais très proche. »

  Règle: Page « Dans une barre chocolatée » : des kilocalories aux joules

    Scénario: J'écris « 1 million » : très proche de 1,2 million
      Étant donné le livre « Le joule » ouvert à la page « Dans une barre chocolatée »
      Alors mon hypothèse rappelle « 1 kcal = 4 184 J. »
      Et mon hypothèse rappelle « Une barre : 280 kcal. »
      Quand j'écris « 1 million » comme hypothèse
      Et je choisis la raison « 280 fois 4 184, à peu près 300 × 4 000 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 million de joules. Le résultat : 1,2 million de joules. Tu étais très proche. »
      Et l'appli de l'énergie affiche « sur l'emballage » : « 280 kcal »
      Et l'appli de l'énergie affiche « en joules » : « 280 × 4 184 ≈ 1,17 million de J »
      Et l'appli de l'énergie affiche « étages (muscles parfaits) » : « 1 327 »
      Et l'appli de l'énergie affiche « étages (vrais muscles, ¼) » : « 332 »
      Et je lis « C'est pour ça qu'on a chaud quand on court ! » dans l'appli

    Scénario: Je touche « un milliard » : le livre compte les zéros de trop
      Étant donné le livre « Le joule » ouvert à la page « Dans une barre chocolatée »
      Quand je touche le bouton « un milliard »
      Et je choisis la raison « C'est petit, une barre »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 milliard de joules. Le résultat : 1,2 million de joules. Le résultat est 900 fois plus petit que ce que tu pensais. Avec des nombres aussi différents, c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 3 de moins. »
      Et la règle rappelée sous la comparaison dit « Petite, mais la nourriture est un des réservoirs d'énergie les plus remplis qui soient. »

  Règle: Page « Une pile ou une barre ? » : la pile contient bien moins qu'on ne croit

    Scénario: Avant mon hypothèse, les trois jauges ne sont pas montrées
      Étant donné le livre « Le joule » ouvert à la page « Une pile ou une barre ? »
      Alors je ne lis pas « 🔋 une pile AA » dans l'appli
      Et la page de gauche cache encore « La télécommande dure longtemps parce qu'elle consomme très peu à chaque fois. »

    Scénario: Je verrouille « La barre » : les trois jauges à la même échelle
      Étant donné le livre « Le joule » ouvert à la page « Une pile ou une barre ? »
      Quand je choisis la carte « La barre » de mon hypothèse
      Et je choisis la raison « La barre a plus d'un million de joules »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : La barre. C'est bien ce qui se passe ! »
      Et je lis « 🔋 une pile AA 9 000 J » dans l'appli
      Et je lis « 🍫 une barre chocolatée 1,2 million de J » dans l'appli
      Et je lis « ⛽ 1 gramme d'essence 44,7 kJ » dans l'appli
      Et je lis « Les barres sont à la même échelle : la pile est si petite qu'on la voit à peine. » dans l'appli
      Et je lis « Une pile AA contient environ 9 000 J [source], plus de 130 fois moins qu'une barre chocolatée. » dans la page de gauche

    Scénario: Je pense que la pile en contient plus, parce qu'elle dure des mois
      Étant donné le livre « Le joule » ouvert à la page « Une pile ou une barre ? »
      Quand je choisis la carte « La pile » de mon hypothèse
      Et je choisis la raison « La pile dure des mois »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : La pile. Ce qui se passe : La barre. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « Elle dure parce que la télécommande en prend très peu, pas parce qu'elle en contient beaucoup. »

  Règle: Page « Du grain de lumière au Soleil » : la règle des énergies, lisible au toucher

    Scénario: Dix-sept repères ; les deux valeurs du haut sont floutées avant mon hypothèse
      Étant donné le livre « Le joule » ouvert à la page « Du grain de lumière au Soleil »
      Alors la règle montre 17 repères, du plus petit au plus grand de bas en haut
      Et sur la règle, les valeurs floutées sont celles de : ☀️ tout le Soleil, en 1 s ; 🏙️ toute l'humanité, en un an
      Et je lis « Attention : d'un trait au suivant, ce n'est pas « + 1 000 » mais « × 1 000 ». Chaque cran multiplie par mille ! » dans l'appli
      Et la zone de lecture du graphique dit « 👆 Touche une étiquette pour lire ce qu'elle veut dire. »

    Scénario: Je touche une étiquette : la règle la dit en une phrase
      Étant donné le livre « Le joule » ouvert à la page « Du grain de lumière au Soleil »
      Quand je touche l'étiquette « 🔋 une pile AA » de la règle
      Alors la zone de lecture du graphique dit « 👉 Une pile ronde AA (alcaline) contient environ 9 000 joules. »
      Quand je touche l'étiquette « 🪜 monter un étage (enfant) » de la règle
      Alors la zone de lecture du graphique dit « 👉 Un enfant de 30 kg qui monte un étage de 3 m : 30 × 9,807 × 3 ≈ 883 joules (calcul). »

    # CONSTATS energie n° 5 : sur la règle, le joule de la pomme est écrit « 1 × 10⁰ J » (la valeur calculée, 0,99998 J, passe sous 1 et prend l'écriture des tout petits nombres) au lieu de « 1 J ».
    @bug
    Scénario: Défaut : sur la règle, la pomme vaut « 1 × 10⁰ J »
      Étant donné le livre « Le joule » ouvert à la page « Du grain de lumière au Soleil »
      Alors je lis « 🍎 monter une pomme de 1 m 1 × 10⁰ J » dans l'appli

    Scénario: J'écris 600 000 fois : presque pile, et la règle montre le Soleil
      Étant donné le livre « Le joule » ouvert à la page « Du grain de lumière au Soleil »
      Quand j'écris « 600000 » comme hypothèse
      Et je choisis la raison « Je compte les crans entre les deux »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 600 000 fois. Le résultat : 617 419 fois. Presque pile ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et la zone de lecture du graphique dit « 👉 Tout ce que le Soleil rayonne en une seule seconde : 3,8 × 10²⁶ joules. »
      Et je lis « Le Soleil en fait environ 617 000 fois plus en une seconde ! » dans la page de gauche

    Scénario: Je laisse « 1 fois » : six zéros d'écart
      Étant donné le livre « Le joule » ouvert à la page « Du grain de lumière au Soleil »
      Alors le nombre de mon hypothèse est « 1 fois »
      Quand je choisis la raison « L'humanité, c'est énorme »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 fois. Le résultat : 617 419 fois. Le résultat est 600 000 fois plus grand que ce que tu pensais. Avec des nombres aussi différents, c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 6 de plus. »
      Et la règle rappelée sous la comparaison dit « Énorme pour nous… mais tout petit à côté d'une étoile. »

  Règle: Page « Des unités pour les atomes » : l'électronvolt et le kJ/mol

    Scénario: Le tableau des unités est là avant mon hypothèse, pas le calcul
      Étant donné le livre « Le joule » ouvert à la page « Des unités pour les atomes »
      Alors je lis « 1 électronvolt (eV) 1,602 × 10⁻¹⁹ J » dans l'appli
      Et je lis « 1 mole d'atomes 6,022 × 10²³ atomes » dans l'appli
      Et je lis « 1 eV pour chaque atome d'une mole ≈ 96,5 kJ/mol » dans l'appli
      Et je ne lis pas « Pour un seul atome : 500 000 ÷ » dans l'appli
      Et mon hypothèse rappelle « 1 eV pour chaque atome d'une mole, c'est environ 96 kJ/mol. »
      Et la page de gauche renvoie vers le livre « C'est quoi, un atome ? » par le lien « C'est quoi, un atome ? »

    Scénario: J'écris 5 électronvolts : presque pile, et le livre montre la division
      Étant donné le livre « Le joule » ouvert à la page « Des unités pour les atomes »
      Quand j'écris « 5 » comme hypothèse
      Et je choisis la raison « 500 ÷ 96, environ 5 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 5 eV. Le résultat : 5,18 eV. Presque pile ! »
      Et je lis « 500 kJ/mol, c'est 500 000 J pour 6,022 × 10²³ atomes. Pour un seul atome : 500 000 ÷ 6,022 × 10²³ ≈ 8,3 × 10⁻¹⁹ J, soit 5,2 eV. » dans l'appli
      Et je lis « un photon visible ne suffit pas, il faut de l'ultraviolet. » dans l'appli

    Scénario: Je multiplie par 10 : 500 eV, cent fois trop
      Étant donné le livre « Le joule » ouvert à la page « Des unités pour les atomes »
      Alors le nombre de mon hypothèse est « 50 eV »
      Quand je touche le bouton « ×10 »
      Et je choisis la raison « kilo veut dire mille : 500 000 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 500 eV. Le résultat : 5,18 eV. Le résultat est 100 fois plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Les 500 000 joules sont pour une mole entière : il faut les partager entre ses 6 × 10²³ atomes. »

  Règle: Page « Ce qu'il faut retenir » : la règle entière, sans flou

    Scénario: « Montre-moi la pile sur la règle » lit la pile
      Étant donné le livre « Le joule » ouvert à la page « Ce qu'il faut retenir »
      Alors rien n'est flouté ni grisé dans l'appli de l'énergie
      Quand je touche le bouton « Montre-moi la pile sur la règle » de la page de gauche
      Alors la zone de lecture du graphique dit « 👉 Une pile ronde AA (alcaline) contient environ 9 000 joules. »

    Scénario: Les quatre unités à retenir
      Étant donné le livre « Le joule » ouvert à la page « Ce qu'il faut retenir »
      Alors je lis « 🍎 1 joule : monter une petite pomme d'un mètre ; » dans la page de gauche
      Et je lis « 🍫 1 kilocalorie = 4 184 J : c'est aussi l'énergie pour chauffer 1 litre d'eau d'un degré » dans la page de gauche
      Et je lis « Toutes ces unités mesurent la même chose : de l'énergie. » dans la page de gauche
