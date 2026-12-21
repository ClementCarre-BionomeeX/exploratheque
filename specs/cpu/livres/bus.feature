# language: fr
# Livre « Le bus : chacun son tour » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/bus.js (le bus animé), logique/niveaux.js (robinet, bus), logique/outils.js (planBoite).
# (La boîte BUS de référence est aussi décrite dans specs/cpu/03-bus-memoire.feature.)

Fonctionnalité: Le bus, un seul chemin de fils pour tout le monde
  Trois pièces partagent le même paquet de 8 fils. Une seule doit parler à la fois ; si deux parlent ensemble,
  leurs fils allumés se mélangent : c'est un conflit.

  Règle: Le robinet laisse parler ou fait taire (moteur, sans navigateur)

    Scénario: Je parle, je me tais
      Étant donné le montage de référence du niveau « Je parle, je me tais »
      Quand les entrées valent D = 42, P = 1
      Alors la lampe S vaut 42
      Quand les entrées valent D = 42, P = 0
      Alors la lampe S vaut 0

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | Je parle, je me tais | ROBINET-8 | Toutes les lignes de la table sont justes ! |
        | Le bus partagé | BUS | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |

  @navigateur
  Règle: Dans le livre

    Scénario: Deux pièces parlent en même temps : croire que les nombres s'additionnent
      Étant donné le livre « Le bus : chacun son tour » ouvert à la page « Un seul chemin pour tous »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 19 » comme hypothèse
      Et je choisis la raison « Les deux nombres s'additionnent : 19 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 19. Le résultat : 15. »
      Et la comparaison de mon hypothèse dit « 00001100 OU 00000111 = 00001111 = 15 : ni 12, ni 7, ni 12 + 7. Un mélange qui ne veut rien dire : c'est un conflit. »
      Et la règle rappelée sous la comparaison dit « Le bus n'additionne pas : il n'a pas de retenues. Un fil allumé par les deux reste juste allumé. »
      Et je lis « ⚡ Conflit ! le registre A et la mémoire C parlent en même temps. » dans l'appli
      Et je lis « l'écran lit 15, un nombre que personne n'a dit (12 OU 7 = 15). » dans l'appli
      Et je lis « ⚡ Deux à la fois : un conflit ! » dans la page de gauche

    Scénario: Donner la parole à un seul, puis à personne
      Étant donné le livre « Le bus : chacun son tour » ouvert à la page « Un seul chemin pour tous »
      Quand j'écris « 15 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « 🗣️ A »
      Alors je lis « la mémoire C parle : son nombre 7 voyage sur le bus jusqu'à l'écran. Les autres se taisent. » dans l'appli
      Et je lis « ✅ Un seul parle : son nombre arrive tel quel à l'écran. » dans la page de gauche
      Quand je touche la pièce « C » sur le dessin du bus
      Alors je lis « Personne ne parle : tous les fils du bus sont éteints, il vaut 0. » dans l'appli

    Scénario: Le défi du robinet devient la boîte ROBINET-8
      Étant donné une bibliothèque du labo où les niveaux d'avant « Je parle, je me tais » sont réussis avec les montages de référence
      Et le livre « Le bus : chacun son tour » ouvert à la page « Défi : je parle, je me tais »
      Quand le montage de référence du niveau « Je parle, je me tais » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 512 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la boîte « ROBINET-8 » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte ROBINET-8 est prête : une pièce qui sait se taire. » dans la page de gauche

    Scénario: Essayer la boîte BUS de l'usine, branchée à des interrupteurs
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le bus : chacun son tour » ouvert à la page « Je parle, je me tais… ou je me débranche »
      Quand je règle le bus « A » du plan sur 8, fil par fil
      Et je bascule l'interrupteur « PA » du plan
      Alors la lampe « BUS » du plan montre 8
      Et la lampe « CONFLIT » du plan est éteinte
      Quand je règle le bus « B » du plan sur 2, fil par fil
      Et je bascule l'interrupteur « PB » du plan
      Alors la lampe « BUS » du plan montre 10
      Et la lampe « CONFLIT » du plan est allumée
