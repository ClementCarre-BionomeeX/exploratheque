# language: fr
# Livre « L'horloge et le chronogramme » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/horloge.js, logique/chrono.js (le chronogramme), logique/niveaux.js (clignotant),
#        logique/outils.js (planAvecChrono), logique/jeu.js.

Fonctionnalité: L'horloge bat, le chronogramme dessine le temps
  L'horloge est un fil qui monte et descend tout seul. Le chronogramme montre, instant après instant,
  si chaque fil est en haut (1) ou en bas (0).

  Règle: Le clignotant : une lampe quand l'horloge est en bas, l'autre quand elle est en haut (moteur, sans navigateur)

    Scénario: Le montage de référence du clignotant
      Étant donné le montage de référence du niveau « Le clignotant »
      Alors les lampes valent G = 1, D = 0
      Quand l'horloge monte
      Alors les lampes valent G = 0, D = 1

    Scénario: Le juge du clignotant ne regarde que le chronogramme
      Étant donné le niveau « Le clignotant »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « Ton chronogramme suit exactement celui qu'on attendait ! »

  @navigateur
  Règle: Dans le livre

    Scénario: Chaque tic ajoute un instant au chronogramme
      Étant donné le livre « L'horloge et le chronogramme » ouvert à la page « Le chef d'orchestre »
      Alors le chronogramme de la page a 1 instant
      Quand je touche 3 fois le bouton « ⏭️ Un tic »
      Alors le chronogramme de la page a 4 instants
      Et la lampe « L » du plan est allumée

    Scénario: Lire un chronogramme : une seule colonne touchée par question, et la réponse est expliquée
      Étant donné le livre « L'horloge et le chronogramme » ouvert à la page « Comment lire un chronogramme »
      Alors je lis « Question 1 sur 3 : Touche l'instant où A s'allume (passe de 0 à 1). » dans l'appli
      Quand je touche l'instant 4 du chronogramme
      Alors je lis « ✅ Oui, l'instant 4 (H = 1, A = 1, S = 1). » dans l'appli
      Et je lis « Question 2 sur 3 : Touche un instant où la lampe S est allumée. » dans l'appli
      Quand je touche l'instant 1 du chronogramme
      Alors je lis « 🤔 À l'instant 1, on lit H = 0, A = 0, S = 0. Un instant qui va : le 4 (H = 1, A = 1, S = 1). » dans l'appli
      Et je lis « Question 3 sur 3 » dans l'appli
      Quand je touche l'instant 2 du chronogramme
      Alors je lis « Fini : 2 réponses justes sur 3. » dans l'appli
      Et je lis « 🏅 Les trois questions sont faites. » dans la page de gauche

    Scénario: La porte ET laisse passer les tics quand A est allumé
      Étant donné le livre « L'horloge et le chronogramme » ouvert à la page « Une porte qui laisse passer le temps »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand je choisis la carte « Elle reste allumée » de mon hypothèse
      Et je choisis la raison « A est allumé, donc S aussi »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle reste allumée. Ce qui se passe : Elle clignote avec l'horloge. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « A seul ne suffit pas : c'est un ET, il faut aussi H = 1. Quand l'horloge redescend, S s'éteint. »
      Et le chronogramme de la page a 6 instants
      Et je lis « A est comme un robinet qui laisse passer (ou pas) les tics. » dans la page de gauche

    Scénario: Le défi du clignotant, prédit en instants du chronogramme
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le clignotant » sont réussis avec les montages de référence
      Et le livre « L'horloge et le chronogramme » ouvert à la page « Le clignotant »
      Quand le montage de référence du niveau « Le clignotant » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 4 instants du chronogramme qu'il regarde, combien ton montage va-t-il en suivre exactement ? »
      Quand j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Ton chronogramme suit exactement celui qu'on attendait ! »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 4 instants. Le résultat : 4 instants. Pile la bonne valeur ! »
      Et je lis « Le juge ne regarde pas tes fils : il regarde seulement si ton chronogramme suit le chronogramme attendu. » dans la page de gauche
