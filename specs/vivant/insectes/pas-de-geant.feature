# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Pourquoi pas de scarabée géant ? » (livre « vivant/pas-de-geant »).
# Code : rayons/vivant/livres/pas-de-geant.js (le cube qui grandit, le lucane agrandi, les trachées et la diffusion).

@navigateur
Fonctionnalité: Pourquoi pas de scarabée géant ? La loi du carré et du cube
  Quand on agrandit une bête, son poids grandit plus vite que la force de ses pattes, et l'air met bien plus longtemps à entrer.

  Règle: Hypothèse d'abord, réponse ensuite

    Plan du scénario: Le cube × 3 : chaque fausse piste a sa réponse
      Étant donné le livre « Pourquoi pas de scarabée géant ? » ouvert à la page « Le cube qui grandit »
      Quand j'écris « <pari> » comme hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <retour> »

      Exemples:
        | pari | raison                                    | comparaison                                                                                       | retour                                                                              |
        | 3    | Côté × 3, donc tout × 3                   | Le résultat : 27 fois. Il y a 24 fois d'écart : le résultat est plus grand que ce que tu pensais. | C'est vrai pour une longueur… mais le volume compte dans les trois sens : 3 × 3 × 3. |
        | 9    | Comme une face : 3 × 3                    | Le résultat : 27 fois. Il y a 18 fois d'écart                                                     | 3 × 3 = 9, c'est la face (le carré). Le volume a une dimension de plus : 3 × 3 × 3.  |
        | 27   | 3 × 3 × 3, comme 2 × 2 × 2 pour le double | Le résultat : 27 fois. Pile la bonne valeur !                                                     | Ta raison était la bonne règle : « 3 × 3 × 3, comme 2 × 2 × 2 pour le double ».      |

    Scénario: Le lucane × 10 : chaque bout de patte porte 10 fois plus
      Étant donné le livre « Pourquoi pas de scarabée géant ? » ouvert à la page « Le poids contre la force »
      Quand j'écris « 1000 » comme hypothèse
      Et je choisis la raison « Il pèse 1 000 fois plus, donc 1 000 fois plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 10 fois. Le résultat est 100 fois plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Le poids est bien × 1 000, mais les pattes aussi deviennent plus solides (× 100) : il reste 1 000 ÷ 100. »

    Scénario: Le lucane × 20 étouffe : 400 fois plus de temps pour l'oxygène
      Étant donné le livre « Pourquoi pas de scarabée géant ? » ouvert à la page « Le lucane géant étouffe »
      Quand j'écris « 20 » comme hypothèse
      Et je choisis la raison « Il est 20 fois plus grand, donc 20 fois plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 400 fois. Le résultat est 20 fois plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Pour une distance, oui ; mais le temps de diffusion suit le carré : 20 × 20. »
      Et je lis « L'oxygène mettrait 400 fois plus de temps à arriver au fond de ses trachées. » dans la page de gauche

  Règle: Le curseur « Agrandir » refait les calculs

    Scénario: Le cube × 3, puis × 2
      Étant donné le livre « Pourquoi pas de scarabée géant ? » ouvert à la page « Le cube qui grandit »
      Quand j'écris « 27 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « Montre-moi un cube × 3 » de la page de gauche
      Alors je lis « côté × 3 surface d'une face × 9 (3 × 3) volume, poids × 27 (3 × 3 × 3) » dans l'appli
      Quand je règle le curseur « Agrandir » de l'appli sur 2
      Alors je lis « côté × 2 surface d'une face × 4 (2 × 2) volume, poids × 8 (2 × 2 × 2) » dans l'appli

    Scénario: Le lucane × 10 mesure 75 cm et ses pattes plient
      Étant donné le livre « Pourquoi pas de scarabée géant ? » ouvert à la page « Le poids contre la force »
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « Montre-moi le lucane × 10 » de la page de gauche
      Alors je lis « longueur : 75 cm » dans l'appli
      Et je lis « le poids (le volume) × 1 000 la force des pattes (leur coupe) × 100 ce que porte chaque cm² de patte × 10 » dans l'appli
      Et je lis « Regarde les pattes plier. » dans la page de gauche
