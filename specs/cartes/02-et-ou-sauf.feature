# language: fr
# Rayon Probabilités : les cartes — le livre « Et, ou, sauf » (livre.html?l=cartes/et-ou-sauf).
# Code : rayons/cartes/livres/et-ou-sauf.js (les deux conditions A et B, le laboratoire, le questionnaire),
#        rayons/cartes/widgets.js (grille, fraction, pari, simulateur), rayons/cartes/jeu.js (CONDITIONS, compter).

@navigateur
Fonctionnalité: Et, ou, sauf : deux conditions sur une carte
  A est encadrée, B a un fond orange. « ET » garde les cartes qui ont les deux, « OU » celles qui en ont au moins une
  (sans compter deux fois celles qui ont les deux), « SAUF » toutes les autres.

  Règle: ET garde les cartes qui ont les deux conditions à la fois

    Scénario: Cœur ET figure
      Étant donné le livre « Et, ou, sauf » ouvert à la page « ET : les deux à la fois »
      Alors 13 cartes de la grille sont encadrées et 12 ont un fond orange
      Quand je touche le bouton « Montre-moi »
      Alors le bilan des deux conditions dit « A = cœur : 13 cartes B = figure : 12 cartes les deux à la fois : 3 »
      Et le bilan des deux conditions dit « A ET B : 3 cartes (celles qui ont les deux cadres) »
      Et 3 cartes sont choisies dans la grille
      Et la fraction sous la grille dit « 3 cartes qui gagnent sur 52 cartes possibles »

  Règle: OU ne compte qu'une fois les cartes qui ont les deux

    Scénario: Cœur OU figure : 22 cartes, pas 25
      Étant donné le livre « Et, ou, sauf » ouvert à la page « OU : l'un, l'autre, ou les deux »
      Quand j'écris « 25 » comme hypothèse
      Et je choisis la raison « 13 cœurs + 12 figures »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 25 cartes. Le résultat : 22 cartes. »
      Et la comparaison de mon hypothèse dit « Le valet, la dame et le roi de cœur sont cœur et figure : ils ne comptent qu'une fois. »
      Et la règle rappelée sous la comparaison dit « 3 cartes sont à la fois cœur et figure : on les a comptées deux fois »
      Et le bilan des deux conditions dit « A OU B : 13 + 12 − 3 = 22 cartes »
      Et 22 cartes sont choisies dans la grille

    Scénario: Les pastilles montrent le double compte
      Étant donné le livre « Et, ou, sauf » ouvert à la page « Le piège du double compte »
      Quand je touche le bouton « 1. Compte les cœurs »
      Alors 13 cartes de la grille portent la pastille « 1 »
      Quand je touche le bouton « 2. Puis compte les figures »
      Alors 19 cartes de la grille portent la pastille « 1 »
      Et 3 cartes de la grille portent la pastille « 2 »
      Et la bulle du livre dit « 25 pastilles… pour 22 cartes seulement ! »
      Et je lis « Tu vois les pastilles rouges « 2 » ? » dans la page de gauche

    Scénario: Quand aucune carte n'a les deux, pas de piège
      Étant donné le livre « Et, ou, sauf » ouvert à la page « Quand il n'y a pas de piège »
      Quand je touche le bouton « Montre-moi »
      Alors le bilan des deux conditions dit « A OU B : 13 + 13 − 0 = 26 cartes »
      Et la fraction sous la grille dit « 1 chance sur 2 »

  Règle: SAUF prend tout le reste

    Scénario: Tout sauf un cœur
      Étant donné le livre « Et, ou, sauf » ouvert à la page « SAUF : le contraire »
      Quand je touche le bouton « Montre-moi »
      Alors le bilan des deux conditions dit « SAUF A : 52 − 13 = 39 cartes »
      Et 39 cartes sont choisies dans la grille
      Et la fraction sous la grille dit « 3 chances sur 4 »

  Règle: Au laboratoire, je choisis A, B et l'opération, je calcule, puis je vois

    Contexte:
      Étant donné le livre « Et, ou, sauf » ouvert à la page « Le laboratoire »

    Scénario: Le résultat reste caché tant que je n'ai pas verrouillé mon nombre
      Alors mon hypothèse demande « Combien de cartes pour un cœur OU une figure ? »
      Et 0 carte est choisie dans la grille
      Et la fraction sous la grille est cachée
      Quand j'écris « 22 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Et 22 cartes sont choisies dans la grille

    Scénario: Changer une condition pose une nouvelle question
      Quand je choisis « as » comme condition A du laboratoire
      Et je choisis « pique » comme condition B du laboratoire
      Alors mon hypothèse demande « Combien de cartes pour un as OU un pique ? »
      Quand je choisis l'opération « A ET B » du laboratoire
      Alors mon hypothèse demande « Combien de cartes pour un as ET un pique ? »
      Quand j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »

    # CONSTATS probabilites n° C2 : le bilan écrit « 1 cartes » (pas d'accord au singulier).
    @bug
    Scénario: Défaut : avec une seule carte commune, le bilan écrit « A ET B : 1 cartes »
      Quand je choisis « as » comme condition A du laboratoire
      Et je choisis « pique » comme condition B du laboratoire
      Et je choisis l'opération « A ET B » du laboratoire
      Et j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le bilan des deux conditions dit « A ET B : 1 cartes (celles qui ont les deux cadres) »

    Scénario: « A OU B » qui donne exactement A
      Quand je choisis « rouge » comme condition A du laboratoire
      Et je choisis « cœur » comme condition B du laboratoire
      Et j'écris « 26 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « « A OU B » donne exactement A ! »

    Scénario: Un « ET » impossible
      Quand je choisis « pique » comme condition B du laboratoire
      Et je choisis l'opération « A ET B » du laboratoire
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Aucune carte n'a les deux : « A ET B » est impossible. »

    Scénario: SAUF A cache la condition B
      Quand je choisis l'opération « SAUF A » du laboratoire
      Alors mon hypothèse demande « Combien de cartes pour tout sauf un cœur ? »
      Et le choix de la condition B du laboratoire est caché

  Règle: Calculer avant de voir, question après question

    Scénario: As OU pique, puis la question suivante
      Étant donné le livre « Et, ou, sauf » ouvert à la page « Calcule avant de voir »
      Alors mon hypothèse demande « Question 1 sur 6 : combien de cartes pour un as OU un pique ? »
      Quand j'écris « 17 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 17 cartes. Le résultat : 16 cartes. Tu étais proche : seulement 1 carte d'écart. »
      Et la comparaison de mon hypothèse dit « 4 as + 13 piques − 1 (l'as de pique, compté deux fois) = 16. Donc 16/52 = 4/13 = 30,8 %. »
      Quand je touche le bouton « Question suivante ▶ »
      Alors mon hypothèse demande « Question 2 sur 6 : combien de cartes pour une carte rouge ET un roi ? »
      Et 0 carte est choisie dans la grille

    Scénario: Parie : roi OU rouge
      Étant donné le livre « Et, ou, sauf » ouvert à la page « Parie : roi OU rouge »
      Quand je choisis la carte « 30 cartes » de mon hypothèse
      Et je choisis la raison « 4 rois + 26 rouges »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le compte : 28 cartes. Une surprise »
      Et la comparaison de mon hypothèse dit « 4 + 26 − 2 = 28, donc 28/52 = 7/13 = 53,8 %. »
      Et la règle rappelée sous la comparaison dit « Le roi de cœur et le roi de carreau sont rois et rouges »
      Et le bilan des deux conditions dit « A OU B : 4 + 26 − 2 = 28 cartes »

  Règle: La simulation donne raison au bon calcul

    Scénario: Deux calculs regardent les mêmes tirages
      Étant donné le livre « Et, ou, sauf » ouvert à la page « La simulation tranche »
      Alors la simulation des cartes est fermée par « 🔒 Fais d'abord ta prédiction »
      Quand j'écris « 423 » comme hypothèse
      Et je choisis la raison « 22 sur 52 : un peu plus de 4 sur 10 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 423 fois. »
      Et la comparaison de mon hypothèse dit « Le bon calcul prévoyait environ 423 (1 000 × 22 ÷ 52) ; le calcul piégé, environ 481. »
      Et la série « Bon calcul : 13 + 12 − 3 = 22 cartes » de la simulation compte 1 000 essais
      Et les deux séries de la simulation des cartes ont le même nombre de réussites
      Et la part réussie de la série « Calcul piégé : 13 + 12 = 25 cartes » est entre 36 % et 48 %
