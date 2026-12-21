# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — « Ni plante ni animal » (livre « vivant/ni-plante-ni-animal »).
# Code : rayons/vivant/livres/ni-plante-ni-animal.js (le tableau des caractères à remplir, la digestion dehors, l'arbre des cousins).

@navigateur
Fonctionnalité: Ni plante ni animal : où ranger les champignons ?
  Longtemps rangés avec les plantes, les champignons sont en fait plus proches cousins des animaux.
  Je remplis leur colonne dans un tableau de caractères, une seule vérification, puis je compare.

  Règle: Le tableau : je remplis la colonne 🍄, puis je vérifie une seule fois

    Scénario: Tant que la colonne n'est pas remplie, pas de vérification
      Étant donné le livre du vivant « Ni plante ni animal » ouvert à la page « Trois grandes différences »
      Alors je lis dans l'appli du livre : « Plante, champignon ou animal ? Remplis la colonne 🍄 »
      Et dans l'appli, le bouton « 🔒 Je vérifie ma colonne » est grisé
      Et je lis dans l'appli du livre : « « — » : nos sources ne le disent pas pour ce groupe. »

    Scénario: Une case fausse : l'appli la corrige et dit ce qu'elle apprend
      Étant donné le livre du vivant « Ni plante ni animal » ouvert à la page « Trois grandes différences »
      Quand dans la colonne 🍄 Champignon, je réponds « non » pour « Fabrique son sucre avec la lumière »
      Et dans la colonne 🍄 Champignon, je réponds « oui » pour « Mange d'autres êtres vivants »
      Et dans la colonne 🍄 Champignon, je réponds « oui » pour « De la cellulose dans ses parois »
      Et dans la colonne 🍄 Champignon, je réponds « oui » pour « De la chitine »
      Et dans la colonne 🍄 Champignon, je réponds « oui » pour « Garde ses réserves en glycogène »
      Alors je lis dans l'appli du livre : « Toute la colonne est remplie : relis-la, puis vérifie (une seule fois). »
      Quand je touche dans l'appli le bouton « 🔒 Je vérifie ma colonne »
      Alors je lis dans l'appli du livre : « Ta colonne 🍄, vérifiée »
      Et je lis dans l'appli du livre : « 4 / 5 comme les scientifiques pareil que la plante : 0 pareil que l'animal : 4 »
      Et je lis dans l'appli du livre : « 💡 « De la cellulose dans ses parois » : non pour le champignon. Ces cases-là sont celles qui le séparent des plantes. »

    Scénario: La colonne des scientifiques : quatre points communs avec l'animal, aucun avec la plante
      Étant donné le livre du vivant « Ni plante ni animal » ouvert à la page « Trois grandes différences »
      Quand dans la colonne 🍄 Champignon, je réponds « non » pour « Fabrique son sucre avec la lumière »
      Et dans la colonne 🍄 Champignon, je réponds « oui » pour « Mange d'autres êtres vivants »
      Et dans la colonne 🍄 Champignon, je réponds « non » pour « De la cellulose dans ses parois »
      Et dans la colonne 🍄 Champignon, je réponds « oui » pour « De la chitine »
      Et dans la colonne 🍄 Champignon, je réponds « oui » pour « Garde ses réserves en glycogène »
      Et je touche dans l'appli le bouton « 🔒 Je vérifie ma colonne »
      Alors je lis dans l'appli du livre : « 5 / 5 comme les scientifiques pareil que la plante : 0 pareil que l'animal : 4 »

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Les champignons sont cousins des animaux
      Étant donné le livre du vivant « Ni plante ni animal » ouvert à la page « Où ranger les champignons ? »
      Quand je choisis la carte « À côté des plantes » de mon hypothèse
      Et je choisis la raison « Il ne bouge pas et pousse dans le sol, comme une plante »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : À côté des plantes. Ce qui se passe : À côté des animaux. »
      Et la comparaison de mon hypothèse dit « Les scientifiques les rangent avec les animaux dans un même groupe : les opisthocontes (page suivante). »
      Et la règle rappelée après mon hypothèse est « C'est ce qu'on croyait autrefois… mais les points communs « cachés » (chitine, pas de photosynthèse, glycogène) et l'ADN disent autre chose. »

  Règle: Les schémas

    Scénario: Digérer dehors
      Étant donné le livre du vivant « Ni plante ni animal » ouvert à la page « Digérer… dehors ! »
      Quand je touche le bouton de la page de gauche « Montre-moi »
      Alors je lis dans l'appli du livre : « Digérer dehors (schéma) »
      Et je lis dans l'appli du livre : « ● enzymes envoyées dehors● nourriture dissoute, absorbée »

    Scénario: L'arbre des cousins renvoie à l'arbre du vivant
      Étant donné le livre du vivant « Ni plante ni animal » ouvert à la page « Les opisthocontes »
      Alors je lis dans l'appli du livre : « schéma de parenté (le temps va de bas en haut) »
      Et je lis dans l'appli du livre : « 📖 Pour voir tout l'arbre du vivant : L'arbre du vivant. »
