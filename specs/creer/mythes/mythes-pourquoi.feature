# language: fr
# Rayon « Créer et raconter », planche « 📜 Mythes, légendes et genres » — livre « Pourquoi les mythes ? ».
# Code : rayons/creer/livres/mythes-pourquoi.js (les mythes qui expliquent, la Grande Ourse, les leçons,
#        le téléphone arabe d'une légende, « invente ton mythe » → BD).

@navigateur
Fonctionnalité: Pourquoi les mythes ? — expliquer, transmettre, transformer
  Les mythes expliquaient le tonnerre ou les saisons, donnaient des leçons, et les légendes changeaient
  à chaque fois qu'on les racontait. À la fin, l'enfant invente son propre mythe.

  Règle: Expliquer le monde et donner des leçons

    Scénario: Pourquoi y a-t-il des saisons ?
      Étant donné le livre « Pourquoi les mythes ? » ouvert à la page « Pour expliquer le monde »
      Quand je touche la carte « Les saisons » de l'appli
      Alors je lis « 🍂 Pourquoi y a-t-il des saisons ? Les Grecs racontaient le mythe de Perséphone » dans l'appli

    Scénario: Les sept étoiles de la Grande Ourse
      Étant donné le livre « Pourquoi les mythes ? » ouvert à la page « Des histoires dans le ciel »
      Alors je lis « Dubhe Merak Phecda Megrez Alioth Mizar Alkaid » dans l'appli
      Quand je touche le bouton « 🐻 Montrer l'ourse »
      Alors je lis « ✨ Cacher l'ourse » dans l'appli

    Scénario: Une leçon se discute : Arachné
      Étant donné le livre « Pourquoi les mythes ? » ouvert à la page « Des leçons dans les histoires »
      Quand je touche la carte « Arachné » de l'appli
      Alors je lis « Une leçon possible : attention à l'orgueil… » dans l'appli
      Et je lis « certains lecteurs d'aujourd'hui trouvent qu'Arachné avait le droit d'être fière de son talent. Et toi ? » dans l'appli

  Règle: Une légende change chaque fois qu'on la raconte

    Scénario: Du gros poisson au dragon à six pattes, en six personnes
      Étant donné le livre « Pourquoi les mythes ? » ouvert à la page « Une légende, ça change »
      Alors je lis « 👂 Ce qui s'est passé Hier, un pêcheur a vu un gros poisson dans le fleuve. » dans l'appli
      Quand je touche le bouton « 🗣️ Raconter à la personne suivante »
      Alors je lis « 🗣️ Personne 1 Hier, un pêcheur a vu un énorme poisson dans le fleuve. » dans l'appli
      Et la page de gauche cache encore « tu vois comment un petit fait peut devenir un dragon »
      Quand je touche encore 5 fois « 🗣️ Raconter à la personne suivante »
      Alors je lis « 🗣️ Personne 6 On raconte qu'autrefois, un dragon à six pattes vivait dans le fleuve » dans l'appli
      Et le bouton « 🗣️ Raconter à la personne suivante » ne peut plus être touché
      Et je lis « tu vois comment un petit fait peut devenir un dragon » dans la page de gauche

  Règle: Inventer son mythe

    Scénario: Chaque question a son début et sa fin tout prêts
      Étant donné le livre « Pourquoi les mythes ? » ouvert à la page « Invente ton mythe »
      Alors je lis « Il y a très, très longtemps, la lune était toujours pleine et ronde. » dans l'appli
      Et je lis « C'est pourquoi, depuis ce jour, la lune change de forme chaque nuit. » dans l'appli
      Quand je touche le bouton « Pourquoi la mer est-elle salée ? »
      Alors je lis « C'est pourquoi, depuis ce jour, la mer est salée. » dans l'appli
