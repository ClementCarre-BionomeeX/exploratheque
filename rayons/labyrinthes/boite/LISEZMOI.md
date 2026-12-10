# La boîte à outils des labyrinthes

Tout ce qu'il faut pour écrire un livre « méthode » du rayon Labyrinthes (et, plus tard, l'atelier à blocs).
Lire d'abord `ECRIRE-UN-LIVRE.md` à la racine du dépôt. Modules ES, sans dépendance.

## Les fichiers

| fichier | rôle |
|---|---|
| `modele.js` | `Labyrinthe` (grille, murs, passages), `Plateau` (labyrinthe + case courante, cases marquées, couleurs, numéros, pile, liste, et `etat` : l'état propre à une méthode, copié avec le plateau), `analyser()` (relié ? boucles ? compteur), `familles()`, `chemin()`, `nomCase()` (« B3 »), le **vocabulaire des actions** (`appliquerBase`, `decrireBase`, `memeAction`) |
| `dessin.js` | `creerDessin({ surMur, surCase })` → SVG : murs, poteaux, couleurs, familles, numéros, pion, fil de la pile, flèches, surbrillances ; zones à toucher en losange autour de chaque mur (gros doigts) |
| `des.js` | les dés : `piece`, `direction`, `nombre` (N faces), `case`, `mur` ; `creerDe()` (widget), `tirerDe()`, `facesDe()` |
| `listes.js` | panneaux `creerPile()`, `creerListe()` (« à visiter » ou série), `creerCompteur()` (passages / cases − 1) |
| `etabli.js` | `creerEtabli(cfg)` : le plateau + **seulement** les widgets demandés |
| `methode.js` | faire tourner une méthode : `nouveauPlateau`, `appliquer`, `decrire`, `derouler` (le film complet avec un hasard donné) |
| `film.js` | `creerFilm()` : « Regarder », étape par étape, texte dans la bulle de gauche (`livre.dire`) |
| `journal.js` | `Journal` : tout ce que fait l'enfant (gestes + dés + annuler) ; `effectif()` oublie ce qui a été défait |
| `juge.js` | `juger()` rejoue la méthode avec **les dés de l'enfant** ; `prochaineEtape()` (tests) ; `jugerLibre()` (sans méthode) |
| `jeu.js` | `creerJeu()` : « À toi de jouer » + bouton « J'ai terminé — Valide mon labyrinthe » + ralenti + arrêt sur l'erreur |
| `atelier.js` | `creerAtelier()` : atelier libre (outils au choix, tous les dés, familles, validation du résultat) |
| `livre-methode.js` | `livreMethode(cfg)` : fabrique un livre en 4 parties ; `animerDemo()` |
| `methodes/*.js` | les méthodes de référence : `arbre-binaire`, `sidewinder`, `backtracker`, `aldous-broder`, `chasse-et-tue`, `familles` (= Kruskal, livres secret et kruskal), `prim`, `wilson`, `eller`, `division` |

## Écrire une méthode (`methodes/<id>.js`)

```js
import { nomCase } from '../modele.js';
export default {
  id: 'ma-methode', nom: 'Ma méthode', des: ['piece'],
  preparer(p) { p.courante = 0; },             // état de départ du Plateau
  *etapes(p) {                                 // L'ALGORITHME DE RÉFÉRENCE, étape par étape
    const v = yield { type: 'de', de: 'piece', texte: 'On lance la pièce.' };  // reçoit la valeur du dé
    yield { type: 'casser', a: 0, b: 1, texte: `On casse le mur de l'est de ${nomCase(p.lab, 0)}.` };
    // une étape peut porter montrer: { cases, murs } (surbrillances du film) et facultatif: true
  },
  appliquer(p, a) { … return true; },          // ses gestes à elle (sinon le vocabulaire commun s'applique)
  decrire(lab, a) { … },                       // phrase pour ses gestes à elle (sinon null)
};
```

État propre à une méthode : ce qui n'est ni case courante, ni marques, ni couleurs, ni pile, ni liste va dans `p.etat` (objet simple, copié par `structuredClone`). Exemples : `p.etat.gardes` (murs gardés, familles), `p.etat.phase` (eller), `p.etat.salles` et `p.etat.porte` (division). Un dé du jeu dont les faces dépendent de l'état les calcule depuis le plateau (`parmi: (p) => mursATirer(p)`, `faces: (p) => facesPorte(p)`) : il doit donner **les mêmes faces** que la demande de la méthode, sinon le juge dit « dé faux ». Deux dés de même sorte (division : position et porte) : leur donner une `cle`, aussi dans la demande `yield { type: 'de', de: 'nombre', cle: 'porte', … }` (le film montre alors le bon).

Règles d'or :
- `etapes` **lit** le plateau ; c'est le moteur qui applique chaque action (via `appliquer`) avant de reprendre le générateur. Ne jamais modifier le plateau dans `etapes`.
- Tout ce qui est hasard passe par `yield { type: 'de', … }` : c'est ce qui permet au juge de rejouer avec les dés de l'enfant, et au film d'être reproductible (graine).
- Un dé « à relancer » (bord, case déjà visitée) : redemander un dé dans une boucle (voir `backtracker.js`).
- Le `texte` de chaque étape sert deux fois : bulle du film, et explication « Il fallait… » du juge.
- Ajouter la méthode à la boucle « la référence fait toujours des labyrinthes parfaits » de `tests/lab-juge.cjs` (elle y est dès qu'on la met dans la liste des méthodes du test).

### Vocabulaire des actions (pour l'atelier à blocs aussi)

`casser {a,b}` casser le mur entre · `fermer {a,b}` · `aller {c}` · `marquer {c}` · `colorier {c, couleur}` · `numeroter {c, n}` · `empiler {c}` · `depiler` · `ajouter {c}` (liste) · `retirer {c}` · `vider` · `fin` · `de {de, valeur, faces}`.
Gestes composés propres aux méthodes : `avancer {a,b}` et `reculer` (backtracker), `avancer` + `aller {c}` sans casser (aldous-broder), `chasser {a,b}` (chasse-et-tue), `garder {a,b}` (familles, eller : laisser le mur debout), `pousser {a,b}` (prim : casser + marquer b + la liste se met à jour), `pas {a,b}` / `effacer {a,b}` / `brancher {a,b}` (wilson : le chemin est la pile), `poser {a,b}` (division : **poser un mur** d'un bord à l'autre de la salle, a-b = son premier morceau). Un bouton de méthode reçoit `action(plateau, jeu)` : `jeu.etabli.des.direction.valeur` donne le dernier lancer.
Mots à garder dans les textes : case de départ, case au hasard, case courante, voisins non visités, voisins d'une autre couleur, aller, casser le mur entre, colorier, marquer, numéroter, pile, liste, prendre au hasard.

## Écrire le livre (`livres/<id>.js`)

```js
import { livreMethode } from '../boite/livre-methode.js';
import methode from '../boite/methodes/ma-methode.js';
export default livreMethode({
  titre: 'Ma méthode', sousTitre: '…', methode,
  etabli: { des: [{ de: 'piece' }], pile: { titre: 'La pile' }, liste: false, compteur: true },  // seulement ce qu'il faut
  decor: (plateau) => ({ pion: true, fil: false }),           // voir l'en-tête de dessin.js ; ATTENTION : le film l'appelle avec (image, images, i), le jeu avec (plateau) → `const p = x.plateau || x`
  regarder: { colonnes: 4, lignes: 4, graine: 7, intro: '…' },
  jouer: {
    colonnes: 5, lignes: 5,
    geste: (p, a, b) => ({ type: p.lab.ouvert(a, b) ? 'fermer' : 'casser', a, b }),   // toucher un mur → action
    boutons: [{ texte: '↩ Reculer', classe: 'reculer', action: (p) => ({ type: 'reculer' }) }],
  },
  pages: [
    { chapitre: 'Comprendre', titre: '…', texte: `…`, entree(app) { app.demo.montrer(app.depart(5, 5), {}); }, actions: { … } },
    { chapitre: 'Regarder', titre: '…', vue: 'film', texte: `…` },
    { chapitre: 'À toi de jouer', titre: '…', vue: 'jeu', texte: `…` },
    { chapitre: 'Pourquoi ça marche toujours ?', titre: '…', texte: `…`, entree(app) { … } },
  ],
});
```

- `vue` : `'demo'` (défaut), `'film'`, `'jeu'`. Sur une page démo : `app.demo` est un établi (`montrer(plateau, decor)`, `titre()`, `info()`, `barre`), `app.exemple(graine, c, l)` donne un film fini (`.plateau`, `.images`), `app.depart(c, l)` la grille de départ, `app.surCaseDemo = (i) => …` réagit aux touchers (avec `decor.cible: 'cases'`), `animerDemo(app, images, montrer, pas)` anime.
- Le geste de l'enfant doit produire **les mêmes actions** que la référence (`memeAction` compare type, cases ; un mur se casse dans les deux sens).
- « Re-toucher le mur qu'on vient de casser » produit `fermer` : le journal l'annule avec le geste précédent.
- Page « Pourquoi ça marche toujours ? » : expliquer la **garantie** (une seule porte par nouvelle pièce, familles différentes, une flèche par case…) et proposer un **défi** de variante cassée (montrer pourquoi elle perd la garantie).
- `jouer.apres(plateau, jeu)` (facultatif) : appelé après chaque geste, par ex. pour écrire « 3 familles » avec `jeu.etabli.info()`.
- Publier : enlever `bientot: true` dans `catalogue.js`. Styles : uniquement dans `rayons/labyrinthes/labyrinthes.css`.

## Le juge, en bref

1. `effectif()` enlève ce qui a été défait (↶ Annuler, ou re-toucher le même mur juste après) : **une erreur réparée avant de continuer est oubliée**.
2. Le juge déroule `etapes()` ; à chaque demande de dé il prend le **dernier** lancer de cette sorte fait avant le geste suivant ; les lancers inutiles sont ignorés.
3. Premier geste différent de l'attendu → `erreur` { indice, fait, attendu, message, ensuite } : c'est là que l'enfant a **continué** sur un état faux. Geste fait sans lancer le dé demandé → `de-oublie`.
4. Fin trop tôt → `manque` (pas une erreur), sauf si le reste est `facultatif`.
5. `jeu.js` rejoue au ralenti jusqu'à l'erreur, montre le mur fautif en rouge et l'attendu en vert pointillé, et propose « Reprendre juste avant l'erreur ».

## L'atelier à blocs (`../blocs/`)

| fichier | rôle |
|---|---|
| `blocs/definitions.js` | les blocs en français (JSON Blockly) : **que des lignes avec menus** (aucun trou rond), conditions en deux menus (`CONDITIONS`), la réserve (`FAMILLES`), `INSTRUCTIONS` |
| `blocs/interprete.js` | `executer()` (générateur pas à pas sur un `Plateau`, mêmes actions que `appliquerBase`), `lancer()` sans écran, `compterInstructions()`, `versOuest()` |
| `blocs/ecrire.js` | `programme([...])` + `X.aller('depart')`, `X.tantQue('pile-pas-vide', [...])`… : écrire un programme à blocs en JS court (les menus par leur valeur) |
| `blocs/espace.js` | charge Blockly (`vendor/blockly`) et crée l'espace : réserve toujours ouverte, toucher pour poser, boutons − + et Replier (ou double toucher) |
| `blocs/migrer.js` | traduit les programmes gardés avec les anciens blocs (avant le 09/12), si possible |
| `blocs/atelier.js` | `creerAtelierBlocs()` : espace + plateau + Lecture / Pas à pas / vitesse / taille, juge `jugerLibre` à la fin |
| `blocs/comparer.js` | les familles en trois versions (naïf, filtré, exact) : `comparerFamilles()` (« Lancer 200 fois » : culs-de-sac, passages au bord, tirages), `texteComparaison()`, `filmFamilles()` |
| `blocs/programmes/` | programmes officiels `<id>.json` (fabriqués depuis `sources.js` par `node rayons/labyrinthes/blocs/programmes/fabriquer.mjs`), `index.js` |

**Nouveau livre méthode ?** Ajouter son programme dans `blocs/programmes/sources.js` avec l'**id du livre**, relancer `fabriquer.mjs` : le bouton « 🧩 Voir en blocs » apparaît tout seul dans le livre (`livreMethode`).

## Tests

```
python3 -m http.server 8792 --bind 127.0.0.1
node tests/lab-juge.cjs http://127.0.0.1:8792            # juge : partie juste, erreur défaite, erreur utilisée, dé oublié, atelier libre
node tests/lab-juge-2.cjs http://127.0.0.1:8792          # pareil pour prim, kruskal, wilson, eller, division (+ geste typique fait de travers)
node tests/lab-pages.cjs http://127.0.0.1:8792 /tmp/cap  # chaque page de chaque livre, 3 tailles, erreurs console + captures
node tests/blocs-laby.cjs http://127.0.0.1:8792 [/tmp/cap] # atelier à blocs : programmes officiels parfaits, pas à pas, défis, gestes (glisser, toucher, zoom, replier), anciens programmes, « Voir en blocs »
```
