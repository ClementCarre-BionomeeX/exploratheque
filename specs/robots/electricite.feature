# language: fr
# Rayon Les robots — planche « ⚡ L'électricité » : le livre « C'est quoi, l'électricité ? ».
# Code : rayons/robots/livres/electricite.js (ballon, fil, testeur, empilement, barres),
#        rayons/robots/circuits/outils-livres.js (hypotheseAvant : l'appli attend l'hypothèse), commun/hypothese.js.

@navigateur
Fonctionnalité: C'est quoi, l'électricité ?
  Un ballon frotté, des électrons dans un fil, des billes dans un tuyau, un testeur « conducteur ou isolant »,
  des éléments de pile qu'on empile : chaque petite appli montre une idée, et les questions demandent
  d'abord une hypothèse.

  Règle: Plus on frotte le ballon, plus il attire de papiers

    Contexte:
      Étant donné le livre des robots « C'est quoi, l'électricité ? » ouvert à la page « L'ambre qui attire »

    Scénario: Un ballon pas frotté n'attire rien
      Quand je touche le bouton « 🎈 Approcher des papiers »
      Alors je lis « Rien ne bouge : le ballon n'est pas chargé. Frotte-le d'abord ! » dans l'appli
      Et je ne lis pas encore « Un ballon frotté sur les cheveux se charge en « moins » » dans la page de gauche

    Plan du scénario: <fois> frottement(s) font sauter <papiers>
      Quand je touche <fois> fois le bouton « 💇 Frotter sur les cheveux »
      Alors je lis « il porte maintenant <moins> petits « moins » » dans l'appli
      Quand je touche le bouton « 🎈 Approcher des papiers »
      Alors je lis « <papiers> sur le ballon ! » dans l'appli
      Et je lis « Un ballon frotté sur les cheveux se charge en « moins » » dans la page de gauche

      Exemples:
        | fois | moins | papiers          |
        | 1    | 4     | 1 papier saute   |
        | 3    | 12    | 3 papiers sautent |
        | 9    | 36    | 7 papiers sautent |

    Scénario: « Recommencer » décharge le ballon
      Quand je touche 2 fois le bouton « 💇 Frotter sur les cheveux »
      Et je touche le bouton « Recommencer »
      Alors je lis « Ballon tout neuf, pas chargé. » dans l'appli
      Quand je touche le bouton « 🎈 Approcher des papiers »
      Alors je lis « Rien ne bouge » dans l'appli

  Règle: La pile fait glisser tous les électrons dans le même sens

    Scénario: Je branche puis je débranche la pile
      Étant donné le livre des robots « C'est quoi, l'électricité ? » ouvert à la page « Des électrons qui se promènent »
      Alors je lis « Sans pile, les électrons s'agitent au hasard. » dans l'appli
      Quand je touche le bouton « 🔋 Brancher / débrancher la pile »
      Alors je lis « Ce glissement d'ensemble, c'est le courant. » dans l'appli
      Quand je touche le bouton « 🔋 Brancher / débrancher la pile »
      Alors je lis « Pile débranchée : les électrons s'agitent dans tous les sens » dans l'appli

  Règle: Les électrons sont lents : la réponse ne s'écrit qu'après mon hypothèse

    Contexte:
      Étant donné le livre des robots « C'est quoi, l'électricité ? » ouvert à la page « Lents… mais tout de suite là »

    Scénario: Je parie « très vite » et je découvre le piège
      Alors je ne lis pas encore « les électrons avancent très lentement » dans la page de gauche
      Quand je choisis la carte « Oui, très vite, comme la lumière » de mon hypothèse
      Et je choisis la raison « La lampe s'allume tout de suite, donc ils vont vite »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qu'on mesure : Non, ils avancent très lentement. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le rappel de la règle dit « C'est le piège : la lampe s'allume tout de suite parce que le fil est déjà plein d'électrons »
      Et je lis « à 23 micromètres par seconde » dans la page de gauche
      Et je lis « Tu pousses une bille à gauche : au même instant, une bille tombe à droite. » dans l'appli

    Scénario: Je parie « très lentement » avec la bonne raison
      Quand je choisis la carte « Non, ils avancent très lentement » de mon hypothèse
      Et je choisis la raison « Le fil est déjà plein : pas besoin qu'ils aillent vite »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et le rappel de la règle dit « Ta raison était la bonne règle : « Le fil est déjà plein : pas besoin qu'ils aillent vite ». »

    Scénario: « Montre-moi » donne la réponse sans rien noter
      Quand je touche le bouton « Montre-moi »
      Alors la réponse montrée sans hypothèse dit « Non, ils avancent très lentement »
      Et je lis « à 23 micromètres par seconde » dans la page de gauche

  Règle: Le testeur cache la lampe jusqu'à mon hypothèse, une seule réponse par objet

    Contexte:
      Étant donné le livre des robots « C'est quoi, l'électricité ? » ouvert à la page « Conducteur ou isolant ? »

    Scénario: Le trombone est un conducteur, comme je le pensais
      Quand je touche le bouton « 📎 un trombone »
      Alors je lis « un trombone est entre les pinces. La lampe est cachée : ton hypothèse d'abord ! » dans l'appli
      Quand je choisis la carte « s'allume » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! C'est du métal (de l'acier) : un métal, il conduit. »
      Et je lis « La lampe s'allume : un trombone (métal (de l'acier)) est un conducteur. » dans l'appli

    Scénario: La gomme me surprend : c'est un isolant
      Quand je touche le bouton « 🧽 une gomme »
      Et je choisis la carte « s'allume » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « La lampe : reste éteinte. Une surprise »
      Et la comparaison de mon hypothèse dit « C'est du caoutchouc : pas un métal, il isole. »
      Et je lis « La lampe reste éteinte : une gomme (caoutchouc) est un isolant. » dans l'appli

    Scénario: Un objet déjà testé montre tout de suite son résultat
      Quand je touche le bouton « 🔑 une clé »
      Et je choisis la carte « s'allume » de mon hypothèse
      Et je touche le bouton « 📄 une feuille de papier »
      Et je touche le bouton « 🔑 une clé »
      Alors je lis « La lampe s'allume : une clé (métal) est un conducteur. » dans l'appli
      Et je ne lis pas « La lampe est cachée » dans l'appli

    Scénario: Les huit objets testés, le livre conclut
      Quand je teste les huit objets du testeur en pariant chaque fois « s'allume »
      Alors je lis « Tous testés ! Les métaux allument la lampe, les autres non. » dans la page de gauche

  Règle: Les poussées des éléments empilés s'ajoutent

    Contexte:
      Étant donné le livre des robots « C'est quoi, l'électricité ? » ouvert à la page « La pile de Volta »

    Scénario: Tant que je n'ai pas parié, je ne peux pas empiler
      Alors je ne peux pas encore toucher « ➕ Ajouter un élément »
      Et je lis « 1 élément de 1,5 V l'un sur l'autre » dans l'appli

    Scénario: Quatre éléments font 6 V, puis j'empile jusqu'à la pile de 9 V
      Quand je choisis la carte « 6 V » de mon hypothèse
      Et je choisis la raison « Les poussées s'ajoutent : 1,5 + 1,5 + 1,5 + 1,5 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! 1,5 + 1,5 + 1,5 + 1,5 = 6 V : les poussées s'ajoutent. »
      Et je lis « 4 éléments de 1,5 V l'un sur l'autre » dans l'appli
      Quand je touche 2 fois le bouton « ➕ Ajouter un élément »
      Alors je lis « 6 éléments de 1,5 V l'un sur l'autre : c'est une pile carrée de 9 V ! » dans l'appli
      Quand je touche le bouton « ➕ Ajouter un élément »
      Alors je lis « 6 éléments de 1,5 V l'un sur l'autre » dans l'appli
      Quand je touche 3 fois le bouton « ➖ Enlever »
      Alors je lis « 3 éléments de 1,5 V l'un sur l'autre : c'est une pile plate de 4,5 V ! » dans l'appli

    Scénario: Parier « 4 V » avec « 1 volt par élément »
      Quand je choisis la carte « 4 V » de mon hypothèse
      Et je choisis la raison « On compte 1 volt par élément »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « La colonne pousse : 6 V. Une surprise »
      Et le rappel de la règle dit « Un élément pousse avec 1,5 V, pas 1 V : 4 éléments, 4 fois 1,5 V. »

  Règle: La prise du mur pousse bien plus fort que les piles

    Scénario: Les barres comparent les piles et la prise
      Étant donné le livre des robots « C'est quoi, l'électricité ? » ouvert à la page « Jamais la prise du mur »
      Alors je lis « C'est plus de 153 fois la poussée d'une pile ronde ! » dans la page de gauche
      Et je lis « la prise pousse plus de 153 fois plus fort qu'une pile ronde » dans l'appli
      Et les barres de l'appli montrent « 1,5 V », « 4,5 V », « 9 V » et « 230 V »
