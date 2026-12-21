# language: fr
# Rayon Labyrinthes — le livre « Le secret des labyrinthes parfaits » (livre.html?l=labyrinthes/secret).
# Code : rayons/labyrinthes/livres/secret.js, rayons/labyrinthes/boite/methodes/familles.js, rayons/labyrinthes/boite/atelier.js (l'atelier jugé sur le résultat), rayons/labyrinthes/boite/juge.js (jugerLibre).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le secret des labyrinthes parfaits
  Le premier livre du rayon : un labyrinthe est parfait quand tout est relié (règle 1) et qu'il n'y a
  aucune boucle (règle 2). Le compteur magique : il faut exactement « cases − 1 » passages.

  Règle: Entre deux cases d'un labyrinthe parfait, il y a un chemin, et un seul

    Scénario: Je touche deux cases, et le seul chemin entre les deux s'allume
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Un labyrinthe parfait »
      Alors la suite du texte « Recommence avec d'autres cases » est encore cachée
      Et l'établi de démonstration dit « Touche une case de départ… »
      Quand je touche la première case (A1) puis la dernière case du labyrinthe de démonstration
      Alors l'établi de démonstration dit « De A1 à »
      Et l'établi de démonstration dit « : un seul chemin, »
      Et le labyrinthe de démonstration montre au moins 3 cases en vert
      Et la suite du texte « Recommence avec d'autres cases : il y a toujours un chemin… et jamais deux différents. » est maintenant visible

  Règle: À toi de jouer — je casse des murs comme je veux, le juge regarde le résultat et le compteur magique

    Scénario: Un labyrinthe parfait 5 × 5 a exactement 24 passages
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le secret des labyrinthes parfaits »
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Alors le compteur de l'atelier affiche 24 passages pour 24 attendus
      Quand je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et la bulle dit « Bravo, ton labyrinthe est parfait ! »
      Et la bulle dit « Aucune boucle : entre deux cases, il n'y a qu'un seul chemin. »

    Scénario: Un mur cassé de trop : 25 passages, donc une boucle
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le secret des labyrinthes parfaits »
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je casse un mur de plus dans l'atelier, le premier encore debout
      Alors le compteur de l'atelier affiche 25 passages pour 24 attendus
      Quand je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle dit « Une boucle (cases en rouge) »
      Et la bulle dit « Compteur : 25 passages pour 25 cases (il en faut 24). »

    Scénario: Un passage en moins : 23 passages, donc une partie coupée
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le secret des labyrinthes parfaits »
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je remets le mur d'un passage dans l'atelier, le dernier que j'ai cassé
      Alors le compteur de l'atelier affiche 23 passages pour 24 attendus
      Quand je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle dit « Pas tout relié »
      Et le plateau de l'atelier montre au moins 1 case en violet

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Règle 1 : tout est relié » : je parie « Une partie est coupée du reste », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Règle 1 : tout est relié »
      Alors mon hypothèse me demande « Dans ce labyrinthe parfait, on remet un seul mur, sur un passage. Que se passe-t-il ? »
      Et le bouton « Remontre-moi un labyrinthe coupé » du texte est encore caché
      Quand je choisis la carte « Une partie est coupée du reste » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une partie est coupée du reste. C'est bien ce qui se passe ! Chaque passage d'un labyrinthe parfait est indispensable : le boucher coupe le labyrinthe en deux morceaux. »
      Et le bouton « Remontre-moi un labyrinthe coupé » du texte est maintenant visible

    Scénario: Page « Règle 1 : tout est relié » : je parie « Rien : on passe par un autre chemin », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Règle 1 : tout est relié »
      Alors mon hypothèse me demande « Dans ce labyrinthe parfait, on remet un seul mur, sur un passage. Que se passe-t-il ? »
      Et le bouton « Remontre-moi un labyrinthe coupé » du texte est encore caché
      Quand je choisis la carte « Rien : on passe par un autre chemin » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Rien : on passe par un autre chemin. Ce qui arrive : Une partie est coupée du reste. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi un labyrinthe coupé » du texte est maintenant visible

    Scénario: Page « Règle 2 : pas de boucle » : je parie « Toujours une boucle », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Règle 2 : pas de boucle »
      Alors mon hypothèse me demande « Dans ce labyrinthe parfait, on casse un seul mur de plus, n'importe lequel. Est-ce qu'on fabrique forcément une boucle ? »
      Et le bouton « Remontre-moi une boucle » du texte est encore caché
      Quand je choisis la carte « Toujours une boucle » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours une boucle. C'est bien ce qui se passe ! Le mur cassé ouvre un deuxième chemin entre deux cases déjà reliées : chemin + nouveau passage = une boucle, à chaque fois. »
      Et le bouton « Remontre-moi une boucle » du texte est maintenant visible

    Scénario: Page « Règle 2 : pas de boucle » : je parie « Seulement si on n'a pas de chance », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Règle 2 : pas de boucle »
      Alors mon hypothèse me demande « Dans ce labyrinthe parfait, on casse un seul mur de plus, n'importe lequel. Est-ce qu'on fabrique forcément une boucle ? »
      Et le bouton « Remontre-moi une boucle » du texte est encore caché
      Quand je choisis la carte « Seulement si on n'a pas de chance » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Seulement si on n'a pas de chance. Ce qui arrive : Toujours une boucle. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi une boucle » du texte est maintenant visible

    Scénario: Page « Le compteur magique » : je parie « 11 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Le compteur magique »
      Alors mon hypothèse me demande « Combien de murs faut-il casser, au minimum, pour qu'il ne reste qu'une seule famille sur ces 12 cases ? »
      Et le bouton « Casse un mur au hasard » du texte est encore caché
      Quand j'écris « 11 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 11 murs. Le résultat : 11 murs. Pile la bonne valeur ! 12 familles → 1 famille : 11 fusions, donc au moins 11 murs. C'est le compteur magique : cases − 1. »
      Et le bouton « Casse un mur au hasard » du texte est maintenant visible

    Scénario: Page « Le compteur magique » : je parie « 6 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Le compteur magique »
      Alors mon hypothèse me demande « Combien de murs faut-il casser, au minimum, pour qu'il ne reste qu'une seule famille sur ces 12 cases ? »
      Et le bouton « Casse un mur au hasard » du texte est encore caché
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 murs. Le résultat : 11 murs. Il y a 5 murs d'écart : le résultat est plus grand que ce que tu pensais. 12 familles → 1 famille : 11 fusions, donc au moins 11 murs. C'est le compteur magique : cases − 1. »
      Et le bouton « Casse un mur au hasard » du texte est maintenant visible

    Scénario: Page « Regarde les familles fusionner » : je parie « 6 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Regarde les familles fusionner »
      Alors mon hypothèse me demande « Cette grille de 4 × 3 a 17 murs intérieurs. Quand il ne restera qu'une famille, combien de murs intérieurs seront encore debout ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « 12 familles au départ, 1 à la fin : il a fallu exactement 11 fusions, donc 11 passages. » est encore cachée
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 murs. Le résultat : 6 murs. Pile la bonne valeur ! »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « 12 familles au départ, 1 à la fin : il a fallu exactement 11 fusions, donc 11 passages. » est maintenant visible

    Scénario: Page « Regarde les familles fusionner » : je parie « 9 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le secret des labyrinthes parfaits » ouvert à la page « Regarde les familles fusionner »
      Alors mon hypothèse me demande « Cette grille de 4 × 3 a 17 murs intérieurs. Quand il ne restera qu'une famille, combien de murs intérieurs seront encore debout ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « 12 familles au départ, 1 à la fin : il a fallu exactement 11 fusions, donc 11 passages. » est encore cachée
      Quand j'écris « 9 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 murs. Le résultat : 6 murs. Il y a 3 murs d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « 12 familles au départ, 1 à la fin : il a fallu exactement 11 fusions, donc 11 passages. » est maintenant visible
