# language: fr
# Rayon Faire de la science, planche « 📏 Mesurer et modéliser » — « Tous les modèles sont faux… » (livre « science/modeles »).
# Code : rayons/science/livres/modeles.js (les 15 pages et leurs applis), rayons/science/modeles/calculs.js (pendule, haricot,
#        scarabées, marche, tirs sur l'or, Balmer), rayons/science/modeles/faits.js (les faits sourcés), rayons/science/modeles/images/.

Fonctionnalité: Tous les modèles sont faux… mais certains sont utiles
  Un modèle est une recette ou une carte qui oublie des choses exprès. Je compare des recettes (le pendule, le haricot,
  les scarabées, la carte), puis je suis cinq cartes de l'atome, de Dalton au nuage.

  Règle: Les recettes du livre, calculées (moteur, sans navigateur)

    Scénario: Le pendule : quatre fois plus long, seulement deux fois plus lent
      Alors un pendule de 0,25 m a une période de 1,00 s
      Et un pendule de 1 m a une période de 2,01 s
      Et un pendule de 4 m a une période de 4,01 s

    Scénario: La règle droite prédit mieux que le serpent qui passe par tous les points
      Alors sur 50 haricots différents, la règle droite prédit mieux les jours suivants que le serpent 50 fois

    Scénario: La recette « ×2 » est très bonne au début, puis elle oublie la nourriture
      Alors la recette « ×2 » annonce 1 024 scarabées à la génération 9
      Et la recette « ×2 » annonce 2 097 152 scarabées à la génération 20
      Et la recette « ×2 » annonce plus du double de ce qu'on compte à partir de la génération 9
      Et aucun comptage de la boîte ne dépasse de beaucoup les 1 000 scarabées qu'elle peut nourrir

    Scénario: La carte ne montre pas les montées : le plus court n'est pas le plus rapide
      Alors à pied, 5 km à plat prennent 60 minutes, et 5 km avec 600 m de montée 120 minutes
      Et sur la carte du livre, le chemin « tout droit, par la colline » (4 km, 400 m de montée) prend 88 minutes
      Et sur la carte du livre, le chemin « en faisant le tour » (6 km, 0 m de montée) prend 72 minutes

    Scénario: Tirer sur l'or : seul l'atome de Rutherford renvoie des particules
      Alors sur 1000 tirs, l'atome de « Thomson » renvoie aucune particule en arrière
      Et sur 1000 tirs, l'atome de « Rutherford » renvoie au moins une particule en arrière

    Scénario: Les quatre couleurs de l'hydrogène sortent de la formule de Balmer
      Alors la formule de Balmer donne 656, 486, 434, 410 nanomètres pour les barreaux 3, 4, 5 et 6

  @navigateur
  Règle: Mon hypothèse d'abord, sur trois modèles qui ont une limite

    Scénario: La règle et le serpent : je parie sur la règle
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « La règle et le serpent »
      Quand je choisis la carte « 📏 La règle » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la règle rappelée sous la comparaison dit « La règle suit la tendance sans suivre les petites erreurs »

    Scénario: Les scarabées qui doublent : à une génération près
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « Les scarabées qui doublent »
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : génération 9. Tu étais proche : seulement 1 d'écart. »
      Et la comparaison de mon hypothèse dit « À la génération 9, la recette ×2 dit 1 024 mais on en compte 496. »
      Et la règle rappelée sous la comparaison dit « Quand la boîte est presque pleine, ils ne peuvent plus doubler »

    Scénario: La carte n'est pas le terrain : la surprise est présentée comme une chance d'apprendre
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « La carte n'est pas le terrain »
      Quand je choisis la carte « Tout droit (le plus court) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Par le tour. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « La carte ne montre peut-être pas tout (les montées) »

  @navigateur
  Règle: Le pendule : je mesure, puis deux recettes s'affrontent

    Scénario: Chaque mesure du pendule devient une phrase et un point du graphique
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « Mesurer un pendule »
      Quand je touche le bouton « Montre-moi 5 longueurs » de la page de gauche
      Alors je lis « Ficelle de 100 cm : 10 allers-retours en » dans l'appli
      Et je lis « Plus la ficelle est longue, plus le pendule est lent. » dans la page de gauche

    Scénario: Pour la corde de 2 m du préau, la règle droite et la racine ne prédisent pas la même chose
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « Deux recettes, un pari »
      Quand je touche le bouton « Montre-moi (mesure 5 longueurs) » de la page de gauche
      Alors je lis « Pour la corde de 2 m du préau : la règle droite prédit » dans l'appli

  @navigateur
  Règle: Cinq cartes de l'atome, chacune avec ce qu'elle explique et ce qu'elle n'explique pas

    Scénario: La carte de Bohr dit ce qu'elle explique et ce qu'elle n'explique pas
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « Une chose que personne ne voit »
      Quand je touche le bouton « Bohr1913 » de l'appli
      Alors je lis « ✔ Ce qu'il explique : Les couleurs de l'hydrogène, et les couches de l'atelier de chimie. » dans l'appli
      Et je lis « ✘ Ce qu'il n'explique pas : L'hélium et les gros atomes. » dans l'appli

    Plan du Scénario: Le portrait de la page « <page> » est chargé et crédité
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « <page> »
      Alors la page montre au moins 1 photo, toutes chargées
      Et je lis « <crédit> » dans l'appli

      Exemples:
        | page                              | crédit                                                           |
        | Dalton : la petite boule          | Image : John Dalton, Public domain, Wikimedia Commons            |
        | Thomson : la boule avec des grains | Image : auteur non indiqué, Public domain, Wikimedia Commons     |
        | Bohr : les barreaux               | Image : Jan Homann, CC BY-SA 3.0, Wikimedia Commons              |
        | Le nuage                          | Image : PoorLeno (talk), Public domain, Wikimedia Commons        |

    Scénario: Rutherford : sur 50 tirs, certaines particules reviennent
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « Rutherford : tirer sur l'or »
      Quand je touche le bouton « Montre-moi 50 tirs sur chaque atome » de la page de gauche
      Alors je lis « Certaines particules reviennent ! » dans l'appli

    Scénario: Bohr : l'électron qui tombe d'un barreau envoie une couleur précise, et je retrouve les quatre
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « Bohr : les barreaux »
      Quand je touche le bouton « du barreau 3 au 2 » de l'appli
      Alors je lis « L'électron tombe du barreau 3 au barreau 2 : il envoie une lumière de 656 nanomètres. Couleurs trouvées : 1 sur 4. » dans l'appli
      Quand je touche le bouton « du barreau 4 au 2 » de l'appli
      Et je touche le bouton « du barreau 5 au 2 » de l'appli
      Et je touche le bouton « du barreau 6 au 2 » de l'appli
      Alors je lis « il envoie une lumière de 410 nanomètres. 🎉 Les 4 couleurs de l'hydrogène ! Compare avec la vraie photo dessous. » dans l'appli

    Scénario: Le nuage : 200 regards dessinent où l'électron se trouve souvent
      Étant donné le livre « Tous les modèles sont faux… » ouvert à la page « Le nuage »
      Quand je touche le bouton « Montre-moi 200 regards » de la page de gauche
      Alors je lis « regards 200 » dans l'appli
      Et je lis « Le cercle pointillé : le barreau 1 de Bohr. » dans l'appli
