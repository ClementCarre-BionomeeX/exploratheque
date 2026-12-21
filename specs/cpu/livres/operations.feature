# language: fr
# Livre « ET, OU et décalage » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/operations.js, logique/niveaux.js (et8, ou8, decalage), logique/solutions.js.

Fonctionnalité: ET bit à bit, OU bit à bit, et le décalage
  Le ET fil par fil sert de pochoir, le OU fil par fil allume des fils, et décaler tous les fils
  d'un cran multiplie (ou divise) par 2.

  Règle: Les boîtes du livre (moteur, sans navigateur)

    Scénario: Le pochoir (ET) et l'allumeur (OU), fil par fil
      Étant donné le montage de référence du niveau « ET bit à bit »
      Quand les entrées valent A = 12, B = 10
      Alors la lampe S vaut 8
      Étant donné le montage de référence du niveau « OU bit à bit »
      Quand les entrées valent A = 12, B = 10
      Alors la lampe S vaut 14

    Plan du scénario: Décaler à gauche multiplie par 2, décaler à droite divise par 2
      Étant donné le montage de référence du niveau « Le décalage »
      Quand les entrées valent A = <A>
      Alors les lampes valent G = <G>, D = <D>

      Exemples:
        | A   | G   | D   | ce que ça montre                                        |
        | 5   | 10  | 2   | 5 × 2 = 10 ; 5 ÷ 2 = 2 (le reste tombe)                 |
        | 200 | 144 | 100 | 400 ne tient pas dans un octet : il reste 400 − 256 = 144 |

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | ET bit à bit | ET-8 | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |
        | OU bit à bit | OU-8 | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |
        | Le décalage | DÉCALER | Toutes les lignes de la table sont justes ! |

  @navigateur
  Règle: Dans le livre

    Scénario: Le décalage réussi devient la boîte DÉCALER
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le décalage » sont réussis avec les montages de référence
      Et le livre « ET, OU et décalage » ouvert à la page « Décaler = multiplier par 2 »
      Quand le montage de référence du niveau « Le décalage » est chargé sur le plan du défi
      Et je règle le bus « A » du plan sur 5, fil par fil
      Alors la lampe « G » du plan montre 10
      Et la lampe « D » du plan montre 2
      Quand je touche le bouton « ✅ Vérifier »
      Et j'écris « 256 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la boîte « DÉCALER » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte DÉCALER est prête. » dans la page de gauche

    Scénario: Un pochoir sans rien dedans : le juge montre le premier cas qui cloche
      Étant donné une bibliothèque du labo où les niveaux d'avant « ET bit à bit » sont réussis avec les montages de référence
      Et le livre « ET, OU et décalage » ouvert à la page « ET bit à bit : le pochoir »
      Quand je touche le bouton « ✅ Vérifier »
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🤔 Avec A = 1, B = 1, S vaut 0 mais devrait valoir 1. »
      Et le niveau « ET bit à bit » n'est pas coché comme réussi
