# language: fr
# Livre « Le zéro absolu » (planche 🔥 Les lois de la chaleur) : plus c'est froid, plus les atomes sont lents ;
# 0 K = −273,15 °C ; la course au froid sur une règle qui divise par 1 000 à chaque cran ; le troisième principe.
# Code : rayons/energie/livres/zero-absolu.js (FROIDS, regleFroid), rayons/energie/particules.js (agitation),
#        commun/lire-graphique.js (la zone de lecture), commun/hypothese.js.

@navigateur
Fonctionnalité: Le zéro absolu
  On peut s'approcher du plus froid possible, jamais l'atteindre.

  Règle: Page « Plus froid, plus lent » : des billes qui s'agitent selon la température

    Scénario: Avant mon hypothèse, les billes s'agitent à 20 °C et le curseur est grisé
      Étant donné le livre « Le zéro absolu » ouvert à la page « Plus froid, plus lent »
      Alors le curseur « Température en kelvins » de l'appli attend mon hypothèse : il est grisé
      Et je lis « 20 °C = 293 K » dans l'appli
      Et les billes de l'appli bougent
      Et je lis « Le curseur se libère après ton hypothèse. » dans la page de gauche

    Scénario: Je verrouille « il y a un plus froid possible » : l'appli descend à 5 K, les billes ne bougent presque plus
      Étant donné le livre « Le zéro absolu » ouvert à la page « Plus froid, plus lent »
      Quand je choisis la carte « ralentissent jusqu'à presque s'arrêter : il y a un plus froid possible » de mon hypothèse
      Et je choisis la raison « On ne peut pas aller plus lent qu'immobile »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : ralentissent jusqu'à presque s'arrêter : il y a un plus froid possible. C'est bien ce qui se passe ! »
      Et je lis « -268,15 °C = 5 K » dans l'appli
      Et les billes de l'appli ne bougent presque plus
      Et le curseur « Température en kelvins » de l'appli est libéré
      Et je lis « C'est le zéro absolu. (En vrai, la physique des tout petits dit qu'ils gardent un minuscule frémissement, même là.) » dans la page de gauche

    Scénario: Je pense qu'il n'y a pas de limite au froid
      Étant donné le livre « Le zéro absolu » ouvert à la page « Plus froid, plus lent »
      Quand je choisis la carte « ralentissent toujours, il n'y a pas de limite au froid » de mon hypothèse
      Et je choisis la raison « Le chaud, lui, n'a pas de limite : le froid non plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : ralentissent toujours, il n'y a pas de limite au froid. Ce qui se passe : ralentissent jusqu'à presque s'arrêter : il y a un plus froid possible. »
      Et la règle rappelée sous la comparaison dit « Le chaud peut monter très haut, mais le froid a un fond : on ne peut pas avoir moins que « pas d'agitation ». »

    Scénario: Après mon hypothèse, je réchauffe à 400 K : les billes repartent
      Étant donné le livre « Le zéro absolu » ouvert à la page « Plus froid, plus lent »
      Quand je choisis la carte « ralentissent jusqu'à presque s'arrêter : il y a un plus froid possible » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je règle le curseur « Température en kelvins » de l'appli sur 400
      Alors je lis « 126,85 °C = 400 K » dans l'appli
      Et les billes de l'appli bougent
      Quand je règle le curseur « Température en kelvins » de l'appli sur 0
      Alors je lis « -273,15 °C = 0 K » dans l'appli
      Et les billes de l'appli ne bougent presque plus

    # CONSTATS energie n° 9 : à l'ouverture, l'étiquette du curseur dit « 20 °C = 293 K » ; dès que je touche le curseur et le remets sur 293, elle dit « 19,85 °C = 293 K ». Deux valeurs en °C pour le même cran.
    @bug
    Scénario: Défaut : 293 K vaut « 20 °C » à l'ouverture, puis « 19,85 °C » quand j'y reviens
      Étant donné le livre « Le zéro absolu » ouvert à la page « Plus froid, plus lent »
      Alors je lis « 20 °C = 293 K » dans l'appli
      Quand je choisis la carte « ralentissent jusqu'à presque s'arrêter : il y a un plus froid possible » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je règle le curseur « Température en kelvins » de l'appli sur 293
      Alors je lis « 19,85 °C = 293 K » dans l'appli

  Règle: Page « Le zéro absolu » : 0 K, c'est −273,15 °C

    Scénario: La règle du froid : cinq repères, de la chambre au record
      Étant donné le livre « Le zéro absolu » ouvert à la page « Le zéro absolu »
      Alors la règle montre 5 repères, du plus petit au plus grand de bas en haut
      Et je lis « Chaque grand cran divise par 1 000 : la règle descend vers le zéro absolu sans jamais l'atteindre. » dans l'appli
      Et je lis « ↓ vers 0 K (jamais atteint) » dans l'appli
      Et la zone de lecture du graphique dit « 👆 Touche une étiquette pour la lire. »
      Et rien n'est flouté ni grisé dans l'appli de l'énergie

    Scénario: Je touche les étiquettes de la règle du froid pour lire leur histoire
      Étant donné le livre « Le zéro absolu » ouvert à la page « Le zéro absolu »
      Quand je touche l'étiquette « 🧪 Faraday, 1845 » de la règle
      Alors la zone de lecture du graphique dit « 👉 Vers 1845, Michael Faraday liquéfie des gaz et atteint -130 °C, soit environ 143 K. »
      Quand je touche l'étiquette « 💧 Dewar, 1898 » de la règle
      Alors la zone de lecture du graphique dit « 👉 En 1898, James Dewar liquéfie l'hydrogène à -252 °C, environ 21 K. »
      Quand je touche l'étiquette « 🌌 nébuleuse du Boomerang » de la règle
      Alors la zone de lecture du graphique dit « 👉 La nébuleuse du Boomerang, un nuage de gaz dans l'espace : environ 1 K, l'endroit naturel le plus froid connu. »
      Quand je touche l'étiquette « ❄️ record, 2018 » de la règle
      Alors la zone de lecture du graphique dit « 👉 En 2018, des chercheurs de Brême (Allemagne) atteignent 38 picokelvins : 38 millièmes de milliardième de kelvin au-dessus du zéro absolu. »

    Scénario: J'écris −270 °C : très près du fond
      Étant donné le livre « Le zéro absolu » ouvert à la page « Le zéro absolu »
      Alors mon hypothèse rappelle « L'eau gèle à 0 °C. Les gaz que liquéfiait Faraday : vers −130 °C. »
      Et le nombre de mon hypothèse est « -100 °C »
      Quand j'écris « -270 » comme hypothèse
      Et je choisis la raison « Je me souviens des kelvins : on ajoute 273,15 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : -270 °C. Le résultat : -273 °C. Tu étais proche : seulement 3,15 °C d'écart. »
      Et je lis « Le zéro absolu vaut -273,15 °C [source]. C'est le fond de l'échelle : rien ne peut être plus froid. » dans la page de gauche

    Scénario: Je pense à « des millions de degrés sous zéro » : le curseur s'arrête à −1 000 °C
      Étant donné le livre « Le zéro absolu » ouvert à la page « Le zéro absolu »
      Quand j'écris « -1000 » comme hypothèse
      Et je choisis la raison « Des millions de degrés sous zéro »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : -1 000 °C. Le résultat : -273 °C. Il y a 727 °C d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Le chaud peut monter à des millions de degrés (le cœur du Soleil), mais le froid s'arrête bien plus tôt. »

    # CONSTATS energie n° 8 : même arrondi à trois chiffres que dans « Le moteur à chaleur de Carnot » : la page enseigne −273,15 °C, la comparaison écrit « Le résultat : -273 °C » et trouve 0,15 °C d'écart à qui écrit −273.
    @bug
    Scénario: Défaut : -273 °C pour -273 °C, « seulement 0,15 °C d'écart »
      Étant donné le livre « Le zéro absolu » ouvert à la page « Le zéro absolu »
      Quand j'écris « -273 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : -273 °C. Le résultat : -273 °C. Tu étais proche : seulement 0,15 °C d'écart. »

  Règle: Page « La course au froid » : le record de 2018, à 38 picokelvins

    Scénario: Avant mon hypothèse, seul le record est flouté sur la règle
      Étant donné le livre « Le zéro absolu » ouvert à la page « La course au froid »
      Alors sur la règle, les valeurs floutées sont celles de : ❄️ record, 2018
      Et mon hypothèse rappelle « Sur la règle, chaque grand cran divise par 1 000. »
      Et la page de gauche cite 4 sources, toutes vers une révision datée de Wikipédia

    Scénario: Je touche le repère « un milliardième » : le record se montre sur la règle
      Étant donné le livre « Le zéro absolu » ouvert à la page « La course au froid »
      Quand je touche le bouton « un milliardième »
      Et je choisis la raison « Bien plus froid que l'espace : les labos font mieux que la nature »
      Et je verrouille mon hypothèse
      Alors la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « Bien plus froid que l'espace : les labos font mieux que la nature ». »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « ❄️ record, 2018 3,8 × 10⁻¹¹ K » dans l'appli
      Et je lis « En 2018, des chercheurs de l'université de Brême ont atteint 38 picokelvins, soit 3,8 × 10⁻¹¹ K [source] : 38 millièmes de milliardième de degré au-dessus du zéro absolu ! » dans la page de gauche

    Scénario: Je pense « Comme l'espace, environ 1 K »
      Étant donné le livre « Le zéro absolu » ouvert à la page « La course au froid »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Comme l'espace, environ 1 K »
      Et je verrouille mon hypothèse
      Alors la règle rappelée sous la comparaison dit « Les laboratoires ont fait bien mieux que l'espace : des milliards de fois plus près du zéro. »
      Et la comparaison de mon hypothèse dit « c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 10 de moins. »

    # CONSTATS energie n° 10 : la comparaison écrit le record (0,000 000 000 038 K) « 0 kelvin », et mon « milliardième » aussi : « Ton hypothèse : 0 kelvin. Le résultat : 0 kelvin. » sur la page même qui explique qu'on n'atteint jamais 0 K.
    @bug
    Scénario: Défaut : le record de froid est annoncé à « 0 kelvin »
      Étant donné le livre « Le zéro absolu » ouvert à la page « La course au froid »
      Quand je touche le bouton « un milliardième »
      Alors le nombre de mon hypothèse est « 0 kelvin »
      Quand je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 kelvin. Le résultat : 0 kelvin. »

  Règle: Page « On s'approche, on n'arrive jamais » : le troisième principe

    Scénario: Je verrouille « Non, jamais exactement »
      Étant donné le livre « Le zéro absolu » ouvert à la page « On s'approche, on n'arrive jamais »
      Quand je choisis la carte « Non, jamais exactement » de mon hypothèse
      Et je choisis la raison « Chaque pas vers le zéro est plus dur que le précédent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, jamais exactement. C'est bien ce qui se passe ! »
      Et je lis « C'est le troisième principe de la thermodynamique : en s'approchant du zéro absolu, l'entropie s'approche d'une valeur fixe, la plus petite [source]. » dans la page de gauche

    Scénario: Je pense « Oui, un jour » : il manque juste une meilleure machine ?
      Étant donné le livre « Le zéro absolu » ouvert à la page « On s'approche, on n'arrive jamais »
      Quand je choisis la carte « Oui, un jour » de mon hypothèse
      Et je choisis la raison « Il manque juste une meilleure machine »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, un jour. Ce qui se passe : Non, jamais exactement. »
      Et la règle rappelée sous la comparaison dit « Ce n'est pas une question de machine : c'est une loi de la nature. »

  Règle: Page « Les trois principes »

    Scénario: Les trois lois de la chaleur, et « Montre-moi des atomes presque immobiles »
      Étant donné le livre « Le zéro absolu » ouvert à la page « Les trois principes »
      Alors je lis « Troisième principe : on ne peut jamais atteindre le zéro absolu. » dans la page de gauche
      Et je lis « « 1. Tu ne peux pas gagner. 2. Tu ne peux même pas faire match nul. 3. Tu ne peux pas quitter la partie. » » dans la page de gauche
      Et la page de gauche renvoie vers le livre « Le moteur à chaleur de Carnot » par le lien « Carnot »
      Et les billes de l'appli bougent
      Quand je touche le bouton « Montre-moi des atomes presque immobiles » de la page de gauche
      Alors les billes de l'appli ne bougent presque plus
