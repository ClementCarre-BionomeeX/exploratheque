# language: fr
# Livre « L'UAL et l'accumulateur » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/ual.js (essayer l'UAL, la calculatrice), logique/niveaux.js (mux8, selecteur, ual, acu),
#        logique/outils.js (planBoite, boitesCompletes). (L'UAL et l'accumulateur de référence : specs/cpu/02-calcul-ual.feature.)

Fonctionnalité: L'UAL, le cœur qui calcule, et son accumulateur
  L'UAL fait quatre opérations sur deux octets (OP = 0 : +, 1 : −, 2 : ET, 3 : OU). L'accumulateur garde un nombre
  et calcule avec lui au tic : une suite de boutons « prendre, plus, moins », c'est déjà presque un programme.

  Règle: Choisir entre des octets (moteur, sans navigateur)

    Scénario: L'aiguilleur d'octets choisit A ou B
      Étant donné le montage de référence du niveau « L'aiguilleur d'octets »
      Quand les entrées valent A = 9, B = 200, C = 0
      Alors la lampe S vaut 9
      Quand les entrées valent A = 9, B = 200, C = 1
      Alors la lampe S vaut 200

    Plan du scénario: Le sélecteur à 4 voies laisse passer l'octet choisi par OP
      Étant donné le montage de référence du niveau « Le sélecteur à 4 voies »
      Quand les entrées valent A = 10, B = 20, C = 30, D = 40, OP = <OP>
      Alors la lampe S vaut <S>

      Exemples:
        | OP | S  |
        | 0  | 10 |
        | 1  | 20 |
        | 2  | 30 |
        | 3  | 40 |

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | L'aiguilleur d'octets | AIGUILLEUR-8 | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |
        | Le sélecteur à 4 voies | SÉLECTEUR | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |
        | L'UAL (unité de calcul) | UAL | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |
        | L'accumulateur | ACU | Ton chronogramme suit exactement celui qu'on attendait ! |

  @navigateur
  Règle: Dans le livre

    Scénario: 200 + 100 sur 8 fils : croire que l'UAL s'arrête à 255
      Étant donné le livre « L'UAL et l'accumulateur » ouvert à la page « Essaie l'UAL »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 255 » comme hypothèse
      Et je choisis la raison « Elle s'arrête au plus grand : 255 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 255. Le résultat : 44. »
      Et la comparaison de mon hypothèse dit « 200 + 100 = 300 = 256 + 44 : S montre 44, et la retenue Rs s'allume pour dire « il manque 256 ». »
      Et la règle rappelée sous la comparaison dit « Un additionneur ne s'arrête pas : comme le compteur qui fait le tour, il repart de 0 et la retenue garde le 256. »
      Et je lis « 200 + 100 → S = 44 · retenue Rs = 1 » dans l'appli
      Et je lis « ✅ Le résultat a débordé : Rs s'allume, c'est le « 256 » qui ne tient pas sur 8 fils. » dans la page de gauche

    Scénario: Sans UAL fabriquée, la page prête celle de l'usine, et le drapeau Z se lève quand le résultat vaut 0
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « L'UAL et l'accumulateur » ouvert à la page « Essaie l'UAL »
      Quand j'écris « 44 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je règle le bus « B » du plan sur 200, fil par fil
      Et je règle le bus « OP » du plan sur 1, fil par fil
      Alors je lis « 200 − 200 → S = 0 · drapeau Z allumé (le résultat vaut 0) » dans l'appli
      Et je lis « ✅ Drapeau Z levé : le résultat vaut 0. » dans la page de gauche

    Scénario: La calculatrice : « ET », ce n'est pas « plus »
      Étant donné le livre « L'UAL et l'accumulateur » ouvert à la page « La calculatrice »
      Quand j'écris « 22 » comme hypothèse
      Et je choisis la raison « ET, c'est comme plus : 12 + 10 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 22. Le résultat : 8. »
      Et la comparaison de mon hypothèse dit « 1100 ET 1010 = 1000 = 8 : seul le fil 8 est allumé des deux côtés. »
      Et je lis « ACC : on prend 12 ; 12 ET 10 = 8 » dans l'appli

    Scénario: Prendre 5, plus 3, moins 8 : le drapeau Z s'allume
      Étant donné le livre « L'UAL et l'accumulateur » ouvert à la page « La calculatrice »
      Quand j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je règle le bus « N » du plan sur 5, fil par fil
      Et je touche le bouton « 📥 Prendre N »
      Et je règle le bus « N » du plan sur 3, fil par fil
      Et je touche le bouton « ➕ N »
      Et je règle le bus « N » du plan sur 8, fil par fil
      Et je touche le bouton « ➖ N »
      Alors je lis « on prend 5 ; 5 + 3 = 8 ; 8 − 8 = 0 → Z allumé : ACC vaut 0 ! » dans l'appli
      Et la lampe « ACC » du plan montre 0
      Et je lis « ✅ ACC vaut 0 et Z s'allume. » dans la page de gauche

    Scénario: Le défi de l'UAL : 3 000 cas essayés
      Étant donné une bibliothèque du labo où les niveaux d'avant « L'UAL (unité de calcul) » sont réussis avec les montages de référence
      Et le livre « L'UAL et l'accumulateur » ouvert à la page « Défi : l'UAL »
      Quand le montage de référence du niveau « L'UAL (unité de calcul) » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 3000 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Les 3 000 cas essayés (dont les plus piégeux) sont justes ! »
      Et la boîte « UAL » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte UAL est prête : le cœur de calcul de ton futur processeur. » dans la page de gauche
