# language: fr
# Livre « Les pièges du hasard » (rayon Cartes) : trois cartes recto-verso, le gros lot (Monty Hall), les anniversaires.
# Code décrit : rayons/cartes/livres/pieges.js (PARIS gardés d'une page à l'autre, recto-verso, gros lot,
# courbe et calendrier des anniversaires), rayons/cartes/jeu.js (chanceAnniversaire), rayons/cartes/widgets.js.
@navigateur
Fonctionnalité: Les pièges du hasard — là où l'intuition se trompe
  Trois pièges célèbres. À chaque fois : je parie, on compte, la simulation tranche.

  Règle: Piège n° 1 — trois cartes recto-verso : on compte les faces, pas les cartes

    Scénario: Le sac ne s'ouvre qu'après mon pari
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Piège n° 1 : parie ! »
      Alors le tirage dans le sac attend mon pari
      Et mon hypothèse rappelle « Trois cartes : rouge-rouge, rouge-blanc, blanc-blanc. Sur la table, on voit un côté rouge. »
      Quand je choisis la carte « 1 sur 2 » de mon hypothèse
      Et je choisis la raison « C'est la rouge-rouge ou la rouge-blanc : 1 carte sur 2 »
      Et je verrouille mon hypothèse
      Alors l'explication de mon hypothèse dit « En comptant les faces : 2 sur 3. »
      Et l'explication de mon hypothèse dit « 3 faces rouges peuvent être dessus, et 2 d'entre elles (les deux faces de la rouge-rouge) ont du rouge dessous. »
      Et la règle rappelée sous ma comparaison dit « on compte les cartes, alors que ce sont les faces qui ont toutes la même chance d'être dessus. »
      Et 3 faces rouges sont éclairées, dont 2 ont du rouge dessous
      Et le tirage dans le sac est ouvert

    Scénario: Je tire une carte du sac puis je la retourne
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Piège n° 1 : parie ! »
      Et je choisis la carte « 2 sur 3 » de mon hypothèse
      Et je verrouille mon hypothèse
      Quand je touche « Tirer une carte »
      Alors le message du sac annonce la couleur du dessus
      Quand je touche « Retourner la carte »
      Alors le message du sac dit « C'était la carte »

    Scénario: Mon pari me suit à la page suivante
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Piège n° 1 : parie ! »
      Et je choisis la carte « 1 sur 2 » de mon hypothèse
      Et je verrouille mon hypothèse
      Quand je tourne les pages jusqu'à « Compte les faces »
      Alors mon hypothèse reste verrouillée sur « 1 sur 2 », sans rien de modifiable
      Quand je touche « Montre-moi les faces rouges »
      Alors 3 faces rouges sont éclairées, dont 0 ont du rouge dessous
      Quand je touche « Montre-moi celles qui ont du rouge dessous »
      Alors 3 faces rouges sont éclairées, dont 2 ont du rouge dessous

    Scénario: La simulation des trois cartes : environ 667 sur 1 000
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « La simulation tranche »
      Alors la simulation des cartes est fermée par « 🔒 Fais d'abord ta prédiction »
      Quand j'écris « 500 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le bon calcul prévoyait environ 667 (1 000 × 2 ÷ 3) ; l'intuition, 500. »
      Et la série « Le bon calcul : 2 faces sur 3 » de la simulation compte 1 000 essais
      Et la part réussie de la série « Le bon calcul : 2 faces sur 3 » est entre 60 % et 73 %
      Et la simulation des cartes dit « tirages jetés »

  Règle: Piège n° 2 — le gros lot : changer gagne 2 fois sur 3

    Scénario: Le pari « garder ou changer »
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Piège n° 2 : garder ou changer ? »
      Quand je choisis la carte « c'est pareil » de mon hypothèse
      Et je choisis la raison « Il reste 2 cartes : 1 chance sur 2 chacune »
      Et je verrouille mon hypothèse
      Alors l'explication de mon hypothèse dit « En comptant les cas : changer de carte. »
      Et l'explication de mon hypothèse dit « Garder gagne 1 fois sur 3, changer gagne 2 fois sur 3. »
      Et la règle rappelée sous ma comparaison dit « le présentateur ne choisit pas au hasard : il évite toujours le gros lot. »

    Scénario: Une partie à trois cartes, en changeant
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Piège n° 2 : garder ou changer ? »
      Alors le message du gros lot dit « Une seule carte cache le gros lot (l'as de cœur). Touche la carte que tu choisis. »
      Quand je choisis la carte cachée n° 1 du gros lot
      Alors le message du gros lot dit « Le présentateur, qui sait où est le gros lot, retourne une carte perdante. Il reste ta carte et une autre. Tu gardes ou tu changes ? »
      Et 1 carte du gros lot est retournée
      Quand je touche « Je change »
      Alors le message du gros lot annonce « Gagné » ou « Perdu », « en changeant »
      Et le score du gros lot dit « en gardant, gagné 0 fois sur 0 »
      Et le score du gros lot compte 1 partie en changeant
      Et les 3 cartes du gros lot sont retournées

    Scénario: Avec 10 cartes, le présentateur en retourne 8
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Compte les cas »
      Et je choisis la carte « changer de carte » de mon hypothèse
      Et je verrouille mon hypothèse
      Quand je touche « Montre-moi avec 10 cartes »
      Alors la bulle du livre finit par dire « Avec 10 cartes : garder gagne 1/10 du temps, changer gagne 9/10 ! »
      Quand je choisis la carte cachée n° 4 du gros lot
      Alors le message du gros lot dit « retourne 8 cartes perdantes »
      Et 8 cartes du gros lot sont retournées
      Quand je touche « Je garde ma carte »
      Alors le message du gros lot annonce « Gagné » ou « Perdu », « en gardant »

    Scénario: La simulation du gros lot : changer gagne environ 667 fois sur 1 000
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Compte les cas »
      Quand je touche « Suivant ▶ »
      Alors la simulation des cartes dit « Toujours garder »
      Quand j'écris « 667 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul prévoyait environ 667 (1 000 × 2 ÷ 3). »
      Et la part réussie de la série « Toujours changer » est entre 60 % et 73 %
      Et la part réussie de la série « Toujours garder » est entre 27 % et 40 %

  Règle: Piège n° 3 — les anniversaires : ce sont les paires qui comptent

    Scénario: La courbe ne se montre qu'après mon pari
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Compte les paires »
      Alors l'appli de droite ne dit pas « Nombre de personnes : »
      Quand je choisis la carte « Peu probable (environ 6 %) » de mon hypothèse
      Et je choisis la raison « 23 personnes sur 365 jours : environ 6 % »
      Et je verrouille mon hypothèse
      Alors l'explication de mon hypothèse dit « Le calcul : Une chance sur deux environ. »
      Et l'explication de mon hypothèse dit « Environ 50,7 %. »
      Et la règle rappelée sous ma comparaison dit « il y a 253 paires ! »
      Et l'appli de droite dit « Avec 23 personnes : chance qu'au moins deux aient le même anniversaire ≈ 50,7 % »
      Et le calendrier des anniversaires a 365 jours

    Scénario: 57 personnes suffisent pour dépasser 99 %
      Étant donné le livre de cartes « Les pièges du hasard » ouvert à la page « Essaie et simule »
      Alors la simulation des cartes dit « 23 personnes : au moins un anniversaire en commun »
      Et la simulation des cartes dit « calculé : ≈ 50,73 % »
      Quand j'écris « 200 » et je verrouille à la question « À partir de combien de personnes la chance dépasse-t-elle 99 % ? » avec la raison « Presque autant que de jours dans l'année »
      Alors la réponse à la question « À partir de combien de personnes la chance dépasse-t-elle 99 % ? » dit « Le résultat : 57 personnes. »
      Et la réponse à la question « À partir de combien de personnes la chance dépasse-t-elle 99 % ? » dit « Dès 57 personnes : plus de 99 %. Bien moins que 365 ! »
      Et la réponse à la question « À partir de combien de personnes la chance dépasse-t-elle 99 % ? » dit « Avec 57 personnes, il y a déjà 1 596 paires »
      Et l'appli de droite dit « Avec 57 personnes : chance qu'au moins deux aient le même anniversaire ≈ 99 % »
      Et la simulation des cartes dit « 57 personnes : au moins un anniversaire en commun »
      Quand je touche « Tire des anniversaires au hasard »
      Alors le calendrier colorie 57 anniversaires et le message dit s'il y en a un en commun
