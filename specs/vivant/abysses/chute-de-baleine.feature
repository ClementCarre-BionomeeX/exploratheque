# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « Quand une baleine tombe » (livre « vivant/chute-de-baleine »).
# Code : rayons/vivant/livres/chute-de-baleine.js (la frise du temps en quatre étapes, le curseur des années, qui est là),
#        rayons/vivant/abysses/donnees.js (faits sourcés), rayons/vivant/abysses/vignettes.js (photos).
# Le sujet est raconté sobrement : une baleine déjà morte de vieillesse nourrit le fond pendant des dizaines d'années.

@navigateur
Fonctionnalité: Quand une baleine tombe : une oasis qui dure plus d'un siècle
  Au fond, la carcasse d'une baleine nourrit quatre équipes l'une après l'autre. Une frise montre les étapes ;
  le temps s'y resserre vers la droite (chaque repère = environ dix fois plus long).

  Règle: La frise suit le temps choisi

    Plan du scénario: « Montre-moi après… » place le trait rouge dans la bonne étape
      Étant donné le livre du vivant « Quand une baleine tombe » ouvert à la page « <page> »
      Quand je touche le bouton de la page de gauche « <bouton> »
      Alors je lis dans l'appli du livre : « <étape> »
      Et je lis dans l'appli du livre : « <moment> »

      Exemples:
        | page                              | bouton                    | étape                              | moment                     |
        | Étape 1 : les charognards         | Montre-moi après 4 mois   | Étape 1 : Les charognards          | ⏱ 4 mois après la chute    |
        | Étape 2 : les opportunistes       | Montre-moi après 3 ans    | Étape 2 : Les opportunistes        | ⏱ 3 ans après la chute     |
        | Étape 3 : les bactéries du soufre | Montre-moi après 30 ans   | Étape 3 : Les bactéries du soufre  | ⏱ 30 ans après la chute    |
        | Étape 4 : le récif                | Montre-moi après 140 ans  | Étape 4 : Le récif                 | ⏱ 140 ans après la chute   |

    Scénario: La frise s'explique et ses bandes se lisent en phrases
      Étant donné le livre du vivant « Quand une baleine tombe » ouvert à la page « Un festin tombé du ciel »
      Alors l'aide « 📖 Comment lire la frise du temps » est déjà dépliée et explique en 4 points, dont « d'un repère au suivant, le temps est à peu près multiplié par 10 »
      Quand je touche dans l'appli l'élément lisible « 3. Les bactéries du soufre »
      Alors la phrase de lecture dit « Les bactéries du soufre »

    Scénario: Les animaux de l'étape 1 ont leur photo, dans le texte et dans l'appli
      Étant donné le livre du vivant « Quand une baleine tombe » ouvert à la page « Étape 1 : les charognards »
      Alors la page de gauche montre une vignette, chargée et créditée, pour : « Myxine du Pacifique », « Requin dormeur du Pacifique », « Un amphipode »
      Et je lis dans l'appli du livre : « Qui est là ? myxines requins dormeurs petits crustacés (amphipodes) »
      Et toutes les photos visibles de la page sont chargées

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Combien de jours pour le festin ? Une division
      Étant donné le livre du vivant « Quand une baleine tombe » ouvert à la page « Étape 1 : les charognards »
      Alors la page de gauche du livre cache encore : « Le calcul : 15 000 ÷ 40 = 375 jours »
      Quand j'écris « 375 » comme hypothèse
      Et je choisis la raison « 15 000 kg partagés en parts de 40 kg : une division »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 380 jours. Le résultat : 375 jours. Presque pile ! 15 000 ÷ 40 = 375 jours, à peu près un an. »
      Et la règle rappelée après mon hypothèse est « Ta raison était la bonne règle »
      Et je lis dans la page de gauche du livre : « Le calcul : 15 000 ÷ 40 = 375 jours, et 15 000 ÷ 60 = 250 jours »

    Scénario: Dix ans après : à quelle étape ?
      Étant donné le livre du vivant « Quand une baleine tombe » ouvert à la page « Défi : à toi de placer le temps »
      Quand je choisis la carte « Étape 2 : les opportunistes » de mon hypothèse
      Et je choisis la raison « Il reste sûrement de la chair à manger »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que montre la frise : Étape 3 : les bactéries du soufre. »
      Et la règle rappelée après mon hypothèse est « La chair est mangée en un an environ (page des charognards) : après 10 ans, il ne reste que les os. »
      Et je lis dans la page de gauche du livre : « Après 10 ans, on est dans l'étape 3 »
