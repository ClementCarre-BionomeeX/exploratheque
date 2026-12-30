# language: fr
# La page « Crédits et licences ».
# Code : credits.html (le texte, et les deux listes construites par son petit script : crédits des photos,
#        sources des chiffres), index.html (le lien du pied de page).

@navigateur
Fonctionnalité: Crédits et licences
  Le site est libre : la page dit sous quelles licences sont le code, les textes, les dessins et les photos,
  et où trouver l'auteur de chaque photo et la source de chaque chiffre.

  Contexte:
    Étant donné la page des crédits ouverte

  Règle: La page dit les licences et d'où vient chaque chose

    Scénario: Les licences du site
      Alors la page des crédits dit « L'Exploratheque est un site libre : tu peux le copier, l'étudier, le modifier et le partager, en respectant les licences ci-dessous. »
      Et la page des crédits dit « GNU LGPL version 3 ou plus récente (LGPL-3.0-or-later) »
      Et la page des crédits dit « Creative Commons Attribution – Partage dans les mêmes conditions 4.0 (CC BY-SA 4.0) »
      Et la page des crédits dit « Les photos viennent de Wikimedia Commons et gardent leur propre licence »
      Et rien n'est parti vers Internet

    Scénario: Ce qui vient d'ailleurs est cité avec sa licence
      Alors la page des crédits dit « Blockly (les blocs des ateliers), par Google et ses contributeurs — licence Apache-2.0 »
      Et la page des crédits dit « Polices Baloo 2, Nunito et Grandstander — licence SIL Open Font License 1.1 »
      Et la page des crédits dit « L'Atelier de chimie (gros livre du rayon Atomes) — même licence (LGPL-3.0 et CC BY-SA 4.0) »

    Scénario: Une liste de crédits des photos, rayon par rayon
      Alors la liste « Les photos » de la page des crédits a une ligne par rayon qui a des photos, dont « Probabilités : la forme des dés »
      Et chaque ligne de cette liste pointe vers un fichier qui existe dans le dépôt

    Scénario: Une liste de sources des chiffres, rayon par rayon
      Alors la liste « Les sources des chiffres et des faits » de la page des crédits a une ligne par rayon qui a des sources, dont « Créer : droit d'auteur et licences »
      Et chaque ligne de cette liste pointe vers un fichier qui existe dans le dépôt

    Scénario: Retour à la bibliothèque
      Quand je touche le lien « 📚 Retour à la bibliothèque » de la page
      Alors je suis sur la page « index.html »
