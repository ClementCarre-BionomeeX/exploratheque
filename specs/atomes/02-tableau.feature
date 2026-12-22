# language: fr
# Livre « Le tableau des 118 éléments » (rayon Atomes) : le tableau périodique à colorier.
# Code décrit : rayons/atomes/livres/tableau.js (pages, hypothèses « liquides », « fonte », « lourd »),
# rayons/atomes/atomes.js (tableauPeriodique, PROPRIETES, legende, texteValeur, adresseFiche).
@navigateur
Fonctionnalité: Le tableau des 118 éléments — ranger, colorier, ouvrir une fiche
  Les 118 sortes d'atomes sont rangées dans un tableau. Je peux le colorier selon une
  propriété, toucher un élément pour voir sa valeur, et le toucher encore pour ouvrir sa fiche.

  Règle: Le livre montre comment le tableau est rangé

    Scénario: 118 cases, et le bouton « Montre-moi les 118 » les surligne toutes
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « Les briques de tout »
      Alors le tableau périodique montre 118 cases
      Et la ligne d'aide du tableau dit « Touche un élément pour voir sa valeur, touche-le encore pour ouvrir sa fiche. »
      Quand je touche le bouton « Montre-moi les 118 »
      Alors 118 cases du tableau sont surlignées

    Plan du Scénario: « <bouton> » surligne <nombre> cases
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « <page> »
      Quand je touche le bouton « <bouton> »
      Alors <nombre> cases du tableau sont surlignées
      Et la case « <exemple> » du tableau est surlignée

      Exemples:
        | page                       | bouton         | nombre | exemple   |
        | Les lignes                 | Ligne 1        | 2      | hélium    |
        | Les lignes                 | Ligne 4        | 18     | fer       |
        | Les colonnes : des familles | Les gaz nobles | 7      | oganesson |
        | Les colonnes : des familles | La colonne 1   | 7      | sodium    |

    Scénario: Le tableau sans découpage remonte les deux morceaux du bas
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « Pourquoi cette drôle de forme ? »
      Alors la case « lanthane » est rangée sous le tableau, à la ligne 9
      Quand je touche le bouton « Montre-moi le tableau sans découpage »
      Alors la case « lanthane » est rangée dans le tableau, à la ligne 6
      Quand je touche le bouton « Remets-le comme avant »
      Alors la case « lanthane » est rangée sous le tableau, à la ligne 9

  Règle: Je fais une hypothèse avant de colorier

    Scénario: Seulement deux éléments liquides à 20 °C
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « Colorier le tableau »
      Alors la légende du tableau dit « métal alcalin »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Il y a beaucoup d'éléments, donc beaucoup de liquides »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 2 liquides. »
      Et la comparaison de mon hypothèse dit « Les deux : le brome et le mercure. »
      Et la comparaison de mon hypothèse dit « (gaz, 12 en tout) »
      Et le tableau est colorié selon « Solide, liquide ou gaz à 20 °C »
      Et 2 cases du tableau sont surlignées
      Et la case « mercure » du tableau est surlignée
      Et la case « brome » du tableau est surlignée
      Et la légende du tableau dit « valeur prévue par le calcul, jamais mesurée »

    Scénario: Les éléments qui fondent le plus chaud sont au milieu
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « Chaud, froid, lourd, léger »
      Quand je choisis la carte « À droite (les gaz et leurs voisins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Au milieu. »
      Et la comparaison de mon hypothèse dit « Le tungstène fond à plus de 3 400 °C. »
      Et le tableau est colorié selon « Température de fonte »
      Et la légende du tableau dit « Couleur claire = petite valeur, couleur foncée = grande valeur. »
      Et je lis « Et maintenant la lourdeur (le poids d'un litre) : où sont les plus lourds ? » dans la page de gauche

  Règle: Toucher un élément montre sa valeur, le toucher encore ouvre sa fiche

    Plan du Scénario: La valeur du fer pour « <propriete> »
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « À toi ! »
      Quand je touche la case « fer » du tableau
      Et je colorie le tableau selon « <propriete> »
      Alors la ligne d'aide du tableau dit « 26 · Fe · fer »
      Et la ligne d'aide du tableau dit « <valeur> »

      Exemples:
        | propriete                         | valeur                                                                    |
        | Solide, liquide ou gaz à 20 °C    | solide, liquide ou gaz à 20 °C : solide                                   |
        | Température de fonte              | 1 538 °C                                                                  |
        | Lourdeur (densité)                | 7,87 fois l'eau                                                           |
        | Conduit l'électricité             | 17,5 % du cuivre                                                          |
        | Date de découverte                | Antiquité                                                                 |
        | Où ses atomes sont nés            | les grosses étoiles qui explosent + les naines blanches qui explosent    |
        | Quantité dans la croûte terrestre | 56 300 g par tonne de roche                                               |
        | Radioactif ?                      | stable                                                                    |

    Scénario: Une règle étirée prévient que chaque couleur vaut beaucoup plus
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « À toi ! »
      Quand je colorie le tableau selon « Quantité dans la croûte terrestre »
      Alors la légende du tableau dit « ⚠️ Règle étirée : chaque couleur vaut environ 219 fois plus que celle d'avant (pas « un peu plus »). »
      Et la légende du tableau dit « pas de valeur connue »

    Scénario: Ce que personne ne sait, le tableau le dit
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « À toi ! »
      Quand je touche la case « fermium » du tableau
      Et je colorie le tableau selon « Quantité dans la croûte terrestre »
      Alors la ligne d'aide du tableau dit « personne ne sait encore »
      Quand je colorie le tableau selon « Température de fonte »
      Alors la ligne d'aide du tableau dit « 1 527 °C (prévu, jamais mesuré) »

    Scénario: Un toucher montre la valeur, « Effacer la sélection » remet l'aide
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « À toi ! »
      Alors le bouton « ✖ Effacer la sélection » du tableau est grisé
      Quand je touche la case « fer » du tableau
      Alors je lis « Bon choix ! Touche-le encore pour ouvrir sa fiche. » dans la page de gauche
      Et la ligne d'aide du tableau dit « Ouvrir la fiche ▶ »
      Quand je touche le bouton « ✖ Effacer la sélection »
      Alors la ligne d'aide du tableau dit « Touche un élément pour voir sa valeur, touche-le encore pour ouvrir sa fiche. »
      Et le bouton « ✖ Effacer la sélection » du tableau est grisé

    Scénario: Deux touchers sur le fer ouvrent sa fiche
      Étant donné le livre « Le tableau des 118 éléments » ouvert à la page « À toi ! »
      Quand je touche la case « fer » du tableau
      Et je touche la case « fer » du tableau
      Alors la fiche qui s'ouvre commence par « Je suis le fer »
