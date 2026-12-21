# language: fr
# Rayon Les robots — planche « 🔬 Dans la puce » : le livre « Conducteurs, isolants… et entre les deux ».
# Code : rayons/robots/livres/semi-conducteurs.js, rayons/robots/puce/cristal.js (le cristal animé),
#        puce/dessins.js (hypothesePage, pari, apresHypothese : les « Montre-moi » attendent le verrou).

@navigateur
Fonctionnalité: Conducteurs, isolants… et entre les deux
  Le silicium, colonne 14 : quatre électrons dehors, un cristal où chacun partage ses quatre électrons.
  Froid, il ne conduit pas ; chauffé, quelques électrons s'échappent. Dans ce livre, même les « Montre-moi »
  attendent que l'hypothèse soit verrouillée.

  Règle: Trois familles de matières, chacune avec sa carte

    Scénario: Je choisis la carte du silicium
      Étant donné le livre des robots « Conducteurs, isolants… et entre les deux » ouvert à la page « Conducteur, isolant… et le troisième »
      Quand je touche le bouton « le silicium »
      Alors je lis « le silicium : un semi-conducteur. Entre les deux : il conduit un peu… et surtout, on peut RÉGLER combien il conduit. » dans l'appli
      Et je lis « Seulement quelques électrons libres dans le silicium : un petit courant passe. » dans l'appli

    Scénario: La colonne 14 du tableau
      Étant donné le livre des robots « Conducteurs, isolants… et entre les deux » ouvert à la page « Colonne 14 du tableau »
      Quand je touche le bouton « Montre-moi la colonne 14 »
      Alors la bulle sous le texte dit « Carbone (6), silicium (14), germanium (32) : la même colonne, la même famille. »

  Règle: Même colonne, même nombre d'électrons dehors

    Contexte:
      Étant donné le livre des robots « Conducteurs, isolants… et entre les deux » ouvert à la page « Quatre électrons dehors »

    Scénario: « Montre-moi » attend mon hypothèse
      Quand je touche le bouton « Montre-moi les électrons du dehors »
      Alors la bulle sous le texte dit « 🔬 D'abord ton hypothèse : verrouille-la, puis je te montre. »
      Et je ne lis pas encore « Le carbone a 6 électrons : 2, 4. » dans la page de gauche

    Scénario: Je pensais que le petit carbone en avait moins
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Le carbone est plus petit : il en a moins »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 4 électrons dehors. Il y a 2 électrons dehors d'écart : le résultat est plus grand que ce que tu pensais. »
      Et le rappel de la règle dit « Il a bien moins d'électrons en tout (6 contre 14)… mais pas dehors : c'est la colonne qui le dit, pas la taille. »
      Et je lis « Le carbone a 6 électrons : 2, 4. Lui aussi en a 4 dehors ! » dans la page de gauche
      Quand je touche le bouton « Montre-moi les électrons du dehors »
      Alors la bulle sous le texte dit « 4 électrons dehors pour le silicium, 4 pour le carbone. »

  Règle: Dans le cristal, chaque atome est entouré de huit électrons

    Scénario: Quatre liaisons de deux électrons
      Étant donné le livre des robots « Conducteurs, isolants… et entre les deux » ouvert à la page « Chacun partage ses 4 »
      Quand j'écris « 8 » comme hypothèse
      Et je choisis la raison « 4 liaisons de 2 électrons : 4 × 2 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 8 électrons. Pile la bonne valeur ! »
      Et le rappel de la règle dit « Ta raison était la bonne règle : « 4 liaisons de 2 électrons : 4 × 2 ». »
      Et je lis « Chaque atome se retrouve entouré de 4 paires, soit 8 électrons » dans la page de gauche

  Règle: Pur et très froid, le silicium ne conduit pas ; chauffé, il conduit mieux

    Scénario: La pile pousse, mais rien n'est libre
      Étant donné le livre des robots « Conducteurs, isolants… et entre les deux » ouvert à la page « Tous les électrons sont pris »
      Quand je choisis la carte « Oui, beaucoup » de mon hypothèse
      Et je choisis la raison « La pile pousse : ça doit passer »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Non, rien. »
      Et le rappel de la règle dit « regarde le compteur de courant, il reste à zéro »
      Et les compteurs du cristal affichent 0 électron libre, 0 trou et un courant de 0
      Et je lis « Rien ne bouge : le courant ne passe pas. » dans la page de gauche

    Scénario: La réglette de chaleur attend mon hypothèse
      Étant donné le livre des robots « Conducteurs, isolants… et entre les deux » ouvert à la page « Un peu de chaleur »
      Alors le curseur « Chaleur ou ☀️ lumière » de l'appli est bloqué
      Quand je touche le bouton « Montre-moi »
      Alors la bulle sous le texte dit « 🔬 D'abord ton hypothèse : verrouille-la, puis je te montre. »

    Scénario: Chauffé, le silicium libère des électrons et des trous, et le courant passe
      Étant donné le livre des robots « Conducteurs, isolants… et entre les deux » ouvert à la page « Un peu de chaleur »
      Quand je choisis la carte « passe moins bien » de mon hypothèse
      Et je choisis la raison « Comme un fil de cuivre chaud : il conduit moins »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : passe mieux. »
      Et le rappel de la règle dit « C'est vrai pour le cuivre… mais le silicium fait l'inverse »
      Et je lis « 🔥 Chaleur ou ☀️ lumière : énormément » dans l'appli
      Et les compteurs du cristal finissent par compter des électrons libres, des trous et du courant
      Et je lis « De temps en temps, l'agitation arrache un électron de sa liaison » dans la page de gauche
