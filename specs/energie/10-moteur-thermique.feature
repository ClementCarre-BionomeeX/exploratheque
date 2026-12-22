# language: fr
# Livre « Le moteur à chaleur de Carnot » (planche 🔥 Les lois de la chaleur) : la machine à vapeur, les deux sources
# de Sadi Carnot, les kelvins, le rendement maximal 1 − T froid ÷ T chaud, chauffer plus ou refroidir plus.
# Code : rayons/energie/livres/moteur-thermique.js, rayons/energie/moteur.js (le moteur, sa roue, ses curseurs),
#        rayons/energie/calculs.js (kelvin, carnot), commun/hypothese.js.

@navigateur
Fonctionnalité: Le moteur à chaleur de Carnot
  Un moteur à chaleur a besoin d'une source chaude et d'une source froide ; son mieux possible ne dépend que d'elles.

  Règle: Page « La machine à vapeur » : pourquoi un côté bien froid

    Scénario: Avant mon hypothèse, les deux côtés sont à 100 °C, la roue est à l'arrêt, les curseurs grisés
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « La machine à vapeur »
      Alors le curseur « Température de la source chaude » de l'appli attend mon hypothèse : il est grisé
      Et le curseur « Température de la source froide » de l'appli attend mon hypothèse : il est grisé
      Et l'appli de l'énergie affiche « chaud » : « 100 °C = 373,15 K »
      Et l'appli de l'énergie affiche « froid » : « 100 °C = 373,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 0 % »
      Et la roue du moteur à chaleur ne tourne pas
      Et la page de gauche cite 2 sources, toutes vers une révision datée de Wikipédia

    Scénario: Je verrouille « La chaleur doit couler du chaud vers le froid à travers la machine » : le froid passe à 20 °C et la roue tourne
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « La machine à vapeur »
      Quand je choisis la carte « La chaleur doit couler du chaud vers le froid à travers la machine » de mon hypothèse
      Et je choisis la raison « Le second principe : la chaleur ne coule que vers plus froid »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : La chaleur doit couler du chaud vers le froid à travers la machine. C'est bien ce qui se passe ! »
      Et l'appli de l'énergie affiche « froid » : « 20 °C = 293,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 21,4 % »
      Et la roue du moteur à chaleur tourne
      Et le curseur « Température de la source froide » de l'appli est libéré
      Et je lis « Sans un côté froid, la chaleur ne « coule » pas à travers le moteur. Le récipient séparé de Watt restait toujours bien froid. » dans la page de gauche

    Scénario: Je pense que seul le feu compte
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « La machine à vapeur »
      Quand je choisis la carte « Ça ne change rien, seul le feu compte » de mon hypothèse
      Et je choisis la raison « C'est le feu qui donne l'énergie »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Ça ne change rien, seul le feu compte. Ce qui se passe : La chaleur doit couler du chaud vers le froid à travers la machine. »
      Et la règle rappelée sous la comparaison dit « Le feu donne l'énergie, oui. Mais pour qu'elle traverse le moteur, il faut un endroit plus froid où elle puisse aller. »

  Règle: Page « Le chaud et le froid de Sadi Carnot » : plus l'écart est grand, plus le moteur peut faire

    Scénario: Je verrouille « plus de mouvement avec la même chaleur » : le chaud monte à 500 °C
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Le chaud et le froid de Sadi Carnot »
      Alors l'appli de l'énergie affiche « rendement maximal » : « 21,4 % »
      Quand je choisis la carte « plus de mouvement avec la même chaleur » de mon hypothèse
      Et je choisis la raison « Comme l'eau : plus la chute est haute, plus la roue tourne fort »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : plus de mouvement avec la même chaleur. C'est bien ce qui se passe ! »
      Et l'appli de l'énergie affiche « chaud » : « 500 °C = 773,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 62,1 % »
      Et je lis « Joue avec les deux curseurs : quand ils sont égaux, plus rien. » dans la page de gauche

    Scénario: Je pense « pareil, seule la chaleur compte »
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Le chaud et le froid de Sadi Carnot »
      Quand je choisis la carte « pareil, seule la chaleur compte » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : pareil, seule la chaleur compte. Ce qui se passe : plus de mouvement avec la même chaleur. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »

    Scénario: Après mon hypothèse, la roue tourne plus vite quand le chaud est plus chaud
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Le chaud et le froid de Sadi Carnot »
      Quand je choisis la carte « plus de mouvement avec la même chaleur » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la roue du moteur à chaleur tourne plus vite à 600 °C qu'à 100 °C de source chaude

    Scénario: Le froid ne peut pas dépasser le chaud : le curseur du froid s'arrête à la température du chaud
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Le chaud et le froid de Sadi Carnot »
      Quand je choisis la carte « plus de mouvement avec la même chaleur » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je règle le curseur « Température de la source chaude » de l'appli sur 200
      Et le curseur « Température de la source froide » de l'appli est poussé vers 450
      Alors le curseur « Température de la source froide » de l'appli s'est arrêté sur 200
      Et l'appli de l'énergie affiche « froid » : « 200 °C = 473,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 0 % »
      Et la roue du moteur à chaleur ne tourne pas

    Scénario: Si je baisse le chaud sous le froid, le froid descend avec lui
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Le chaud et le froid de Sadi Carnot »
      Quand je choisis la carte « plus de mouvement avec la même chaleur » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je règle le curseur « Température de la source chaude » de l'appli sur 10
      Alors l'appli de l'énergie affiche « chaud » : « 10 °C = 283,15 K »
      Et l'appli de l'énergie affiche « froid » : « 10 °C = 283,15 K »

  Règle: Page « Compter depuis le plus froid possible » : les kelvins

    Scénario: Avant mon hypothèse, les kelvins du thermomètre sont floutés
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Compter depuis le plus froid possible »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et je lis « Les deux échelles ont des degrés de la même taille : seul le point de départ change. » dans l'appli
      Et mon hypothèse rappelle « Le zéro absolu : -273,15 °C = 0 K. »
      Et le nombre de mon hypothèse est « 0 kelvin »
      Et la page de gauche renvoie vers le livre « Le zéro absolu » par le lien « Le zéro absolu »

    Scénario: Je garde 0 kelvin : « 0 reste 0 »
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Compter depuis le plus froid possible »
      Quand je choisis la raison « 0 reste 0 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 kelvin. Le résultat : 273 kelvins. Il y a 273 kelvins d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Les deux échelles ne commencent pas au même endroit : le 0 des kelvins est tout en bas, bien plus froid. »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « 0 °C = 273,15 K : pour passer des degrés Celsius aux kelvins, on ajoute 273,15 [source]. Ton corps, à 37 °C, est à 310,15 K. » dans la page de gauche

    # CONSTATS energie n° 8 : la page enseigne « 0 °C = 273,15 K », mais la comparaison de l'hypothèse arrondit à trois chiffres : j'écris 273,15 (la valeur exacte), elle me relit « 273 kelvins », annonce « Le résultat : 273 kelvins »… et « seulement 0 kelvin d'écart » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : j'écris 273,15 et le livre répond « 273 kelvins », « 0 kelvin d'écart »
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Compter depuis le plus froid possible »
      Quand j'écris « 273,15 » comme hypothèse
      Et je choisis la raison « Pour aller de −273,15 à 0, on monte de 273,15 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 273 kelvins. Le résultat : 273 kelvins. Tu étais proche : seulement 0 kelvin d'écart. »

    # CONSTATS energie n° 8 : même arrondi vu de l'autre côté : j'écris 273, le livre écrit deux fois « 273 kelvins »… et me trouve 0,15 kelvin d'écart.
    @bug
    Scénario: Défaut : 273 kelvins pour 273 kelvins, « seulement 0,15 kelvin d'écart »
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Compter depuis le plus froid possible »
      Quand j'écris « 273 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 273 kelvins. Le résultat : 273 kelvins. Tu étais proche : seulement 0,15 kelvin d'écart. »

  Règle: Page « Ce que Carnot dit du rendement » : 1 − T froid ÷ T chaud, en kelvins

    Scénario: J'écris 62,5 % : le moteur se règle sur 527 °C et 27 °C
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Ce que Carnot dit du rendement »
      Alors je lis « rendement maximal = 1 − T froid ÷ T chaud » dans la page de gauche
      Et mon hypothèse rappelle « Ajoute 273,15 pour passer en kelvins. »
      Et l'appli de l'énergie affiche « rendement maximal » : « 0 % »
      Quand j'écris « 62,5 » comme hypothèse
      Et je choisis la raison « 800 K et 300 K : 1 − 3/8 »
      Et je verrouille mon hypothèse
      Alors la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « 800 K et 300 K : 1 − 3/8 ». »
      Et l'appli de l'énergie affiche « chaud » : « 527 °C = 800,15 K »
      Et l'appli de l'énergie affiche « froid » : « 27 °C = 300,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 62,5 % »
      Et je lis « 527 °C = 800,15 K et 27 °C = 300,15 K. 1 − 300,15 ÷ 800,15 ≈ 62,5 %. Même parfait, ce moteur rejette plus d'un tiers de sa chaleur vers le froid. » dans la page de gauche

    # CONSTATS energie n° 8 : même arrondi : le texte, l'appli et la comparaison écrivent tous « 62,5 % », j'écris 62,5, et le livre me trouve « 0,01 % d'écart » (le résultat exact est 62,49 %).
    @bug
    Scénario: Défaut : 62,5 % pour 62,5 %, « seulement 0,01 % d'écart »
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Ce que Carnot dit du rendement »
      Quand j'écris « 62,5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 62,5 %. Le résultat : 62,5 %. Tu étais proche : seulement 0,01 % d'écart. »

    Scénario: Je calcule en degrés Celsius : 95 %
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Ce que Carnot dit du rendement »
      Quand j'écris « 95 » comme hypothèse
      Et je choisis la raison « En degrés : 1 − 27 ÷ 527 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 95 %. Le résultat : 62,5 %. Il y a 32,5 % d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Avec des °C, on trouverait 95 %, beaucoup trop ! Il faut des kelvins, qui commencent au vrai zéro. »

  Règle: Page « Chauffer plus, ou refroidir plus ? » : c'est le rapport qui compte

    Scénario: Je verrouille « Refroidir à -73 °C » : le rendement maximal passe de 62,5 % à 75 %
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Chauffer plus, ou refroidir plus ? »
      Alors l'appli de l'énergie affiche « rendement maximal » : « 62,5 % »
      Quand je choisis la carte « Refroidir à -73 °C » de mon hypothèse
      Et je choisis la raison « Ce qui compte, c'est le rapport froid ÷ chaud, pas la différence »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Refroidir à -73 °C. C'est bien ce qui se passe ! »
      Et l'appli de l'énergie affiche « froid » : « -73 °C = 200,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 75 % »
      Et je lis « Chaud à 627 °C : 66,7 %. Froid à -73 °C : 75 %. En théorie, refroidir gagne plus ! » dans la page de gauche
      Et je lis « Alors les ingénieurs chauffent le plus fort que les métaux supportent. » dans la page de gauche

    Scénario: Je pense « Pareil : 100 degrés, c'est 100 degrés »
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Chauffer plus, ou refroidir plus ? »
      Quand je choisis la carte « Pareil : 100 degrés, c'est 100 degrés » de mon hypothèse
      Et je choisis la raison « Seul l'écart compte »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Pareil : 100 degrés, c'est 100 degrés. Ce qui se passe : Refroidir à -73 °C. »
      Et la règle rappelée sous la comparaison dit « La formule divise : enlever 100 K à 300 K change bien plus le rapport qu'ajouter 100 K à 800 K. »

    Scénario: Après mon hypothèse, je vérifie moi-même en chauffant à 627 °C
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Chauffer plus, ou refroidir plus ? »
      Quand je choisis la carte « Refroidir à -73 °C » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je règle le curseur « Température de la source froide » de l'appli sur 27
      Et je règle le curseur « Température de la source chaude » de l'appli sur 627
      Alors l'appli de l'énergie affiche « rendement maximal » : « 66,7 % »

  Règle: Page « Ce qu'il faut retenir »

    Scénario: « Montre-moi un moteur sans écart » arrête la roue
      Étant donné le livre « Le moteur à chaleur de Carnot » ouvert à la page « Ce qu'il faut retenir »
      Alors rien n'est flouté ni grisé dans l'appli de l'énergie
      Et la roue du moteur à chaleur tourne
      Quand je touche le bouton « Montre-moi un moteur sans écart » de la page de gauche
      Alors l'appli de l'énergie affiche « chaud » : « 300 °C = 573,15 K »
      Et l'appli de l'énergie affiche « froid » : « 300 °C = 573,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 0 % »
      Et la roue du moteur à chaleur ne tourne pas
      Et je lis « Les moteurs de voiture, les centrales à charbon et les centrales nucléaires sont tous des moteurs à chaleur : ils obéissent tous à Carnot. » dans la page de gauche
