# language: fr
# Rayon Faire de la science, planche « 🔄 Changer d'avis » — « Comment être sûr ? » (livre « science/etre-sur »).
# Code : rayons/science/livres/etre-sur.js (les 8 pages : preuve ou avis, refaire l'expérience, l'éclipse de 1919, les relecteurs,
#        « je ne sais pas encore », sûr à combien, le détecteur d'arguments), rayons/science/histoire/histoire.js (cartes à trier, questions).

Fonctionnalité: Comment être sûr ? Preuves, avis, et degrés de confiance
  Quand quelqu'un me dit « c'est vrai », comment savoir si je peux le croire ? Je trie des preuves et des avis, je refais
  une expérience, je relis un article comme un vrai relecteur, et je range de bons et de mauvais arguments.

  @navigateur
  Règle: Une preuve se vérifie ; un avis, non

    Scénario: Je range une preuve dans le bon bac
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Une preuve ou un avis ? »
      Quand je touche le bouton « « J'ai pesé les deux sacs : le rouge est plus lourd. » » de l'appli
      Alors je lis « 👉 Maintenant, touche le bac où tu la ranges. » dans l'appli
      Quand je touche le bouton « 🔎 Une preuve (on peut vérifier) » de l'appli
      Alors je lis « ✓ « J'ai pesé les deux sacs : le rouge est plus lourd. » » dans l'appli

    Scénario: Refaire l'expérience en grand : un sixième de 600, c'est 100
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Refais l'expérience ! »
      Quand j'écris « 250 » comme hypothèse
      Et je choisis la raison « Comme le labo 1 : 5 sur 12, en plus grand »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 103 six. Il y a 147 six d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « Un sixième de 600, c'est 100 : le grand labo tombe tout près. »
      Et la règle rappelée sous la comparaison dit « Un sixième de 600 »

    Scénario: L'éclipse de 1919 : mon pari se verrouille avant les mesures
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Une prédiction qui aurait pu rater »
      Alors je lis « 🎲 Ton pari : Newton dit 0,83 seconde d'arc, Einstein dit 1,75. Qui aura raison ? Verrouille ton pari avant les mesures. » dans l'appli
      Quand je touche le bouton « Einstein » de l'appli
      Et je touche le bouton « 🔒 Je verrouille ma réponse » de l'appli
      Alors je lis « 🔒 Ta réponse : « Einstein ». » dans l'appli
      Et je lis « Pari verrouillé. Maintenant, les mesures ! » dans l'appli

  @navigateur
  Règle: Relire comme un pair : marquer les problèmes, rendre son avis une seule fois

    Scénario: Je ne trouve qu'un problème sur trois : le relecteur me montre les deux autres
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Les relecteurs »
      Alors je lis « Un chercheur (imaginaire) envoie son article à une revue. » dans l'appli
      Quand je touche le bouton « Nous avons essayé une seule fois, sur une seule plante. » de l'appli
      Et je touche le bouton « 🔒 Je rends mon avis (1 phrase marquée) » de l'appli
      Alors je lis « Tu as trouvé 1 problème sur 3. » dans l'appli
      Et je lis « 💡 Problème non vu : Sans comparaison, on ne sait pas si une plante sans engrais n'aurait pas grandi autant ! » dans l'appli
      Et je lis « L'avis du relecteur : « À refaire, avec beaucoup de plantes et un groupe sans engrais. » » dans l'appli

  @navigateur
  Règle: « Je ne sais pas encore » et « sûr à combien » : des réponses honnêtes

    Scénario: Les réponses honnêtes montrées par le livre
      Étant donné le livre « Comment être sûr ? » ouvert à la page « « Je ne sais pas encore » »
      Quand je touche le bouton « Montre-moi » de la page de gauche
      Alors je lis « On sait que les plaques bougent ; on cherche encore exactement pourquoi. » dans l'appli
      Et je lis « « On ne sait pas encore » n'est pas « on ne sait rien ». Et « rien ne le montre » n'est pas « c'est impossible ». » dans la page de gauche

    Scénario: Sûr à combien : des zones larges, et une seule estimation par phrase
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Sûr à combien ? »
      Alors je lis « (Nos zones sont des estimations, pas des mesures : on accepte une large marge.) » dans l'appli
      Quand je touche le bouton « Montre-moi » de la page de gauche
      Alors je lis « 👍 Ton estimation (100 %) tombe dans notre zone. » dans l'appli

  @navigateur
  Règle: Le détecteur d'arguments : douze phrases à ranger, défi à 10 sur 12

    Scénario: « Mon cousin l'a dit » est un mauvais argument
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Le détecteur d'arguments »
      Alors je lis « Défi : au moins 10 sur 12. » dans l'appli
      Quand je touche le bouton « « C'est vrai parce que mon cousin l'a dit. » » de l'appli
      Et je touche le bouton « 🚨 Mauvais argument » de l'appli
      Alors je lis « ✓ « C'est vrai parce que mon cousin l'a dit. » » dans l'appli

    Scénario: Une phrase mal rangée devient une surprise expliquée, pas une faute
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Le détecteur d'arguments »
      Quand je touche le bouton « « Trois expériences différentes, dans trois laboratoires, donnent le même résultat. » » de l'appli
      Et je touche le bouton « 🚨 Mauvais argument » de l'appli
      Alors je lis « 🤔 Surprise : elle va plutôt dans « ✅ Bon argument ». C'est la réplication : si d'autres trouvent pareil, ce n'était sans doute pas un coup de chance. » dans l'appli

    Scénario: « Montre-moi » donne toutes les réponses, mais le défi reste à relever soi-même
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Le détecteur d'arguments »
      Quand je touche le bouton « Montre-moi » de la page de gauche
      Alors je lis « Voici les réponses, avec leurs explications. Recommence le tri toi-même pour relever le défi ! » dans l'appli

    Scénario: La boîte à questions de la dernière page
      Étant donné le livre « Comment être sûr ? » ouvert à la page « Ce qu'on retient »
      Quand je touche le bouton « Montre-moi ma boîte à questions » de la page de gauche
      Alors je lis « 🔎 Quelle est la preuve ? Un avis, même de quelqu'un de célèbre, n'est pas une preuve. » dans l'appli
      Et je lis « 🤔 Et si je ne sais pas ? « Je ne sais pas encore » est une réponse honn » dans l'appli
