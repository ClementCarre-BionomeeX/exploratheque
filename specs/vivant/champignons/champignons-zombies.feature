# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — « Les champignons zombies » (livre « vivant/champignons-zombies »).
# Code : rayons/vivant/livres/champignons-zombies.js (le cycle raconté simplement, le jeu « où et quand la fourmi va-t-elle mordre ? »,
#        les observations des scientifiques : 26 cm, côté nord, vers midi).

@navigateur
Fonctionnalité: Les champignons zombies : où et quand la fourmi mord-elle ?
  Un champignon change le comportement d'une fourmi, qui va mordre une feuille à un endroit très précis.
  Je règle la hauteur, le côté et l'heure, je verrouille, puis je compare avec ce qu'ont observé les scientifiques.

  Règle: Le cycle se raconte étape par étape, simplement

    Scénario: La première étape, puis la suivante
      Étant donné le livre « Les champignons zombies » ouvert à la page « Le cycle, étape par étape »
      Alors je lis « Le cycle du champignon (raconté simplement) » dans l'appli
      Et je lis « 🌬️ Une spore tombe » dans l'appli
      Quand je touche le bouton « Étape suivante ▶ » de l'appli
      Alors je lis « 🌀 Le champignon grandit » dans l'appli

  Règle: Le jeu de la morsure : mes réglages d'abord, les observations ensuite

    Scénario: Mes réglages de départ sont loin des observations : 0 sur 3, et pourquoi
      Étant donné le livre « Les champignons zombies » ouvert à la page « À toi : où et quand ? »
      Alors l'aide « 📖 Comment lire ce schéma » est déjà dépliée et explique en 4 points, dont « C'est un schéma du sous-bois vu de côté »
      Et je ne lis pas « observé : 26 cm » dans l'appli
      Quand je touche le bouton « 🔒 Je verrouille et je compare » de l'appli
      Alors je lis « 0 sur 3 comme les observations. » dans l'appli
      Et je lis « 📏 Hauteur : 45 cm, 19 cm plus haut que les 26 cm observés. Plus haut, l'air est plus sec : le champignon y pousse mal. » dans l'appli
      Et je lis « 🧭 Côté sud ; les scientifiques ont observé le côté nord, où l'air est plus humide. » dans l'appli
      Et je lis « 🕒 17 h ; les morsures observées en Thaïlande ont lieu ensemble, vers midi au soleil. » dans l'appli
      Et dans l'appli, le bouton « 🔒 Hypothèse verrouillée » est grisé
      Et la réussite « morsure » n'est pas notée dans le livre

    Scénario: 26 cm, côté nord, midi : 3 sur 3
      Étant donné le livre « Les champignons zombies » ouvert à la page « À toi : où et quand ? »
      Quand je règle le curseur « Hauteur » de l'appli sur 26
      Et je règle le curseur « Heure » de l'appli sur 12
      Et je touche le bouton « ⬅ côté nord » de l'appli
      Et je touche le bouton « 🔒 Je verrouille et je compare » de l'appli
      Alors je lis « 3 sur 3 comme les observations. » dans l'appli
      Et je lis « 🧭 Côté nord, comme observé : l'air y est le plus humide. » dans l'appli
      Et la réussite « morsure » est notée dans le livre

    Scénario: La page suivante montre les observations des scientifiques
      Étant donné le livre « Les champignons zombies » ouvert à la page « Pourquoi si précis ? »
      Alors je lis « Ce qu'ont observé les scientifiques » dans l'appli
      Et je lis « 🕒 12 h : vers midi, comme les morsures observées en Thaïlande. » dans l'appli

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Le champignon ne fait pas disparaître les fourmis
      Étant donné le livre « Les champignons zombies » ouvert à la page « Un équilibre naturel »
      Quand je choisis la carte « Oui, peu à peu » de mon hypothèse
      Et je choisis la raison « Il est trop efficace pour que les fourmis résistent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, peu à peu. Ce qui se passe : Non : les deux continuent de vivre. »
      Et la comparaison de mon hypothèse dit « C'est un équilibre : le champignon et les fourmis vivent ensemble depuis des millions d'années. »
      Et la règle rappelée sous la comparaison dit « Il touche des fourmis… mais les colonies, très nombreuses, continuent de vivre. »
      Et la page montre au moins 3 photos, toutes chargées
