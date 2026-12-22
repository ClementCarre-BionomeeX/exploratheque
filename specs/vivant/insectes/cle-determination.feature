# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Qui es-tu, petite bête ? » (livre « vivant/cle-determination »).
# Code : rayons/vivant/livres/cle-determination.js (bête mystère, atelier « fabrique ta clé », essai de sa clé),
#        rayons/vivant/insectes/arbre.js (couper, finie, verifier, nbQuestions, profondeur),
#        rayons/vivant/insectes/donnees/cle.json (questions, groupes, bêtes, défis).

@navigateur
Fonctionnalité: Qui es-tu, petite bête ? La clé de détermination, puis la mienne
  Une clé de détermination est une suite de questions « oui ou non » qui mène au nom du groupe d'une bête.
  Je suis d'abord la clé du livre avec une bête mystère, puis je fabrique ma propre clé.

  Règle: La clé du livre se lit comme un arbre à l'envers

    Scénario: La grande clé mène à tous les groupes du livre
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Une clé pour reconnaître les bêtes »
      Alors la grande clé du livre mène à 15 groupes, dont « Coccinelles » et « Mille-pattes »
      Quand je touche le bouton « Montre-moi la clé du livre » de la page de gauche
      Alors je lis « Dessinée, la clé ressemble à un arbre à l'envers » dans la page de gauche

    Scénario: Les six grandes familles de coléoptères ont chacune leur photo signée
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Les coléoptères : les ailes en étui »
      Quand je touche le bouton « Montre-moi six grandes familles » de la page de gauche
      Alors je lis « Six grandes familles de coléoptères » dans l'appli
      Et je lis « Charançons Un long museau. » dans l'appli
      Et chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence (au moins 6 photos)

  Règle: La bête mystère : mon hypothèse d'abord, la clé vérifie ensuite

    Scénario: Avant mon hypothèse, la clé ne pose aucune question
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « D'abord : est-ce un insecte ? »
      Alors je lis « D'abord ton hypothèse (sous la photo). » dans l'appli
      Et chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence (au moins 4 photos)

    Scénario: Bonne hypothèse, bonnes réponses : la clé confirme
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « D'abord : est-ce un insecte ? »
      Quand je donne comme hypothèse le vrai groupe de la bête mystère
      Et je réponds à chaque question de la clé par ce que montre la photo (la vraie réponse, lue dans les données du livre)
      Alors la clé arrive au vrai groupe de la bête, et la bulle la nomme avec le nombre de questions posées
      Et la comparaison de mon hypothèse dit « La clé le confirme, question après question ! »

    Scénario: Mauvaise hypothèse : la clé montre la question qui la contredisait
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « D'abord : est-ce un insecte ? »
      Quand je donne comme hypothèse un autre groupe que celui de la bête mystère
      Et je réponds à chaque question de la clé par ce que montre la photo (la vraie réponse, lue dans les données du livre)
      Alors la comparaison de mon hypothèse dit « La clé dit : »
      Et la comparaison de mon hypothèse dit « Regarde sur l'arbre la question qui sépare ces deux groupes : c'est l'indice qui contredisait ton hypothèse. »

    Scénario: Une réponse qui ne colle pas à la photo : la bulle dit où regarder encore
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « D'abord : est-ce un insecte ? »
      Quand je donne comme hypothèse le vrai groupe de la bête mystère
      Et je me trompe exprès à la première question de la clé, puis je réponds « Non » à toutes les autres
      Alors la bulle me dit quelle bête c'était, son vrai groupe, et quelle question regarder encore sur la photo
      Et la comparaison de mon hypothèse dit « C'était bien ça. Attention : ton chemin dans la clé est arrivé aux »

  Règle: Fabriquer sa clé : chaque question doit couper une case en deux

    Scénario: Tant que mon hypothèse n'est pas verrouillée, l'atelier attend
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Fabrique ta clé (défi 1) »
      Alors je lis « 🔬 D'abord ton hypothèse (dans le texte, à gauche). » dans l'appli
      Et je lis « 1 case(s) encore à partager » dans l'appli

    Scénario: Une question dont les sources ne connaissent pas la réponse est refusée
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Fabrique ta clé (défi 1) »
      Quand j'écris « 3 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « A-t-elle 14 pattes (7 paires) ? » de l'appli
      Alors la bulle du livre dit « Nos sources ne disent pas clairement si un papillon et une coccinelle à sept points et un lucane cerf-volant a cette caractéristique. Choisis une autre question. »
      Et la clé dessinée compte 0 question et 1 case au bout des branches
      Et aucune comparaison n'apparaît tant que je n'ai pas fait ce qui est demandé

    Scénario: Une question qui ne sépare rien est refusée
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Fabrique ta clé (défi 1) »
      Quand j'écris « 3 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « A-t-elle 8 pattes ? » de l'appli
      Et je touche le bouton « A-t-elle 8 pattes ? » de l'appli
      Alors la bulle du livre dit « Cette question ne sépare rien : pour toutes ces bêtes, la réponse est non. Une bonne question doit faire deux groupes. »
      Et la clé dessinée compte 1 question et 2 cases au bout des branches

    Scénario: 4 bêtes, 3 questions : ma clé finie vérifie mon hypothèse
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Fabrique ta clé (défi 1) »
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « Chaque question ajoute une case : pour 4 cases, 3 questions »
      Et je verrouille mon hypothèse
      Et je touche le bouton « A-t-elle 8 pattes ? » de l'appli
      Alors je lis « Quelle question pour séparer : un papillon, une coccinelle à sept points, un lucane cerf-volant ? » dans l'appli
      Quand je touche le bouton « Ses ailes sont-elles couvertes de minuscules écailles colorées ? » de l'appli
      Et je touche le bouton « Le mâle a-t-il d'énormes mandibules qui ressemblent à des bois de cerf ? » de l'appli
      Alors je lis « ✔ Ta clé marche ! » dans l'appli
      Et la clé dessinée compte 3 questions et 4 cases au bout des branches
      Et la bulle du livre dit « Bravo, ta clé marche ! Tu as posé 3 questions pour 4 bêtes. Au pire, il faut poser 3 questions pour reconnaître une bête ; le minimum possible serait 2. »
      Et la comparaison de mon hypothèse dit « Pile la bonne valeur ! Ta clé : 3 questions dans l'arbre, pour 4 bêtes. Chaque question a ajouté une case. »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « Chaque question ajoute une case : pour 4 cases, 3 questions ». »
      Et la réussite « fabrique-0 » est notée dans le livre

    Scénario: « ↶ Annuler » défait ma dernière question
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Fabrique ta clé (défi 1) »
      Quand j'écris « 2 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « A-t-elle 8 pattes ? » de l'appli
      Alors la clé dessinée compte 1 question et 2 cases au bout des branches
      Quand je touche le bouton « ↶ Annuler » de l'appli
      Alors la clé dessinée compte 0 question et 1 case au bout des branches

    Scénario: Six coléoptères ont tous des élytres : cette question ne les sépare pas
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Défi 2 : six coléoptères »
      Quand je choisis la carte « Non, pas avec ces questions » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « Les ailes de devant sont-elles dures comme une carapace (des élytres) ? » de l'appli
      Alors la bulle du livre dit « Cette question ne sépare rien : pour toutes ces bêtes, la réponse est oui. »

    Scénario: Sans clé finie, « Essaie ta clé » me renvoie la fabriquer
      Étant donné le livre « Qui es-tu, petite bête ? » ouvert à la page « Essaie ta clé »
      Alors je lis « Fabrique d'abord une clé (page précédente), puis reviens ici. » dans l'appli
