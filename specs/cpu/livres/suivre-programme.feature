# language: fr
# Livre « Suivre un programme » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/suivre-programme.js (lire un octet, chercher les instructions), logique/instructions.js,
#        logique/niveaux.js (cp, ri). (Le format des instructions : specs/cpu/04-processeur.feature.)

Fonctionnalité: Le compteur de programme et le registre d'instruction
  Le compteur de programme CP dit quelle case lire. Le registre d'instruction RI range l'octet lu et le coupe
  en deux : le CODE (quoi faire) et l'ADRESSE (sur quelle case).

  Règle: CP avance, saute ou revient à zéro ; RI coupe l'octet en deux (moteur, sans navigateur)

    Scénario: Le compteur de programme de référence
      Étant donné le montage de référence du niveau « Le compteur de programme »
      Quand au tic les entrées valent N = 0, A = 0, S = 0, R = 1
      Alors la lampe CP vaut 0
      Quand au tic les entrées valent N = 0, A = 1, S = 0, R = 0
      Alors la lampe CP vaut 1
      Quand au tic les entrées valent N = 9, A = 0, S = 1, R = 0
      Alors la lampe CP vaut 9
      Quand au tic les entrées valent N = 9, A = 0, S = 0, R = 0
      Alors la lampe CP vaut 9

    Scénario: Le registre d'instruction coupe 0001 1110 en CODE 1 et ADRESSE 14, et le garde tant que C vaut 0
      Étant donné le montage de référence du niveau « Le registre d'instruction »
      Quand au tic les entrées valent I = 30, C = 1
      Alors les lampes valent CODE = 1, ADR = 14
      Quand au tic les entrées valent I = 112, C = 0
      Alors les lampes valent CODE = 1, ADR = 14

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | Le compteur de programme | CP | Ton chronogramme suit exactement celui qu'on attendait ! |
        | Le registre d'instruction | RI | Ton chronogramme suit exactement celui qu'on attendait ! |

  @navigateur
  Règle: Dans le livre

    Scénario: CHARGER 14 n'est qu'un nombre : croire que c'est 1 + 14
      Étant donné le livre « Suivre un programme » ouvert à la page « Une instruction = un octet »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 15 » comme hypothèse
      Et je choisis la raison « 1 + 14 = 15 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 15. Le résultat : 30. »
      Et la comparaison de mon hypothèse dit « 0001 1110 = 16 + 8 + 4 + 2 = 30 : le CODE vaut 1 × 16, l'ADRESSE 14. »
      Et la règle rappelée sous la comparaison dit « Un octet n'est pas « code + adresse », c'est « code × 16 + adresse ». »
      Et je lis « Octet 0001 1110 (= 30) → CODE 1, ADRESSE 14 » dans l'appli
      Et je lis « CHARGER 14 : mettre dans ACC le nombre de la case 14 » dans l'appli

    Scénario: Changer un fil du CODE change l'instruction
      Étant donné le livre « Suivre un programme » ouvert à la page « Une instruction = un octet »
      Quand j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le fil 32 de l'octet d'instruction
      Alors je lis « Octet 0011 1110 (= 62) → CODE 3, ADRESSE 14 » dans l'appli
      Et je lis « ADDITIONNER 14 : ajouter à ACC le nombre de la case 14 » dans l'appli
      Quand je touche le fil 128 de l'octet d'instruction
      Alors je lis « (= 190) → CODE 11, ADRESSE 14 » dans l'appli

    Scénario: Chercher les instructions une par une : RI prend la case, CP avance
      Étant donné le livre « Suivre un programme » ouvert à la page « Chercher les instructions »
      Alors je lis « CP = 0 : la prochaine instruction sera lue dans la case 0 (👉). » dans l'appli
      Quand je touche le bouton « 👉 Chercher l'instruction suivante »
      Alors je lis « RI a pris l'octet de la case 0 : 0001 1101 = CHARGER 13 : mettre dans ACC le nombre de la case 13. CP est passé à 1 (👉) : c'est la prochaine case à lire. » dans l'appli
      Et la lampe « CODE » du plan montre 1
      Et la lampe « ADR » du plan montre 13
      Et je lis « 👉 Une instruction de plus rangée dans RI » dans la page de gauche
      Quand je touche 2 fois le bouton « 👉 Chercher l'instruction suivante »
      Alors la lampe « CP » du plan montre 3
      Quand je touche le bouton « ↺ Revenir à la case 0 »
      Alors la lampe « CP » du plan montre 0

    Scénario: Le défi du compteur de programme
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le compteur de programme » sont réussis avec les montages de référence
      Et le livre « Suivre un programme » ouvert à la page « Défi : le compteur de programme »
      Quand le montage de référence du niveau « Le compteur de programme » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 33 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Ton chronogramme suit exactement celui qu'on attendait ! »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 33 instants. Le résultat : 33 instants. »
      Et la boîte « CP » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte CP est prête. » dans la page de gauche
