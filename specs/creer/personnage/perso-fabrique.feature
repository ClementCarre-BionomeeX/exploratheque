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
      Étant donné le livre « Fabrique ton personnage » ouvert à la page « Ta fiche personnage »

    Scénario: Pistache, la fiche déjà remplie
      Quand je touche le bouton « Montre-moi une fiche remplie »
      Alors la bulle du livre dit « Voici Pistache, inventée pour ce livre. »
      Et la feuille A4 dit « Nom ou surnom : Pistache »
      Et la feuille A4 dit « Objet fétiche : une boussole qui chante »

    Scénario: Une fiche neuve a une feuille A4 aux lignes vides
      Quand je touche le bouton « ➕ Nouvelle fiche »
      Alors la bulle du livre dit « Une fiche toute neuve ! Commence par son nom. »
      Et la feuille A4 dit « Mon personnage Fiche n° 1 »

  Règle: Ce que j'écris arrive sur la feuille, et reste sur l'appareil

    Contexte:
      Étant donné le livre « Fabrique ton personnage » ouvert à la page « Ta fiche personnage »
      Et je touche le bouton « ➕ Nouvelle fiche »

    Scénario: Le nom et l'âge
      Quand je tourne les pages jusqu'à « Qui est-ce ? »
      Et j'écris « Zéphyr » dans le champ « Nom ou surnom »
      Et je touche l'idée « 100 ans »
      Alors la feuille A4 dit « Nom ou surnom : Zéphyr »
      Et la feuille A4 dit « Âge : 100 ans »
      Quand je recharge la page
      Alors la feuille A4 dit « Nom ou surnom : Zéphyr »

    Scénario: Trois mots de caractère, pas plus
      Quand je tourne les pages jusqu'à « Son caractère »
      Alors je lis « Coche 3 mots (0 sur 3). » dans l'appli
      Quand je coche les mots de caractère « courageux », « drôle », « rêveur » et « têtu »
      Alors je lis « Trois mots suffisent : décoches-en un pour en choisir un autre. » dans l'appli
      Et sur la feuille A4, 3 mots de caractère sont cochés

    Scénario: Envoyer mon personnage dans l'atelier de bande dessinée
      Quand je tourne les pages jusqu'à « Qui est-ce ? »
      Et j'écris « Zéphyr » dans le champ « Nom ou surnom »
      Et je tourne les pages jusqu'à « Imprimer et mettre en BD »
      Et je touche le bouton « 🎨 L'envoyer dans l'atelier BD »
      Alors l'atelier de bande dessinée s'ouvre sur une BD où « Zéphyr » se présente dans une bulle
