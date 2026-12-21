# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — « Les recycleurs de la forêt » (livre « vivant/decomposeurs »).
# Code : rayons/vivant/livres/decomposeurs.js (le coin de forêt en accéléré : champignons, bactéries, feuilles, chaleur),
#        rayons/vivant/champignons/modeles.js (masseRestante, demiVieChaleur : importés dans Node).

Fonctionnalité: Les recycleurs de la forêt : la demi-vie du bois mort
  Champignons et bactéries mangent le bois et les feuilles mortes. La « demi-vie », c'est le temps pour que la moitié disparaisse.

  Règle: Le calcul de la demi-vie (moteur)

    Scénario: La moitié à chaque demi-vie
      Alors de 100 kg de bois dont la demi-vie est de 10 ans, il reste 50 kg après 10 ans
      Et de 100 kg de bois dont la demi-vie est de 10 ans, il reste 25 kg après 20 ans
      Et sans personne pour le manger, il reste toujours les 100 kg, même après 100 ans

    Scénario: Plus chaud, plus vite
      Alors une demi-vie de 60 ans devient environ 23 ans avec 10 °C de plus

  @navigateur
  Règle: Hypothèse d'abord, la forêt en accéléré ensuite

    Scénario: Après 10 ans, il reste la moitié de la branche
      Étant donné le livre du vivant « Les recycleurs de la forêt » ouvert à la page « Combien de temps pour disparaître ? »
      Quand j'écris « 0 » comme hypothèse
      Et je choisis la raison « En 10 ans, le bois a le temps de disparaître »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 %. Le résultat : 50 %. Il y a 50 % d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée après mon hypothèse est « Pour une feuille, oui ! Le bois est bien plus lent : en une demi-vie, seule la moitié est mangée. »
      Et je lis dans l'appli du livre : « 🪵 branche reste 50 % »
      Et l'aide « 📖 Comment lire le dessin et les barres » est déjà dépliée et explique en 5 points, dont « Année »
      Quand je touche dans l'appli l'élément lisible « branche »
      Alors la phrase de lecture dit « 👉 Année 10 : il reste 50 % de la branche, donc 50 % ont été mangés. »

    Scénario: Avec 10 °C de plus, la demi-vie de la souche tombe à 23 ans
      Étant donné le livre du vivant « Les recycleurs de la forêt » ouvert à la page « Plus chaud, plus vite »
      Quand j'écris « 156 » comme hypothèse
      Et je choisis la raison « Je multiplie 60 par 2,6 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 23 ans. »
      Et la comparaison de mon hypothèse dit « 60 ÷ 2,6 ≈ 23 ans. Regarde la souche fondre en 100 ans. »
      Et la règle rappelée après mon hypothèse est « donc une souche qui dure plus longtemps. Or la chaleur accélère : la demi-vie raccourcit. »

    Scénario: Sans champignons, la souche reste presque entière
      Étant donné le livre du vivant « Les recycleurs de la forêt » ouvert à la page « Le bois, un repas difficile »
      Quand je choisis la carte « Presque rien » de mon hypothèse
      Et je choisis la raison « Les bactéries feront le travail à leur place »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Presque toute la souche. »
      Et la comparaison de mon hypothèse dit « Après 100 ans, il reste environ 94 % de la souche. »
      Et la règle rappelée après mon hypothèse est « Elles aident beaucoup sur les feuilles… mais sur le bois, elles sont bien plus lentes que les champignons. »

    Scénario: Sans aucun recycleur, 100 automnes font 100 couches de feuilles
      Étant donné le livre du vivant « Les recycleurs de la forêt » ouvert à la page « Une forêt sans recycleurs »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Les feuilles finiront bien par disparaître toutes seules »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 100 couches. Il y a 90 couches d'écart : le résultat est plus grand que ce que tu pensais. Avec les recycleurs, la litière reste mince : à peine plus d'une couche. »
      Et la règle rappelée après mon hypothèse est « Sans recycleurs, personne ne les mange : elles s'empilent. »
      Et je lis dans l'appli du livre : « 🪵 souche reste 100 % »
      Et je lis dans la page de gauche du livre : « La forêt serait enterrée sous ses propres déchets »
