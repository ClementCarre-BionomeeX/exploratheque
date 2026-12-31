// SPDX-License-Identifier: LGPL-3.0-or-later
// Les prérequis des livres : LA source unique (les catalogues des rayons n'en portent pas).
// « livre » → [{ id, pourquoi }] : on conseille de lire « id » avant « livre », pour la raison « pourquoi » (une ligne).
// Règles (vérifiées par tests/parcours-check.mjs) :
//   - seulement les prérequis DIRECTS (pas de doublon déjà impliqué par un autre prérequis) ;
//   - aucun cycle ; chaque id existe dans un catalogue ;
//   - un prérequis = le livre se sert vraiment d'une idée ou d'un atelier expliqué dans l'autre
//     (un simple renvoi « pour aller plus loin » n'en est pas un).
// Les choix discutables sont dans QUESTIONS.md (section « Parcours »), les manques dans rayons/parcours/TROUS.md.
const p = (id, pourquoi) => ({ id, pourquoi });

export default {
  'vivant/couleurs-insectes': [p('atomes/lumiere-couleurs', 'les couleurs sans peinture : la structure')],
  'atomes/lumiere-couleurs': [p('science/modeles', 'un électron qui change de marche donne une couleur (modèle de Bohr)'), p('science/unites-si', 'la règle des couleurs est en nanomètres, et la lumière vibre en hertz')],
  'atomes/atelier-chimie': [p('atomes/atome', 'protons, neutrons et électrons : ce qu\'on assemble dans le Lego d\'atomes')],
  // ---------- Atomes ----------
  'atomes/tableau': [p('atomes/atelier-chimie', 'les atomes et leurs électrons du dehors, qu\'on assemble dans l\'atelier, expliquent la forme du tableau')],
  'atomes/duel': [p('atomes/tableau', 'les cartes comparent les propriétés des éléments qu\'on colorie dans le tableau')],
  'atomes/qui-suis-je': [p('atomes/tableau', 'les indices parlent de colonnes, de lignes et de propriétés du tableau')],

  // ---------- Robots : l'électricité ----------
  'robots/electricite': [p('atomes/atelier-chimie', 'l\'électricité, ce sont des électrons, les grains du dehors des atomes')],
  'robots/circuit': [p('robots/electricite', 'le courant (des électrons qui avancent) doit faire le tour')],
  'robots/tension-courant': [p('robots/circuit', 'on mesure la poussée et le débit dans la boucle du circuit')],
  'robots/composants': [p('robots/tension-courant', 'choisir une résistance pour une LED demande les volts, les ampères et les ohms')],
  'robots/lire-schema': [p('robots/composants', 'chaque symbole du schéma est une pièce de la boîte des composants')],
  'robots/labo-circuits': [p('robots/lire-schema', 'le labo se monte et se lit comme un schéma')],
  'robots/securite': [p('robots/electricite', 'pourquoi la prise du mur est dangereuse et la petite pile non')],

  // ---------- Robots : dans la puce ----------
  'robots/semi-conducteurs': [
    p('robots/electricite', 'les conducteurs et les isolants, déjà rangés en deux familles'),
    p('atomes/tableau', 'le silicium et ses voisins de colonne, avec leurs 4 électrons du dehors')],
  'robots/dopage': [p('robots/semi-conducteurs', 'on ajoute des intrus au cristal de silicium')],
  'robots/jonction-pn': [
    p('robots/dopage', 'une zone N touche une zone P'),
    p('robots/labo-circuits', 'la diode et la LED du labo, et leur seuil, enfin expliqués'), p('atomes/lumiere-couleurs', 'la couleur d\'une LED dépend de son matériau')],
  'robots/transistor': [p('robots/jonction-pn', 'un transistor, ce sont deux jonctions dos à dos')],
  'robots/atelier-puce': [p('robots/transistor', 'on dope soi-même résistance, diode, LED et transistor')],
  'robots/fabriquer-puce': [p('robots/transistor', 'comment on grave des milliards de transistors')],

  // ---------- Robots : faire bouger ----------
  'robots/electroaimant': [p('robots/circuit', 'un courant qui fait le tour d\'une bobine devient un aimant')],
  'robots/moteur': [p('robots/electroaimant', 'un moteur, ce sont des électroaimants qui se courent après')],
  'robots/vitesse-sens': [
    p('robots/moteur', 'on commande le moteur'),
    p('robots/tension-courant', 'la vitesse suit la tension'),
  ],
  'robots/actionneurs': [p('robots/vitesse-sens', 'servos et pas à pas, des moteurs commandés')],
  // ---------- Robots : les cristaux qui bougent (piézoélectricité) ----------
  'robots/piezo-cristal': [
    p('robots/tension-courant', 'le cristal écrasé fabrique une tension'),
  ],
  'robots/piezo-inverse': [
    p('robots/piezo-cristal', 'l\'effet direct, avant l\'effet inverse'),
    p('robots/registres', 'les bascules qui divisent par 2 dans la montre'),
  ],
  'robots/piezo-moteurs': [
    p('robots/piezo-inverse', 'le cristal qui s\'allonge quand on l\'allume'),
    p('robots/moteur', 'pour comparer avec les moteurs à aimants'),
  ],
  'robots/engrenages': [p('robots/vitesse-sens', 'même modèle de moteur que « Plus vite, moins vite »')],

  // ---------- Robots : sentir et décider ----------
  'robots/capteurs': [p('robots/composants', 'la photorésistance et le bouton de la boîte des composants'), p('atomes/lumiere-couleurs', 'la lumière libère des électrons dans un capteur')],
  'robots/suiveur-ligne': [p('robots/capteurs', 'un capteur de lumière qui voit le noir')],
  'robots/ultrason': [p('robots/capteurs', 'le capteur d\'écho')],
  'robots/sentir-decider-agir': [
    p('robots/capteurs', 'sentir avec des capteurs'),
    p('robots/moteur', 'agir avec un moteur'),
  ],
  'robots/vehicules': [p('robots/sentir-decider-agir', 'la boucle la plus simple : un œil relié à un moteur')],
  'robots/roues-pattes': [p('robots/vitesse-sens', 'deux moteurs à des vitesses différentes font tourner le robot')],
  'robots/bras-robot': [p('robots/actionneurs', 'les servos de l\'épaule et du coude')],
  'robots/atelier-robot': [
    p('robots/vehicules', 'les quatre cas des petits véhicules'),
    p('robots/suiveur-ligne', 'le défi de la ligne noire'),
    p('robots/ultrason', 'le défi du mur'), p('robots/programmer-blocs', 'les blocs : répéter, si, tant que, la boîte qui garde un nombre')],

  // ---------- Robots : à fabriquer ----------
  'robots/fabriquer-led': [
    p('robots/securite', 'les règles avant de bricoler'),
    p('robots/composants', 'la résistance qui protège la LED'), p('atomes/lumiere-couleurs', 'la couleur d\'une LED')],
  'robots/fabriquer-electroaimant': [
    p('robots/securite', 'les règles avant de bricoler'),
    p('robots/electroaimant', 'ce qu\'on fabrique pour de vrai'),
  ],
  'robots/moteur-simple': [
    p('robots/securite', 'les règles avant de bricoler'),
    p('robots/moteur', 'pourquoi le moteur tourne'),
  ],
  'robots/aller-plus-loin': [
    p('robots/atelier-robot', 'programmer un vrai petit cerveau, comme le robot de l\'atelier'),
    p('robots/fabriquer-led', 'le premier montage pour de vrai'),
  ],

  // ---------- Robots : comment pense un ordinateur ----------
  'robots/porte-transistor': [p('robots/transistor', 'le transistor devient un interrupteur commandé')],
  'robots/portes-logiques': [p('robots/porte-transistor', 'la porte NON fabriquée avec un transistor')],
  'robots/labo-logique': [p('robots/portes-logiques', 'l\'atelier part des portes NON, ET, OU')],
  'robots/non-et': [p('robots/portes-logiques', 'refaire NON, ET, OU avec une seule porte')],
  'robots/horloge': [p('robots/portes-logiques', 'une porte ET qui laisse passer l\'horloge')],
  'robots/aiguillages': [p('robots/non-et', 'l\'aiguilleur se construit avec des portes')],
  'robots/memoire': [
    p('robots/aiguillages', 'la bascule D choisit entre garder et écrire'),
    p('robots/horloge', 'la mémoire se lit sur un chronogramme'),
  ],
  'robots/registres': [p('robots/memoire', 'un registre, ce sont des bascules côte à côte')],
  'robots/binaire': [p('robots/aiguillages', 'les nombres écrits avec des fils')],
  'robots/additionneur': [p('robots/binaire', 'l\'addition posée en binaire, avec ses retenues')],
  'robots/soustraction': [p('robots/additionneur', 'soustraire, c\'est ajouter le nombre « retourné »')],
  'robots/operations': [p('robots/additionneur', 'calculer fil par fil, comme une colonne de l\'additionneur')],
  'robots/ual': [
    p('robots/soustraction', 'l\'UAL sait additionner et soustraire'),
    p('robots/operations', 'l\'UAL sait aussi ET, OU et décaler'),
    p('robots/registres', 'l\'accumulateur est un registre'),
  ],
  'robots/bus': [p('robots/operations', 'les robinets qui laissent parler un seul nombre sur les fils')],
  'robots/memoire-vive': [
    p('robots/bus', 'les cases parlent sur le bus'),
    p('robots/ual', 'on range les résultats de l\'UAL'),
  ],
  'robots/suivre-programme': [p('robots/memoire-vive', 'le compteur de programme lit les cases de la mémoire vive')],
  'robots/unite-controle': [p('robots/suivre-programme', 'chercher, décoder, exécuter l\'instruction suivie')],
  'robots/processeur': [p('robots/unite-controle', 'le chef d\'orchestre plus la mémoire, l\'UAL et le bus')],
  'robots/programmer-octets': [p('robots/processeur', 'on écrit le programme dans la mémoire du processeur')],
  'robots/programmer-processeur': [p('robots/programmer-octets', 'chaque bloc devient un octet'), p('robots/programmer-blocs', 'les blocs : répéter, si, tant que, la boîte qui garde un nombre')],
  'robots/du-bloc-au-binaire': [p('robots/programmer-processeur', 'ce que fait l\'assembleur de l\'atelier')],
  'robots/souris-processeur': [p('robots/programmer-processeur', 'le même processeur, avec quatre instructions de plus pour la souris')],
  'robots/souris-programmer': [
    p('robots/souris-processeur', 'le processeur labyrinthe qu\'on programme'),
    p('labyrinthes/main-sur-le-mur', 'le grand défi : la main droite sur le mur')],
  'robots/processeur-v2': [p('robots/souris-processeur', 'on agrandit le processeur labyrinthe')],
  'robots/processeur-generateur': [
    p('robots/processeur-v2', 'le programme tourne sur le processeur v2'),
    p('robots/souris-programmer', 'les blocs de la souris, déjà traduits en octets'),
    p('labyrinthes/atelier-blocs', 'les mêmes blocs que l\'atelier des labyrinthes')],

  // ---------- Labyrinthes ----------
  'labyrinthes/arbre-binaire': [p('labyrinthes/secret', 'pourquoi la méthode donne un labyrinthe parfait')],
  'labyrinthes/sidewinder': [p('labyrinthes/arbre-binaire', 'le serpentin améliore l\'arbre binaire')],
  'labyrinthes/aldous-broder': [p('labyrinthes/secret', 'le compteur des murs cassés')],
  'labyrinthes/backtracker': [p('labyrinthes/secret', 'le compteur des murs cassés')],
  'labyrinthes/chasse-et-tue': [p('labyrinthes/backtracker', 'le fil d\'Ariane, sans la pile')],
  'labyrinthes/prim': [p('labyrinthes/secret', 'le compteur des murs cassés')],
  'labyrinthes/kruskal': [p('labyrinthes/secret', 'jamais deux fois la même famille : pas de boucle')],
  'labyrinthes/wilson': [p('labyrinthes/aldous-broder', 'la promenade au hasard, qui efface ses boucles')],
  'labyrinthes/eller': [p('labyrinthes/kruskal', 'les familles qui fusionnent, ligne par ligne')],
  'labyrinthes/division': [p('labyrinthes/secret', 'une porte par mur : un seul chemin')],
  'labyrinthes/automate': [p('labyrinthes/secret', 'on répare jusqu\'au labyrinthe parfait')],
  'labyrinthes/hilbert': [p('labyrinthes/secret', 'une courbe qui donne un labyrinthe parfait')],
  'labyrinthes/fractal': [p('labyrinthes/secret', 'des copies reliées sans boucle')],
  'labyrinthes/tresse': [p('labyrinthes/secret', 'on ajoute exprès des boucles au labyrinthe parfait')],
  'labyrinthes/un-seul-chemin': [p('labyrinthes/secret', 'parfait veut dire un seul chemin')],
  'labyrinthes/main-sur-le-mur': [p('labyrinthes/un-seul-chemin', 'la main sur le mur suit le seul chemin')],
  'labyrinthes/unicursal': [p('labyrinthes/main-sur-le-mur', 'l\'idée : la main sur le mur')],
  'labyrinthes/tremaux': [p('labyrinthes/main-sur-le-mur', 'quand la main sur le mur ne suffit plus')],
  'labyrinthes/culs-de-sac': [p('labyrinthes/un-seul-chemin', 'boucher ce qui n\'est pas le chemin')],
  'labyrinthes/profondeur-largeur': [
    p('labyrinthes/backtracker', 'chercher comme le fil d\'Ariane'),
    p('labyrinthes/un-seul-chemin', 'le chemin le plus court'),
  ],
  'labyrinthes/a-etoile': [p('labyrinthes/profondeur-largeur', 'l\'onde, avec une boussole')],
  'labyrinthes/course': [
    p('labyrinthes/tremaux', 'les souris à l\'aveugle'),
    p('labyrinthes/culs-de-sac', 'les chercheurs avec la carte'),
    p('labyrinthes/a-etoile', 'l\'onde et A*'),
  ],
  'labyrinthes/atelier-libre': [p('labyrinthes/secret', 'vérifier que son labyrinthe est parfait')],
  'labyrinthes/atelier-blocs': [
    p('labyrinthes/sidewinder', 'équerre et serpentin en blocs'),
    p('labyrinthes/aldous-broder', 'les sauts au hasard en blocs'),
    p('labyrinthes/backtracker', 'aller et retour avec la pile'),
    p('labyrinthes/prim', 'grandir depuis une case'),
    p('labyrinthes/kruskal', 'les familles en blocs'),
    p('labyrinthes/tremaux', 'la souris : main sur le mur, Pledge et Trémaux'),
    p('labyrinthes/tresse', 'le défi du labyrinthe tressé'), p('robots/programmer-blocs', 'les blocs : répéter, si, tant que, la boîte qui garde un nombre')],

  // ---------- Villes et réseaux ----------
  'villes/relier': [p('labyrinthes/secret', 'le même compteur que les labyrinthes parfaits')],
  'villes/moins-de-fil': [p('villes/relier', 'relier toutes les villes… avec le moins de fil')],
  'villes/panne': [p('villes/moins-de-fil', 'le réseau le plus court ne résiste pas à une panne')],
  'villes/chemin-court': [p('villes/relier', 'des villes et des routes')],
  'villes/grand-tour': [p('villes/chemin-court', 'passer par toutes les villes, au plus court')],
  'villes/carrefour': [p('villes/moins-de-fil', 'un carrefour ajouté raccourcit le réseau')],
  'villes/sans-lever': [p('villes/relier', 'des villes et des routes')],
  'villes/atelier': [
    p('villes/panne', 'les méthodes sur ta carte : moins de fil et pannes'),
    p('villes/grand-tour', 'les méthodes sur ta carte : chemins et grand tour'),
    p('villes/sans-lever', 'les méthodes sur ta carte : sans lever le crayon'),
    p('probabilites/fractions', '« 30 % de trop » : un pourcentage plus grand que 100'),
  ],

  // ---------- Probabilités : les dés ----------
  'probabilites/somme-deux-des': [p('probabilites/fractions', '6 cases sur 36, c\'est 1 chance sur 6 : simplifier une fraction')],
  'probabilites/au-moins': [p('probabilites/somme-deux-des', 'le tableau des 36 cases')],
  'probabilites/meilleur-de-deux': [p('probabilites/somme-deux-des', 'le tableau des 36 cases')],
  'probabilites/attendre-le-6': [p('probabilites/au-moins', 'la chance d\'avoir au moins un 6')],
  'probabilites/classiques': [p('probabilites/meilleur-de-deux', '4D6 sans le plus petit, avantage du D20')],
  'probabilites/non-transitifs': [p('probabilites/somme-deux-des', 'comparer deux dés case par case')],
  'probabilites/forme-des': [p('probabilites/somme-deux-des', 'un dé juste : chaque face a la même chance')],
  'probabilites/atelier-blocs': [p('probabilites/classiques', 'les règles des classiques, refaites en blocs'), p('robots/programmer-blocs', 'les blocs : répéter, si, tant que, la boîte qui garde un nombre')],

  // ---------- Probabilités : les cartes ----------
  'cartes/compter': [p('probabilites/fractions', '13 cartes sur 52 = 1 sur 4 = 25 % : fractions et pourcentages')],
  'cartes/et-ou-sauf': [p('cartes/compter', 'compter les cartes qui gagnent')],
  'cartes/je-sais-deja': [p('cartes/et-ou-sauf', 'combiner deux conditions')],
  'cartes/deux-cartes': [p('cartes/je-sais-deja', 'la 2e carte : on sait déjà la 1re')],
  'cartes/combien-de-facons': [p('cartes/deux-cartes', 'compter les tirages de plusieurs cartes')],
  'cartes/jeu-juste': [p('cartes/combien-de-facons', 'compter les façons de gagner')],
  'cartes/pieges': [p('cartes/jeu-juste', 'compter les cas avant de parier')],

  // ---------- Faire de la science ----------
  'science/atelier-machines': [p('science/boite-noire', 'deviner la règle d\'une machine mystère'), p('robots/programmer-blocs', 'les blocs : répéter, si, tant que, la boîte qui garde un nombre')],
  'science/bonne-experience': [p('science/boite-noire', 'tester une idée en changeant une seule chose')],
  'science/cause-ou-hasard': [p('science/bonne-experience', 'une expérience honnête pour séparer cause et hasard')],
  'science/carnet': [p('science/cause-ou-hasard', 'noter et juger ses propres expériences')],
  'science/mesurer': [p('science/bonne-experience', 'mesurer plusieurs fois, comme on répète une expérience')],
  'science/unites-si': [p('science/mesurer', 'une mesure, puis dans quelle unité l\'écrire et la convertir')],
  'science/modeles': [p('science/mesurer', 'un modèle se compare aux mesures'), p('atomes/atome', 'les particules de l\'atome, avant ses modèles')],
  'science/vrai-ou-utile': [
    p('science/modeles', 'tous les modèles sont faux… mais certains sont utiles'),
    p('science/atelier-machines', 'le mode scientifique des machines mystères'),
  ],
  'science/intuitions': [p('science/modeles', 'quand on se fie à son modèle dans la tête')],
  'science/remise-en-question': [p('science/bonne-experience', 'les savants corrigés par les expériences')],
  'science/etre-sur': [
    p('science/remise-en-question', 'on peut avoir tort : alors comment être sûr ?'),
    p('probabilites/fractions', 'lire « 36 % » : combien sur 100'),
  ],

  // ---------- Le vivant ----------
  'vivant/duel-especes': [p('vivant/arbre-du-vivant', 'les espèces des cartes, rangées dans l\'arbre')],
  'vivant/qui-suis-je-vivant': [p('vivant/arbre-du-vivant', 'les indices sont les branches de l\'arbre')],
  'vivant/couleurs-abysses': [p('vivant/descente', 'la lumière disparaît en descendant'), p('atomes/lumiere-couleurs', 'la lumière blanche et les couleurs qui disparaissent dans l\'eau')],
  'vivant/bioluminescence': [p('vivant/couleurs-abysses', 'dans le noir, le rouge est invisible')],
  'vivant/neige-marine': [p('vivant/descente', 'ce qui tombe de la surface vers le fond')],
  'vivant/sources-chaudes': [p('vivant/descente', 'tout au fond, sans soleil')],
  'vivant/chute-de-baleine': [
    p('vivant/neige-marine', 'une baleine, c\'est un énorme flocon'),
    p('vivant/sources-chaudes', 'les mêmes bactéries sans soleil'),
  ],
  'vivant/fabrique-abysses': [
    p('vivant/bioluminescence', 'des lumières pour ton animal'),
    p('vivant/neige-marine', 'ce que mange ton animal'),
  ],
  'vivant/cle-determination': [p('vivant/arbre-du-vivant', 'une clé suit les branches de l\'arbre')],
  'vivant/scarabee-loupe': [p('vivant/cle-determination', 'reconnaître un scarabée')],
  'vivant/pas-de-geant': [p('vivant/scarabee-loupe', 'la carapace et les trachées du scarabée')],
  'vivant/decomposeurs': [p('vivant/mycelium', 'le réseau qui digère la forêt')],
  'vivant/sporee': [p('vivant/mycelium', 'le champignon qu\'on voit sort du réseau')],
  'vivant/ni-plante-ni-animal': [
    p('vivant/arbre-du-vivant', 'la branche des champignons'),
    p('vivant/decomposeurs', 'il mange comme un animal, dehors'),
  ],
  'vivant/mycelium': [p('vivant/securite-champignons', 'on ne goûte jamais, avant d\'aller voir')],
  'vivant/ronds-sorcieres': [p('vivant/mycelium', 'le réseau qui pousse en cercle')],

  // ---------- Créer et raconter ----------
  'creer/histoire-obstacle': [p('creer/histoire-heros', 'le héros veut quelque chose, quelqu\'un l\'en empêche')],
  'creer/histoire-chemin': [p('creer/histoire-obstacle', 'les 5 étapes, du problème à la fin')],
  'creer/histoire-ameliorer': [p('creer/histoire-chemin', 'améliorer une histoire déjà construite')],
  'creer/histoire-libre': [p('creer/histoire-chemin', 'on peut casser les règles quand on les connaît')],
  'creer/perso-arc': [p('creer/perso-silhouette', 'la fiche du personnage')],
  'creer/perso-montrer': [p('creer/perso-arc', 'montrer ce qu\'il veut et son défaut')],
  'creer/perso-duo': [p('creer/perso-arc', 'deux personnages qui ne veulent pas la même chose')],
  'creer/perso-fabrique': [
    p('creer/perso-montrer', 'tout ce qu\'on a vu, dans une fiche'),
    p('creer/perso-duo', 'tout ce qu\'on a vu, dans une fiche'),
    p('creer/histoire-heros', 'la même fiche que « Le héros et ce qu\'il veut »'),
  ],
  'creer/voyage-heros': [
    p('creer/histoire-chemin', 'comparer au schéma en 5 étapes'),
    p('creer/mythes-familles', 'les mythes et les épopées'),
  ],
  'creer/contes-propp': [
    p('creer/histoire-obstacle', 'les adjuvants et les opposants'),
    p('creer/mythes-familles', 'ce qu\'est un conte'),
  ],
  'creer/genres': [p('creer/mythes-familles', 'les familles d\'histoires')],
  'creer/mythes-pourquoi': [p('creer/mythes-familles', 'ce qu\'est un mythe')],
  'creer/methode-jardinier': [p('creer/histoire-chemin', 'savoir à quoi ressemble une histoire avant de choisir sa méthode')],
  'creer/methode-fin': [p('creer/methode-jardinier', 'la méthode de l\'architecte')],
  'creer/methode-debut': [p('creer/methode-jardinier', 'la méthode du jardinier')],
  'creer/methode-flocon': [p('creer/methode-jardinier', 'une méthode d\'architecte, pas à pas')],
  'creer/methode-contraintes': [p('creer/methode-debut', 'déambuler, avec des règles du jeu')],
  'creer/methode-melanger': [
    p('creer/methode-fin', 'une des méthodes à mélanger'),
    p('creer/methode-flocon', 'une des méthodes à mélanger'),
    p('creer/methode-contraintes', 'une des méthodes à mélanger'),
  ],
  'creer/raconter-images': [
    p('creer/bd-lire', 'cases, bulles, plans : comment marche une BD'),
    p('creer/histoire-chemin', 'les moments clés à mettre en cases sont les étapes du chemin de l\'histoire'),
    p('creer/perso-montrer', 'une émotion se montre par le visage et la posture, en gros plan'),
  ],
  'creer/atelier-bd': [p('creer/raconter-images', 'découper son histoire en cases avant de dessiner sa BD')],
  'creer/permis-interdit': [p('creer/droit-auteur', 'ce qui appartient à l\'auteur')],
  'creer/licences': [p('creer/permis-interdit', 'donner la permission de ce qui est interdit')],
  'creer/ma-licence': [p('creer/licences', 'choisir parmi les licences')],

  // ---------- ⚡ L'énergie ----------
  'energie/transformations': [p('energie/c-est-quoi', 'les formes d\'énergie, qui passent de l\'une à l\'autre')],
  'energie/joule': [p('energie/transformations', 'Joule et la conservation : l\'énergie de hauteur qu\'on mesure en joules')],
  'energie/puissance': [
    p('energie/joule', 'un watt, c\'est un joule par seconde'),
    p('robots/tension-courant', 'watts = volts × ampères')],
  'energie/rendement': [p('energie/puissance', 'la LED de 7 W et l\'ampoule de 60 W qui éclairent autant')],
  'energie/sources': [p('energie/joule', 'les exajoules et les puissances de 10 de la règle des énergies')],
  'energie/machine': [p('energie/rendement', 'multiplier les rendements des convertisseurs d\'une chaîne')],
  // ---------- 🔥 Les lois de la chaleur ----------
  'energie/entropie': [
    p('energie/transformations', 'le premier principe (rien ne se perd) avant le second'),
    p('probabilites/somme-deux-des', 'le 7 sort plus souvent parce qu\'il a plus de façons : l\'idée de l\'entropie'),
    p('cartes/combien-de-facons', 'compter les rangements, comme les façons de ranger les billes')],
  'energie/qualite': [p('energie/entropie', 'l\'énergie qui s\'éparpille et l\'entropie qui grandit')],
  'energie/moteur-thermique': [p('energie/qualite', 'la chaleur à 20 °C ne fait rien tourner : il faut du chaud et du froid')],
  'energie/vie-entropie': [
    p('energie/qualite', 'manger de l\'énergie de bonne qualité, rendre de la chaleur tiède'),
    p('energie/puissance', 'le corps au repos, environ 100 W')],
  'energie/zero-absolu': [p('energie/moteur-thermique', 'le kelvin, qui compte depuis le zéro absolu')],
};
