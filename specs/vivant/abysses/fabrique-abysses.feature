# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « 🛠️ Fabrique ton animal des abysses » (livre « vivant/fabrique-abysses »).
# Code : rayons/vivant/livres/fabrique-abysses.js (la fabrique : six traits à choisir, les cinq étages jugés, les vrais animaux
#        qui ressemblent, les défis avec prédiction du score), rayons/vivant/abysses/fabrique-calculs.js (le juge),
#        rayons/vivant/abysses/donnees/regles-fabrique.json (les règles, chacune appuyée sur des faits sourcés).

Fonctionnalité: Fabrique ton animal des abysses
  Je choisis la couleur, les yeux, les lumières, la bouche, le corps et la taille d'un animal. Un juge dit, pour
  chaque étage de l'océan, s'il y survivrait, et pourquoi. Aux défis, je prédis d'abord son score.

  Règle: Le juge donne des points par étage : 5 points ou plus, c'est « parfait » (moteur, sans navigateur)

    Scénario: Les seuils du juge
      Alors le juge de la fabrique dit « 😀 parfait » à partir de 5 points, « 🙂 ça va » à partir de 2, « 😟 difficile » à partir de 0 et « 💀 ne survit pas » en dessous

    Scénario: Le rouge cache dans la zone du crépuscule
      Quand le juge de la fabrique regarde un animal qui n'a qu'une couleur : rouge
      Alors il lui donne 2 points dans « la zone du crépuscule »
      Et sa raison est « Il reste un peu de lumière, mais plus de rouge : tu parais noir, comme l'eau. Camouflage parfait ! »

    Scénario: On peut fabriquer 720 animaux, et très peu sont parfaits partout
      Alors la fabrique permet 720 animaux différents
      Et 208 sont parfaits dans la zone du crépuscule, 157 dans la zone de minuit, et seulement 38 dans les deux

  @navigateur
  Règle: La fabrique juge l'animal à chaque choix

    Scénario: Rouge, yeux énormes, ventre lumineux : le roi du crépuscule
      Étant donné le livre « Fabrique ton animal des abysses » ouvert à la page « À toi d'inventer »
      Alors je lis « la zone du crépuscule 200 à 1 000 m 💀 ne survit pas (-1 point) » dans l'appli
      Quand je choisis dans la fabrique « rouge » pour « Couleur »
      Alors je lis « la zone du crépuscule 200 à 1 000 m 🙂 ça va (+2 points) » dans l'appli
      Quand je choisis dans la fabrique « énormes » pour « Yeux »
      Et je choisis dans la fabrique « sous le ventre » pour « Lumières »
      Alors je lis « la zone du crépuscule 200 à 1 000 m 😀 parfait (+8 points) » dans l'appli
      Et je lis « les fosses 6 000 à 10 935 m 💀 ne survit pas (-5 points) » dans l'appli
      Et je lis « Poissons-lanternes — 2 points communs sur 3 connus » dans l'appli

    Scénario: « Montre-moi un animal comme la baudroie »
      Étant donné le livre « Fabrique ton animal des abysses » ouvert à la page « Les vrais animaux »
      Quand je touche le bouton « Montre-moi un animal comme la baudroie » de la page de gauche
      Alors je lis « la zone de minuit 1 000 à 4 000 m 😀 parfait » dans l'appli
      Et je lis « Baudroie abyssale (diable noir) — 4 points communs sur 4 connus » dans l'appli
      Et toutes les photos visibles de la page sont chargées

  @navigateur
  Règle: Aux défis, je prédis le score avant de le voir

    Scénario: Le roi du crépuscule : une prédiction juste gagne le défi
      Étant donné le livre « Fabrique ton animal des abysses » ouvert à la page « Défi : le roi du crépuscule »
      Quand je choisis dans la fabrique « rouge » pour « Couleur »
      Et je choisis dans la fabrique « énormes » pour « Yeux »
      Et je choisis dans la fabrique « sous le ventre » pour « Lumières »
      Et j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 8 points. Le résultat : 8 points. Pile la bonne valeur ! »
      Et la comparaison de mon hypothèse dit « Verdict du juge : 😀 parfait. »
      Et la réussite « meso » est notée dans le livre

    Scénario: Un animal qui ne survit pas : le juge dit ce qui lui coûte des points
      Étant donné le livre « Fabrique ton animal des abysses » ouvert à la page « Défi : le roi du crépuscule »
      Quand j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : -1 point. »
      Et la comparaison de mon hypothèse dit « Verdict du juge : 💀 ne survit pas. Ce qui lui coûte des points ici : jaune vif (-1), tout petits (-1), aucune (-1). Change-le, puis fais une nouvelle prédiction. »
      Et la réussite « meso » n'est pas notée dans le livre

    Scénario: Parfait dans deux étages à la fois : possible, mais rare
      Étant donné le livre « Fabrique ton animal des abysses » ouvert à la page « Défi : le monstre de minuit »
      Quand à la question « Un animal parfait dans les deux étages à la fois », je choisis la carte « Non, impossible »
      Et à la question « Un animal parfait dans les deux étages à la fois », je verrouille
      Alors à la question « Un animal parfait dans les deux étages à la fois », la comparaison dit « Ce que trouve le juge : Oui, c'est possible. »
      Et à la question « Un animal parfait dans les deux étages à la fois », la comparaison dit « Le juge a essayé les 720 animaux qu'on peut fabriquer : 38 sont parfaits dans les deux étages. Possible, mais rare : à toi d'en trouver un ! »
