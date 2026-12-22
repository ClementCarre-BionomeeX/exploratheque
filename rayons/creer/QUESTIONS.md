# Questions du rayon « Créer et raconter »

## Droits (planche ©️ « Ce que je crée m'appartient »)

Décisions prises (recommandation appliquée), à relire :

1. **Niveau.** Correction de Clément en cours de route : pas « 7 ans » mais le niveau du reste du site (≈ 10 ans, en
   profondeur, chaque mot expliqué). Appliqué : droits moraux (paternité, respect, divulgation, retrait/repentir) et
   patrimoniaux (reproduction, représentation, adaptation), exceptions de L122-5 (famille, copie privée, courte citation,
   parodie, enseignement L122-5-4), domaine public (frise de 9 auteurs, dates Wikidata), six licences CC + CC0,
   compatibilité des remix, GPL/LGPL, marque et brevet. Gros boutons et « 🔊 Lis-moi » gardés.
2. **Texte de loi.** Légifrance refuse les téléchargements automatiques (Cloudflare) : le Code de la propriété
   intellectuelle vient du PDF Légifrance publié par l'OMPI (WIPO Lex), version du 13 mars 2025. À comparer à Légifrance
   par un humain si on veut être tout à fait sûr (les articles cités n'ont pas bougé depuis des années).
3. **Badges.** Les logos/icônes Creative Commons sont des marques qu'on ne peut pas modifier : les badges (qui mélangent
   licence, nom, année) utilisent des pictogrammes dessinés pour le site et écrivent « CC BY-SA »… en clair, avec un lien
   vers le résumé officiel. Rien n'est chargé depuis creativecommons.org.
4. **credits.html** (hors de mon périmètre) : ajouter `['Créer : droit d'auteur et licences', 'rayons/creer/droits/donnees/SOURCES.md']`
   dans la liste `sources`. Je ne l'ai pas fait pour ne pas toucher un fichier partagé.
5. **Contrat avec l'atelier BD** : `rayons/creer/droits/badge.js` (élément `{type:'badge', licence:'CC BY-SA', cle, auteur,
   annee, titre, url, w, h}` + `badgeSVG(el)` SVG autonome + `dernierBadge()` lu dans localStorage
   `exploratheque.creer.droits.badge`). Le livre « Choisis ta licence » dit seulement que l'atelier « pourra retrouver »
   le badge : à ajuster quand l'atelier l'affiche vraiment.
6. **Exemples** : auteurs imaginaires (Sacha, Nour, Lou, Max), une Mamie qui reçoit un dessin, une maîtresse qui montre un
   extrait. La durée « 70 ans après » est dite sobrement (« après la vie de l'auteur »), sans insister.
7. **CC0 en France** : présenté avec la nuance « le droit au nom ne s'abandonne pas » (L121-1 inaliénable ; CC0 renonce
   « dans la mesure permise par la loi »). C'est une lecture prudente, pas un avis juridique.
   — Tranché par Clément le 13/12 : on garde tel quel.
8. **« Tous droits réservés »** est proposé comme un vrai choix dans le questionnaire (réponse « non » à la 1re question).
## BD (planche 🎨 : bd-lire, atelier-bd)

Choix faits sans attendre (à revoir si besoin) :

- **Niveau** : bd-lire suit la correction de Clément (niveau du reste du site, ~10 ans) : 12 pages, vocabulaire complet (planche, gouttière, ellipse, plans, angles, rythme, hors-champ, phylactère…). L'atelier garde de très gros boutons.
- **Gomme** : elle masque tout ce qui a été dessiné *avant* elle dans le calque « dessin » (traits et personnages), pas les décors ni les bulles. Pour enlever un objet entier : 👆 Choisir puis 🗑.
- **Découpage dans les cases** : les décors, personnages et images posés dans une case y sont découpés (bouton « ✂ » pour l'enlever) ; les traits, autocollants, bulles et bruits peuvent déborder, comme dans les vraies BD.
- **Images importées** : réduites à 1600 px au plus et gardées en data: URL dans IndexedDB (pour que l'export PNG et l'impression marchent). Une BD passée par l'adresse #bd= ne transporte pas ces images.
- **Personnages** : gardés dans la BD et aussi dans une réserve commune (IndexedDB « persos ») pour les retrouver dans toutes les BD. Modifier un personnage le change dans toutes ses cases ; l'humeur se choisit case par case.
- **Exemple ouvert deux fois** (`&exemple=<id>`) : la 2e fois, l'atelier rouvre la BD déjà créée (champ `source`) au lieu d'en faire une copie.
- **Badge** : celui du livre des licences (rayons/creer/droits/badge.js, branche creer-droits fusionnée) ; il se redessine quand on change le titre ou le nom de l'auteur.
- **PDF** : pas de bibliothèque PDF ; « 🖨️ Imprimer » ouvre l'impression du navigateur (une page A4 par feuille, portrait et paysage mélangés), où l'on peut choisir « Enregistrer en PDF ».
## 🛠️ Les méthodes des écrivains (agent MÉTHODES)

Décisions prises sans attendre (à revoir si besoin) :

1. **Six livres** : Jardinier ou architecte ?, Partir de la fin, Partir du début et déambuler, La méthode du flocon, Contraintes et à plusieurs, et un gros livre « Mélanger les méthodes : mon carnet d'écrivain » (le livre « Mélanger » demandé et le carnet réunis, pour ne pas faire 7 livres).
2. **« Cadavre exquis »** : on garde le vrai nom (c'est celui que tout le monde emploie) en expliquant d'où il vient (« exquis » = délicieux, première phrase du jeu) et que c'était un jeu pour s'amuser. Le livre ne s'attarde pas sur le mot « cadavre ». À remplacer par « le jeu de la feuille pliée » si Clément préfère.
   — Tranché par Clément le 13/12 : on garde tel quel (le vrai nom, expliqué).
3. **Fusil de Tchekhov** : expliqué avec la citation (fusil au mur) car c'est le nom du principe, puis illustré par une clé dorée et une promesse au lecteur, jamais par une arme.
4. **Poe** : on dit qu'il a écrit « Le Corbeau » en partant de la fin, et aussi qu'on ne sait pas s'il a vraiment travaillé ainsi (sourcé). Le sujet du poème (deuil) n'est pas évoqué.
5. **Hemingway (39 fins)** et **Perec (*La Disparition*)** : on ne raconte pas l'intrigue (tristes toutes les deux), seulement la prouesse d'écriture.
6. **Méthode du flocon** : la page d'Ingermanson est protégée par le droit d'auteur, donc `donnees/brut/` n'en garde que de courts extraits cités (pas la page entière). La version du livre est simplifiée à 5 étapes et le dit.
7. **Carnet partagé** : tous les livres de la planche rangent dans le même carnet (localStorage `exploratheque.creer.carnet`), sur l'appareil seulement ; un bouton imprime le carnet.
8. **Vers l'atelier BD** : le flocon (cartes de scènes) et le plan du carnet ouvrent l'atelier avec `#bd=…` (format.js de la branche creer-bd) : une case par scène avec un récitatif. La branche creer-bd est fusionnée dans creer-methodes pour cela.
9. **Prénom dans la phrase du flocon** : repéré par une majuscule (sauf après un mot courant de début de phrase) ; une petite erreur possible sur un mot rare en tête de phrase, sans gravité (c'est un conseil, pas une note).

## HISTOIRE (planches ✍️ Raconter une histoire et 📜 Mythes, légendes et genres)

Choix faits sans attendre (à revoir si besoin) :

1. **Niveau** : suivant la correction de Clément, les livres visent le niveau du reste du site (~10 ans, vrais mots expliqués : protagoniste, antagoniste, adjuvants/opposants, schéma narratif complet, point de vue, analepse, deus ex machina), avec gros boutons et « 🔊 Lis-moi » partout.
2. **Les 5 étapes** : « Il était une fois / Un jour / Alors / Tout à coup / Finalement » ; « Tout à coup » est rangé sous l'élément de résolution (le moment décisif).
3. **Six paires d'exemples BD** au lieu de 4-5 : on a ajouté « le rythme » (taille des cases, case muette). Les JSON sont fabriqués par `rayons/creer/histoire/fabriquer-exemples.mjs` depuis `exemples-source.js` (le test vérifie qu'ils sont à jour).
4. **Fiches personnage** gardées dans `localStorage` (clé `exploratheque.creer.histoire.fiches`), partagées par tous les livres des deux planches ; converties en personnage du format BD (le robot et le dragon sont approchés : tête carrée, oreilles d'ours).
5. **Simplifications assumées** et dites dans le texte : les 12 étapes de Vogler regroupées en 8, les 31 fonctions de Propp en 8 cartes (regroupement de notre choix, numéros des fonctions indiqués).
6. **Mythes racontés sans violence** : Thésée « affronte » le Minotaure (pas de tribut dévoré), Perséphone sans l'enlèvement, Prométhée sans le châtiment, Pandore sans liste des maux.
   — Tranché par Clément le 13/12 : on garde, avec une mention visible « version adoucie » là où ces mythes sont racontés (Thésée dans « Le voyage du héros », Prométhée dans « Mythes, légendes et contes », Prométhée, Perséphone et Pandore dans « Pourquoi les mythes ? »).
7. **« Téléphone arabe »** : appelé « jeu du téléphone » (l'autre nom existe aussi sur Wikipédia).
8. **Constellations** : il n'y a pas (encore) de livre d'astronomie sur le site, donc pas de lien ; la Grande Ourse est dessinée dans « Pourquoi les mythes ? ».
9. **Clin d'œil à l'arbre du vivant** (contes-types) : présenté comme une comparaison (« un peu comme »), sans affirmer d'étude scientifique sur les arbres de contes (non sourcée ici).
10. **Mélusine, la ville d'Ys** : non citées faute de source téléchargée (seule la Tarasque l'est).
11. Les ids et couleurs de la planche 📜 (`mythes-familles`, `voyage-heros`, `contes-propp`, `genres`, `mythes-pourquoi`) sont de notre choix.

### Correction (12/12, Clément via le coordinateur) — connecteurs du schéma narratif
« Tout à coup / Soudain / Un jour » introduisent l'élément PERTURBATEUR (comme à l'école en France). L'élément de résolution commence maintenant par « Heureusement / Grâce à / Enfin ». Corrigé dans la frise (frise.js), l'histoire de Tom, les cartes du plan d'histoire (histoire-libre.js), le texte de histoire-chemin et le test creer-histoire-check.mjs.

## Personnage (planche 🧑‍🎨 « Créer un personnage » : perso-silhouette, perso-arc, perso-montrer, perso-duo, perso-fabrique)

Choix faits sans attendre (recommandation appliquée, à relire) :

1. **Niveau** : celui du reste du site (≈ 10 ans, mots savants expliqués dans une bulle) ; « 🔊 Lis-moi » présent comme bouton, jamais lancé tout seul.
2. **Personnage en formes** (livre 1) : un petit moteur à part (`rayons/creer/personnage/commun.js`, `dessinerFormes`) plutôt que le personnage de la fiche, car il faut pouvoir changer la forme de la tête et du corps (rond, carré, triangle) et tout remplir en noir. Il est gardé dans la mémoire du livre, pas dans la fiche (la fiche garde son dessin « en morceaux » et le dessin à main levée).
3. **Sens des formes et des couleurs** : présentés comme des habitudes de dessinateurs et « chez nous », pas comme des règles (les couleurs changent de sens selon les pays).
4. **La fiche partagée grandit par ajouts** (`histoire/commun.js`) : `CHAMPS_FICHE` est inchangé (le livre « Le héros » reste pareil) ; `CHAMPS_FICHE_PLUS`, `SORTES`, `CARACTERES` et `completerFiche(f)` ajoutent les champs de la fiche papier (âge, où il vit, sorte, taille, yeux, cheveux/poils, vêtements, signe, objet fétiche, caractère coché, n'aime pas, talent, amis, rival, début de l'aventure, dessin). « Son rêve » = le champ `veut` existant ; « ce qui l'en empêche » = `obstacle` (déjà écrit par « Le problème et le méchant ») ; le livre de l'arc ajoute `apprend`.
5. **Machine à arc** : elle écrit dans la fiche choisie (ou en crée une) seulement quand on appuie sur « 💾 Garder dans ma fiche », jamais toute seule.
6. **« Montre, ne dis pas »** : présenté comme un conseil que les écrivains se répètent, sans l'attribuer à un auteur célèbre (les citations qui circulent sont souvent mal attribuées) ; la dernière page rappelle qu'on a le droit de dire simplement les choses peu importantes.
7. **Sentiments** : sept sentiments doux (joie, tristesse, colère, peur, surprise, fierté, gêne) ; la peur reste légère (craquements du grenier), rien d'effrayant.
8. **Duo** : le contraste est une petite mesure (5 paires de caractères, opposés = 2 points) plus « ce qui se voit » (taille, forme, couleur). Le livre dit clairement que deux amis pareils, ça existe aussi. Le bouton « 💾 » écrit l'ami (avec deux traits) et le rival dans la fiche choisie, sans toucher au reste.
9. **Rival** : présenté comme quelqu'un qui veut la même chose, pas comme un méchant (exemple : une course où les rivales finissent amies).
10. **Feuille A4 imprimée** : reprend la mise en page de `~/Documents/fiches-personnage/fiche-personnage.html` (UNE page A4, traits noirs, lignes de 9 mm, mêmes rubriques, pictogrammes au trait). Les réponses sont écrites sur les lignes (police Baloo) ; une réponse longue rapetisse, puis passe sur deux petites lignes ; les cases vides gardent leurs lignes ; « C'est » et le caractère sont cochés ✔. Le cadre reçoit le dessin fait dans l'appli, sinon il reste blanc pour dessiner au crayon (le personnage « en morceaux » n'y est mis que si l'enfant appuie sur 🧩).
11. **Caractère** : trois mots au plus (comme « coche 3 mots » sur le papier) ; un 4e est refusé avec un message gentil ; « autre » est un champ libre.
12. **Correspondances** papier ↔ fiche : « Son rêve » = `veut`, « Il a peur de » = `peur`, « Son talent » = `talent` (talent ou pouvoir), « Fiche n° » = rang de la fiche parmi celles de l'enfant. `pourquoi` et `qualite` (livre « Le héros ») ne sont pas sur le papier : gardés mais pas imprimés.
13. **Vers l'atelier BD** : une nouvelle BD « <nom> entre en scène » (2 cases : décor choisi d'après « où il vit », le personnage via `ficheVersPersoBD`, une bulle « Bonjour ! Je m'appelle… », puis « Un jour… » dans la 2e case), passée par l'adresse `#bd=` existante. `ficheVersPersoBD` n'a pas changé.
14. **À signaler (hors de ma planche)** : la règle d'impression de l'atelier BD (`body.livre > *:not(#impression-bd) { display: none }` dans `@media print`) cache tout dans TOUS les livres du rayon quand on imprime ; l'impression de la fiche du livre « Le héros et ce qu'il veut » sort blanche (vérifié : la carte mesure 0 × 0 en aperçu d'impression). Ma feuille passe devant grâce à une règle plus précise (`body.livre.imprime-perso`). À corriger côté BD (limiter la règle à `body.imprime-bd`, par exemple).

## Raconter en images (livre `raconter-images`, planche 🎨, entre « Comment marche une BD » et l'atelier)

Choix faits sans attendre (recommandation appliquée, à relire) :

1. **Niveau** : celui du reste du site (≈ 10 ans, mots savants dans une bulle) ; « 🔊 Lis-moi » présent comme bouton (via `avecLisMoi`), jamais lancé tout seul.
2. **Pas de doublon avec « Comment marche une BD »** : ce livre-là explique le vocabulaire ; celui-ci part d'une **histoire écrite** et la transforme en cases (choisir les moments, le plan de chaque moment, quel texte, l'ordre, la grande case). Mêmes héros Lou et Tom, mêmes décors et autocollants (`rayons/creer/bd/`), pour qu'on s'y retrouve.
3. **Deux histoires inventées, douces** : « Le ballon envolé » et « Le chat de Tom » (rien d'effrayant ; le chat est juste dans un arbre). Chaque phrase est marquée « moment clé » (une étape du schéma narratif), « bonus » (case permise) ou « détail ». Le bouton « 💾 Garder mon découpage » garde le choix de l'enfant même s'il ne suit pas le conseil : jamais forcé.
4. **Plans** : trois seulement (large, moyen, gros) pour rester simple ; « Comment marche une BD » montre les cinq. Un plan différent du conseil est accepté (« Ça marche aussi ! ») avec la raison du conseil.
5. **Passages de McCloud** : quatre sur six (moment, action, sujet, scène) ; « de point de vue à point de vue » et « solution de continuité » sont laissés de côté (trop abstraits). Wikipédia annonce « cinq types » mais en liste six : le livre dit seulement « les plus courants ».
6. **Découpage gardé** dans la mémoire du livre (`livre.garder('decoupage')`) : il suit l'enfant de la page 2 à la page 10. Pas de « 💾 Mes projets » : le vrai projet est la BD, qui arrive dans « Mes BD » de l'atelier.
7. **« 📖 → 🎨 »** : une planche A4 portrait, cases deux par deux, la grande case seule sur sa rangée (1,7 fois plus haute) ; chaque case reçoit décor, personnages (selon le plan), autocollants et textes. Passe par `#bd=` (`adresseDocument`), rien d'autre de partagé n'a changé. « 📥 Mon plan d'histoire » reprend le plan du livre « Toutes les histoires sont permises » (une case par étape écrite, le texte en récitatif, le héros de la fiche s'il y en a un).
8. **À proposer (hors de mon livre)** : un lien vers ce livre depuis la dernière page de « Comment marche une BD » et la page « Les cases » de l'atelier ; je n'y ai pas touché.

## État des pages : un « Montre-moi » ne déborde pas sur la page suivante (19/12, tests/etat-pages.cjs)

Décisions prises (recommandation appliquée), à relire :

1. **histoire-ameliorer, dernière page « À toi de transformer »** : elle garde la dernière paire de BD regardée (c'est
   celle que l'enfant va ouvrir dans l'atelier). → `etatGarde` sur cette page, comportement inchangé.
2. **perso-arc** : les pages 2 (« Si Noisette… »), 4 et 5 gardaient le personnage choisi avant (Bip, Lou). Le texte de la
   page 2 parle de Noisette. → chaque page repart sur Noisette ; la page 5 aussi (avant : Noisette sauf après un
   Montre-moi, « Lou » n'était jamais atteint).
3. **perso-duo, page 3 « Un contraste qui se voit »** : gardait le duo choisi page 2 (Boulon & Pompon). Le texte ne
   dépend d'aucun duo. → repart sur Bruno & Flèche ; les onglets permettent de changer.
4. **perso-fabrique, page 9 « Imprimer »** : l'onglet ✏️ Son dessin restait ouvert. → l'éditeur revient sur 🪪 Qui est-ce ?
   (les fiches, elles, sont le travail de l'enfant et restent).
5. **methodes/commun.js (`preparer`)** : nouveau crochet `app.nouvellePage()` appelé à chaque arrivée sur une page.
   Jardinier : arrête l'animation en cours (elle refermait la fiche de la page suivante). Partir du début : le dé redevient
   🎲 (un dé encore en train de rouler n'ajoute pas de scène sur la page d'après). Partir de la fin : le verdict et les ✔
   de « Vérifier le fil » s'effacent, la lecture dans l'ordre s'arrête ; le fil reste.
6. **methode-melanger** : la recette d'exemple (Montre-moi page 2) reste dans le carnet aux pages suivantes. → `etatGarde`
   au niveau du livre : le carnet est le travail de l'enfant (l'exemple devient un projet s'il le touche, cf. 💾 Mes projets).
7. **ma-licence, page 1** : « Montre-moi les questions » changeait de page (le test cliquait puis faisait « Suivant », et
   comparait la page 3 à la page 2). → « Aller aux questions ▶ » devient un lien de page (`data-page="2"`), et le Montre-moi (exigé par
   tests/creer-droits.cjs) fait clignoter les quatre cartes « à savoir » de la page 1.
8. **Hasard à l'ouverture d'une page** (raconter-images p. 5 et 7, bd-lire p. 3 et 7) : un tirage différent à chaque
   ouverture ressemblait à une fuite pour le test. → la page s'ouvre toujours pareil : 1re émotion « joyeux » (la suite
   au hasard), désordre de départ fixe pour « Le chat de Tom » et pour « Remets les cases dans l'ordre » (« Une autre
   histoire » reste au hasard), réponses des onomatopées qui tournent d'une case à l'autre au lieu d'être mélangées.
   À revoir si l'on préfère garder le hasard (il faudrait alors que le test sache l'ignorer).
9. **atelier-bd** : 💾 Mes projets / 📚 Mes BD et la fabrique de personnages restaient ouverts à la page suivante. → chaque
   page les ferme par leur propre bouton (✖ Fermer, ✖ Annuler) ; rien dans commun/.

## Hypothèse d'abord (19/12)

Règle de Clément : « montrer les règles, demander une hypothèse, puis donner la réponse ». Revue page par page des 28 livres
du rayon (bloc pour `tests/demarche-revue.cjs` dans le rapport) : 41 pages converties, les autres gardées (création, lecture,
« Montre-moi »). Les choix, appliqués sans attendre :

1. **Rayon de création** : écrire, dessiner, choisir sa licence, son plan, sa grande case… n'a pas de bonne réponse. → gardé
   tel quel (classe c). Seuls les quiz et défis à bonne réponse sont convertis. Le quiz « Quel écrivain es-tu ? » et le
   questionnaire de ma-licence sont des portraits / des préférences : gardés.
2. **Trois outils partagés convertis une fois** (et tous leurs livres avec) : `quiz()` de `mythes/commun.js` (familles,
   intrigues, compagnon, « d'accord », devinettes ; options `rappel`, `avant`, `id`), `question()` de `bd-lire.js` et de
   `raconter-images.js` (une carte verrouillée, la suite vient même si l'hypothèse ne tient pas), `ligneHypothese()` dans
   `droits/droits.js` (une ligne de questionnaire, « La loi dit : … »). Les textes « Essaie encore », « Pas là », « Non… »
   sont devenus des explications.
3. **Ranger / relier / remettre dans l'ordre** (actantiel, frise de Tom, tri dehors/dedans, silhouettes, cases de bd-lire,
   « Le chat de Tom », moments clés) : aucun retour pendant qu'on range, puis « 🔒 Je vérifie » UNE fois, le livre montre
   ce qui était juste et le bon ordre, et `noterHypothese` le garde. Une nouvelle manche passe par ↺ (Recommencer,
   Refaire, Mélanger, Rejouer) : on ne peut pas revérifier la même proposition.
4. **Plusieurs bonnes réponses** (familles qui se mélangent, rôles de Grignot ou de la tempête, intrigue de Plume) :
   l'hypothèse tient si elle est dans la liste ; la comparaison cite les autres possibles.
5. **Estimations ajoutées** là où un nombre se raisonne : l'année où Tintin devient libre (vie + 70 ans + 1er janvier,
   frise d'Hergé cachée jusqu'au verrou) et la part des e dans un texte (16 lettres sur 100, comptée dans les petites
   histoires du livre et surlignée). Un défi d'écriture (sans e, une seule voyelle, la phrase du flocon) reste un défi :
   le vérificateur montre les lettres, ce n'est pas un pari.
6. **Paris avant les ateliers** : la chaîne SA (Nour peut-elle passer en BY-NC ?) et le mélangeur de licences (BY-SA + BY-NC)
   sont bloqués jusqu'au verrou ; l'atelier de la citation demande « permise ou pas ? » avant le verdict ; la scène
   « montrer un sentiment » demande combien des 3 indices marchent avant de compter (changer la scène = nouvelle prévision).
7. **Les « Montre-moi » qui donnaient la réponse** appellent `h.montrer()` (réponse montrée, rien de noté) ; celui du chemin
   de lecture (bd-lire p. 2) ferme la manche sans la noter ; celui des moments clés n'est pas noté non plus.
8. **Gardés, à reprendre si Clément le veut** : le jeu du téléphone (mythes-pourquoi p. 4, on pourrait estimer combien de
   mots auront changé), les plans de raconter-images p. 4 (conseil après le choix, tout plan est accepté), la jauge de
   contraste du duo (création) et la page 1 de histoire-obstacle (une préférence entre deux histoires).
9. **Tests** : creer-droits, creer-histoire, creer-personnage, creer-raconter-images, creer-bd (nouvelle partie
   « bd-lire, hypothèse d'abord ») et creer-methodes répondent d'abord à l'hypothèse et vérifient : réponse cachée avant,
   une seule réponse (les autres cartes désactivées), comparaison présente et sans « essaie encore », une seule
   vérification pour les rangements, noté dans « Tes hypothèses ».

## Atelier BD, lot 1 (22/12, branche `bd` ; enquête : ENQUETE-BD.md)

Choix faits sans attendre (recommandation appliquée), à relire :

1. **Format inchangé** : aucune clé nouvelle dans une BD gardée ni dans `#bd=` (échanger ou déplacer une case = changer les x, y, w, h des cases et des éléments). Donc pas de migration : les BD gardées s'ouvrent telles quelles, leurs copies de sécurité 🔒 restent intactes. `svgPage` ajoute seulement des attributs de dessin (`data-fond-case`, `data-pour`) et change la façon de peindre les gommes (même résultat à l'écran, vérifié pixel à pixel).
2. **Historique** : instantanés par partage de structure (cases et éléments recopiés à plat, tableaux de points partagés), plafond gardé à 80. Pas de plafond par taille : un instantané d'une BD chargée pèse ≈ 65 Ko au lieu de ≈ 780 Ko.
3. **Sauvegarde** : 500 ms après le dernier changement (400 avant), au plus tard 3 s après le premier, et tout de suite en quittant la page. Le test de Mes projets attend 700 ms : il passe toujours.
4. **Une case emporte son contenu** quand elle glisse, s'échange, avance ou recule : ce qui y est découpé, plus tout objet dont le centre est dans la case (bulles, traits, autocollants, bruits, héros non découpés). Un objet plus d'une fois et demie plus grand que la case (un décor de toute la page) reste en place.
5. **✖ Enlever une case enlève aussi son contenu** (avant : le contenu restait sur la page, sans case). Pas de question « Es-tu sûre ? » : ↶ Annuler, juste à côté de la feuille, remet tout, et le message le dit. Le bouton du panneau (« 🗑 Effacer la case ») fait maintenant la même chose et s'appelle « ✖ Enlever ».
6. **Échanger deux cases de tailles différentes** : le contenu est mis à l'échelle. Bulles, récitatifs et images s'étirent avec la case ; héros, autocollants, bruits et badges gardent leurs proportions (la plus petite des deux échelles), centrés au même endroit. L'épaisseur des traits ne change pas.
7. **◀ ▶ Avant / Après** = échanger avec la case voisine dans l'ordre de lecture (rangées de haut en bas, puis de gauche à droite ; deux cases sont dans la même rangée si leurs centres sont à moins d'une demi-hauteur). La case choisie reste choisie : on peut la faire avancer plusieurs fois.
8. **Toucher un décor avec 👆 choisit la case** (et non le décor) ; le panneau de la case a un bouton « 🏞️ Son décor » pour le choisir quand même. Un décor de toute la page (hors des cases) se choisit toujours directement.
9. **La barre de case** se pose sur la rangée des pages (même hauteur, rien ne bouge à l'écran) tant qu'une case est choisie ; elle disparaît avec « ✔ Fini ». ⇄ : les autres cases sont entourées de tirets orange ; toucher hors d'une autre case annule l'échange.
10. **Poignées** : 44 px à toucher, un rond visible de 28 px ; aux coins, elles débordent vers l'extérieur de l'objet pour que le milieu d'un petit objet reste libre à glisser. Une case a aussi 4 poignées au milieu des côtés (une seule dimension change). Bande du bord d'une case : 28 px.
11. **↶ ↷** quittent la barre du haut pour la tête de la colonne d'outils, à côté de la feuille, de la taille d'un outil (libellés « Annuler » et « Refaire » gardés pour les scénarios Gherkin).
12. **Glisser une case** : les aimants ne la collent plus à sa propre place d'avant (avant, elle s'aimantait à elle-même, ce qui empêchait les petits réglages).
13. **« 🔍 Cette case »** : le premier bouton de la barre de case. La feuille montre la case et 4 mm autour (`svgPage` avec `cadre`), la page autour est voilée de gris ; tous les outils marchent tels quels. Sous la feuille, à la place de la barre de case : « ◀ Case d'avant », « 🔍 Case n sur N », « Case d'après ▶ » (ordre de lecture), « ✔ Toute la page ». Changer de page, tourner la page ou annuler jusqu'à faire disparaître la case ramènent à la page entière. Une case du modèle à 4 passe d'environ 175 px à plus de 400 px de large sur une tablette de 1024 × 768.
14. **Outils de pose** (🧑 💬 📜 💥 ⭐ 🏷️) : toucher un héros, une bulle, un récitatif, un bruit, un autocollant ou un badge déjà posé le choisit et le fait glisser ; toucher ailleurs (même sur un décor, une image ou un trait) pose un nouvel objet. On garde l'outil : pas de retour automatique à 👆.
15. **La gomme efface les décors** (et les images du calque fond) posés avant elle, mais pas les bulles. Pour ne pas trouer les BD déjà faites (des enfants ont gommé sur des décors quand ça ne faisait rien), seules les **nouvelles** gommes le font : elles portent `decors: true`, une clé facultative **ajoutée** au format (format.js ne change que par ajouts ; une BD sans cette clé se dessine exactement comme avant, vérifié). C'est la seule clé nouvelle du lot : pas de migration, `#bd=` inchangé.
16. **Un nouveau décor** se pose juste après les coups de gomme déjà passés à cet endroit, pour ne pas naître troué ; sans gomme dessous, il va tout au fond, comme avant. Cas limite accepté : une photo de la case posée avant ces gommes passe alors sous le nouveau décor (« ⬆ Devant » la remet dessus).
17. Cette décision remplace la ligne « Gomme » de la section BD plus haut (« pas les décors ni les bulles »).

## Atelier BD, lot 2 : les patrons (22/12, branche `patrons-bd` ; conception : CONCEPTION-PATRONS-BD.md)

Choix faits sans attendre (recommandation appliquée), à relire :

1. **Specs d'abord** : les scénarios du § 6 de la conception sont dans `tests/creer-bd-patrons.cjs` (gestes au doigt), commités en échec avant le code.
2. **⭐ Garder et 📐 Patrons dans la barre du haut**, pas en tête de la colonne d'outils : à 1024 × 768, deux boutons de plus dans la colonne l'auraient fait défiler (règle « pas de défilement pour atteindre une action »).
3. **Poser relâche le patron** (un toucher pour choisir, un pour poser), pas de tampon : en tampon, toucher l'emplacement qu'on venait de poser reposait le patron. Pour reposer, on retouche la vignette (2 touchers).
4. **Ce qu'on garde** : 4 cases à cocher (les cadres — onglet Case seulement —, les décors, les héros, mes dessins) et 3 boutons pour les bulles (vides, avec le texte, pas de bulle). Par défaut : cadres et décors gardés, héros non, bulles vides, dessins non. Ce qui n'est pas gardé devient un emplacement à remplir.
5. **Emplacements dans la page** (`page.emplacements`, clé facultative **ajoutée** au format, absente quand il n'y en a pas) : ils suivent leur page et leur case (échanger, glisser, enlever, tourner, ↶). Jamais dessinés par `svgPage` : ni PNG, ni impression, ni vignettes de pages. Une BD sans patron est identique, octet pour octet, et son `#bd=` aussi (vérifié par le test).
6. **Toucher un emplacement** : héros → outil Héros (avec l'humeur demandée), toucher un héros le pose dans le rectangle ; décor → outil Décors, toucher un décor le met dans la case ; bruit → outil Bruits ; « ce qu'il dit » → la bulle est choisie, le texte s'écrit tout de suite ; dessin → « 🔍 Cette case » avec le crayon. Un emplacement décor ou dessin ne se touche que par son étiquette (sinon il cacherait la case entière).
7. **Poser** : case → dans la case touchée (son contenu d'avant part, ↶ le remet), ou une case neuve hors des cases ; bande → remplace la rangée de la case touchée ; page → une nouvelle page après la vignette touchée ; histoire → ➕ « À la fin » (ou après une vignette). Aucune page n'est jamais écrasée.
8. **Tout prêts** (lecture seule, 11) : Case — Plan large, Gros plan qui a peur, Deux qui parlent, « Pendant ce temps… » ; Bande — Avant pendant après, La surprise, Le temps passe ; Page — Les cinq étapes, La grande case du grand moment ; Histoire — Une histoire en 3 pages, Les cinq étapes en 5 pages. Chacun dit sa page de livre (« 📖 Le livre » l'ouvre). « Montre-moi ce patron dans l'atelier » ajouté à « Une grande case pour le grand moment » (Raconter en images, p. 9) et « Les cinq étapes » (Le chemin d'une histoire, p. 1) : adresse `livre.html?l=creer/atelier-bd&patron=<id>`, nettoyée après l'ouverture.
9. **Rangement** : magasin IndexedDB `patrons` dans la base `exploratheque-bd` du joueur, base passée en **version 2** (les magasins d'avant ne bougent pas). Par joueur grâce au préfixe de `profils.js` ; voyage avec `synchro.js` comme les BD (tests synchro et profils verts, le test synchro vérifie maintenant le patron d'Alice dans le fichier et sur B). Si un vieil onglet garde la base en version 1, l'atelier attend qu'il la lâche au lieu de passer en mémoire (avant : la BD n'était plus gardée).
10. **Dans « 💾 Mes projets »**, sous le choix de la nouvelle BD : « 📐 Mes patrons », une carte par patron (nom modifiable, 📐 Poser, 🔒, 🗑 Jeter en deux touchers « Oui, jeter ? »). Jeter un patron ne change aucune BD (poser = copier). Un patron 🔒 ne se jette pas.
11. Un héros gardé dans un patron emporte sa fiche ; en le posant dans une autre BD, la fiche y est ajoutée (s'il n'y est pas déjà).
12. `ordreLecture`, `contenuCase` et `transporter` (lot 1) ont quitté `atelier.js` pour `patrons.js`, qui les partage (pas de double).
13. **Tiroir sans défilement** (complément) : la liste d'un onglet (les miens d'abord, marqués ⭐, puis les tout prêts) se découpe en pages, avec ◀ ▶ de 48 px et « page n/N ». Le nombre de cartes par page se calcule d'après la place qui reste dans le panneau (cartes de 80 × 92 px), et se recalcule quand la zone change de taille. L'onglet et la page sont gardés pour le joueur (`livre.garder('tiroir-patrons')`) ; un onglet inconnu ou une page hors limites ramènent à l'onglet Case, page 1. Changer d'onglet revient à la page 1 ; un patron envoyé par un livre ouvre la page où il se trouve.
