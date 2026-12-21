# language: fr
# Rayon Probabilités : les dés — le livre « La forme des dés » (livre.html?l=probabilites/forme-des).
# Code : rayons/probabilites/livres/forme-des.js (les pages), formes/polyedres.js (les solides, plier un coin : calculs purs),
#        formes/appli.js (la galerie, le coin à plier, les familles, les dés longs), formes/vue3d.js (le dessin qui tourne).

Fonctionnalité: La forme des dés
  Un dé est juste quand toutes ses faces sont pareilles pour lui. Il n'existe que cinq solides parfaits ;
  les doubles pyramides, les trapézoèdres et les dés longs donnent les autres nombres de faces.

  Règle: Les calculs des solides (sans navigateur)

    Plan du scénario: Sommets, arêtes, faces, et le compte d'Euler qui fait toujours 2
      Étant donné le solide « <solide> » du livre des formes
      Alors il a <S> sommets, <A> arêtes et <F> faces
      Et son compte d'Euler S − A + F vaut 2

      Exemples:
        | solide     | S  | A  | F  |
        | tetraedre  | 4  | 6  | 4  |
        | cube       | 8  | 12 | 6  |
        | octaedre   | 6  | 12 | 8  |
        | dodecaedre | 20 | 30 | 12 |
        | icosaedre  | 12 | 30 | 20 |
        | d10        | 12 | 20 | 10 |
        | d30        | 32 | 60 | 30 |
        | long5      | 20 | 35 | 17 |

    Scénario: Seulement cinq façons de plier un coin avec des polygones réguliers
      Quand j'essaie de plier 3, 4, 5 ou 6 triangles, carrés, pentagones ou hexagones autour d'un coin
      Alors seuls ces coins se plient :
        | polygones    | angles | trou | solide           |
        | 3 triangles  | 180°   | 180° | tétraèdre (D4)   |
        | 4 triangles  | 240°   | 120° | octaèdre (D8)    |
        | 5 triangles  | 300°   | 60°  | icosaèdre (D20)  |
        | 3 carrés     | 270°   | 90°  | cube (D6)        |
        | 3 pentagones | 324°   | 36°  | dodécaèdre (D12) |
      Et 6 triangles, 4 carrés et 3 hexagones restent à plat : pile 360°

    Scénario: Un dé long n'a que ses rectangles qui comptent
      Étant donné le solide « long5 » du livre des formes
      Alors 5 de ses faces comptent, numérotées 1, 2, 3, 4, 5

  @navigateur
  Règle: La fiche de chaque dé compte ses faces, ses sommets et ses arêtes

    Scénario: Le cube, puis le D20
      Étant donné le livre « La forme des dés » ouvert à la page « Qu'est-ce qu'un dé juste ? »
      Alors je lis « D6 : cube » dans l'appli
      Et la fiche du dé dit « 6 faces 8 sommets 12 arêtes »
      Et la fiche du dé dit « S − A + F = 8 − 12 + 6 = 2 »
      Et la fiche du dé dit « Faces toutes pareilles : oui ✔ (des carrés) »
      Et la fiche du dé dit « Chance de chaque résultat : 1/6 ≈ 16,7 % »
      Quand je touche le bouton « Et un D20 »
      Alors la fiche du dé dit « S − A + F = 12 − 30 + 20 = 2 »
      Et la fiche du dé dit « Chance de chaque résultat : 1/20 = 5 % »

    Scénario: Le compte d'Euler du D30
      Étant donné le livre « La forme des dés » ouvert à la page « Le compte d'Euler »
      Alors la fiche du dé est voilée
      Et le bouton « Le D30 » reste bloqué tant que je n'ai pas verrouillé mon hypothèse
      Quand j'écris « 30 » comme hypothèse
      Et je choisis la raison « Ça dépend du nombre de faces »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30. Le résultat : 2. »
      Et la comparaison de mon hypothèse dit « Le D30 : 32 − 60 + 30 = 2. »
      Et la règle rappelée sous la comparaison dit « 32 − 60 + 30 = 2 quand même »
      Et la fiche du dé n'est plus voilée
      Et la fiche du dé dit « S − A + F = 32 − 60 + 30 = 2 »

  @navigateur
  Règle: Autour d'un coin, les angles doivent faire moins de 360° pour qu'on puisse plier

    Contexte:
      Étant donné le livre « La forme des dés » ouvert à la page « Plier autour d'un coin »

    Scénario: Trois carrés font le coin du cube
      Alors je lis « 3 carrés autour d'un coin » dans l'appli
      Et la jauge des angles dit « 3 × 90° = 270° : moins que 360°. Il reste un trou de 90°. »
      Et la jauge des angles dit « celui du cube (D6) »
      Quand je touche le bouton « 🖐 Plier »
      Alors je lis « Tu as plié un coin ! » dans la page de gauche

    Plan du scénario: Je choisis le polygone et combien j'en mets
      Quand je choisis « <polygone> » pour « Polygone »
      Et je choisis « <combien> » pour « Combien autour du coin »
      Alors la jauge des angles dit « <jauge> »
      Et le bouton « 🖐 Plier » de la forme des dés est <bouton>

      Exemples:
        | polygone  | combien | jauge                                                        | bouton     |
        | triangle  | 5       | 5 × 60° = 300° : moins que 360°. Il reste un trou de 60°.    | utilisable |
        | pentagone | 3       | 3 × 108° = 324° : moins que 360°. Il reste un trou de 36°.   | utilisable |
        | hexagone  | 3       | 3 × 120° = 360° : pile un tour complet.                      | grisé      |
        | carré     | 4       | 4 × 90° = 360° : pile un tour complet.                       | grisé      |
        | pentagone | 4       | 4 × 108° = 432° : plus qu'un tour !                          | grisé      |

  @navigateur
  Règle: Pas de sixième solide parfait

    Scénario: Six triangles restent à plat
      Étant donné le livre « La forme des dés » ouvert à la page « Pourquoi pas un sixième ? »
      Quand je choisis la carte « Ça fait un coin pointu, un 6e solide » de mon hypothèse
      Et je choisis la raison « Plus de triangles, plus pointu »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Rien : ils restent à plat, sans trou. Une surprise »
      Et la comparaison de mon hypothèse dit « 6 × 60° = 360° : un tour complet, aucun trou à refermer. »
      Et la jauge des angles dit « 6 × 60° = 360° : pile un tour complet. »
      Et je lis « Ça fait 5 façons, donc 5 solides, pas un de plus. » dans la page de gauche

  @navigateur
  Règle: Doubles pyramides et trapézoèdres : des faces pareilles, en nombre pair

    Scénario: Je règle n et la hauteur d'une double pyramide
      Étant donné le livre « La forme des dés » ouvert à la page « Les doubles pyramides »
      Alors je lis « Double pyramide à 8 faces » dans l'appli
      Quand je règle le curseur « n : la moitié du nombre de faces » de la forme des dés sur 7
      Alors je lis « Double pyramide à 14 faces » dans l'appli
      Et je lis « n = 7 → 2 × 7 = 14 faces » dans l'appli
      Et la fiche du dé dit « Chance de chaque résultat : 1/14 ≈ 7,1 % »
      Et la fiche du dé dit « ✔ Bonne forme pour rouler et s'arrêter. »
      Quand je règle le curseur « hauteur des pointes » de la forme des dés sur 0.3
      Alors la fiche du dé dit « ⚠ Très plat : il retombe presque toujours sur une moitié, comme un palet. »

    Scénario: L'octaèdre est une double pyramide, le cube est un trapézoèdre
      Étant donné le livre « La forme des dés » ouvert à la page « Les doubles pyramides »
      Quand je touche le bouton « Une double pyramide célèbre »
      Alors je lis « C'est l'octaèdre, notre D8 ! » dans la page de gauche
      Et la fiche du dé dit « Faces régulières (côtés et coins tous égaux) : oui »
      Quand je tourne les pages jusqu'à « Le D10, un trapézoèdre »
      Alors je lis « Trapézoèdre à 10 faces » dans l'appli
      Quand je touche le bouton « Un trapézoèdre surprise »
      Alors je lis « Trapézoèdre à 6 faces » dans l'appli
      Et la fiche du dé dit « Faces toutes pareilles : oui ✔ (des carrés) »
      Et je lis « le trapézoèdre devient… un cube posé sur un coin ! » dans la page de gauche

  @navigateur
  Règle: Les dés longs : on lit la face du dessus, ou l'arête du haut quand le nombre de faces est impair

    Scénario: Je lance un D4 long, puis un D5 long
      Étant donné le livre « La forme des dés » ouvert à la page « Les dés imprimés à la maison »
      Alors je lis « Dé long à 4 faces, posé sur la table » dans l'appli
      Et je lis « On lit la face du dessus. » dans l'appli
      Et la fiche du dé dit « Faces qui comptent : les 4 rectangles. »
      Quand je touche le bouton « 🎲 Lancer le dé long »
      Alors je lis « (la face du dessus, en jaune) » dans l'appli
      Et le compteur des lancers indique « 1 lancer »
      Et je lis « Il s'est arrêté couché sur un rectangle : jamais sur une pointe ! » dans la page de gauche
      Quand je choisis « D5 » pour « Dé long »
      Alors je lis « On lit l'arête du haut. » dans l'appli
      Quand je touche le bouton « 🎲 Lancer le dé long »
      Alors je lis « (écrit sur l'arête du haut, en orange) » dans l'appli

    Scénario: En haut d'un dé long à 5 faces, il y a une arête
      Étant donné le livre « La forme des dés » ouvert à la page « Pourquoi lire l'arête du haut ? »
      Quand je choisis la carte « Une face bien à plat » de mon hypothèse
      Et je choisis la raison « Comme le D4 long : une face »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Une arête (un bord). Une surprise »
      Et la règle rappelée sous la comparaison dit « Avec un nombre impair de côtés, il y a toujours un coin en face d'un côté. »
      Et la fiche du dé dit « Posé sur une face, en haut il y a une arête. »

    Scénario: 10 000 lancers du D7 long : chaque face environ 1 fois sur 7
      Étant donné le livre « La forme des dés » ouvert à la page « Vérifier : chaque face 1 fois sur N »
      Quand j'écris « 1400 » comme hypothèse
      Et je choisis la raison « 10 000 ÷ 7, à peu près »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 400 fois. »
      Et la comparaison de mon hypothèse me trouve proche du résultat
      Et la comparaison de mon hypothèse dit « 10 000 ÷ 7 ≈ 1 429 : le hasard tombe tout près. »
      Et le compteur des lancers indique « 10 000 lancers »
      Et chaque barre pleine du graphique des lancers est à moins de 2 points de pourcentage de son contour pointillé
