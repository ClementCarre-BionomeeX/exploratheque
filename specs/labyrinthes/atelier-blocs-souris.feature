# language: fr
# Rayon Labyrinthes — l'atelier à blocs, chapitre « La souris » (livre.html?l=labyrinthes/atelier-blocs) : les trois défis.
# Code : rayons/labyrinthes/livres/atelier-blocs.js (hypotheseDefi, verifierSouris, essayerSouris, ESSAIS_PARFAITS, ESSAIS_TRESSES,
#        ESSAIS_COURTS, DEFI_COURT), rayons/labyrinthes/blocs/programmes/souris.js (les méthodes de la souris en blocs),
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-blocs.mjs, labyrinthes-commun.mjs, ateliers.mjs, commun-hypothese.mjs.
# Le reste de l'atelier à blocs (fabriquer un labyrinthe, les défis 1 à 3) est dans specs/ateliers/labyrinthes-blocs.feature.

@navigateur
Fonctionnalité: Atelier à blocs — les défis de la souris
  La souris cherche le fromage avec mon programme. Un défi se vérifie en verrouillant une prédiction :
  « sur combien de labyrinthes ma souris va-t-elle réussir ? », puis le livre essaie pour de bon.

  Règle: Défi souris 1 — 5 blocs au plus, sans la carte vue d'en haut, sur 8 labyrinthes parfaits

    Scénario: La main droite en 5 blocs sort des 8 labyrinthes parfaits
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi souris 1 : 5 blocs au plus »
      Alors mon hypothèse demande « Je vais essayer ton programme sur 8 labyrinthes. »
      Quand la méthode de la souris « ✋ La main droite en 5 blocs » est chargée dans l'atelier à blocs
      Et j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Bravo ! Avec seulement 5 blocs, ta souris sort des 8 labyrinthes parfaits que j'ai essayés. »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 8 labyrinthes. Le résultat : 8 labyrinthes. »
      Et le défi de la page « Défi souris 1 : 5 blocs au plus » est noté réussi dans le livre

    Scénario: Un programme trop long ne laisse pas verrouiller le pari
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi souris 1 : 5 blocs au plus »
      Quand la méthode de la souris « 🧭 Pledge : le compteur de virages » est chargée dans l'atelier à blocs
      Et j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « (sans compter 🏁). Il en faut 5 au plus. »
      Et mon hypothèse attend toujours d'être verrouillée
      Et le défi de la page « Défi souris 1 : 5 blocs au plus » n'est pas noté réussi dans le livre

    Scénario: La carte vue d'en haut est interdite dans ce défi
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi souris 1 : 5 blocs au plus »
      Quand la méthode de la souris « 🗺️ A* : la vue d'en haut » est chargée dans l'atelier à blocs
      Et j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Dans ce défi, la souris est dans le labyrinthe : elle n'a pas la carte ! »
      Et mon hypothèse attend toujours d'être verrouillée

  Règle: Défi souris 2 — sortir de 8 labyrinthes tressés, où la main sur le mur tourne autour des îles

    Scénario: La main droite sur le mur échoue : le livre montre le labyrinthe où la souris s'est arrêtée
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi souris 2 : le labyrinthe tressé »
      Quand la méthode de la souris « ✋ La main droite sur le mur » est chargée dans l'atelier à blocs
      Et j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Pas encore ! J'ai essayé ton programme sur 8 labyrinthes tressés. »
      Et le défi de la page « Défi souris 2 : le labyrinthe tressé » n'est pas noté réussi dans le livre

    Scénario: Pledge, avec son compteur de virages, sort des 8 labyrinthes tressés
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi souris 2 : le labyrinthe tressé »
      Quand la méthode de la souris « 🧭 Pledge : le compteur de virages » est chargée dans l'atelier à blocs
      Et j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Bravo ! Ta souris sort des 8 labyrinthes tressés, même ceux où la main sur le mur tourne autour d'une île. »
      Et le défi de la page « Défi souris 2 : le labyrinthe tressé » est noté réussi dans le livre

  Règle: Défi souris 3 — pas un pas de trop, sur 12 labyrinthes : il faut la carte vue d'en haut

    Scénario: Trémaux sort, mais avec des pas de trop
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi souris 3 : pas un pas de trop »
      Quand la méthode de la souris « ✏️ Trémaux : la craie » est chargée dans l'atelier à blocs
      Et j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Presque ! Sur ce labyrinthe »
      Et la bulle du livre dit « pas de trop. »
      Et le défi de la page « Défi souris 3 : pas un pas de trop » n'est pas noté réussi dans le livre

    Scénario: A*, avec la carte, prend toujours le plus court chemin
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi souris 3 : pas un pas de trop »
      Quand la méthode de la souris « 🗺️ A* : la vue d'en haut » est chargée dans l'atelier à blocs
      Et j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Bravo ! Sur les 12 labyrinthes, ta souris prend toujours le plus court chemin : pas un pas de trop. »
      Et le défi de la page « Défi souris 3 : pas un pas de trop » est noté réussi dans le livre
