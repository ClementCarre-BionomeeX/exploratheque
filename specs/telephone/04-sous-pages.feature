# language: fr
# Un texte trop long pour l'écran est découpé en sous-pages : on ne fait jamais défiler.
# Code à écrire : commun/livre.js + commun/telephone.js (découpage, livre.sousPage, livre.sousPages, livre.allerSousPage).
# Cadrage : point 4 (« Lire » dépasse un écran pour 51 % des livres en 360×740, jusqu'à 3,1 écrans) et la règle
# « tout en un clic ». Contrat : CONTRAT.md, § 4.

@telephone @navigateur @a-faire
Fonctionnalité: Les sous-pages : un texte long se tourne, il ne défile pas
  Quand le texte d'une page ne tient pas sur l'écran, le livre le coupe en sous-pages « 1/2, 2/2 ». ▶ va à la
  sous-page suivante, puis à la page suivante ; ◀ fait le chemin inverse. Le numéro le dit : « Page 12/12 · 1/3 ».

  Règle: Une page longue est découpée ; une page courte ne l'est pas

    Plan du scénario: La longue page « Petit dictionnaire de la BD » sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert à la page « Petit dictionnaire de la BD »
      Alors la page est découpée en plusieurs sous-pages
      Et le numéro de la barre des pages compte les sous-pages : « Page n/N · a/b »
      Et je suis à la page 12, première sous-page
      Et chaque sous-page de la page tient à l'écran sans défiler, et rien n'y est coupé en deux (boîte d'hypothèse, image, tableau, bouton, titre)

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |
        | grand téléphone en portrait |
        | grand téléphone en paysage  |

    Scénario: Une page courte tient en une seule sous-page, et le numéro n'en parle pas
      Étant donné un petit téléphone en portrait
      Et le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Défi : la bonne tension »
      Alors la page tient en une seule sous-page
      Et la barre des pages dit « Page 5/9 »
      Et le texte ne défile pas

    Scénario: Une boîte « 🔬 Mon hypothèse » n'est jamais coupée entre deux sous-pages
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert à la page « Règle 1 : tout est relié »
      Alors la page est découpée en plusieurs sous-pages
      Et chaque sous-page de la page tient à l'écran sans défiler, et rien n'y est coupé en deux (boîte d'hypothèse, image, tableau, bouton, titre)

  Règle: ▶ et ◀ passent par les sous-pages avant de changer de page

    Scénario: ▶ va à la sous-page suivante, puis à la page suivante
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert à la page « Le compteur magique »
      Alors je suis à la page 4, première sous-page
      Quand je touche ▶ dans les barres
      Alors je suis toujours à la page 4
      Quand je touche ▶ jusqu'à la dernière sous-page
      Alors je suis à la page 4, dernière sous-page
      Quand je touche ▶ dans les barres
      Alors je suis à la page 5, première sous-page

    Scénario: ◀ revient à la DERNIÈRE sous-page de la page d'avant
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert à la page « Regarde les familles fusionner »
      Quand je touche ◀ dans les barres
      Alors je suis à la page 4, dernière sous-page
      Quand je touche ◀ dans les barres
      Alors je suis toujours à la page 4

    Scénario: À la première sous-page de la première page, ◀ est grisé ; à la deuxième, il est actif
      Étant donné un petit téléphone en paysage
      Et le livre « Le secret des labyrinthes parfaits » ouvert
      Alors le bouton « ◀ » est grisé
      Quand je touche ▶ dans les barres
      Alors le bouton « ◀ » est actif

    Scénario: Les points de progression comptent les pages, pas les sous-pages
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert à la page « Le compteur magique »
      Quand je touche ▶ dans les barres
      Alors les points de progression montrent 8 pages, dont la page 4 allumée

  Règle: Le découpage suit l'écran

    Scénario: Tourner l'appareil redécoupe la page, sans changer de page
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert à la page « Petit dictionnaire de la BD »
      Quand je tourne l'appareil
      Alors je suis à la page 12, première sous-page
      Et chaque sous-page de la page tient à l'écran sans défiler, et rien n'y est coupé en deux (boîte d'hypothèse, image, tableau, bouton, titre)

    Scénario: Ouvrir le sommaire ou changer d'onglet ne fait pas perdre ma sous-page
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert à la page « Le compteur magique »
      Quand je touche ▶ jusqu'à la dernière sous-page
      Et je touche l'onglet « Faire »
      Et je touche l'onglet « Lire »
      Alors je suis à la page 4, dernière sous-page

  Règle: Ce qui apparaît après coup dans le texte reste atteignable sans défiler

    Scénario: La réponse dévoilée après mon hypothèse se lit sur une sous-page, sans défiler
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert à la page « Règle 1 : tout est relié »
      Quand je touche ▶ jusqu'à la sous-page de ma boîte d'hypothèse
      Et je choisis la carte « Une partie est coupée du reste » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche l'onglet « Lire »
      Alors le texte ne défile pas
      Et je lis « 🔒 Hypothèse verrouillée » à l'écran, dans le texte
