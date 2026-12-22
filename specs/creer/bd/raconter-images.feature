# language: fr
# Rayon « Créer et raconter » — livre « Raconter en images » (creer/raconter-images).
# Code : rayons/creer/livres/raconter-images.js (les dix pages), rayons/creer/histoire/decoupage.js (le découpage
#        d'une histoire en cases), rayons/creer/bd/format.js (la BD envoyée dans l'atelier par son adresse),
#        commun/hypothese.js (« 🔬 Mon hypothèse » en petit, noterHypothese).

@navigateur
Fonctionnalité: Raconter en images
  D'une histoire écrite, je fais des cases : je choisis les moments clés, le plan, l'émotion, les textes,
  l'ordre et la grande case. À la fin, mon découpage part dans l'atelier de bande dessinée.

  Règle: Toutes les phrases n'ont pas leur case

    Scénario: Le « Montre-moi » relie chaque case à sa phrase
      Étant donné le livre « Raconter en images » ouvert à la page « D'une histoire écrite à des cases »
      Alors je lis « 📖 L'histoire écrite » dans l'appli
      Et je lis « Lou porte sa salopette rose, celle qu'elle préfère. » dans l'appli
      Quand je touche le bouton « Montre-moi quelle phrase va dans quelle case »
      Alors la bulle du livre dit « Chaque case porte le numéro de sa phrase. Les phrases sans numéro n'ont pas eu de case : le dessin les montre déjà, ou elles ne changent rien à l'histoire. »

    Scénario: Vérifier sans avoir choisi de phrase ne donne pas la réponse
      Étant donné le livre « Raconter en images » ouvert à la page « Un moment clé par case »
      Quand je touche le bouton « 🔒 Je vérifie mon découpage »
      Alors la bulle du livre dit « Choisis d'abord les phrases qui auront leur case : c'est ton hypothèse. »

    Scénario: Je choisis les cinq moments où l'histoire change
      Étant donné le livre « Raconter en images » ouvert à la page « Un moment clé par case »
      Alors la consigne de la planche dit « « Le ballon envolé » : quelles phrases auront leur case ? »
      Quand je choisis la phrase « Un matin, Lou joue au parc avec son ballon rouge. » pour une case
      Et je choisis la phrase « Soudain, un coup de vent emporte le ballon ! » pour une case
      Et je choisis la phrase « Elle court derrière lui à travers toute la ville. » pour une case
      Et je choisis la phrase « Tom arrive avec son chien, qui bondit et attrape la ficelle ! » pour une case
      Et je choisis la phrase « Lou serre son ballon et rit avec Tom. » pour une case
      Alors je lis « 5 cases sur 6 au plus » dans l'appli
      Quand je touche le bouton « 🔒 Je vérifie mon découpage »
      Alors la bulle du livre dit « Bravo ! Chaque case est un moment où l'histoire change. Il te suit dans les pages suivantes (et jusqu'à l'atelier). »
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Je peux garder mon découpage à moi, même différent
      Étant donné le livre « Raconter en images » ouvert à la page « Un moment clé par case »
      Quand je choisis la phrase « Lou porte sa salopette rose, celle qu'elle préfère. » pour une case
      Et je touche le bouton « 💾 Garder mon découpage »
      Alors la bulle du livre dit « Ton découpage est gardé tel quel : c'est toi l'auteur ! Il te suit dans les pages suivantes (et jusqu'à l'atelier). »

    Scénario: Sans phrase choisie, rien n'est gardé
      Étant donné le livre « Raconter en images » ouvert à la page « Un moment clé par case »
      Quand je touche le bouton « 💾 Garder mon découpage »
      Alors la bulle du livre dit « Choisis d'abord au moins une phrase. »

  Règle: Une case montre un seul instant

    Scénario: Une seule action, une seule case
      Étant donné le livre « Raconter en images » ouvert à la page « Une case, un instant »
      Alors je lis « « Lou court derrière son ballon. » » dans l'appli
      Et je lis « Phrase 1 sur 4 : une case ou deux ? » dans l'appli
      Quand je choisis la carte « ▢ 1 case » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Une seule action, à un seul moment : une case suffit. »

    Scénario: Deux cases pour une seule action : le livre explique pourquoi une suffit
      Étant donné le livre « Raconter en images » ouvert à la page « Une case, un instant »
      Quand je choisis la carte « ▢▢ 2 cases » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🤔 Ton hypothèse : ▢▢ 2 cases. Il ne se passe qu'une chose : deux cases montreraient deux fois la même image. Ce qui marche le mieux ici : ▢ 1 case. »
      Quand je touche le bouton « Phrase suivante ▶ » sous la planche
      Alors je lis « Phrase 2 sur 4 : une case ou deux ? » dans l'appli

  Règle: La caméra : plan large, plan moyen ou gros plan

    Scénario: Le plan conseillé est expliqué, un autre plan est accepté aussi
      Étant donné le livre « Raconter en images » ouvert à la page « Choisir le plan de chaque case »
      Alors je lis « 1. Un matin, Lou joue au parc avec son ballon rouge. » dans l'appli
      Quand je touche le bouton « 🙂 Gros plan »
      Alors la bulle du livre dit « Gros plan : Le visage remplit la case : on voit ce qu'il ressent. »
      Et la bulle du livre dit « Ça marche aussi ! Beaucoup d'auteurs choisiraient ici le plan large : c'est le début : un plan large montre où on est. »
      Quand je touche le bouton « 🏞️ Plan large »
      Alors la bulle du livre dit « Plan large : On voit tout le décor : on comprend où on est. »
      Et la bulle du livre dit « ✔ C'est le début : un plan large montre où on est. »
      Et je lis « 1 🏞️ » dans l'appli

    Scénario: En gros plan, on voit que Lou est joyeuse
      Étant donné le livre « Raconter en images » ouvert à la page « Montrer l'émotion sur le visage »
      Alors je lis « Émotion 1 sur 5 : que ressent Lou ? » dans l'appli
      Quand je choisis la carte « 😄 Joyeux » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. »
      Et la comparaison de mon hypothèse dit « Lou est joyeuse : ses yeux, ses sourcils et sa bouche le montrent. En plan large, c'était presque impossible à voir ! »

    Scénario: Une autre émotion que la bonne est expliquée avec un mot qui va dans la phrase
      Étant donné le livre « Raconter en images » ouvert à la page « Montrer l'émotion sur le visage »
      Quand je choisis la carte « 😨 Peur » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Lou aurait l'air effrayée avec d'autres sourcils, d'autres yeux, une autre bouche. »

  Règle: Les mots : récitatif, bulle, onomatopée… ou rien

    Scénario: « Un matin, au parc… » est un récitatif
      Étant donné le livre « Raconter en images » ouvert à la page « Bulle, récitatif ou onomatopée ? »
      Alors je lis « Texte 1 sur 7 : comment l'écrire dans cette case ? » dans l'appli
      Quand je choisis la carte « 💬 Bulle » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🤔 Ton hypothèse : 💬 Bulle. Une bulle, c'est un personnage qui parle ou pense. Ce qui marche le mieux ici : 📜 Récitatif. C'est le narrateur qui dit quand et où : un récitatif. »
      Quand je touche le bouton « Texte suivant ▶ » sous la planche
      Alors je lis « Texte 2 sur 7 : comment l'écrire dans cette case ? » dans l'appli

  Règle: L'ordre des cases et le temps qui passe entre elles

    Scénario: « Le chat de Tom » arrive mélangé, toujours de la même façon
      Étant donné le livre « Raconter en images » ouvert à la page « L'ordre de lecture »
      Alors la consigne de la planche dit « « Le chat de Tom » est tout mélangé ! Touche deux cases pour les échanger. »
      Quand je touche le bouton « 🔒 Je vérifie mon ordre »
      Alors la bulle du livre dit « 🤔 Ton ordre : 0 case sur 5 à la bonne place. Le numéro rouge donne la vraie place des autres. Les indices : qui est là au début ? Que disent les récitatifs ? Où est Moustache ? »
      Et le bouton « 🔒 Je vérifie mon ordre » ne peut plus être touché
      Et le livre a gardé 1 hypothèse en mémoire, dont 0 proche du résultat

    Scénario: J'échange les cases deux par deux jusqu'au bon ordre
      Étant donné le livre « Raconter en images » ouvert à la page « L'ordre de lecture »
      Quand je touche la case 1 de la planche mélangée
      Alors la consigne de la planche dit « Case 1 choisie : touche la case avec laquelle l'échanger. »
      Quand je touche la case 2 de la planche mélangée
      Alors la consigne de la planche dit « Touche deux cases pour les échanger. »
      Quand j'échange les cases 2 et 4 de la planche mélangée
      Et j'échange les cases 3 et 4 de la planche mélangée
      Et j'échange les cases 4 et 5 de la planche mélangée
      Et je touche le bouton « 🔒 Je vérifie mon ordre »
      Alors la bulle du livre dit « 👍 Ton ordre tient : l'histoire se lit de gauche à droite, puis la rangée du dessous. Les récitatifs « Un soir… », « Dans le jardin… », « Plus tard… » étaient de bons indices ! »
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Le « Montre-moi » remet les cases dans l'ordre
      Étant donné le livre « Raconter en images » ouvert à la page « L'ordre de lecture »
      Quand je touche le bouton « Montre-moi le bon ordre »
      Alors la bulle du livre dit « Voilà l'ordre de l'histoire, à lire comme un livre : 1 et 2 sur la première rangée, puis 3 et 4, puis 5. »

    Scénario: Dans la gouttière, il s'est passé un tout petit instant
      Étant donné le livre « Raconter en images » ouvert à la page « Le temps passe dans la gouttière »
      Alors je lis « Exemple 1 sur 4 : que s'est-il passé dans la gouttière (la ligne rouge) ? » dans l'appli
      Quand je choisis la carte « 🏃 L'action suivante » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui marche le mieux ici : ⏱️ Un tout petit instant. Presque rien n'a changé : le ballon a juste un peu glissé. Un tout petit instant, comme au ralenti. »

  Règle: La grande case va au moment le plus fort

    Scénario: La grande case pour le moment où tout bascule
      Étant donné le livre « Raconter en images » ouvert à la page « Une grande case pour le grand moment »
      Alors la consigne de la planche dit « Quel moment mérite la grande case ? (touche encore pour l'enlever) »
      Quand je touche le moment « ⭐ 4. Tom arrive avec son chien » de la planche
      Alors la bulle du livre dit « Oui ! C'est un moment où tout bascule (élément de résolution) : la grande case dit au lecteur « regarde bien, c'est important ». »
      Quand je touche le moment « ⭐ 4. Tom arrive avec son chien » de la planche
      Alors la bulle du livre dit « Plus de grande case : toutes les cases ont la même taille, le rythme est régulier. »

    Scénario: Une grande case au début ou à la fin, c'est possible aussi
      Étant donné le livre « Raconter en images » ouvert à la page « Une grande case pour le grand moment »
      Quand je touche le moment « ⭐ 1. Un matin, Lou joue » de la planche
      Alors la bulle du livre dit « Bonne idée aussi : beaucoup de BD commencent par une grande case pour bien montrer le décor. »
      Quand je touche le moment « ⭐ 5. Lou serre son ballon » de la planche
      Alors la bulle du livre dit « Possible : une grande case pour finir, comme un beau tableau. Mais le moment le plus fort est souvent juste avant. »

  Règle: Mon découpage part dans l'atelier de bande dessinée

    Scénario: Partir d'une histoire toute prête
      Étant donné le livre « Raconter en images » ouvert à la page « Mon découpage, puis l'atelier »
      Quand je touche le bouton « 🐱 Le chat de Tom »
      Alors la bulle du livre dit « Voilà le découpage : change ce que tu veux. »
      Et mon découpage a 5 cases et pour titre « Le chat de Tom »

    Scénario: Mon histoire à moi arrive dans l'atelier, avec son titre et ses cases
      Étant donné le livre « Raconter en images » ouvert à la page « Mon découpage, puis l'atelier »
      Quand je touche le bouton « ✏️ Mon histoire »
      Alors la bulle du livre dit « Quatre cases vides : écris ce qui se passe dans chacune, puis choisis le plan, qui est là, le décor et le texte. »
      Et mon découpage a 4 cases et pour titre « Mon histoire »
      Quand j'écris « Le dragon timide » comme titre de mon découpage
      Et j'écris « Un dragon se cache derrière un arbre. » dans la case 1 de mon découpage
      Et je touche le bouton « ➕ Ajouter une case »
      Alors mon découpage a 5 cases et pour titre « Le dragon timide »
      Quand je touche le bouton « 📖 → 🎨 Envoyer dans l'atelier BD » de mon découpage
      Alors l'atelier de bande dessinée s'ouvre sur une BD de 5 cases
      Et le titre de cette BD est « Le dragon timide »
