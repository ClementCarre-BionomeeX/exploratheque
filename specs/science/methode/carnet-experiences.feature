# language: fr
# Rayon Faire de la science, planche « 🔍 La méthode » — « Mon carnet d'expériences » (livre « science/carnet »).
# Code : rayons/science/livres/carnet.js (les 12 pages), rayons/science/methode/carnet-modele.js (les parties du carnet,
#        la vérification en 9 points, les idées, « Repère l'erreur »), rayons/science/methode/carnet-ui.js (le carnet à l'écran).

Fonctionnalité: Mon carnet d'expériences : écrire une vraie expérience, de la question à la conclusion
  Un carnet à remplir pour mes propres expériences (avions en papier, glaçons, pendule…). Il ne juge pas mes idées :
  il vérifie seulement que rien ne manque, et il calcule les moyennes de mes essais.

  Règle: Le carnet vérifie neuf points, sans juger mes idées

    Scénario: Un carnet a sept parties et six idées toutes prêtes
      Alors un carnet d'expérience a 7 parties, 3 essais par ligne et 6 idées d'expériences toutes prêtes
      Et les idées d'expériences du carnet sont : Les avions en papier ; Graines : lumière ou noir ; Le glaçon et le sel ; Le pendule ; La balle qui rebondit ; La sporée sous un bol

    Scénario: Un carnet vide ne réussit aucun point
      Quand le carnet vérifie une expérience toute neuve, sans rien d'écrit
      Alors le carnet compte 0 point réussi sur 9

    Scénario: Une question doit finir par un point d'interrogation, et une seule chose doit changer
      Quand le carnet vérifie une expérience dont la question est « Le sel fait-il fondre la glace plus vite ? » et ce qui change « le sel »
      Alors le carnet compte 2 points réussis sur 9
      Et le point « Une question (qui finit par « ? ») » du carnet est réussi
      Et le point « Ce qui change : une seule chose. » du carnet est réussi

    Scénario: Si j'écris deux choses qui changent, le carnet me le fait remarquer
      Quand le carnet vérifie une expérience dont la question est « Le sel fait fondre la glace » et ce qui change « le sel et la chaleur »
      Alors le carnet compte 0 point réussi sur 9
      Et le point « Ce qui change : on dirait qu'il y a deux choses. Une seule doit changer ! » du carnet est à compléter

    Scénario: Les mesures se lisent avec une virgule, et la moyenne se calcule toute seule
      Alors le carnet lit « 4,5 » comme le nombre 4,5
      Et le carnet ne lit aucun nombre dans « beaucoup »
      Et la moyenne des essais « 450 ; 480 ; 465 » vaut 465
      Et la moyenne des essais « 12 ; ; 13 » vaut 12,5

    Scénario: « Repère l'erreur » : trois expériences ratées, une seule bonne explication chacune
      Alors chacune des 3 expériences ratées de « Repère l'erreur » propose 3 explications dont une seule est la bonne

  @navigateur
  Règle: À l'écran : un carnet d'exemple, sa vérification, ses moyennes

    Scénario: Le carnet d'exemple des avions en papier n'est pas fini : 4 points sur 9
      Étant donné le livre de science « Mon carnet d'expériences » ouvert à la page « Un carnet de scientifique »
      Quand je touche le bouton de la page de gauche « Montre-moi un carnet (les avions en papier) »
      Et je touche dans l'appli le bouton « ✔ Vérifier mon carnet »
      Alors je lis dans l'appli du livre : « 4 sur 9 »
      Et je lis dans l'appli du livre : « ✔ Une question (qui finit par « ? »). »

    Scénario: À la page « Vérifier et imprimer », le carnet d'exemple est vérifié dès l'arrivée
      Étant donné le livre de science « Mon carnet d'expériences » ouvert à la page « Vérifier et imprimer »
      Alors la bulle du livre dit : « 4 points sur 9 : complète ceux qui manquent (○). »

    Scénario: Avec des mesures d'exemple, les moyennes et le graphique apparaissent tout seuls
      Étant donné le livre de science « Mon carnet d'expériences » ouvert à la page « Les résultats »
      Quand je touche le bouton de la page de gauche « Montre-moi avec des mesures d'exemple »
      Alors je lis dans l'appli du livre : « 563,33 »
      Et je lis dans l'appli du livre : « 343,33 »
      Et je lis dans l'appli du livre : « 📊 Le graphique de mes résultats (il se dessine tout seul) »

  @navigateur
  Règle: « Repère l'erreur » : une seule réponse par expérience ratée, puis l'explication

    Scénario: Je repère que deux choses changent en même temps
      Étant donné le livre de science « Mon carnet d'expériences » ouvert à la page « Repère l'erreur »
      Quand je choisis la carte « Deux choses changent en même temps : le sel et la chaleur. » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Bien vu : Si le glaçon du radiateur fond plus vite, est-ce le sel ou la chaleur ? On ne peut pas savoir. »

    Scénario: Une mauvaise explication n'est pas grondée : le livre montre l'erreur principale
      Étant donné le livre de science « Mon carnet d'expériences » ouvert à la page « Repère l'erreur »
      Quand je choisis la carte « Il fallait un avion plus lourd. » de mon hypothèse
      Alors je lis dans la page de gauche du livre : « 🤔 Ce n'était pas l'erreur principale : Un lancer un peu raté, un courant d'air… Avec un seul essai, on ne sait pas si c'est l'avion ou le hasard. »
      Quand je choisis la carte « Il fallait chanter. » de mon hypothèse
      Alors je lis dans la page de gauche du livre : « Il faut tirer au sort, et mesurer en aveugle (livre « Une expérience honnête »). »
