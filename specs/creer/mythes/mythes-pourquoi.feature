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
      Étant donné le livre du rayon Créer « Pourquoi les mythes ? » ouvert à la page « Pour expliquer le monde »
      Quand je touche la carte « Les saisons » de l'appli
      Alors dans l'appli, je lis « 🍂 Pourquoi y a-t-il des saisons ? Les Grecs racontaient le mythe de Perséphone »

    Scénario: Les sept étoiles de la Grande Ourse
      Étant donné le livre du rayon Créer « Pourquoi les mythes ? » ouvert à la page « Des histoires dans le ciel »
      Alors dans l'appli, je lis « Dubhe Merak Phecda Megrez Alioth Mizar Alkaid »
      Quand je touche « 🐻 Montrer l'ourse »
      Alors dans l'appli, je lis « ✨ Cacher l'ourse »

    Scénario: Une leçon se discute : Arachné
      Étant donné le livre du rayon Créer « Pourquoi les mythes ? » ouvert à la page « Des leçons dans les histoires »
      Quand je touche la carte « Arachné » de l'appli
      Alors dans l'appli, je lis « Une leçon possible : attention à l'orgueil… »
      Et dans l'appli, je lis « certains lecteurs d'aujourd'hui trouvent qu'Arachné avait le droit d'être fière de son talent. Et toi ? »

  Règle: Une légende change chaque fois qu'on la raconte

    Scénario: Du gros poisson au dragon à six pattes, en six personnes
      Étant donné le livre du rayon Créer « Pourquoi les mythes ? » ouvert à la page « Une légende, ça change »
      Alors dans l'appli, je lis « 👂 Ce qui s'est passé Hier, un pêcheur a vu un gros poisson dans le fleuve. »
      Quand je touche « 🗣️ Raconter à la personne suivante »
      Alors dans l'appli, je lis « 🗣️ Personne 1 Hier, un pêcheur a vu un énorme poisson dans le fleuve. »
      Et le texte ne montre pas encore « tu vois comment un petit fait peut devenir un dragon »
      Quand je touche encore 5 fois « 🗣️ Raconter à la personne suivante »
      Alors dans l'appli, je lis « 🗣️ Personne 6 On raconte qu'autrefois, un dragon à six pattes vivait dans le fleuve »
      Et le bouton « 🗣️ Raconter à la personne suivante » ne peut plus être touché
      Et dans le texte, je lis « tu vois comment un petit fait peut devenir un dragon »

  Règle: Inventer son mythe

    Scénario: Chaque question a son début et sa fin tout prêts
      Étant donné le livre du rayon Créer « Pourquoi les mythes ? » ouvert à la page « Invente ton mythe »
      Alors dans l'appli, je lis « Il y a très, très longtemps, la lune était toujours pleine et ronde. »
      Et dans l'appli, je lis « C'est pourquoi, depuis ce jour, la lune change de forme chaque nuit. »
      Quand je touche « Pourquoi la mer est-elle salée ? »
      Alors dans l'appli, je lis « C'est pourquoi, depuis ce jour, la mer est salée. »
