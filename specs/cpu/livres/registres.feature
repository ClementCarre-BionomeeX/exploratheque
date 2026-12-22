# language: fr
# Livre « Registres et compteur » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/registres.js, logique/niveaux.js (registre4, registre8, compteur), logique/solutions.js.
# (Le registre de 4 bits est aussi décrit dans specs/cpu/01-labo-logique.feature.)

Fonctionnalité: Le tiroir à nombre et le compteur
  Un registre range un nombre au tic, seulement si son fil C (« charger ») vaut 1.
  Un compteur ajoute 1 à chaque tic, et fait le tour après 15.

  Règle: Les boîtes du livre (moteur, sans navigateur)

    Scénario: Le registre de 8 bits garde un octet tant que C vaut 0
      Étant donné le montage de référence du niveau « Le registre de 8 bits »
      Quand au tic les entrées valent D = 200, C = 1
      Alors la lampe Q vaut 200
      Quand au tic les entrées valent D = 7, C = 0
      Alors la lampe Q vaut 200

    Scénario: Le compteur avance de 1 à chaque tic
      Étant donné le montage de référence du niveau « Le compteur »
      Quand l'horloge monte
      Et je note ce que montre la lampe N
      Et l'horloge monte
      Alors la lampe N montre 1 de plus que ce que j'avais noté, en faisant le tour après 15
      Quand l'horloge monte 16 fois
      Alors la lampe N montre 1 de plus que ce que j'avais noté, en faisant le tour après 15

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | Le registre de 4 bits | REGISTRE-4 | Ton chronogramme suit exactement celui qu'on attendait ! |
        | Le registre de 8 bits | REGISTRE-8 | Ton chronogramme suit exactement celui qu'on attendait ! |
        | Le compteur | COMPTEUR | Ton chronogramme suit exactement celui qu'on attendait ! |

  @navigateur
  Règle: Dans le livre

    Scénario: Le registre de 4 bits réussi devient un tiroir à nombre
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le registre de 4 bits » sont réussis avec les montages de référence
      Et le livre « Registres et compteur » ouvert à la page « Un tiroir à nombre »
      Alors la réserve du plan propose « 📸 BASCULE-D »
      Quand le montage de référence du niveau « Le registre de 4 bits » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 9 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Ton chronogramme suit exactement celui qu'on attendait ! »
      Et la boîte « REGISTRE-4 » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte REGISTRE-4 est prête : un tiroir à nombre. » dans la page de gauche

    Scénario: Un registre vide (rien de branché) : le juge compte les instants suivis
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le registre de 4 bits » sont réussis avec les montages de référence
      Et le livre « Registres et compteur » ouvert à la page « Un tiroir à nombre »
      Quand je touche le bouton « ✅ Vérifier »
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🤔 À l'instant 2 du chronogramme, Q vaut 0 mais devrait valoir 9. Regarde où ta courbe quitte la courbe en pointillés. »
      Et le niveau « Le registre de 4 bits » n'est pas coché comme réussi
