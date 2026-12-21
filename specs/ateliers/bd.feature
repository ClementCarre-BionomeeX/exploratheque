# language: fr
# Rayon « Créer et raconter » — l'atelier de bande dessinée (livre « creer/atelier-bd »).
# Code : rayons/creer/bd/atelier.js (l'atelier), format.js (le format d'une BD : pages A4, cases, éléments),
#        stockage.js (la sauvegarde), export.js (PNG, impression).

@navigateur
Fonctionnalité: L'atelier de bande dessinée
  Sur une feuille A4, l'enfant choisit un modèle de cases, dessine, pose des personnages, des décors et des bulles.
  Tout est gardé sur l'appareil, et chaque page s'exporte en image ou s'imprime.

  Contexte:
    Étant donné l'atelier de bande dessinée ouvert
    Et une nouvelle BD est créée avec le modèle à 4 cases

  Scénario: Une nouvelle BD commence avec ses cases vides
    Alors la page a 4 cases et aucun élément

  Scénario: Dessiner au crayon fait un trait, et Annuler / Refaire le reprennent
    Quand je choisis l'outil « crayon »
    Et je dessine une vague sur la feuille
    Alors la page a 1 trait de plus de 5 points
    Quand je touche le bouton « ↶Annuler »
    Alors la page n'a aucun élément
    Quand je touche le bouton « ↷Refaire »
    Alors la page a 1 trait de plus de 5 points

  Scénario: La règle fait un trait droit, de deux points
    Quand je choisis l'outil « regle »
    Et je trace un trait sur la feuille
    Alors le dernier trait est droit, avec 2 points

  Scénario: Le titre et le dessin sont gardés après rechargement
    Quand je choisis l'outil « crayon »
    Et je dessine une vague sur la feuille
    Et j'écris le titre « Le château mystérieux »
    Et j'attends l'enregistrement automatique de la BD
    Et je recharge la page
    Alors la BD a le même identifiant et les mêmes éléments qu'avant
    Et le titre est « Le château mystérieux »

  Scénario: Cacher le calque des bulles
    Quand je choisis l'outil « calques »
    Et je touche l'œil du calque « bulles »
    Alors le calque des bulles est caché
