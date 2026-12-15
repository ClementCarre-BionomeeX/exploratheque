# language: fr
# « 💾 Mes projets », dans tous les ateliers (ici : l'atelier à blocs des labyrinthes).
# Code : commun/projets.js (les emplacements, la galerie, la migration), commun/livre.js (le bouton 💾),
#        rayons/labyrinthes/blocs/projets-laby.js.
# Choix de Clément : des emplacements DANS l'appli, comme Scratch, jamais des fichiers de l'appareil ;
# à la première ouverture, le travail d'avant est copié dans « Mon projet » ET dans une copie de sécurité 🔒.

@navigateur
Fonctionnalité: Mes projets, des emplacements de sauvegarde comme dans Scratch
  Chaque atelier garde autant de projets qu'on veut, dans l'appareil, pour le joueur actif.
  Le bouton 💾, à côté de « 📚 Bibliothèque », dit le projet ouvert et ouvre la galerie.

  Règle: Le travail d'avant les projets n'est jamais perdu

    Scénario: À la première ouverture, le programme en cours devient « Mon projet », avec une copie de sécurité verrouillée
      Étant donné un joueur qui avait déjà un programme en cours dans l'atelier à blocs des labyrinthes, avant les projets
      Quand il ouvre l'atelier à blocs des labyrinthes
      Alors il y a 2 projets : « Mon projet » et « Mon projet — copie de sécurité »
      Et les deux sont identiques au programme d'avant
      Et « Mon projet — copie de sécurité » est verrouillé 🔒
      Et le bouton 💾 dit « Mon projet »
      Et l'atelier montre les mêmes blocs qu'avant
      Et l'ancien programme est resté à sa place, sans changer
      Quand il recharge l'atelier
      Alors il y a toujours 2 projets

  Règle: Un exemple ne remplace jamais un projet

    Scénario: Un « Montre-moi » charge un exemple, sans toucher à mon projet
      Étant donné un joueur qui avait déjà un programme en cours dans l'atelier à blocs des labyrinthes, avant les projets
      Et il ouvre l'atelier à blocs des labyrinthes
      Quand il touche le « Montre-moi » de l'exemple « Des sauts au hasard »
      Alors le bouton 💾 dit « Exemple : Des sauts au hasard »
      Et « Mon projet » est toujours identique au programme d'avant
      Et il y a toujours 2 projets
      Quand il change la taille de la grille en 7 × 7
      Alors un nouveau projet « Exemple : Des sauts au hasard » est créé, et c'est le projet ouvert
      Et « Mon projet » est toujours identique au programme d'avant

  Règle: La galerie

    Contexte:
      Étant donné un joueur qui avait déjà un programme en cours dans l'atelier à blocs des labyrinthes, avant les projets
      Et il ouvre l'atelier à blocs des labyrinthes

    Scénario: Nouveau projet, puis il se remplit tout seul
      Quand il ouvre la galerie 💾
      Et il crée un nouveau projet « Test neuf »
      Alors le bouton 💾 dit « Test neuf »
      Et l'atelier ne montre que le bloc 🏁
      Quand il change la taille de la grille en 4 × 4
      Alors le projet « Test neuf » a gardé une grille de 4 × 4
      Et « Mon projet » est toujours identique au programme d'avant

    Scénario: Renommer, dupliquer, jeter avec confirmation
      Quand il ouvre la galerie 💾
      Et il renomme « Mon projet » en « Mon chemin »
      Alors le bouton 💾 dit « Mon chemin »
      Quand il duplique « Mon chemin »
      Alors il y a un projet « Mon chemin (copie) » identique
      Quand il veut jeter « Mon chemin (copie) » et répond Non
      Alors le projet « Mon chemin (copie) » existe toujours
      Quand il veut jeter « Mon chemin (copie) » et répond Oui
      Alors le projet « Mon chemin (copie) » n'existe plus

    Scénario: Un projet verrouillé ne se jette pas, et s'ouvre en copie
      Quand il ouvre la galerie 💾
      Alors le bouton pour jeter « Mon projet — copie de sécurité » est grisé
      Quand il ouvre « Mon projet — copie de sécurité »
      Alors le bouton 💾 dit « Mon projet (copie) »
      Quand il change la taille de la grille en 10 × 10
      Alors « Mon projet — copie de sécurité » n'a pas changé d'un octet
