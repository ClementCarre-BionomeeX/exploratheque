# language: fr
# Le catalogue de la bibliothèque (moteur, sans navigateur) : tous les rayons, et les « gros livres » à part.
# Code : rayons/catalogue.js et rayons/<rayon>/catalogue.js, rayons/<rayon>/livres/<id>.js,
#        gros-livres/atelier-chimie/index.html (une appli entière en un seul fichier).

Fonctionnalité: Le catalogue de la bibliothèque
  Chaque livre de l'étagère vient d'un catalogue. Un livre rangé doit exister pour de vrai.

  Règle: Un livre rangé sur l'étagère existe pour de vrai (sans navigateur)

    # (Les totaux « 10 rayons et 201 livres » sont voulus : ajouter un livre oblige à repasser ici. Ils changent à chaque
    #  nouveau livre : c'est normal, et ce n'est pas un défaut du site.)
    Scénario: Tous les livres rangés existent, une seule fois
      Étant donné le catalogue de la bibliothèque
      Alors le catalogue compte 10 rayons et 201 livres
      Et aucun livre n'est rangé deux fois
      Et chaque livre de l'étagère a un titre, et son fichier existe dans le rayon

    Scénario: Le rayon « Créer et raconter »
      Étant donné le catalogue de la bibliothèque
      Alors le rayon « Créer et raconter » compte 33 livres sur 7 planches

    Scénario: Six « gros livres » s'ouvrent à part : l'Atelier de chimie, le téléphone dessiné, le cadavre exquis (sur un appareil et à plusieurs téléphones) et les livres dont tu es le héros
      Étant donné le catalogue de la bibliothèque
      Alors les seuls livres qui s'ouvrent ailleurs que dans la double page sont : L'atelier de chimie (gros-livres/atelier-chimie/) ; Le téléphone dessiné (gros-livres/telephone-dessine/) ; Le cadavre exquis (gros-livres/cadavre-exquis/) ; Le téléphone dessiné à plusieurs téléphones (https://telephone-dessine.telephone-dessine-en-ligne.workers.dev) ; Le cadavre exquis à plusieurs téléphones (https://cadavre-exquis.telephone-dessine-en-ligne.workers.dev) ; Les livres dont tu es le héros (https://clementcarre-bionomeex.github.io/livre-hero/)

    Scénario: Les liens de l'Atelier de chimie marchent partout, pas seulement sur le site en ligne
      Alors aucun lien de la page « gros-livres/atelier-chimie/index.html » ne part de la racine du serveur
      Et la page « gros-livres/atelier-chimie/index.html » a un lien vers « ../../livre.html?l=atomes/atome#p10 »
