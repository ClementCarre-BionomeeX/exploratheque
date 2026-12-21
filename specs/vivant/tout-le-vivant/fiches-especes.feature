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
      Étant donné le livre du vivant « Les fiches des espèces » ouvert à la page « Une fiche par être vivant »

    Scénario: 57 cartes, 57 photos chargées
      Alors je lis dans l'appli du livre : « 57 fiches »
      Et l'appli montre 57 photos, toutes chargées

    Plan du scénario: Les quatre familles de fiches
      Quand je touche dans l'appli le bouton « <famille> »
      Alors je lis dans l'appli du livre : « <compte> »

      Exemples:
        | famille           | compte    |
        | 🌊 Abysses (23)   | 23 fiches |
        | 🪲 Insectes (16)  | 16 fiches |
        | 🍄 Champignons (11) | 11 fiches |
        | 📏 Repères (7)    | 7 fiches  |

    Scénario: Chercher sans les accents
      Quand j'écris « cetoine » dans la recherche des fiches
      Alors je lis dans l'appli du livre : « 2 fiches »
      Et je lis dans l'appli du livre : « Cétoine dorée »
      Et je lis dans l'appli du livre : « Goliath Goliathus goliatus 🪲 insecte coléoptère (scarabée, cétoine) »

    Scénario: Un mot que personne ne porte
      Quand j'écris « dragon rose » dans la recherche des fiches
      Alors je lis dans l'appli du livre : « Aucune fiche ne correspond. Essaie un autre mot ! »

    Scénario: Toucher une carte ouvre la fiche de l'espèce
      Quand j'écris « calmar géant » dans la recherche des fiches
      Et je touche la carte de la fiche « Calmar géant »
      Alors la fiche qui s'ouvre a pour titre « Calmar géant » et pour sous-titre « Architeuthis dux »

  Règle: Les records : mes hypothèses d'abord, le tri ensuite

    Contexte:
      Étant donné le livre du vivant « Les fiches des espèces » ouvert à la page « Les records »

    Scénario: Le tri est fermé tant que les deux hypothèses ne sont pas données
      Alors le tri des fiches est fermé
      Et la page de gauche du livre cache encore : « Les plus grands d'abord »
      Quand pour « Le plus grand », je choisis « Baleine bleue »
      Alors pour « Le plus grand », la comparaison me dit « Le record : Séquoia à feuilles d'if. »
      Et pour « Le plus grand », la comparaison me dit « Séquoia à feuilles d'if : 116 m. Un arbre bat le plus grand animal »
      Et pour « Le plus grand », les autres cartes sont grisées
      Et le tri des fiches est fermé
      Quand pour « Le plus profond », je choisis « Poisson-limace des Mariannes »
      Alors pour « Le plus profond », la comparaison me dit « C'est bien ce qui se passe ! Poisson-limace des Mariannes : jusqu'à 8 076 m. »
      Et le tri des fiches est ouvert
      Quand je touche le bouton de la page de gauche « Les plus grands d'abord »
      Alors la première carte de la galerie est « Séquoia à feuilles d'if »
      Quand je touche le bouton de la page de gauche « Les plus profonds d'abord »
      Alors la première carte de la galerie est « Poisson-limace des Mariannes »

  Règle: Une fiche donne la photo, la taille comparée et la source de chaque chiffre

    Scénario: La fiche du calmar géant
      Étant donné la fiche de l'espèce « Calmar géant » ouverte à la page « Calmar géant »
      Alors je lis dans l'appli du livre : « Architeuthis dux »
      Et je lis dans l'appli du livre : « Photo : »
      Et je lis dans l'appli du livre : « Wikimedia Commons »
      Et je lis dans l'appli du livre : « 📏 Taille 13 m — longueur avec les deux longs tentacules (femelle) »
      Et je lis dans l'appli du livre : « (source : Wikipédia fr : « Calmar géant ») »
      Et chaque fait étonnant de la fiche est suivi de sa source
      Et toutes les photos visibles de la page sont chargées

    Scénario: Combien de fois plus grand que moi ? L'hypothèse d'abord
      Étant donné la fiche de l'espèce « Calmar géant » ouverte à la page « Grand ou petit ? »
      Alors le rappel « Ce qu'on sait » de mon hypothèse dit « Sa taille : 13 m. Ta taille : 140 cm »
      Et l'appli du livre ne montre pas : « 🧒 toi (140 cm) »
      Quand j'écris « 9,3 » comme hypothèse
      Et je choisis la raison « J'ai divisé la plus grande taille par la plus petite »
      Et je verrouille mon hypothèse
      # Constat n° 1 (CONSTATS.md) : le calcul garde un chiffre après la virgule (13 ÷ 1,4 ≈ 9,3) mais l'affichage l'arrondit à « 9 fois ».
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 fois. Le résultat : 9 fois. Presque pile ! »
      Et la règle rappelée après mon hypothèse est « Ta raison était la bonne règle »
      Et je lis dans l'appli du livre : « 🧒 toi (140 cm) »
      Et je lis dans la page de gauche du livre : « D'autres repères, dessinés à la même échelle »

    Scénario: Une hypothèse loin du compte est comparée sans être jugée
      Étant donné la fiche de l'espèce « Calmar géant » ouverte à la page « Grand ou petit ? »
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat est 11 fois plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 1 de moins. »
      Et la règle rappelée après mon hypothèse est « La règle qui aide ici : « J'ai divisé la plus grande taille par la plus petite ». »

    Scénario: Une fiche de champignon commence par la mise en garde
      Étant donné la fiche de l'espèce « Amanite phalloïde » ouverte à la page « Amanite phalloïde »
      Alors je lis dans l'appli du livre : « ⚠️ MORTELLE. »
      Et je lis dans l'appli du livre : « On ne goûte jamais un champignon cueilli, on ne le touche pas avec la bouche, et on se lave les mains. »
      Et je lis dans la page de gauche du livre : « On ne goûte jamais un champignon cueilli »

    Scénario: Une colonie ne se mesure pas avec une règle
      Étant donné la fiche de l'espèce « Armillaire obscure » ouverte à la page « Grand ou petit ? »
      Alors je lis dans la page de gauche du livre : « ne se mesure pas avec une règle : sa colonie s'étend sous la terre sur 9,1 km² »

    Scénario: Une adresse de fiche inconnue le dit, sans erreur
      Étant donné une fiche d'espèce ouverte avec un nom que les fiches ne connaissent pas
      Alors je lis dans la page de gauche du livre : « Fiche introuvable »
