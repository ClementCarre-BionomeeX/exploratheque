# Les specs de L'Exploratheque (Gherkin, en français)

Chaque fichier `.feature` décrit ce que fait VRAIMENT le site, en phrases lisibles
(Fonctionnalité / Règle / Scénario / Étant donné / Quand / Alors). Les 180 livres du catalogue ont chacun leur feature.

## Les dossiers

| Dossier | Ce qu'il décrit |
|---|---|
| `specs/commun/` | L'étagère, le livre ouvert, « Qui joue ? », la famille, les parcours, « 🔬 Mon hypothèse », « 💾 Mes projets », les crédits, le service worker |
| `specs/labyrinthes/` | Rayon Labyrinthes : les méthodes, « Sortir du labyrinthe », les labyrinthes bizarres, les ateliers |
| `specs/villes/` | Rayon Villes et réseaux |
| `specs/probabilites/` | Rayon Probabilités : les dés |
| `specs/cartes/` | Rayon Probabilités : les cartes |
| `specs/atomes/` | Rayon Atomes (et l'accueil de l'Atelier de chimie) |
| `specs/vivant/` | Rayon Le vivant : abysses, champignons, insectes, tout le vivant |
| `specs/science/` | Rayon Faire de la science |
| `specs/robots/` | Rayon Les robots, hors planche « Comment pense un ordinateur » |
| `specs/cpu/` | Rayon Les robots, planche « 🧠 Comment pense un ordinateur » (du transistor au programme) |
| `specs/creer/` | Rayon Créer et raconter |
| `specs/ateliers/` | Les gros ateliers vus à part : labyrinthes à blocs, dés, cartes, chimie, labo des circuits, BD, Mes projets |

À côté des features, six tranches tiennent trois fichiers :

- `CONSTATS.md` : les défauts du site vus en écrivant les specs (le site n'est pas corrigé par les specs) ;
- `COUVERTURE.md` : ce qui est décrit, livre par livre, et ce qui ne l'est pas ;
- `QUESTIONS.md` : les choix faits en écrivant, à confirmer.

| Ces fichiers… | …couvrent les dossiers |
|---|---|
| `specs/commun/CONSTATS.md` | `commun`, `creer` (et les défauts du composant commun « Mon hypothèse ») |
| `specs/cpu/CONSTATS.md` | `cpu` |
| `specs/labyrinthes/CONSTATS.md` | `labyrinthes`, `villes` |
| `specs/probabilites/CONSTATS.md` | `probabilites`, `cartes`, `atomes` |
| `specs/robots/CONSTATS.md` | `robots` |
| `specs/vivant/CONSTATS.md` | `vivant`, `science` |

Un treizième dossier, `specs/telephone/`, ne décrit pas ce que le site FAIT mais ce qu'il DOIT FAIRE sur téléphone
(specs écrites avant le code, chantier « téléphone ») : voir « Les étiquettes » et `specs/telephone/CONTRAT.md`.

`specs/ateliers/` n'a pas de CONSTATS (ses défauts sont notés dans la tranche du rayon) ; il a son `COUVERTURE.md`.

**La liste de tous les défauts du site, en une page : `specs/DEFAUTS.md`.**

## Les faire tourner

```sh
cd tests
npm install
npx cucumber-js                                              # tout ce qui est écrit (plus d'une heure), sans les @a-faire
npx cucumber-js --tags "not @navigateur"                     # seulement les moteurs, sans navigateur (quelques secondes)
npx cucumber-js --tags "@bug"                                # seulement les scénarios qui décrivent un défaut connu
SPECS='../specs/vivant/**/*.feature' npx cucumber-js         # un seul dossier (ou un seul fichier)
SPECS='../specs/cpu/**/*.feature' RAPPORT=/tmp/cpu.json npx cucumber-js   # et le rapport JSON où on veut
TAGS='@telephone' SPECS='../specs/telephone/**/*.feature' npx cucumber-js  # le chantier téléphone, @a-faire compris
```

`TAGS` remplace le filtre par défaut (`not @a-faire and not @complet`, dans `tests/cucumber.mjs`) ; `--tags` s'y ajoute (ET).

Les étapes sont dans `tests/specs-etapes/` : `monde.mjs` lance un petit serveur sur le dépôt et Chrome
sans fenêtre (`/usr/bin/google-chrome`, ou `CHROME=...`). `BASE=https://...` teste un site déjà en ligne.
Une capture d'écran de chaque échec va dans `$CAPTURES` si cette variable est donnée.

## Les étiquettes

| Étiquette | Posée sur | Règle |
|---|---|---|
| `@navigateur` | une fonctionnalité, une règle ou un scénario | Le scénario passe par l'écran (Chrome sans fenêtre). Sans elle, il interroge directement les modules du site : le titre de la règle le dit alors, « (moteur, sans navigateur) ». |
| `@bug` | un scénario | Le scénario attend un défaut connu du site (voir la règle ci-dessous). |
| `@erreur-console` | un scénario | Le scénario provoque exprès une erreur JavaScript dans la page (sinon, une erreur dans la page fait échouer le scénario : voir `monde.mjs`). |

| `@a-faire` | une fonctionnalité, une règle ou un scénario | Le scénario décrit un comportement VOULU qui n'est pas encore écrit : il échoue aujourd'hui, c'est attendu. **Il ne tourne pas par défaut** (filtre de `tests/cucumber.mjs`). On le lance avec `TAGS='@a-faire'` (ou `TAGS='@telephone'`). Quand le code le fait passer, on retire l'étiquette. C'est l'inverse de `@bug` (qui passe, et décrit un défaut). |
| `@telephone` | les features de `specs/telephone/` | Le chantier « téléphone » : la mise en page sur petit écran tactile, et la non-régression sur tablette et ordinateur. Les scénarios `@telephone` sans `@a-faire` passent déjà (non-régression) et tournent avec tout le reste. |
| `@complet` | `specs/telephone/21-invariants-tous-les-livres.feature` | Les cinq invariants du téléphone mesurés sur les 192 livres (une demi-heure). Hors de `@telephone` et du passage par défaut : `TAGS='@complet'`. L'échantillon (41 livres) est dans `@telephone`. |

Il n'y a pas d'autre étiquette (`@paris`, qui n'existait que dans deux rayons, a été retirée).

## Les specs du téléphone (`specs/telephone/`), écrites AVANT le code

| Fichier | Ce qu'il tient |
|---|---|
| `00-non-regression.feature` | tablette et ordinateur ne changent pas (passe aujourd'hui) |
| `01` à `13` | le comportement voulu : détection, barres, onglets Lire / Faire, sous-pages, menu ☰, « tout en un toucher », tiroirs, ateliers à blocs, variantes, atelier de BD, interrupteur, Mes projets, étagère |
| `20-invariants-echantillon.feature`, `21-invariants-tous-les-livres.feature` | les cinq invariants, livre par livre, aux quatre écrans (360×740, 740×360, 412×915, 915×412) ; écrits par `generer-invariants.mjs` à partir du catalogue |
| `CONTRAT.md` | les attributs que la mise en page doit fournir pour que les étapes la trouvent |
| `MESURES.md` | les nombres de départ (avant tout code) |
| `QUESTIONS.md` | les choix faits en écrivant, à confirmer |
| `reference-mise-en-page.json` | les boîtes de la double page à 1280×800, 1024×768, 800×1200 (non-régression) |

Les étapes sont dans `tests/specs-etapes/telephone-*.mjs` : `telephone-monde.mjs` (un écran par scénario : taille, doigt ou
souris), `telephone-mesures.mjs` (les mesures et les sélecteurs du contrat), `telephone-etapes.mjs` (les phrases).
`MESURES=/tmp/m.json` écrit le relevé livre par livre.

## La règle `@bug` (une seule pour tout le dépôt)

1. **Tout scénario dont une ligne « Alors » attend un comportement noté comme défaut dans un `CONSTATS.md` porte `@bug`**,
   et juste au-dessus le commentaire `# CONSTATS <dossier> n° X : ce qui ne va pas`.
   `<dossier>` est le dossier du `CONSTATS.md` (`commun`, `cpu`, `labyrinthes`, `probabilites`, `robots`, `vivant`),
   `X` le numéro de l'entrée dans ce fichier. Exemple :

   ```gherkin
       # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
       @bug
       Scénario: Défaut : je parie exactement 18 chemins, et le livre répond « Presque pile ! »
   ```

2. **La ligne fautive est isolée.** Quand un scénario vérifie aussi du comportement sain, la ligne qui attend le
   défaut sort dans un petit scénario `@bug` à part (mêmes gestes, un seul « Alors »), et le scénario d'origine ne
   garde que ce qui est juste. Corriger le site ne doit casser que des scénarios `@bug`.
3. **Le titre d'un scénario `@bug` dit le défaut**, et commence par « Défaut : » quand il a été isolé.
4. Un scénario `@bug` **passe** : il décrit ce qu'on voit aujourd'hui. Le jour où le défaut est corrigé, il casse ;
   on le supprime (ou on réécrit son « Alors »), on retire l'entrée du `CONSTATS.md` et la ligne de `DEFAUTS.md`.
5. Un défaut se note **une seule fois**, dans le `CONSTATS.md` de sa tranche. Un défaut du code commun
   (`commun/hypothese.js`…) se note dans `specs/commun/CONSTATS.md`, même s'il se voit dans plusieurs rayons ; les
   autres tranches y renvoient.
6. Tout défaut confirmé a son entrée numérotée dans un `CONSTATS.md` et sa ligne dans `specs/DEFAUTS.md`, qu'un
   scénario le fige ou non. Les « observations » (sans numéro) ne sont pas des défauts et n'ont pas de `@bug`.
7. Un scénario qui frôle un défaut sans l'attendre garde un commentaire entre parenthèses,
   `# (CONSTATS cpu n° 2 : … ce scénario ne fige pas le défaut.)`, et pas d'étiquette.

`npx cucumber-js --tags "@bug"` donne donc la liste des défauts figés par les specs.

## Le vocabulaire des étapes (une phrase par geste, pour tous les rayons)

Les étapes communes sont dans `tests/specs-etapes/commun-livre.mjs` et `commun-hypothese.mjs`.

| Pour… | on écrit |
|---|---|
| ouvrir un livre | `Étant donné le livre « Titre de l'étagère » ouvert à la page « Titre exact de la page »` |
| tourner les pages (clics sur « Suivant ») | `Quand je tourne les pages jusqu'à « Titre de la page »` |
| lire la page de gauche | `Alors je lis « … » dans la page de gauche` / `je ne lis pas « … » dans la page de gauche` / `la page de gauche cache encore « … »` |
| lire l'appli de droite | `Alors je lis « … » dans l'appli` / `je ne lis pas « … » dans l'appli` |
| lire la bulle sous le texte | `Alors la bulle du livre dit « … »` |
| toucher un bouton (nom exact) | `Quand je touche le bouton « Nom entier »`, au besoin `… de la page de gauche` ou `… de l'appli` ; `je touche le bouton dont le nom commence par « … »` |
| régler un curseur (au clavier, cran par cran) | `Quand je règle le curseur « nom » de l'appli sur 12` |
| l'hypothèse | `je choisis la carte « … » de mon hypothèse`, `j'écris « … » comme hypothèse`, `je choisis la raison « … »`, `je verrouille mon hypothèse` |
| ce que dit la boîte d'hypothèse | `mon hypothèse demande « … »`, `mon hypothèse rappelle « … »`, `la comparaison de mon hypothèse dit « … »`, `la règle rappelée sous la comparaison dit « … »` |
| plusieurs boîtes sur une page | `à la question « … », je choisis la carte « … »`, `à la question « … », je verrouille`, `à la question « … », la comparaison dit « … »` |
| l'appli bloquée avant le verrou | `l'appli attend mon hypothèse : elle ne se laisse pas toucher` / `l'appli n'attend plus mon hypothèse : elle se laisse toucher` |
| ce que le livre a noté | `la réussite « clé » est notée dans le livre`, `le livre a gardé 2 hypothèses en mémoire` |

Règles d'écriture :

- « je » = un vrai geste de l'enfant à l'écran (clic, clavier). Les « Alors » lisent ce qui est visible.
- Quand une étape passe par le programme plutôt que par un geste (charger un programme, poser un circuit tout prêt,
  mettre le livre à une page), sa phrase le dit, au neutre : « le programme est chargé en blocs », « le livre est mis à la
  page « … » », « le défi est choisi et le circuit tout prêt est posé ».
- Les règles sans navigateur interrogent le moteur : leur titre finit par « (moteur, sans navigateur) ». Un « je » y
  désigne un appel au moteur, pas un geste.
- Les livres se nomment par leur titre sur l'étagère, les pages par leur titre exact, les boutons par leur nom entier.
  On cite une phrase entière de l'écran plutôt qu'un mot.
- « Mon hypothèse » : on dit « hypothèse » dans les phrases d'étapes (pas « pari » ni « prédiction »), sauf quand le
  site lui-même écrit ce mot à l'écran.
- Chaque feature commence par un commentaire « # Code : … » qui nomme les fichiers du site décrits.
