# language: fr
# Rayon Le vivant — « 📇 Les fiches des espèces » (livre « vivant/fiches-especes ») et la fiche d'une espèce
# (livre « vivant/espece », une adresse par espèce : livre.html?l=vivant/espece&id=…).
# Code : rayons/vivant/livres/fiches-especes.js (galerie, familles, recherche sans accents, tris, records),
#        rayons/vivant/livres/espece.js (la fiche : photo créditée, taille comparée, sources de chaque chiffre),
#        rayons/vivant/commun/especes.js, rayons/vivant/commun/dessins.js, rayons/vivant/donnees/especes.json.

@navigateur
Fonctionnalité: Les 57 fiches des espèces, chacune avec sa photo et ses sources
  La galerie montre une carte par être vivant. Je peux choisir une famille, chercher un nom (même sans accents),
  trier. Une fiche raconte l'espèce pas à pas et donne la source de chaque chiffre.

  Règle: La galerie montre toutes les fiches, avec leur photo

    Contexte:
      Étant donné le livre « Les fiches des espèces » ouvert à la page « Une fiche par être vivant »

    Scénario: 57 cartes, 57 photos chargées
      Alors je lis « 57 fiches » dans l'appli
      Et l'appli montre 57 photos, toutes chargées

    Plan du scénario: Les quatre familles de fiches
      Quand je touche le bouton « <famille> » de l'appli
      Alors je lis « <compte> » dans l'appli

      Exemples:
        | famille           | compte    |
        | 🌊 Abysses (23)   | 23 fiches |
        | 🪲 Insectes (16)  | 16 fiches |
        | 🍄 Champignons (11) | 11 fiches |
        | 📏 Repères (7)    | 7 fiches  |

    Scénario: Chercher sans les accents
      Quand j'écris « cetoine » dans la recherche des fiches
      Alors je lis « 2 fiches » dans l'appli
      Et je lis « Cétoine dorée » dans l'appli
      Et je lis « Goliath Goliathus goliatus 🪲 insecte coléoptère (scarabée, cétoine) » dans l'appli

    Scénario: Un mot que personne ne porte
      Quand j'écris « dragon rose » dans la recherche des fiches
      Alors je lis « Aucune fiche ne correspond. Essaie un autre mot ! » dans l'appli

    Scénario: Toucher une carte ouvre la fiche de l'espèce
      Quand j'écris « calmar géant » dans la recherche des fiches
      Et je touche la carte de la fiche « Calmar géant »
      Alors la fiche qui s'ouvre a pour titre « Calmar géant » et pour sous-titre « Architeuthis dux »

  Règle: Les records : mes hypothèses d'abord, le tri ensuite

    Contexte:
      Étant donné le livre « Les fiches des espèces » ouvert à la page « Les records »

    Scénario: Le tri est fermé tant que les deux hypothèses ne sont pas données
      Alors le tri des fiches est fermé
      Et je ne lis pas « Les plus grands d'abord » dans la page de gauche
      Quand à la question « Le plus grand », je choisis la carte « Baleine bleue »
      Alors à la question « Le plus grand », la comparaison dit « Le record : Séquoia à feuilles d'if. »
      Et à la question « Le plus grand », la comparaison dit « Séquoia à feuilles d'if : 116 m. Un arbre bat le plus grand animal »
      Et à la question « Le plus grand », les autres cartes sont grisées
      Et le tri des fiches est fermé
      Quand à la question « Le plus profond », je choisis la carte « Poisson-limace des Mariannes »
      Alors à la question « Le plus profond », la comparaison dit « C'est bien ce qui se passe ! Poisson-limace des Mariannes : jusqu'à 8 076 m. »
      Et le tri des fiches est ouvert
      Quand je touche le bouton « Les plus grands d'abord » de la page de gauche
      Alors la première carte de la galerie est « Séquoia à feuilles d'if »
      Quand je touche le bouton « Les plus profonds d'abord » de la page de gauche
      Alors la première carte de la galerie est « Poisson-limace des Mariannes »

  Règle: Une fiche donne la photo, la taille comparée et la source de chaque chiffre

    Scénario: La fiche du calmar géant
      Étant donné la fiche de l'espèce « Calmar géant » ouverte à la page « Calmar géant »
      Alors je lis « Architeuthis dux » dans l'appli
      Et je lis « Photo : » dans l'appli
      Et je lis « Wikimedia Commons » dans l'appli
      Et je lis « 📏 Taille 13 m — longueur avec les deux longs tentacules (femelle) » dans l'appli
      Et je lis « (source : Wikipédia fr : « Calmar géant ») » dans l'appli
      Et chaque fait étonnant de la fiche est suivi de sa source
      Et toutes les photos visibles de la page sont chargées

    Scénario: Combien de fois plus grand que moi ? L'hypothèse d'abord
      Étant donné la fiche de l'espèce « Calmar géant » ouverte à la page « Grand ou petit ? »
      Alors mon hypothèse rappelle « Sa taille : 13 m. Ta taille : 140 cm »
      Et je ne lis pas « 🧒 toi (140 cm) » dans l'appli
      Quand j'écris « 9,3 » comme hypothèse
      Et je choisis la raison « J'ai divisé la plus grande taille par la plus petite »
      Et je verrouille mon hypothèse
      Alors la règle rappelée sous la comparaison dit « Ta raison était la bonne règle »
      Et je lis « 🧒 toi (140 cm) » dans l'appli
      Et je lis « D'autres repères, dessinés à la même échelle » dans la page de gauche

    # CONSTATS vivant n° 3 : 13 m ÷ 1,40 m ≈ 9,3, mais l'hypothèse 9,3 et le résultat sont affichés « 9 fois ».
    # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : j'écris 9,3, le livre affiche « 9 fois » des deux côtés et répond « Presque pile ! »
      Étant donné la fiche de l'espèce « Calmar géant » ouverte à la page « Grand ou petit ? »
      Quand j'écris « 9,3 » comme hypothèse
      Et je choisis la raison « J'ai divisé la plus grande taille par la plus petite »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 fois. Le résultat : 9 fois. Presque pile ! »

    Scénario: Une hypothèse loin du compte est comparée sans être jugée
      Étant donné la fiche de l'espèce « Calmar géant » ouverte à la page « Grand ou petit ? »
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat est 11 fois plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 1 de moins. »
      Et la règle rappelée sous la comparaison dit « La règle qui aide ici : « J'ai divisé la plus grande taille par la plus petite ». »

    Scénario: Une fiche de champignon commence par la mise en garde
      Étant donné la fiche de l'espèce « Amanite phalloïde » ouverte à la page « Amanite phalloïde »
      Alors je lis « ⚠️ MORTELLE. » dans l'appli
      Et je lis « On ne goûte jamais un champignon cueilli, on ne le touche pas avec la bouche, et on se lave les mains. » dans l'appli
      Et je lis « On ne goûte jamais un champignon cueilli » dans la page de gauche

    Scénario: Une colonie ne se mesure pas avec une règle
      Étant donné la fiche de l'espèce « Armillaire obscure » ouverte à la page « Grand ou petit ? »
      Alors je lis « ne se mesure pas avec une règle : sa colonie s'étend sous la terre sur 9,1 km² » dans la page de gauche

    Scénario: Une adresse de fiche inconnue le dit, sans erreur
      Étant donné une fiche d'espèce ouverte avec un nom que les fiches ne connaissent pas
      Alors je lis « Fiche introuvable » dans la page de gauche
