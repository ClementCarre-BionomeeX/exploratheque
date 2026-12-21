# language: fr
# Rayon « Créer et raconter », planche « ✍️ Raconter une histoire » — livre « Le problème et le méchant ».
# Code : rayons/creer/livres/histoire-obstacle.js (les panneaux : deux histoires, cartes d'obstacles, « aident / empêchent »,
#        le méchant et sa raison, le décor, mon problème), rayons/creer/histoire/commun.js.

@navigateur
Fonctionnalité: Le problème et le méchant — ce qui empêche le héros
  Sans problème, pas d'histoire. L'obstacle peut être la nature, une peur, un objet, quelqu'un, le temps ou un méchant.
  D'autres aident le héros. Et un bon méchant a ses raisons.

  Règle: Sans problème, pas d'histoire

    Scénario: Deux histoires de Plume : laquelle donne envie de lire la suite ?
      Étant donné le livre du rayon Créer « Le problème et le méchant » ouvert à la page « Sans problème, pas d'histoire »
      Quand je touche « L'histoire 1 »
      Alors la bulle dit « Tu as le droit ! Une histoire très calme peut être douce, comme une berceuse. »
      Quand je touche « L'histoire 2 »
      Alors la bulle dit « Dans l'histoire 2, il y a un problème : le train est parti. »

    Scénario: Chaque carte d'obstacle change la phrase de Plume
      Étant donné le livre du rayon Créer « Le problème et le méchant » ouvert à la page « Toutes sortes d'obstacles »
      Quand je touche « ⏰ Le temps qui presse »
      Alors dans l'appli, je lis « Plume veut voir la mer, mais le dernier train part dans une heure. »
      Et dans l'appli, je lis « Il faut réussir avant un moment précis : chaque minute compte. »
      Et dans le texte, je lis « Touche encore la même carte : il y a plusieurs idées par carte. »
      Quand je touche « 😨 Une peur »
      Alors dans l'appli, je lis « Plume veut voir la mer, mais elle a peur de l'eau profonde. »
      Et dans l'appli, je lis « L'obstacle est dans la tête du héros. »

  Règle: Ceux qui aident, ceux qui empêchent : je range tout, puis une seule vérification

    Contexte:
      Étant donné le livre du rayon Créer « Le problème et le méchant » ouvert à la page « Ceux qui aident, ceux qui empêchent »

    Scénario: Pas de vérification tant que tout n'est pas rangé
      Quand je range la carte « La tempête » du côté 🚧 de ceux qui empêchent
      Et je touche « 🔒 Je vérifie mon rangement »
      Alors dans l'appli, je lis « Range d'abord toutes les cartes : encore 7 à placer. Ensuite, une seule vérification. »

    Scénario: Le bon rangement, carte par carte
      Quand je range les cartes de Plume ainsi :
        | carte                                           | côté    |
        | Sa grand-mère, qui lui donne une vieille carte  | aide    |
        | La tempête                                      | empêche |
        | Sa peur de l'eau profonde                       | empêche |
        | Zaza la mouette, qui connaît le chemin          | aide    |
        | Le chat Grignot, qui veut son sac               | empêche |
        | Sa curiosité, plus forte que tout               | aide    |
        | Le pont cassé                                   | empêche |
        | Un parapluie trouvé dans le train               | aide    |
      Et je touche « 🔒 Je vérifie mon rangement »
      Alors dans l'appli, je lis « 👍 Ton rangement tient, carte par carte. »
      Et dans l'appli, je lis « Une tempête, une peur ou un parapluie peuvent aider ou empêcher. »
      Et « 📒 Tes hypothèses » du livre garde 1 hypothèse, dont 1 proche du résultat

    Scénario: Tout mettre du côté de ceux qui aident : les cartes à revoir sont marquées 🤔
      Quand je range les 8 cartes de Plume du côté 🤝 de ceux qui aident
      Et je touche « 🔒 Je vérifie mon rangement »
      Alors dans l'appli, je lis « 🤔 4 sur 8 rangées comme le ferait Greimas. »
      Et dans l'appli, je lis « La tempête 🤔 plutôt 🚧 empêche »
      Et dans l'appli, je lis « est-ce que ça rapproche Plume de la mer, ou est-ce que ça l'en éloigne ? »
      Et le bouton « 🔒 Je vérifie mon rangement » ne peut plus être touché

  Règle: Un bon méchant a ses raisons, et le décor compte

    Scénario: Le chat Grignot, sans raison puis avec une raison
      Étant donné le livre du rayon Créer « Le problème et le méchant » ouvert à la page « Un bon méchant a ses raisons »
      Alors dans l'appli, je lis « Grignot veut voler le sac de Plume parce qu'il est méchant. »
      Quand je touche « 🤔 Avec une raison »
      Alors dans l'appli, je lis « parce qu'il croit qu'il est plein de croquettes, et que ses trois petits ont faim »
      Et dans le texte, je lis « Qu'est-ce qu'il veut, lui ? Et pourquoi ? »

    Scénario: Où et quand ?
      Étant donné le livre du rayon Créer « Le problème et le méchant » ouvert à la page « Où et quand ? »
      Quand je touche « 🏰 Château »
      Et je touche « 🌙 La nuit »
      Alors dans l'appli, je lis « Plume cherche la mer dans un château, en pleine nuit. »

  Règle: À moi : le problème de mon héros

    Scénario: Sans fiche, j'écris le nom, le but et le problème, et c'est gardé
      Étant donné le livre du rayon Créer « Le problème et le méchant » ouvert à la page « À toi : le problème de ton héros »
      Alors dans l'appli, je lis « Mon héros veut …, mais …. Ça se passe dans la forêt, un matin d'été. »
      Quand j'écris « Lila » dans le champ « Le nom du héros »
      Et j'écris « voir la mer » dans le champ « Ce qu'il ou elle veut »
      Et je touche l'idée « une tempête se lève »
      Alors dans l'appli, je lis « Lila veut voir la mer, mais une tempête se lève. »
      Quand je touche « 💾 Garder dans ma fiche »
      Alors la bulle dit « C'est gardé dans ta fiche personnage, sur cet appareil. »

    @bug
    Scénario: Quand j'ai déjà une fiche, « nullnullnull » s'affiche à la place des champs retirés
      # Défaut du site (voir specs/commun/CONSTATS.md) : les trois morceaux retirés de la page s'écrivent « null ».
      Étant donné le livre du rayon Créer « Le héros et ce qu'il veut » ouvert à la page « À toi : ta fiche personnage »
      Et je touche « ➕ Nouvelle fiche »
      Et je touche l'idée « Lila »
      Quand j'ouvre le livre du rayon Créer « Le problème et le méchant » à la page « À toi : le problème de ton héros »
      Alors dans l'appli, je lis « Lila veut …, mais …. »
      Et dans l'appli, je lis « nullnullnull »
