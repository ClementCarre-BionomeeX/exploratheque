# Couverture — rayon « Créer et raconter », gros livres et fonctions communes

Ce fichier dit, pour chaque livre et chaque fonction commune, quel fichier `.feature` le décrit, et ce qui
n'est volontairement pas décrit (avec la raison). Les défauts trouvés sont dans [CONSTATS.md](CONSTATS.md),
les choix faits en route dans [QUESTIONS.md](QUESTIONS.md).

Pour tout relancer (environ 9 minutes) :

```sh
cd tests
SPECS='../specs/{creer/**/*,commun/*,ateliers/bd,ateliers/mes-projets}.feature' npx cucumber-js
```

Étapes : `tests/specs-etapes/creer-*.mjs` (une par planche, plus `creer-base.mjs`) et `commun-site.mjs`,
`commun-composants.mjs`. Les scénarios sans `@navigateur` importent les moteurs du site dans Node.

## Rayon « Créer et raconter » : les 28 livres

Chaque livre a son fichier, du même nom que le livre : `specs/creer/<planche>/<livre>.feature`.

### ✍️ Raconter une histoire (`specs/creer/histoire/`)

| Livre | Fichier | Ce qui est décrit |
|-------|---------|-------------------|
| Le héros et ce qu'il veut | `histoire-heros.feature` | Plume en exemple ; ma fiche se remplit en touchant des idées et reste sur l'appareil. |
| Le problème et le méchant | `histoire-obstacle.feature` | Sans problème pas d'histoire ; ranger ceux qui aident et ceux qui empêchent, puis une seule vérification ; le méchant, le décor ; le problème de mon héros (un scénario `@bug`). |
| Le chemin d'une histoire | `histoire-chemin.feature` | Les dés à histoires (moteur et livre) ; l'histoire de Tom à remettre dans l'ordre ; la tension, les temps des verbes, le narrateur. |
| Rendre une histoire meilleure | `histoire-ameliorer.feature` | Les BD d'exemple respectent le format de l'atelier (moteur) ; une page par exemple, avec ses deux versions. |
| Toutes les histoires sont permises | `histoire-libre.feature` | Six petites histoires qui cassent une habitude ; mon plan en cinq étapes. |

### 🧑‍🎨 Créer un personnage (`specs/creer/personnage/`)

| Livre | Fichier | Ce qui est décrit |
|-------|---------|-------------------|
| Du croquis à la fiche | `perso-silhouette.feature` | Le test de la silhouette ; relier les trois paires puis une seule vérification ; les formes et le caractère. |
| Ce qu'il veut, ce qui l'en empêche, son défaut | `perso-arc.feature` | Trois personnages d'exemple ; trier les obstacles du dehors et du dedans ; la machine à arc. |
| Le montrer plutôt que le dire | `perso-montrer.feature` | Dire ou montrer ; « D'accord » de six façons ; deviner le sentiment ; composer une scène (je prévois, puis je vérifie). |
| Les amis, le duo et le rival | `perso-duo.feature` | Les rôles autour du héros ; quel compagnon ; fabriquer un duo (le contraste se mesure). |
| Fabrique ton personnage | `perso-fabrique.feature` | La fiche d'exemple et la fiche neuve ; ce que j'écris arrive sur la feuille A4 et reste sur l'appareil. Ses projets 💾 : `specs/commun/mes-projets-joueurs.feature`. |

### 📜 Mythes, légendes et genres (`specs/creer/mythes/`)

| Livre | Fichier | Ce qui est décrit |
|-------|---------|-------------------|
| Conte, fable, mythe, légende, épopée | `mythes-familles.feature` | Une page par famille ; le quiz de huit questions, une seule réponse chacune. |
| Le voyage du héros | `voyage-heros.feature` | Les 8 étapes avec deux histoires ; les archétypes ; qui est qui chez Plume ; mon voyage devient une BD. |
| Les cartes des contes | `contes-propp.feature` | Les règles du tirage (moteur) ; les cartes dans le livre. |
| Les genres et les grandes intrigues | `genres.feature` | Mélanger deux genres (moteur) ; les genres dans le livre ; les 7 intrigues et leur quiz. |
| Pourquoi les mythes ? | `mythes-pourquoi.feature` | Expliquer le monde ; une légende change quand on la raconte ; inventer son mythe. |

### 🛠️ Les méthodes des écrivains (`specs/creer/methodes/`)

| Livre | Fichier | Ce qui est décrit |
|-------|---------|-------------------|
| Jardinier ou architecte ? | `methode-jardinier.feature` | Le quiz donne une place, pas une note (moteur et livre) ; le curseur entre les deux familles. |
| Partir de la fin | `methode-fin.feature` | Le fil se construit à l'envers et se lit à l'endroit (moteur) ; l'atelier du fil. |
| Partir du début et déambuler | `methode-debut.feature` | Choisir un départ ; écrire scène après scène (le dé des surprises) ; réécrire. |
| La méthode du flocon | `methode-flocon.feature` | Les conseils sur la phrase, les étapes et les cartes de scènes (moteur) ; le flocon dans le livre. |
| Écrire avec des contraintes et à plusieurs | `methode-contraintes.feature` | Compter les lettres interdites (moteur) ; combien de « e » (l'hypothèse d'abord) ; le défi du lipogramme ; le cadavre exquis, les 9 dés. |
| Mélanger les méthodes : mon carnet d'écrivain | `methode-melanger.feature` | Le carnet ne garde pas deux fois la même chose (moteur) ; ma recette ; les rubriques du carnet. |

### 🎨 La bande dessinée (`specs/creer/bd/`)

| Livre | Fichier | Ce qui est décrit |
|-------|---------|-------------------|
| Comment marche une BD | `bd-lire.feature` | Les parties d'une planche (une seule touche) ; l'ordre de lecture et « La graine » ; la gouttière ; bulle, récitatif ; les plans, les angles ; le rythme ; le hors-champ (hypothèse avec raison) ; le dictionnaire. |
| Raconter en images | `raconter-images.feature` | Les moments clés ; une case, un instant ; le plan de chaque case ; l'émotion ; récitatif, bulle ou onomatopée ; « Le chat de Tom » à remettre dans l'ordre ; la gouttière ; la grande case ; mon découpage envoyé dans l'atelier. |
| L'atelier de bande dessinée | `atelier-bd.feature`, `bd-format.feature`, et `specs/ateliers/bd.feature` (déjà là) | Les modèles de planche, tracer une case, décor, fabrique de personnages, bulle, récitatif, bruit, autocollant (poser, déplacer, annuler, refaire), image importée, badge de licence, pages, PNG, impression, « 📚 Mes BD », BD reçue par son adresse. Moteur : modèles, vérificateur, réparation, adresse. Dans `ateliers/bd.feature` : crayon, règle, titre gardé, calques. |

### ©️ Ce que je crée m'appartient (`specs/creer/droits/`)

| Livre | Fichier | Ce qui est décrit |
|-------|---------|-------------------|
| C'est moi qui l'ai créé ! | `droit-auteur.feature` | Le domaine public 70 ans après (moteur) ; œuvre ou idée ; le droit naît au premier trait ; les deux familles de droits ; la frise (hypothèse d'abord) ; la feuille, la marque ; signer. |
| Ce qu'on peut faire, ce qu'on ne peut pas | `permis-interdit.feature` | S'inspirer, copier ou parodier ; la courte citation ; à toi de juger ; chercher l'auteur, la licence, la source. |
| Les licences : donner la permission | `licences.feature` | Mélanger deux œuvres (moteur) ; le tableau des licences ; « partage pareil » (hypothèse d'abord) ; le mélangeur. |
| Choisis la licence de ton œuvre | `ma-licence.feature` | Les réponses décident de la licence (moteur) ; le questionnaire, le badge, la mention (un scénario `@bug`). |

### Pour tout le rayon

| Fonction | Fichier | Ce qui est décrit |
|----------|---------|-------------------|
| « 🔊 Lis-moi » (`rayons/creer/lire.js`) | `specs/creer/lis-moi.feature` | Le texte demandé au navigateur (en français, sans émoji ni bouton), arrêter, le bouton sur chaque page. |

### Ce qui n'est pas décrit dans ce rayon, et pourquoi

- **Chaque question de chaque quiz** : une ou deux questions par quiz suffisent à décrire la règle (« une seule
  réponse », la comparaison, la suite). Les textes de toutes les questions sont dans le code du livre.
- **Les valeurs tirées au hasard** dans le navigateur (dés à histoires, cartes des contes, dé des surprises,
  dictionnaire de la BD, « Une autre histoire », les bruits de « Les onomatopées ») : un test ne peut pas
  attendre une valeur. Les règles des tirages sont décrites côté moteur ; dans le navigateur, seulement ce qui
  est toujours vrai.
- **Le dessin lui-même** (à quoi ressemble un personnage, une planche, un badge) : on vérifie ce qui est posé
  (quel élément, dans quelle case, avec quel texte), pas les pixels.
- **Dans l'atelier BD** : feutre et gomme, poignées pour agrandir, miroir, pointe de la bulle à tirer, verrou d'un
  calque, copier ou jeter une page, zoom de la feuille, stylet et paume, l'exemple ouvert une seule fois
  (`&exemple=`). Ces gestes sont déjà dans l'ancien test `tests/creer-bd.cjs` ; les décrire en phrases n'apportait
  pas de règle nouvelle.
- **L'impression sur papier et le PDF** : on vérifie que l'impression est lancée avec une feuille A4 par page.
- **La voix de « 🔊 Lis-moi »** : on vérifie le texte demandé au navigateur, pas le son.
- **Les autres tailles d'écran** (tablette debout, le bouton « ▲ Replier ») : tous les scénarios tournent en
  1280 × 800. Les anciens tests de mise en page (`tests/*.cjs`) couvrent les trois tailles.

## Gros livres (`gros-livres/`)

| Livre | Fichier | Ce qui est décrit |
|-------|---------|-------------------|
| L'atelier de chimie (`gros-livres/atelier-chimie/`) | `specs/commun/catalogue.feature`, `etagere.feature`, `qui-joue.feature` | C'est le seul livre qui s'ouvre à sa propre adresse ; sa fiche et son adresse sur l'étagère ; le bouton du joueur y est aussi. |

Son contenu (Lego d'atomes, molécules…) est décrit par d'autres dossiers : `specs/ateliers/chimie.feature` et
`specs/atomes/`. Non décrit ici : ses données par joueur (clés `lego-atomes`, `mol-builder`), déjà dans
`tests/profils.cjs`, qui a besoin du dépôt séparé de l'atelier.

## Fonctions communes à tout le site (`specs/commun/`)

| Fonction (code) | Fichier | Ce qui est décrit |
|-----------------|---------|-------------------|
| L'étagère (`index.html`, `commun/etagere.js`) | `etagere.feature` | Les 9 rayons et leurs livres, les planches du rayon Créer, le pied de page ; tirer un livre, la fiche, les gros livres, le retour devant le bon rayon ; les marques « commencé » et « lu » ; les adresses de livres fausses. |
| Le catalogue (`rayons/catalogue.js`) | `catalogue.feature` | 9 rayons, 180 livres, aucun en double, chaque livre a son fichier ; un seul gros livre. |
| Le livre ouvert (`livre.html`, `commun/livre.js`, `zoom-image.js`) | `livre-ouvert.feature` | Suivant, Précédent, flèches du clavier, onglets de chapitres, numéro et petits points ; `#p5`, reprise à la dernière page lue, « 📚 Autre activité » ; mot savant, bulle vidée en changeant de page, Agrandir ; photo en grand. |
| « Qui joue ? » (`commun/profils.js`, `qui-joue.js`) | `qui-joue.feature` | Première visite sans mot de passe ; redemander s'il y a deux joueurs ; créer, annuler ; progression séparée ; changer de joueur depuis un livre et y revenir ; changer le nom, supprimer avec confirmation, jamais le dernier ; sauver dans un fichier (sans secret), rouvrir en nouveau joueur ou à la place d'un autre, fichier refusé. |
| Réglages de la famille (`commun/famille.js`, `synchro.js`) | `famille.feature` | La question pour les parents, l'explication en trois étapes, une fausse clé refusée sur place, l'appareil pas branché ; « rien n'est parti vers Internet » vérifié à chaque fois. |
| « 💾 Mes projets » (`commun/projets.js`) | `mes-projets-joueurs.feature`, `mes-projets-fusion.feature`, et `specs/ateliers/mes-projets.feature` (déjà là) | La galerie (projet ouvert, Enregistrer, Enregistrer sous, verrouiller) ; deux joueurs, chacun ses projets ; la réunion de deux appareils (moteur). Dans `ateliers/mes-projets.feature` : la première ouverture et sa copie de sécurité 🔒, les exemples, renommer, dupliquer, jeter. |
| « 🔬 Mon hypothèse » et « 📒 Tes hypothèses » (`commun/hypothese.js`) | `mon-hypothese.feature`, `mon-hypothese-calculs.feature` | La réponse cachée avant le verrou ; régler son nombre (×10, ÷10, repères, maximum) ; la comparaison sans jugement, la règle qui aide, le texte qui s'ouvre ; le carnet ; le retour sur la page ; « ↺ Refaire ». Moteur : les phrases d'écart, l'accord des unités, les grands nombres. |
| Les parcours (`parcours.html`, `commun/parcours*.js`, `rayons/parcours*`) | `parcours.feature`, `parcours-graphe.feature` | Les 15 cartes, l'arbre d'un parcours, le livre conseillé, « mon parcours » rappelé sur l'étagère, le bouton 🧭 et « Et maintenant ? » dans un livre. Moteur : pas de livre inconnu ni de boucle, les étages, les états, le livre suivant. |
| Les crédits (`credits.html`) | `credits.feature` | Les licences du site, ce qui vient d'ailleurs, les deux listes (photos, sources) et leurs fichiers, le retour à la bibliothèque. |
| Le service worker (`commun/sw-inscrire.js`, `sw.js`) | `service-worker.feature` | Quelles pages l'inscrivent ; rien d'inscrit en http ; il ne s'occupe que des pages du site. |

### Ce qui n'est pas décrit dans les fonctions communes, et pourquoi

- **La synchronisation avec le dossier de la famille** (lire et écrire sur GitHub, fusion de la progression,
  le code à scanner, le lien `#sync=`, l'état « branché » avec ✓ ou ⚠) : elle a besoin du réseau et d'une vraie
  clé. Consigne : ne jamais appeler GitHub. Seule la fusion des projets est décrite, côté moteur.
- **Le cache du service worker** (relire le site sans Internet) : il ne s'inscrit qu'en https.
- **Les BD dans le fichier d'un joueur sauvé** (bases IndexedDB) et **le rangement des anciennes données dans
  « Joueur 1 »** : déjà dans `tests/profils.cjs` ; ici, le fichier est vérifié pour la progression des livres.
- **La couleur d'un joueur** et la touche Échap de « Qui joue ? » : petits détails sans règle.
- **Les vignettes de la galerie 💾** et le message « Plus de place sur cet appareil » (il faudrait remplir le
  stockage du navigateur).
- **Les boîtes d'hypothèse à texte libre** (« ma raison à moi… ») et le curseur glissé au doigt : le champ et les
  boutons disent la même règle.
- **Les rayons autres que Créer** : ils ont leurs propres dossiers de specs. Ici, trois livres d'ailleurs servent
  seulement d'exemples (« Le chemin le plus court », « Une expérience honnête », l'atelier à blocs des labyrinthes).
