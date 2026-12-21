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
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Une preuve ou un avis ? »
      Quand je touche dans l'appli le bouton « J'ai pesé les deux sacs : le rouge est plus lourd. »
      Alors je lis dans l'appli du livre : « 👉 Maintenant, touche le bac où tu la ranges. »
      Quand je touche dans l'appli le bouton « 🔎 Une preuve (on peut vérifier) »
      Alors je lis dans l'appli du livre : « ✓ « J'ai pesé les deux sacs : le rouge est plus lourd. » »

    Scénario: Refaire l'expérience en grand : un sixième de 600, c'est 100
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Refais l'expérience ! »
      Quand j'écris « 250 » comme hypothèse
      Et je choisis la raison « Comme le labo 1 : 5 sur 12, en plus grand »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 103 six. Il y a 147 six d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « Un sixième de 600, c'est 100 : le grand labo tombe tout près. »
      Et la règle rappelée après mon hypothèse est « Un sixième de 600 »

    Scénario: L'éclipse de 1919 : mon pari se verrouille avant les mesures
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Une prédiction qui aurait pu rater »
      Alors je lis dans l'appli du livre : « 🎲 Ton pari : Newton dit 0,83 seconde d'arc, Einstein dit 1,75. Qui aura raison ? Verrouille ton pari avant les mesures. »
      Quand je touche dans l'appli le bouton « Einstein »
      Et je touche dans l'appli le bouton « 🔒 Je verrouille ma réponse »
      Alors je lis dans l'appli du livre : « 🔒 Ta réponse : « Einstein ». »
      Et je lis dans l'appli du livre : « Pari verrouillé. Maintenant, les mesures ! »

  @navigateur
  Règle: Relire comme un pair : marquer les problèmes, rendre son avis une seule fois

    Scénario: Je ne trouve qu'un problème sur trois : le relecteur me montre les deux autres
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Les relecteurs »
      Alors je lis dans l'appli du livre : « Un chercheur (imaginaire) envoie son article à une revue. »
      Quand je touche dans l'appli le bouton « Nous avons essayé une seule fois, sur une seule plante. »
      Et je touche dans l'appli le bouton « 🔒 Je rends mon avis »
      Alors je lis dans l'appli du livre : « Tu as trouvé 1 problème sur 3. »
      Et je lis dans l'appli du livre : « 💡 Problème non vu : Sans comparaison, on ne sait pas si une plante sans engrais n'aurait pas grandi autant ! »
      Et je lis dans l'appli du livre : « L'avis du relecteur : « À refaire, avec beaucoup de plantes et un groupe sans engrais. » »

  @navigateur
  Règle: « Je ne sais pas encore » et « sûr à combien » : des réponses honnêtes

    Scénario: Les réponses honnêtes montrées par le livre
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « « Je ne sais pas encore » »
      Quand je touche le bouton de la page de gauche « Montre-moi »
      Alors je lis dans l'appli du livre : « On sait que les plaques bougent ; on cherche encore exactement pourquoi. »
      Et je lis dans la page de gauche du livre : « « On ne sait pas encore » n'est pas « on ne sait rien ». Et « rien ne le montre » n'est pas « c'est impossible ». »

    Scénario: Sûr à combien : des zones larges, et une seule estimation par phrase
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Sûr à combien ? »
      Alors je lis dans l'appli du livre : « (Nos zones sont des estimations, pas des mesures : on accepte une large marge.) »
      Quand je touche le bouton de la page de gauche « Montre-moi »
      Alors je lis dans l'appli du livre : « 👍 Ton estimation (100 %) tombe dans notre zone. »

  @navigateur
  Règle: Le détecteur d'arguments : douze phrases à ranger, défi à 10 sur 12

    Scénario: « Mon cousin l'a dit » est un mauvais argument
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Le détecteur d'arguments »
      Alors je lis dans l'appli du livre : « Défi : au moins 10 sur 12. »
      Quand je touche dans l'appli le bouton « C'est vrai parce que mon cousin l'a dit. »
      Et je touche dans l'appli le bouton « 🚨 Mauvais argument »
      Alors je lis dans l'appli du livre : « ✓ « C'est vrai parce que mon cousin l'a dit. » »

    Scénario: Une phrase mal rangée devient une surprise expliquée, pas une faute
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Le détecteur d'arguments »
      Quand je touche dans l'appli le bouton « Trois expériences différentes, dans trois laboratoires, donnent le même résultat. »
      Et je touche dans l'appli le bouton « 🚨 Mauvais argument »
      Alors je lis dans l'appli du livre : « 🤔 Surprise : elle va plutôt dans « ✅ Bon argument ». C'est la réplication : si d'autres trouvent pareil, ce n'était sans doute pas un coup de chance. »

    Scénario: « Montre-moi » donne toutes les réponses, mais le défi reste à relever soi-même
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Le détecteur d'arguments »
      Quand je touche le bouton de la page de gauche « Montre-moi »
      Alors je lis dans l'appli du livre : « Voici les réponses, avec leurs explications. Recommence le tri toi-même pour relever le défi ! »

    Scénario: La boîte à questions de la dernière page
      Étant donné le livre de science « Comment être sûr ? » ouvert à la page « Ce qu'on retient »
      Quand je touche le bouton de la page de gauche « Montre-moi ma boîte à questions »
      Alors je lis dans l'appli du livre : « 🔎 Quelle est la preuve ? Un avis, même de quelqu'un de célèbre, n'est pas une preuve. »
      Et je lis dans l'appli du livre : « 🤔 Et si je ne sais pas ? « Je ne sais pas encore » est une réponse honn »
