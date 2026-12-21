# language: fr
# Rayon Le vivant — les règles du site appliquées aux données communes du rayon.
# Code : rayons/vivant/donnees/especes.json (les 57 fiches : faits sourcés, photo, auteur, licence), rayons/vivant/donnees/construire.mjs
#        (qui les fabrique), rayons/vivant/livres/espece.js (la fiche à l'écran). Les règles propres aux champignons (bandeau de
#        sécurité, jamais de jeu « comestible ou mortel ») sont dans champignons/regle-d-or.feature et securite-champignons.feature ;
#        les photos des insectes dans insectes/*.feature.

Fonctionnalité: Les règles du rayon « Le vivant » : une photo pour chaque animal nommé, des sources citées
  Chaque espèce qui a sa fiche montre une vraie photo, libre de droits et créditée, et chaque fait dit d'où il vient.

  Règle: Une photo libre et créditée pour chaque espèce

    Scénario: Les 57 espèces ont toutes leur photo, son auteur, sa licence libre et son adresse d'origine
      Alors les fiches du vivant comptent 57 espèces
      Et chaque espèce des fiches a une photo présente dans le site, avec son auteur
      Et chaque photo d'espèce a une licence libre et l'adresse de sa page d'origine

  Règle: Des sources citées pour chaque fait

    Scénario: Chaque fait d'une fiche cite sa source
      Alors les fiches donnent en tout 237 faits, et chacun cite sa source : un nom et une adresse

    # Défaut constaté (CONSTATS.md n° 7) : la fiche du Scarabée doré n'a qu'une photo, aucun fait.
    @bug
    Scénario: Une fiche est vide de faits
      Alors une seule fiche n'a aucun fait à lire : « Scarabée doré »
