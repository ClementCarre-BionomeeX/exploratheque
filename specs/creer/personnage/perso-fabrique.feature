# language: fr
# Rayon « Créer et raconter », planche « 🧑‍🎨 Créer un personnage » — gros livre « Fabrique ton personnage ».
# Code : rayons/creer/livres/perso-fabrique.js (les sept onglets de la fiche, la feuille A4, l'envoi dans l'atelier BD),
#        rayons/creer/personnage/feuille.js (la feuille à imprimer), rayons/creer/histoire/commun.js (les fiches gardées).

@navigateur
Fonctionnalité: Fabrique ton personnage — la fiche complète, sur une feuille A4
  Sept onglets à remplir (qui est-ce, son allure, son caractère, au fond de lui, amis et rival, l'aventure, son dessin).
  La feuille A4 se remplit en même temps, prête à imprimer, et le personnage peut entrer dans une BD.

  Règle: La fiche d'exemple et la fiche neuve

    Contexte:
      Étant donné le livre du rayon Créer « Fabrique ton personnage » ouvert à la page « Ta fiche personnage »

    Scénario: Pistache, la fiche déjà remplie
      Quand je touche « Montre-moi une fiche remplie »
      Alors la bulle dit « Voici Pistache, inventée pour ce livre. »
      Et la feuille A4 dit « Nom ou surnom : Pistache »
      Et la feuille A4 dit « Objet fétiche : une boussole qui chante »

    Scénario: Une fiche neuve a une feuille A4 aux lignes vides
      Quand je touche « ➕ Nouvelle fiche »
      Alors la bulle dit « Une fiche toute neuve ! Commence par son nom. »
      Et la feuille A4 dit « Mon personnage Fiche n° 1 »

  Règle: Ce que j'écris arrive sur la feuille, et reste sur l'appareil

    Contexte:
      Étant donné le livre du rayon Créer « Fabrique ton personnage » ouvert à la page « Ta fiche personnage »
      Et je touche « ➕ Nouvelle fiche »

    Scénario: Le nom et l'âge
      Quand je vais à la page « Qui est-ce ? » du livre
      Et j'écris « Zéphyr » dans le champ « Nom ou surnom »
      Et je touche l'idée « 100 ans »
      Alors la feuille A4 dit « Nom ou surnom : Zéphyr »
      Et la feuille A4 dit « Âge : 100 ans »
      Quand je recharge la page
      Alors la feuille A4 dit « Nom ou surnom : Zéphyr »

    Scénario: Trois mots de caractère, pas plus
      Quand je vais à la page « Son caractère » du livre
      Alors dans l'appli, je lis « Coche 3 mots (0 sur 3). »
      Quand je coche les mots de caractère « courageux », « drôle », « rêveur » et « têtu »
      Alors dans l'appli, je lis « Trois mots suffisent : décoches-en un pour en choisir un autre. »
      Et sur la feuille A4, 3 mots de caractère sont cochés

    Scénario: Envoyer mon personnage dans l'atelier de bande dessinée
      Quand je vais à la page « Qui est-ce ? » du livre
      Et j'écris « Zéphyr » dans le champ « Nom ou surnom »
      Et je vais à la page « Imprimer et mettre en BD » du livre
      Et je touche « 🎨 L'envoyer dans l'atelier BD »
      Alors l'atelier de bande dessinée s'ouvre sur une BD où « Zéphyr » se présente dans une bulle
