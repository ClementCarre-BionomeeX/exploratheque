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
      Étant donné le livre du vivant « Les champignons zombies » ouvert à la page « Le cycle, étape par étape »
      Alors je lis dans l'appli du livre : « Le cycle du champignon (raconté simplement) »
      Et je lis dans l'appli du livre : « 🌬️ Une spore tombe »
      Quand je touche dans l'appli le bouton « Étape suivante ▶ »
      Alors je lis dans l'appli du livre : « 🌀 Le champignon grandit »

  Règle: Le jeu de la morsure : mes réglages d'abord, les observations ensuite

    Scénario: Mes réglages de départ sont loin des observations : 0 sur 3, et pourquoi
      Étant donné le livre du vivant « Les champignons zombies » ouvert à la page « À toi : où et quand ? »
      Alors l'aide « 📖 Comment lire ce schéma » est déjà dépliée et explique en 4 points, dont « C'est un schéma du sous-bois vu de côté »
      Et l'appli du livre ne montre pas : « observé : 26 cm »
      Quand je touche dans l'appli le bouton « 🔒 Je verrouille et je compare »
      Alors je lis dans l'appli du livre : « 0 sur 3 comme les observations. »
      Et je lis dans l'appli du livre : « 📏 Hauteur : 45 cm, 19 cm plus haut que les 26 cm observés. Plus haut, l'air est plus sec : le champignon y pousse mal. »
      Et je lis dans l'appli du livre : « 🧭 Côté sud ; les scientifiques ont observé le côté nord, où l'air est plus humide. »
      Et je lis dans l'appli du livre : « 🕒 17 h ; les morsures observées en Thaïlande ont lieu ensemble, vers midi au soleil. »
      Et dans l'appli, le bouton « 🔒 Hypothèse verrouillée » est grisé
      Et le trophée « morsure » de ce livre n'est pas gagné

    Scénario: 26 cm, côté nord, midi : 3 sur 3
      Étant donné le livre du vivant « Les champignons zombies » ouvert à la page « À toi : où et quand ? »
      Quand je glisse le curseur « Hauteur » de l'appli jusqu'à 26
      Et je glisse le curseur « Heure » de l'appli jusqu'à 12
      Et je touche dans l'appli le bouton « ⬅ côté nord »
      Et je touche dans l'appli le bouton « 🔒 Je verrouille et je compare »
      Alors je lis dans l'appli du livre : « 3 sur 3 comme les observations. »
      Et je lis dans l'appli du livre : « 🧭 Côté nord, comme observé : l'air y est le plus humide. »
      Et le trophée « morsure » de ce livre est gagné

    Scénario: La page suivante montre les observations des scientifiques
      Étant donné le livre du vivant « Les champignons zombies » ouvert à la page « Pourquoi si précis ? »
      Alors je lis dans l'appli du livre : « Ce qu'ont observé les scientifiques »
      Et je lis dans l'appli du livre : « 🕒 12 h : vers midi, comme les morsures observées en Thaïlande. »

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Le champignon ne fait pas disparaître les fourmis
      Étant donné le livre du vivant « Les champignons zombies » ouvert à la page « Un équilibre naturel »
      Quand je choisis la carte « Oui, peu à peu » de mon hypothèse
      Et je choisis la raison « Il est trop efficace pour que les fourmis résistent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, peu à peu. Ce qui se passe : Non : les deux continuent de vivre. »
      Et la comparaison de mon hypothèse dit « C'est un équilibre : le champignon et les fourmis vivent ensemble depuis des millions d'années. »
      Et la règle rappelée après mon hypothèse est « Il touche des fourmis… mais les colonies, très nombreuses, continuent de vivre. »
      Et la page montre au moins 3 photos, toutes chargées
