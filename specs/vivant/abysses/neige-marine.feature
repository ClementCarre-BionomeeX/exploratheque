# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « La neige marine » (livre « vivant/neige-marine »).
# Code : rayons/vivant/livres/neige-marine.js (les flocons qui tombent, les barres des grammes, qui mange à chaque étage),
#        rayons/vivant/abysses/abysses-calculs.js (neige : 10 % quittent la surface, puis la courbe de Martin).

Fonctionnalité: La neige marine : ce qui reste de la nourriture quand elle arrive au fond
  Sur 100 g de nourriture fabriqués en surface, presque tout est mangé en route. La règle de Martin dit combien
  il en reste à chaque profondeur.

  Règle: La règle de Martin : 10 % quittent la surface, puis ça diminue de moins en moins vite (moteur, sans navigateur)

    Plan du scénario: Les grammes qui arrivent, sur 100 g fabriqués en surface
      Quand je calcule ce qui reste de 100 g de neige marine à <profondeur> m
      Alors il en arrive environ <grammes> g
      Et dans un endroit très riche (40 % quittent la surface), environ <riche> g

      Exemples:
        | profondeur | grammes | riche |
        | 100        | 10      | 40    |
        | 200        | 5,51    | 22,04 |
        | 1000       | 1,38    | 5,52  |
        | 4000       | 0,42    | 1,68  |

  @navigateur
  Règle: L'appli montre les grammes et les flocons

    Scénario: Les barres des grammes se lisent en phrases
      Étant donné le livre « La neige marine » ouvert à la page « Il neige dans la mer »
      Alors l'aide « 📖 Comment lire les barres des grammes » est déjà dépliée et explique en 5 points, dont « On part de 100 g de nourriture fabriqués par les algues en surface. »
      Et je lis « 1 000 m 1,4 g » dans l'appli
      Et je lis « 4 000 m 0,42 g » dans l'appli
      Et je lis « Sur 100 g de nourriture fabriqués en surface, il en arrive environ 1,4 g à 1 000 m (la zone de minuit). » dans l'appli

    Scénario: Lâcher 100 flocons : presque aucun n'arrive au fond
      Étant donné le livre « La neige marine » ouvert à la page « Il neige dans la mer »
      Quand je touche le bouton « ❄ Lâcher 100 flocons » de l'appli
      Alors le compteur des flocons finit par dire combien sur 100 sont arrivés au fond, et c'est moins de 10

    Scénario: « Montre-moi le fond » change l'étage regardé et ses mangeurs
      Étant donné le livre « La neige marine » ouvert à la page « Qui mange la neige ? »
      Quand je touche le bouton « Montre-moi le fond » de la page de gauche
      Alors je lis « ce qui tombe : neige, cadavres → charognards (isopode géant) → chasseurs à l'affût (poisson tripode) » dans l'appli
      Et je lis « Isopode géant » dans l'appli
      Et la page de gauche montre une vignette, chargée et créditée, pour : « Algues microscopiques (diatomées) », « Copépode, un petit crustacé du plancton »

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Combien quittent la surface ?
      Étant donné le livre « La neige marine » ouvert à la page « 100 g en surface… »
      Alors l'appli des abysses est voilée : son premier bouton ne se laisse pas toucher
      Quand j'écris « 90 » comme hypothèse
      Et je choisis la raison « La nourriture est lourde : elle coule presque toute »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 90 g. Le résultat : 10 g. Il y a 80 g d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Elle coule lentement, pendant des semaines : en route, presque tout est mangé. »
      Et je lis « Seulement environ 10 % quittent la couche de surface » dans la page de gauche
      Et l'appli des abysses n'est plus voilée

    Scénario: À 1 000 m avec la règle de Martin
      Étant donné le livre « La neige marine » ouvert à la page « La courbe de Martin »
      Quand j'écris « 1,4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1,4 g. Le résultat : 1,4 g. »
      Et la comparaison de mon hypothèse dit « 10 g × 14 % ≈ 1,4 g. »

    # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : je parie exactement 1,4 g, et le livre répond « Presque pile ! »
      Étant donné le livre « La neige marine » ouvert à la page « La courbe de Martin »
      Quand j'écris « 1,4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 1,4 g. Presque pile ! »

    Scénario: Au fond d'une plaine abyssale
      Étant donné le livre « La neige marine » ouvert à la page « Ce qui arrive au fond »
      Quand j'écris « 0,1 » comme hypothèse
      Et je choisis la raison « Plus rien du tout »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0,1 g. Le résultat : 0,42 g. Le résultat est 4 fois plus grand que ce que tu pensais. »
      Et je lis « environ 0,42 g sur les 100 g du départ : moins d'un demi-gramme ! » dans la page de gauche

    Scénario: Un endroit quatre fois plus riche
      Étant donné le livre « La neige marine » ouvert à la page « Ça dépend des endroits »
      Quand j'écris « 1,7 » comme hypothèse
      Et je choisis la raison « 4 fois plus au départ, donc 4 fois plus à l'arrivée »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Presque pile ! 0,42 g × 4 ≈ 1,7 g. »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle »
