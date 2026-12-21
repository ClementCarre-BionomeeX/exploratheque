# language: fr
# Rayon « Créer et raconter », planche « ✍️ Raconter une histoire » — livre « Toutes les histoires sont permises ».
# Code : rayons/creer/livres/histoire-libre.js (les histoires qui cassent une habitude, le plan en cinq étapes,
#        le passage du plan à l'atelier BD), rayons/creer/bd/format.js (l'adresse #bd=…).

@navigateur
Fonctionnalité: Toutes les histoires sont permises — casser les règles, puis faire son plan
  Pas de méchant, à l'envers, une fin ouverte, le méchant qui raconte : les habitudes ne sont pas des obligations.
  Ensuite l'enfant écrit son plan en cinq étapes, et l'envoie dans l'atelier de bande dessinée.

  Règle: Six petites histoires qui cassent une habitude

    Scénario: Chaque carte montre son histoire et l'habitude cassée
      Étant donné le livre « Toutes les histoires sont permises » ouvert à la page « Toutes les histoires sont permises »
      Alors je lis « Elle casse une habitude : Pas d'antagoniste : juste un défi, et des amis. » dans l'appli
      Quand je touche le bouton « 🐱 Le méchant raconte »
      Alors je lis « L'histoire racontée par celui qu'on prenait pour le méchant. » dans l'appli
      Et je lis « Moi, Grignot, on me traite de voleur. » dans l'appli
      Quand je touche le bouton « ❓ Une fin ouverte »
      Alors je lis « … et toi, qu'est-ce que tu crois qu'elle a vu ? » dans l'appli

    Scénario: L'histoire à l'envers se remet à l'endroit
      Étant donné le livre « Toutes les histoires sont permises » ouvert à la page « Une histoire à l'envers »
      Alors l'histoire de l'appli commence par « Tom serrait un cerf-volant tout neuf, et il riait. »
      Quand je touche le bouton « 🔁 Remettre à l'endroit »
      Alors l'histoire de l'appli commence par « La veille au soir, il avait dit »
      Et je lis « Les mêmes phrases, dans un autre ordre, et ce n'est plus la même histoire. » dans la page de gauche
      Et je lis « 🔁 Relire à l'envers » dans l'appli

  Règle: Mon plan d'histoire, en cinq étapes

    Contexte:
      Étant donné le livre « Toutes les histoires sont permises » ouvert à la page « Mon plan d'histoire »

    Scénario: Une idée toute prête pour chaque étape
      Quand je touche la première « 🃏 Une idée »
      Alors l'étape « Situation initiale » de mon plan commence par « Il était une fois »

    Scénario: Une péripétie de plus, puis une de moins
      Alors mon plan a 5 étapes
      Quand je touche le bouton « ➕/➖ une péripétie de plus »
      Alors mon plan a 6 étapes
      Et je lis « Péripéties (suite) » dans l'appli
      Quand je touche le bouton « ➕/➖ une péripétie de plus »
      Alors mon plan a 5 étapes

    Scénario: Mon plan est gardé, et il devient une BD d'une case par étape
      Quand j'écris « Le phare de Tom » dans le champ « Le titre »
      Et j'écris « Il était une fois Tom, qui gardait un phare. » dans le champ « Situation initiale »
      Et j'écris « Un jour, la lampe s'éteignit. » dans le champ « Élément perturbateur »
      Et je recharge la page
      Et je tourne les pages jusqu'à « De mon plan à ma BD »
      Alors je lis « 2 étape(s) écrite(s) sur 5 » dans l'appli
      Quand je touche le bouton « 🎨 Créer ma BD dans l'atelier »
      Alors l'atelier de bande dessinée s'ouvre sur une BD de 5 cases qui raconte « Il était une fois Tom, qui gardait un phare. »
      Et le titre de cette BD est « Le phare de Tom »
