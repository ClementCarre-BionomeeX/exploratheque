# language: fr
# Rayon « Créer et raconter », planche « 🧑‍🎨 Créer un personnage » — livre « Les amis, le duo et le rival ».
# Code : rayons/creer/livres/perso-duo.js (les rôles autour du héros, les duos, le rival, le quiz, la fabrique de duo).

@navigateur
Fonctionnalité: Les amis, le duo et le rival — ceux qui entourent le héros
  Un bon duo se complète : ce qui manque à l'un, l'autre l'a. Et le rival n'est pas forcément un méchant.

  Règle: Les rôles autour du héros

    Scénario: Le rival veut la même chose que le héros
      Étant donné le livre « Les amis, le duo et le rival » ouvert à la page « Le héros n'est jamais seul »
      Quand je touche la carte « Le rival » de l'appli
      Alors je lis « Il veut la même chose que le héros » dans l'appli
      Et je lis « Ce n'est pas forcément un méchant : il peut même devenir un ami à la fin. » dans l'appli

    Scénario: Deux duos d'exemple
      Étant donné le livre « Les amis, le duo et le rival » ouvert à la page « Un duo qui se complète »
      Alors je lis « Bruno l'ours est lent, prudent, sérieux. » dans l'appli
      Quand je touche le bouton « Boulon & Pompon »
      Alors je lis « Boulon le robot calcule tout et range tout. Pompon le lapin rêve, bavarde et sème ses affaires partout. » dans l'appli

    Scénario: Flèche et Capucine, rivales puis amies
      Étant donné le livre « Les amis, le duo et le rival » ouvert à la page « Le rival n'est pas un méchant »
      Alors je lis « Elles veulent la même chose : gagner la grande course de la forêt. » dans l'appli
      Et je lis « À la fin : elles passent la ligne ensemble. Le rival est devenu une amie. » dans l'appli

  Règle: Quel compagnon ? Une seule réponse par question

    Scénario: Pour un héros très prudent
      Étant donné le livre « Les amis, le duo et le rival » ouvert à la page « Jeu : quel compagnon ? »
      Alors je lis « Un héros très prudent, qui vérifie tout trois fois avant d'agir. » dans l'appli
      Quand je choisis la carte « 🐢 Un ami prudent » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Les spécialistes diraient plutôt 🦊 Une amie qui fonce. »
      Et la comparaison de mon hypothèse dit « Une amie qui fonce le pousse à oser »

  Règle: Fabriquer un duo : le contraste se mesure

    Scénario: Des caractères opposés font monter le contraste
      Étant donné le livre « Les amis, le duo et le rival » ouvert à la page « À toi : fabrique un duo »
      Alors je lis « Contraste de caractère : 0 sur 10. Ils se ressemblent beaucoup : essaie des caractères opposés. » dans l'appli
      Quand je règle le héros du duo sur « 🐢 Prudent » et son ami sur « 🦊 Fonceur »
      Alors je lis « Contraste de caractère : 2 sur 10. Ils se complètent : prudent / fonceur. » dans l'appli
