# Questions du rayon « Les robots »

## ⚙️ Planche « Faire bouger » et 🛠️ « À fabriquer » (agent MOTEURS)

### État au 12/12
- **Livres faits (publiés, sans `bientot`) :** les 10 — electroaimant, moteur, vitesse-sens, actionneurs, engrenages, securite, fabriquer-led, fabriquer-electroaimant, moteur-simple, aller-plus-loin.
- **Fichiers :** `moteurs/faits.js` (≈ 95 faits, citations exactes + révisions), `moteurs/calculs.js`, `moteurs/dessins.js`, `moteurs/donnees/{telecharger.py, images.py, SOURCES.md, brut/}` (37 textes Wikipédia), `moteurs/images/` (16 photos Commons ≤ 640 px, `CREDITS.md`, `credits.js`).
- **Tests :** `tests/robots-moteurs.cjs` (chaque page, chaque Montre-moi, boutons de l'appli, 3 tailles, débordement, gestes) et `tests/robots-moteurs-check.mjs` (faits, photos, calculs, nombres des livres).

### Décisions prises (à revoir si besoin)
- M1. Le module partagé `circuits/symboles.js` n'était pas sur main pendant l'écriture : symboles simples dessinés dans `moteurs/dessins.js` (pile, moteur). Il est arrivé avec la fusion du 12/12 : bascule possible plus tard, rien ne presse.
- M2. Les graphiques réutilisent `graphe` et `pari` de `science/modeles/dessins.js` (mêmes règles de lecture, pas de copie).
- M3. Modèles jouets, annoncés comme tels dans les livres : trombones = 0,05 × tours × piles (× 0,1 sans clou), plafond 12 ; moteur = 2 000 tr/min par volt ; rotor à une bobine (force ∝ courant × sin). Les règles (N × I, saturation, vitesse ∝ tension) sont sourcées.
- M4. LED « à seuil » : rouge 2,0 V et bleue 3,0 V, choisies dans les fourchettes sourcées (1,63-2,03 et 2,48-3,7 V) ; vérifié par le test.
- M5. Servo : course de 90° comme dans la source (1,0 ms → 0°, 2,0 ms → 90°) ; le texte dit que beaucoup vont jusqu'à 180°.
- M6. Sturgeon : 1824 (article Electromagnet) ; l'article Electric bell dit 1823. On garde 1824.
- M7. « Loin des stimulateurs cardiaques » : conseil de prudence demandé par le brief, sans source chiffrée (l'article Neodymium magnet ne le cite pas).
- M8. Pas de photo de pelleteuse (résultats Commons douteux) : vérin dessiné en schéma + photo d'un petit vérin.
- M9. Pour aller plus loin renvoie au rayon (`./#robots`) pour « Le cerveau du robot » tant que ces livres sont `bientot` ; à remplacer par un lien direct.
- M10. Imprimante : la Ender-3 S1 de la maison est nommée sans caractéristiques chiffrées (aucune source Wikipédia propre).


## Planche 👁️ Sentir + 🤖 Le cerveau du robot (agent CERVEAU)

### État au 12/12
- Les 9 livres sont publiés (plus de `bientot`) : capteurs, suiveur-ligne, ultrason, capteurs-tablette, sentir-decider-agir, vehicules, roues-pattes, bras-robot, atelier-robot.
- Moteur : `cerveau/robot.js` (sans DOM : conduite différentielle exacte, pare-chocs, lumière, ultrason à cône + bruit à graine, 2 capteurs de ligne, encodeurs, véhicules de Braitenberg), `cerveaux.js` (piste, suiveurs), `interprete.js` + `blocs.js` + `missions.js` (atelier), `espace.js` (copie de l'espace Blockly des labyrinthes), `bras.js`.
- Sources : `cerveau/donnees/SOURCES.md` (27 pages Wikipédia avec révision), photos `cerveau/images/CREDITS.md` (13 photos Commons) + la vignette chauve-souris de `rayons/atomes`.
- Tests : `tests/robots-cerveau.cjs` (+ `robots-cerveau-gestes*.cjs`, dont un vrai clic de souris sur un menu de bloc) et `tests/robots-cerveau-check.mjs`.

### Questions (j'ai appliqué ma recommandation ; à revoir si besoin)
- Q1. Atelier : les blocs moteurs et les « si » ne prennent pas de temps ; seul « attendre » fait passer le temps (un tour de boucle vide prend un pas de 0,02 s). À la fin du programme, les moteurs s'arrêtent. Choisi pour que « avancer + attendre 5 s » fasse exactement 150 cm. Alternative : chaque bloc prend un petit temps (plus réaliste, moins prévisible).
- Q2. Atelier : « tourner sur place » est réglé pour faire un quart de tour en 1 seconde (roues à ≈ 9,4 cm/s), pour que le carré soit faisable sans fractions de seconde bizarres.
- Q3. Les lampes sont posées sur un pied (5 cm) contre lequel le robot se cogne : le Fonceur de Braitenberg « fonce dedans ». Les véhicules ont un petit réflexe pare-chocs (dit dans le livre) sinon ils restent collés aux murs.
- Q4. Mur en biais (ultrason) : les bords de cette pièce « couverts de mousse » n'envoient pas d'écho (sinon le son passe à côté du mur et revient du bord, ce qui embrouille la leçon).
- Q5. Le suiveur de ligne et l'arrêt ultrason lisent leurs capteurs 10 fois par seconde (sinon un robot simulé ne sort jamais de la ligne et la leçon « trop vite = perdu » disparaît).
- Q6. La photo du Unimate est un Unimate 500 PUMA (Deutsches Museum), pas celui de 1961 : c'est dit dans la légende.
- Q7. Tablette : l'inclinaison est corrigée pour une tablette tenue en paysage ; pas testé sur un vrai appareil (sans capteur : simulation avec curseurs, dite comme telle).
- Q8. Bras : à certains angles permis (épaule 180°, coude 160°), l'avant-bras passe à travers le socle gris (détail de dessin).

### État au 11/12 soir
- Livres faits : aucun (lecture du brief, des règles et des modèles seulement : livre.js, outils.js, atelier à blocs des labyrinthes, sources/tests de science/modeles).
- Reste : tout (robot.js, 9 livres, atelier-robot Blockly, sources, images, tests).
- Prochaines étapes prévues :
  1. `cerveau/donnees/telecharger.py` + `images.py` (copiés de science/modeles) ; attention : l'API Wikipédia répondait « too many requests » ce soir → espacer les appels.
  2. `cerveau/robot.js` (sans DOM) : conduite différentielle exacte (v = (vg+vd)/2, ω = (vd−vg)/écart), monde en cm (murs-segments, rubans noirs, lumières, obstacles, place de parking), capteurs (pare-chocs, lumière, ultrason à cône + bruit à graine, 2 IR, encodeurs), `hasardGraine`.
  3. Livres capteurs → suiveur-ligne → ultrason (343 m/s à 20 °C sourcé) → capteurs-tablette, puis sentir-decider-agir, vehicules (Braitenberg 2a/2b/3a/3b), roues-pattes, bras-robot (2 articulations, cinématique inverse par loi des cosinus), atelier-robot (blocs ligne avec menus, missions jugées, programmes exemples).
  4. Tests tests/robots-cerveau.cjs et tests/robots-cerveau-check.mjs.

## ⚡ Planche « L'électricité » (agent CIRCUITS)

### État au 12/12
- **Livres faits (tous publiés, `bientot` enlevé) :** electricite, circuit, tension-courant, composants, lire-schema, labo-circuits.
- **Moteur :** `circuits/symboles.js` (module partagé, API en tête de fichier : `symbole`, `svgSymbole`, `dessin`, `NOMS`), `circuits/solveur.js` (vraie analyse nodale modifiée + diodes à seuil itérées), `circuits/pieces.js` (réglages du modèle), `circuits/bac.js` (grille, courant animé, multimètre V/A, vue dessin/schéma, électrons), `circuits/plans.js` (circuits tout prêts).
- **Sources :** 31 textes Wikipédia avec révision dans `circuits/donnees/brut/` (+ un extrait de wikitexte : le tableau des couleurs de LED), `donnees/SOURCES.md`, 61 faits cités dans `faits.js` ; 10 photos Commons ≤ 640 px (`circuits/images/CREDITS.md`). Téléchargements espacés de 6 s et réessayés sur « 429 too many requests ».
- **Tests :** `tests/robots-circuits.cjs` (toutes les pages et Montre-moi aux 3 tailles + gestes de chaque livre) et `tests/robots-circuits-check.mjs` (877 vérifications : faits, photos, calculateur contre la main, réglages dans les fourchettes, chaque nombre des textes).

### Questions et choix appliqués (à revoir)
- **C1 — 220 V ou 230 V ?** Le brief dit 220 V ; la valeur sourcée est 230 V (norme européenne depuis 1990). *Choix appliqué :* 230 V partout, avec la source.
- **C2 — LED qui grille :** aucune source simple pour « le » courant qui grille une LED. *Choix appliqué :* règle du jeu dite comme telle (au-delà de 50 mA), le courant habituel (20 mA) est sourcé.
- **C3 — lampe, moteur, photorésistance, résistance interne des piles :** valeurs choisies (15 Ω, 10 Ω, 1 kΩ–100 kΩ, 0,2 / 0,6 / 1,5 Ω), présentées comme « réglages du modèle » dans les encadrés 🧩.
- **C4 — seuil de la diode simple (0,7 V) :** pas trouvé dans notre extrait Wikipédia ; utilisé seulement dans le calcul, jamais écrit dans les textes.
- **C5 — inverseur sur la grille :** posé sur un point (la patte commune), ses deux sorties vont aux deux voisins (gauche/droite ou haut/bas). Permet le va-et-vient sur la grille.
- **C6 — « Le schéma d'un robot » (lire-schema) :** le petit robot photorésistance + moteur ne marche pas pour de vrai (trop peu de courant) ; *choix :* le dire franchement et en faire une leçon (il faut un cerveau entre capteur et moteur), plutôt que tricher dans le calcul.
- **C7 — photo de pile ronde :** les photos Commons trouvées montrent des marques ; laissée de côté (dessin à la place).
- **C8 — liens vers la planche 🛠️ À fabriquer (agent MOTEURS) :** cités par leur nom, sans lien direct tant que ces livres sont `bientot`.

## Réserve de blocs de l'atelier du robot (13/12, branche blocs-restes)
- **R-1 — deux blocs sur deux lignes :** « roue gauche ▾ / roue droite ▾ » et « ⏳ attendre jusqu'à ce que / [capteur ▾] [condition ▾] » : ils étaient si larges que la réserve devenait illisible à 1024 px. Règle commune de la réserve : voir `rayons/labyrinthes/QUESTIONS.md`, R1-R4. *Choix appliqué.*

## Le grand plan de travail du labo (15/12, branche labo-grand)
Retour de Clément : « le grand plan de travail n'est pas très grand… on n'a pas la place de faire de grands trucs ». *Choix appliqués (à revoir) :*
- **G1 — taille :** 14 × 10 points (l'ancien : 7 × 5) : 117 cases au lieu de 24, presque 5 fois plus de place. Seul le livre « Le labo des circuits » change ; les petits plans des autres livres restent comme avant (option `grand` de `creerBac`, éteinte par défaut).
- **G2 — gestes :** un doigt (ou la souris) qui **glisse** sur le plan = déplacer la vue ; un doigt qui **touche** sans glisser = l'action de l'outil (poser, toucher, mesurer) comme avant. Deux doigts = zoom (le point entre les doigts reste sous les doigts), molette = zoom autour de la flèche. Pas de bouton « ✋ déplacer la vue » : on ne pose jamais une pièce en glissant, donc pas de conflit.
- **G3 — boutons de la vue :** ＋, −, « 🔍 Tout voir » (cadre tout le circuit, ou tout le plan s'il est vide), « ⛶ Plein écran » ; posés en haut à droite du plan (48 px), pour ne pas ajouter une rangée. Le plein écran prend toute la page de droite (palette, défis, multimètre compris) ; sans API plein écran, on se replie sur « Agrandir ».
- **G4 — au départ :** la vue montre la taille de l'ancien plan (7 × 5 points), ou tout le circuit gardé s'il y en a un.
- **G5 — choisir plusieurs pièces :** nouvel outil « ⬚ Choisir et déplacer ». Toucher une pièce l'ajoute (ou l'enlève) ; glisser sur un endroit vide trace un rectangle (Maj + rectangle : ajoute) ; glisser depuis une pièce déplace tout ce qui est choisi, case par case (en rouge quand c'est impossible). Boutons « Tout choisir », « Ne rien choisir », « 🗑️ Enlever les N ». Dans ce mode, seuls les deux doigts / la molette / les boutons bougent la vue.
- **G6 — « les fils suivent » :** sur une grille, un fil ne s'étire pas. Quand une pièce déplacée était branchée à une pièce restée en place, le labo pose des **fils neufs** par le plus court chemin libre (sans passer par un point déjà branché, pour ne rien relier d'autre) : le circuit reste le même (chaque fil compte 0,01 Ω dans le modèle, donc les courants changent de moins de 1 %). Si aucun chemin n'existe, ou si la pièce encore branchée tomberait sur un autre point branché, le déplacement est refusé (message). Une pièce **libre** (rien de branché) peut être posée contre d'autres : c'est la brancher.
- **G7 — circuit gardé :** il n'y avait pas de sauvegarde ; le circuit du « grand plan de travail » (page 1) est maintenant gardé (`livre.garder('plan')`, donc par joueur) et rechargé au retour. Format = la liste des pièces en coordonnées de points : un circuit fait pour l'ancien plan 7 × 5 se recharge tel quel. Les plans des défis repartent vides, comme avant. Pas de code de partage dans ces livres (rien à garder compatible).
## 🔬 Planche « Dans la puce : les semi-conducteurs » (agent SEMI-CONDUCTEURS)

### État au 15/12
- **Livres faits (publiés) :** semi-conducteurs, dopage, jonction-pn, transistor, atelier-puce (gros livre), fabriquer-puce.
- **Fichiers :** `puce/faits.js` (79 citations exactes + révisions), `puce/composant.js` (le banc d'essai, sans DOM), `puce/cristal.js` (le cristal animé), `puce/jonction.js`, `puce/transistor.js`, `puce/courbe.js` (courbe courant–tension expliquée), `puce/atelier.js`, `puce/litho.js`, `puce/dessins.js` ; `puce/donnees/{telecharger.py, revisions.py, images.py, SOURCES.md, brut/}` (28 textes Wikipédia + 2 extraits de wikitexte) ; `puce/images/` (9 photos Commons ≤ 640 px, `CREDITS.md`).
- **Tests :** `tests/robots-semi.cjs` (chaque page et chaque Montre-moi aux 3 tailles, gestes de chaque livre, défis de l'atelier joués au doigt) et `tests/robots-semi-check.mjs` (faits, photos, physique du banc contre la main, logique de l'atelier, chaque nombre des textes).

### Choix appliqués (à revoir si besoin)
- S1. **NPN plutôt que MOSFET pour le « robinet »** : le NPN se construit en empilant N-P-N dans la barre de l'atelier (même geste que la diode), et son « courant de base × 100 » se lit sur une courbe simple. Le MOSFET (celui des puces) a sa page à lui, avec la grille et le canal, sans calcul.
- S2. **Ordre de la planche** : les 4 cours, puis l'atelier, puis « Comment on fabrique une puce » en dernier (demandé par le coordinateur).
- S3. **Réglages du modèle (dits dans les livres)** : case N = 20 Ω, case P = 40 Ω (rapport des mobilités 1 000 / 450 sourcé, arrondi à 2), case pure = 1 MΩ, β = 100 (sourcé : « usually 100 or more »), base « fine » = 1 ou 2 cases, seuils Si 0,65 V / GaAsP 1,8 V / InGaN 3,0 V (dans les fourchettes sourcées), LED témoin du transistor = pile plate 4,5 V + 220 Ω. La jonction suit la vraie loi de Shockley.
- S4. **Silicium pur entre P et N (diode PIN) et 4 couches ou plus (thyristor)** : l'atelier dit qu'ils existent mais ne les calcule pas, plutôt que de donner un résultat faux.
- S5. **Envoyer un transistor construit au Labo des circuits : pas fait** (travail futur). Le labo est en cours d'agrandissement sur la branche labo-grand, et `circuits/bac.js` ne devait pas être touché. Piste : une pièce `transistor` (3 pattes) dans `circuits/pieces.js` + `solveur.js` (modèle Ic = β·Ib plafonné, ou interrupteur commandé), puis un bouton « Envoyer au labo » dans l'atelier qui passe `{ sorte, beta }` par `livre.garder`. À coordonner avec le futur « Labo de logique » (porte NON à transistor).
- S6. **Photo de salle blanche** : celle de Commons montre une salle blanche de laboratoire de physique (Jefferson Lab), pas une usine de puces ; la légende le dit.
- S7. **Ordre de grandeur du dopage** : la source donne 1 pour 100 millions (léger) à 1 pour 10 000 (fort) ; c'est ce qui est écrit (et pas « 1 pour un million »).
- S8. **« Neuf 9 » et dopage** : 99,9999999 % = 1 impureté pour 1 milliard, 10 fois moins que le dopage léger (calculé, vérifié par le test).
- S9. Le livre 1 relie le silicium à la colonne 14, au modèle de Bohr (couches calculées 2, 8, 4) et au cristal du diamant (lien vers « Formes et cristaux » de l'Atelier de chimie) ; le livre 2 boucle vers la chimie avec les matériaux « 13 + 15 » (GaAs…), ceux des LED.
- S10. **« Trois familles » : la photo suit la carte** (retour de Clément, 15/12 : le cuivre montrait le lingot de silicium). Cuivre = un fil dénudé, gaine orange et brins de cuivre (Commons « Kupferlitze.jpg », CC BY-SA 3.0) ; silicium = le lingot d'avant ; verre = des isolateurs en verre sur une ligne électrique (Commons « Glass Insulators (14356411320).jpg », CC BY 2.0). Sous la photo, un petit dessin animé : 14 électrons libres qui filent (cuivre), 2 qui avancent doucement (silicium), aucun (verre : chaque électron reste près de son atome). **Au départ, la première carte (le cuivre) est choisie** plutôt qu'un état vide : la photo correspond toujours à une carte enfoncée. Les vignettes des cartes sont les mêmes photos recadrées, en décor (image de fond) : le crédit s'affiche sous la grande photo dès qu'on choisit la carte, et dans `puce/images/CREDITS.md`. `donnees/images.py` ne télécharge plus que les images qui manquent (`--tout` pour tout refaire).

## Images qui suivent le choix (15/12, branche images-choix)
- I1. **« Les vérins » (livre « Les muscles des robots »)** : les boutons Air / Huile changeaient le texte mais la photo restait le petit vérin pneumatique. Maintenant Huile montre une pelleteuse et les vérins hydrauliques de son bras (Commons « Blmexcavsm.jpg », Bureau of Land Management, domaine public), et le bouton choisi reste enfoncé. Au départ : Air (comme avant).
- I2. **Revue de tout le site** (balayage automatique des 151 livres : chaque page, chaque bouton / onglet / liste de l'appli, image et légende avant / après, y compris les images qui n'apparaissent qu'après un clic ; puis captures des pages douteuses). Corrigés : « Trois familles » (semi-conducteurs), le mélangeur de métaux (matériaux des Anciens, voir atomes Q25), les vérins (ci-dessus). Vérifiés et laissés tels quels, car la photo montre le sujet commun à tous les choix : Lavoisier (quiz sur sa liste + son tableau), l'atome de Thomson / Rutherford (la photo montre les deux), les raies de l'hydrogène (la photo montre toutes les raies), la grue à ferraille, le moteur homopolaire, le robot à six pattes, les enquêtes des « savants qui avaient tort » (portrait du savant), les lunettes 3D sur la cétoine (même photo, effet imité, écrit sous l'image), « Ce qu'on peut faire » (tri de dessins), les sources chaudes, les fiches et le duel des espèces, la clé de détermination, « Qui suis-je ? », la boîte des composants (la photo suit déjà la fiche), le zoom des tailles, les personnages du duo (dessins qui suivent déjà le choix).

## 🧠 Planche « Comment pense un ordinateur » (agent LOGIQUE, branche labo-logique, vague 1 — 15/12)

### État
- **Livres (publiés) :** porte-transistor (livre-pont), portes-logiques, non-et, aiguillages, horloge, memoire, registres, labo-logique (gros livre, l'atelier qui grandit).
- **Moteur :** `logique/moteur.js` (pur, testé dans Node), `niveaux.js` (l'arbre : 17 niveaux jouables + 4 « bientôt »), `verifier.js` (le juge), `bibliotheque.js` (bibliothèque par joueur), `solutions.js` (montages de référence : tests + boîtes d'usine), `plan.js` (plan de travail), `chrono.js` (chronogramme), `jeu.js` (jouer un niveau, fenêtre « dedans »), `transistor.js`, `dessins.js`, `outils.js`.
- **Commun :** `commun/plan-zoom.js` = la caméra (déplacer, zoomer, deux doigts, molette, Tout voir, plein écran) sortie de `circuits/bac.js` (labo-grand) ; les deux labos s'en servent.
- **Tests :** `tests/robots-logique-check.mjs` (moteur, temps, chaque niveau, juge, déblocage, vitesse ≈ 1 400 portes) et `tests/robots-logique.cjs` (chaque page aux 3 tailles + tablette tactile, et chaque défi joué par de vrais gestes : réserve, glisser, tirer les fils, Vérifier).

### Choix appliqués (à revoir si besoin)
- **C-L1 — le temps.** Un « pas » = un temps de porte : toutes les portes calculent en même temps à partir des valeurs d'avant ; on stabilise (pas après pas) jusqu'au calme. Les valeurs restent d'un instant à l'autre (les boucles se souviennent). Si ça bouge encore après 2 × (nombre de portes) + 16 pas, on « départage » : les portes répondent une à une (dans la réalité deux portes ne sont jamais exactement aussi rapides) ; si ça bouge toujours, on dit « ça oscille » et le plan montre le clignotement. Conséquence : une bascule RS lâchée des deux côtés à la fois tombe d'un côté (dit dans le livre comme « interdit »).
- **C-L2 — la vitesse.** Tout est déplié une fois en portes de base, puis calcul « par événements » (seules les portes dont une entrée a changé). Une boîte sans boucle de ≤ 8 fils d'entrée devient une « boîte rapide » (table calculée une fois, réponse en un temps de porte) : c'est le « modèle utile » annoncé dans le livre NON-ET. Mesure : ~1 400 portes (8 compteurs + 8 registres de 8 bits), environ 20 000 changements d'horloge par seconde dans Node.
- **C-L3 — plan de travail.** Pièces posées librement (pas de grille de points comme le labo des circuits), fils courbes de broche à broche ; la broche visée est la plus proche du doigt (les zones de toucher voisines se chevauchent). La caméra vient de `commun/plan-zoom.js` ; « ⬚ Choisir plusieurs » reprend l'idée du labo des circuits (rectangle, déplacer ensemble, enlever).
- **C-L4 — un tic.** « ⏭️ Un tic » change l'horloge une fois (tic = monte, tac = descend) ; le chronogramme ajoute un instant à chaque tic ET à chaque interrupteur touché (les colonnes sont des instants, pas des durées égales : dit dans « Comment lire »).
- **C-L5 — mode libre.** « 🔓 Tout débloquer » ouvre tout l'arbre et donne les boîtes manquantes « d'usine », scellées 🔒 (elles marchent mais ne s'ouvrent pas : sinon ce serait la solution). Les boîtes fabriquées par l'enfant restent les siennes.
- **C-L6 — lien vers les semi-conducteurs.** Les identifiants des livres de la branche semi-conducteurs ne sont pas connus : le livre-pont renvoie au rayon (`./#robots`, `LIENS.semi` dans `logique/outils.js`). À remplacer par le lien du livre « transistor » quand la planche sera fusionnée.
- **C-L7 — noms.** M (Mettre) / E (Effacer) pour la bascule RS, O (Ouvert) pour le verrou, C (Choisir / Charger), H l'horloge ; portes dessinées avec la forme « américaine » ET leur nom écrit en français (on n'a pas à retenir les formes).
- **C-L8 — compteur sans remise à zéro.** À l'allumage, un compteur part de n'importe quel nombre ; le juge vérifie qu'il AVANCE de 1 à chaque tic (dit dans le livre). Une entrée « remise à zéro » pourra venir à la vague 2.
- **C-L9 — livres et arbre.** Dans un livre, toutes les portes de base sont dans la réserve (le livre les explique) ; dans l'atelier, seulement celles débloquées. S'il manque une boîte d'un niveau d'avant, un bandeau dit laquelle et où la fabriquer.
- **C-L10 — bibliothèque.** Clé `exploratheque.logique.v1` dans localStorage (préfixée par joueur par `commun/profils.js`) : niveaux réussis, boîtes (définition seule), montages en cours. Tout l'arbre en boîtes d'usine pèse ~20 Ko.
- **C-L11 — horloge des vrais appareils.** « des milliards de fois par seconde » écrit sans source chiffrée (ordre de grandeur, pas de nombre précis).
- **C-L12 — ce qui reste pour la vague 2 :** additionneur, UAL, RAM (prévue comme « primitive à mémoire » pour ne pas déplier des milliers de bascules), processeur 8 bits ; les étages sont déjà dans l'arbre, marqués « bientôt ».

## 🧠 Vague 2 « Le calcul » (agent LOGIQUE, branche logique-calcul — 15/12)

### État
- **Livres (publiés) :** binaire (Compter en binaire), additionneur, soustraction (Soustraire et comparer), operations (ET, OU et décalage), ual (L'UAL et l'accumulateur) ; textes de labo-logique et registres mis à jour.
- **Arbre :** l'étage « ➕ Le calcul » est ouvert : 15 niveaux (demi-add, add-complet, add4, add8, non8, sous8, zero8, comparer, et8, ou8, decalage, mux8, selecteur, ual, acu), chacun donne sa boîte. Montages de référence dans `logique/solutions.js` (boîtes d'usine du mode libre).
- **Tests :** `tests/robots-logique-check.mjs` (tous les cas : 131 072 additions de 8 bits, 65 536 paires pour soustracteur / comparateur / ET / OU, 262 144 pour l'UAL, deux calculateurs indépendants ; complément à 2 ; drapeaux ; 150 calculs d'accumulateur ; le juge refuse les montages faux ; vitesse) et `tests/robots-logique.cjs` (chaque page des 5 livres aux 3 tailles + tablette tactile, chaque niveau construit par de vrais gestes).

### Choix appliqués (à revoir si besoin)
- **C-L13 — les 4 « bientôt ».** Les deux places « bientôt » de l'étage calcul (additionneur, UAL) sont remplacées par les 15 vrais niveaux. La RAM et le processeur restent « bientôt » : ce sont les vagues 3 et 4 du cadrage (bus, RAM, compteur de programme, unité de contrôle), pas la vague 2.
- **C-L14 — blocs.** Une boîte sans boucle de plus de 8 fils d'entrée (ADD-8 : 17, UAL : 18, SÉLECTEUR : 34) devient un « bloc » : ses portes rangées une fois dans l'ordre et calculées d'une traite, en un temps de porte vu de dehors (les boîtes de ≤ 8 fils restent des tables). Une table de 2³⁴ lignes serait impossible ; le bloc garde le moteur rapide (accumulateur : ~150 000 changements d'horloge par seconde dans Node).
- **C-L15 — le juge des gros niveaux.** Jusqu'à 12 fils d'entrée (4 096 lignes) : toutes les lignes, comme avant. Au-delà : 3 000 cas toujours les mêmes (les valeurs piégeuses 0, 1, 2, 127, 128, 254, 255, 01010101, 10101010 croisées, puis un hasard à graine fixe), pour que « Vérifier » reste instantané sur tablette. Le livre le dit ; le test, lui, essaie tous les cas des montages de référence.
- **C-L16 — noms.** Re / Rs = retenue qui entre / qui sort (partout, même pour le demi-additionneur). Boîtes : DEMI-ADD, ADD-1, ADD-4, ADD-8, NON-8, SOUS-8, ZÉRO, COMPARER (sorties EG, PP), ET-8, OU-8, DÉCALER (sorties G ×2, D ÷2), AIGUILLEUR-8, SÉLECTEUR, UAL, ACU.
- **C-L17 — l'UAL.** 8 bits, OP sur un bus de 2 fils : 0 = A + B, 1 = A − B, 2 = ET, 3 = OU (le CPU du cadrage a besoin de + et −). Drapeaux : Z = « S vaut 0 » ; Rs = retenue de l'addition, ou « A ≥ B » pour la soustraction, 0 pour ET / OU. Le décalage a sa propre boîte (pas dans l'UAL, qui aurait demandé un OP de 3 fils et un sélecteur à 8 voies) : il servira à multiplier dans les défis de la vague 5.
- **C-L18 — l'accumulateur (« ACU » de Clément).** Entrées N (8), OP (2), P (Prendre N tel quel), E (Écrire au tic) ; sorties ACC (8) et Z (ACC vaut 0, regardé directement sur ACC, sans registre de drapeaux : dit dans le livre). Montage : REGISTRE-8 + UAL + AIGUILLEUR-8 + ZÉRO. Le juge joue 19 calculs (9 choisis + 10 au hasard fixe) ; le test en joue 150.
- **C-L19 — le « 1 » permanent.** Pas de pièce « toujours 1 » : une porte NON sans fil d'entrée donne 1 (c'est l'indice du soustracteur). Évite une pièce de plus dans la réserve.
- **C-L20 — livre « Compter en binaire ».** Court (4 pages) même si « Aiguilleurs et bus » montrait déjà les fils 1-2-4-8 : compter 4 puis 8 fils avec ➕ 1, écrire 3 nombres, lire 3 nombres, addition posée colonne par colonne (prépare l'additionneur).
- **C-L21 — la retenue qui voyage.** Option `ralenti` du plan : un temps de porte toutes les 450 ms quand on touche un interrupteur. Les ADD-1 y répondent en un temps de porte chacun (boîtes rapides, dit dans l'encadré « modèle ») ; la « retenue anticipée » des vrais processeurs est citée sans chiffre.
- **C-L22 — comparer.** Nombres de 0 à 255 seulement (sans négatifs), dit dans le livre.
- **C-L23 — réserve.** Au-delà de 6 boîtes, elles passent sur une rangée qui défile de côté (les plus récentes d'abord), sinon la réserve poussait le plan hors de l'écran à 1024 × 768. Dans un niveau, les boîtes des niveaux d'après sont cachées (en mode libre, on ne met pas l'UAL dans l'UAL).
- **C-L24 — place.** Les gros niveaux posent leurs lampes de sortie plus loin (`xSorties`, jusqu'à 1 000) pour laisser la place aux boîtes.
- **C-L25 — pages d'essai.** « Essaie l'UAL », « La calculatrice » et « La retenue qui voyage » utilisent les boîtes de l'enfant, ou celles de l'usine (scellées 🔒) s'il ne les a pas encore : la bibliothèque n'est pas modifiée.
- **C-L26 — la retenue du soustracteur.** Rs du SOUS-8 = la retenue qui sort de l'additionneur = 1 quand A ≥ B (« le compteur n'est pas passé sous zéro »), et le comparateur s'en sert (PP = NON Rs).
- **C-L27 — glisser une pièce étroite au doigt.** Vu de loin, Chrome « aimante » le doigt vers une broche voisine : glisser un « séparer » tirait un fil au lieu de le déplacer. Maintenant un fil ne part d'un glissé que si le doigt est vraiment sur la broche (16 unités du plan) ; sinon on déplace la pièce. Toucher (sans glisser) une broche marche comme avant. Et `commun/plan-zoom.js` oublie un doigt dont le relâché s'est perdu quand un nouveau doigt « principal » se pose (sinon tout glissé devenait un pincement).
