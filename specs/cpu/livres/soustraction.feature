# language: fr
# Livre « Soustraire et comparer » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/soustraction.js (les deux compteurs, le retourné plus 1), logique/niveaux.js
#        (non8, sous8, zero8, comparer), logique/solutions.js.

Fonctionnalité: Les nombres négatifs du compteur qui recule
  Un compteur de 8 fils qui recule depuis 0 fait le tour et tombe sur 255, qu'on lit « −1 ».
  Pour soustraire, on retourne tous les fils, on ajoute 1, et on additionne.

  Règle: Les boîtes du livre (moteur, sans navigateur)

    Scénario: Retourner un octet : 5 devient 250
      Étant donné le montage de référence du niveau « Retourner un octet »
      Quand les entrées valent A = 5
      Alors la lampe S vaut 250

    Plan du scénario: Le soustracteur fait le tour quand le résultat serait négatif
      Étant donné le montage de référence du niveau « Le soustracteur »
      Quand les entrées valent A = <A>, B = <B>
      Alors les lampes valent S = <S>, Rs = <Rs>

      Exemples:
        | A | B | S   | Rs | ce que ça montre                               |
        | 9 | 5 | 4   | 1  | 9 − 5 = 4 (la retenue s'allume : pas d'emprunt) |
        | 9 | 9 | 0   | 1  | 9 − 9 = 0                                      |
        | 3 | 5 | 254 | 0  | 3 − 5 fait le tour : 254 se lit « −2 »          |

    Scénario: Le détecteur de zéro
      Étant donné le montage de référence du niveau « Le détecteur de zéro »
      Quand les entrées valent A = 0
      Alors la lampe Z vaut 1
      Quand les entrées valent A = 64
      Alors la lampe Z vaut 0

    Plan du scénario: Le comparateur dit « égaux » (EG) ou « A plus petit » (PP)
      Étant donné le montage de référence du niveau « Le comparateur »
      Quand les entrées valent A = <A>, B = <B>
      Alors les lampes valent EG = <EG>, PP = <PP>

      Exemples:
        | A | B | EG | PP |
        | 5 | 5 | 1  | 0  |
        | 3 | 9 | 0  | 1  |
        | 9 | 3 | 0  | 0  |

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | Retourner un octet | NON-8 | Toutes les lignes de la table sont justes ! |
        | Le soustracteur | SOUS-8 | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |
        | Le détecteur de zéro | ZÉRO | Toutes les lignes de la table sont justes ! |
        | Le comparateur | COMPARER | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |

  @navigateur
  Règle: Dans le livre

    Scénario: 0 moins 1 sur 8 fils : croire que le compteur reste bloqué à 0
      Étant donné le livre « Soustraire et comparer » ouvert à la page « Le compteur qui revient en arrière »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 0 » comme hypothèse
      Et je choisis la raison « Il reste bloqué à 0 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0. Le résultat : 255. Il y a 255 d'écart : le résultat est plus grand que ce que tu pensais. 0 − 1 = 11111111 = 255 : tous les fils s'allument, comme les 9 du vélo. »
      Et la règle rappelée sous la comparaison dit « Un compteur n'a pas de butée : comme le vélo qui passe de 000 à 999, il fait le tour. »
      Et je lis « ✅ Le compteur a fait le tour. » dans la page de gauche
      Quand je touche le bouton « ↺ Revenir à 3 »
      Et je touche 4 fois le bouton « ◀️ Reculer de 1 »
      Alors je lis « 999 » dans l'appli

    Scénario: Moins 5 s'écrit 251
      Étant donné le livre « Soustraire et comparer » ouvert à la page « Le retourné plus 1 »
      Quand j'écris « 251 » comme hypothèse
      Et je choisis la raison « Retourné : 255 − 5 = 250, plus 1 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! 00000101 retourné = 11111010 (250), plus 1 = 11111011 = 251. Et 5 + 251 = 256 : le 9ᵉ chiffre tombe, il reste 0. »
      Et je lis « = 251 » dans l'appli

    Scénario: Le détecteur de zéro réussi : 256 lignes vérifiées d'un coup
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le détecteur de zéro » sont réussis avec les montages de référence
      Et le livre « Soustraire et comparer » ouvert à la page « Défi : le détecteur de zéro »
      Quand le montage de référence du niveau « Le détecteur de zéro » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 256 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et je lis « (256 lignes en tout : on n'en montre que 32, le juge les vérifie toutes.) » dans l'appli
      Et la boîte « ZÉRO » est rangée dans la bibliothèque du labo, et elle s'ouvre
