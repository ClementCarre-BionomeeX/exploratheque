# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « La vie sans soleil » (livre « vivant/sources-chaudes »).
# Code : rayons/vivant/livres/sources-chaudes.js (trois onglets : le thermomètre, la marmite sous pression, qui nourrit qui),
#        rayons/vivant/abysses/abysses-calculs.js (ebullition, pressionBar : table de vapeur de l'eau pure).

Fonctionnalité: La vie sans soleil : les sources chaudes du fond des mers
  Près d'un fumeur noir, l'eau sort à 400 °C et retombe à 2-4 °C en quelques mètres. Chaque animal a sa bande de
  température. Et sous la pression du fond, l'eau ne bout plus à 100 °C.

  Règle: Plus on appuie, plus il faut chauffer pour faire bouillir l'eau

    Plan du scénario: La température où l'eau pure bout, selon la profondeur
      Quand je calcule à quelle température l'eau pure bout à <profondeur> m de profondeur
      Alors la pression y est d'environ <bars> bars et l'eau bout vers <température> °C

      Exemples:
        | profondeur | bars | température |
        | 0          | 1    | 100         |
        | 1000       | 102  | 313         |
        | 2000       | 204  | 367         |

    Scénario: Sous 2 200 m environ, l'eau pure ne peut plus bouillir
      Quand je calcule à quelle température l'eau pure bout à 2500 m de profondeur
      Alors la pression y dépasse le point critique (222 bars, 374 °C) : l'eau ne peut plus bouillir

  @navigateur
  Règle: Les trois onglets de l'appli

    Scénario: Le thermomètre se promène
      Étant donné le livre du vivant « La vie sans soleil » ouvert à la page « Promène le thermomètre »
      Alors je lis dans l'appli du livre : « 🌡 17 °C à 1,5 m de la fumée »
      Quand je touche le bouton de la page de gauche « Montre-moi tout près de la fumée »
      Alors je lis dans l'appli du livre : « 🌡 108 °C à 0,6 m de la fumée »

    Scénario: La marmite sous pression
      Étant donné le livre du vivant « La vie sans soleil » ouvert à la page « Pourquoi l'eau à 400 °C ne bout pas »
      Alors je lis dans l'appli du livre : « À 2 500 m, la pression est d'environ 254 bars (251 fois celle de l'air). L'eau pure ne peut plus bouillir du tout ! »
      Et je lis dans l'appli du livre : « Températures d'ébullition : table de vapeur de l'eau pure (Dean et Lange). »

    Scénario: Deux recettes pour fabriquer du sucre
      Étant donné le livre du vivant « La vie sans soleil » ouvert à la page « La chimiosynthèse »
      Quand je touche le bouton de la page de gauche « Montre-moi les deux recettes »
      Alors je lis dans l'appli du livre : « ☀️ Photosynthèse (en haut) : lumière + gaz carbonique + eau → sucre + oxygène »
      Et je lis dans l'appli du livre : « 🌋 Chimiosynthèse (au fond) : sulfure d'hydrogène + oxygène + gaz carbonique → sucre + eau + soufre »

    Scénario: Les animaux étonnants ont leur photo
      Étant donné le livre du vivant « La vie sans soleil » ouvert à la page « Des animaux étonnants »
      Alors la page de gauche montre une vignette, chargée et créditée, pour : « Ver de Pompéi », « Crabe yéti »
      Et toutes les photos visibles de la page sont chargées

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Où le ver de Pompéi est bien, mais pas le ver géant
      Étant donné le livre du vivant « La vie sans soleil » ouvert à la page « Promène le thermomètre »
      Quand je choisis la carte « Plus de 50 °C » de mon hypothèse
      Et je choisis la raison « Le ver de Pompéi aime le chaud : plus c'est chaud, mieux c'est »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que dit le thermomètre : Entre 30 et 42 °C. »
      Et la règle rappelée après mon hypothèse est « Il aime le chaud, mais pas trop : au-dessus de 50 °C pendant plus de 2 heures, il ne survit pas. »
      Et je lis dans la page de gauche du livre : « Entre 30 et 42 °C, seul le ver de Pompéi est à son aise »

    Scénario: L'eau ne bout pas toujours à 100 °C
      Étant donné le livre du vivant « La vie sans soleil » ouvert à la page « Pourquoi l'eau à 400 °C ne bout pas »
      Quand j'écris « 100 » comme hypothèse
      Et je choisis la raison « L'eau bout toujours à 100 °C »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 100 °C. Le résultat : 313 °C. Il y a 213 °C d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « Ce n'est pas 101 fois 100 °C »
      Et je lis dans la page de gauche du livre : « À 1 000 m, l'eau pure bout seulement vers 313 °C. »
      Quand je touche le bouton de la page de gauche « Montre-moi à 1 000 m »
      Alors je lis dans l'appli du livre : « À 1 000 m, la pression est d'environ 102 bars »
