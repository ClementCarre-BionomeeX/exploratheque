# language: fr
# Livre « La mémoire : des portes qui se tiennent la main » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/memoire.js, logique/niveaux.js (rs, verrou, bascule-d), logique/moteur.js, logique/jeu.js.
# (Les bascules RS et D sont aussi décrites dans specs/cpu/01-labo-logique.feature.)

Fonctionnalité: Des portes qui oublient tout fabriquent un souvenir
  Une porte seule n'a pas de mémoire. Deux portes qui se tiennent la main gardent un bit :
  la bascule RS, puis le verrou D et la bascule D, la brique des registres.

  Règle: Le verrou D recopie D tant qu'il est ouvert, et garde quand on le ferme (moteur, sans navigateur)

    Scénario: Le verrou de référence
      Étant donné le montage de référence du niveau « Le verrou D »
      Quand les entrées valent D = 1, O = 1
      Alors la lampe Q vaut 1
      Quand les entrées valent D = 1, O = 0
      Et les entrées valent D = 0, O = 0
      Alors la lampe Q vaut 1
      Quand les entrées valent D = 0, O = 1
      Alors la lampe Q vaut 0

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | La bascule RS | RS | Ton chronogramme suit exactement celui qu'on attendait ! |
        | Le verrou D | VERROU | Ton chronogramme suit exactement celui qu'on attendait ! |
        | La bascule D (au tic) | BASCULE-D | Ton chronogramme suit exactement celui qu'on attendait ! |

  @navigateur
  Règle: Dans le livre

    Scénario: Une porte NON branchée sur elle-même : je crois qu'elle se calme
      Étant donné le livre « La mémoire : des portes qui se tiennent la main » ouvert à la page « Une porte qui se parle à elle-même »
      Quand je choisis la carte « Elle reste allumée » de mon hypothèse
      Et je choisis la raison « Elle finit par se calmer sur une valeur »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle reste allumée. Ce qui se passe : Elle change sans arrêt. »
      Et la règle rappelée sous la comparaison dit « Pour se calmer, il faudrait une valeur égale à son contraire : ça n'existe pas avec 0 et 1. »
      Et le plan a 2 pièces et 2 fils
      Et je lis « Elle n'arrête jamais de changer d'avis : on dit qu'elle oscille. » dans la page de gauche
      Et je lis « ⚠️ Le plan te prévient : ça clignote sans fin. » dans la page de gauche

    Scénario: Deux NON-OU qui se tiennent la main se souviennent
      Étant donné le livre « La mémoire : des portes qui se tiennent la main » ouvert à la page « Deux portes qui se tiennent la main »
      Quand je choisis la carte « Q reste allumée » de mon hypothèse
      Et je choisis la raison « Chaque porte garde l'autre dans son état »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Q reste allumée. C'est bien ce qui se passe ! »
      Et la lampe « Q » du plan est allumée
      Et je lis « ✅ M est revenu à 0, et Q est resté allumé : le circuit se souvient qu'on a appuyé sur M. » dans la page de gauche
      Quand je bascule l'interrupteur « E » du plan
      Alors la lampe « Q » du plan est éteinte
      Quand je bascule l'interrupteur « E » du plan
      Alors la lampe « Q » du plan reste éteinte

    Scénario: Ma bascule RS réussie devient un bit de mémoire en boîte
      Étant donné une bibliothèque du labo où les niveaux d'avant « La bascule RS » sont réussis avec les montages de référence
      Et le livre « La mémoire : des portes qui se tiennent la main » ouvert à la page « Défi : ta bascule RS »
      Quand le montage de référence du niveau « La bascule RS » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 6 instants du chronogramme qu'il regarde, combien ton montage va-t-il en suivre exactement ? »
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Ton chronogramme suit exactement celui qu'on attendait ! »
      Et la boîte « RS » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte RS est prête : un bit de mémoire. » dans la page de gauche
      Quand je tourne les pages jusqu'à « Ce que tu as fabriqué »
      Alors je lis « 🎁 RS fabriquée » dans l'appli
      Et je lis « ⬜ VERROU pas encore » dans l'appli
