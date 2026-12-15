# Les specs de L'Exploratheque (Gherkin, en français)

Chaque fichier `.feature` décrit ce que fait VRAIMENT un atelier, en phrases lisibles
(Fonctionnalité / Règle / Scénario / Étant donné / Quand / Alors).

- `specs/cpu/` : la planche « 🧠 Comment pense un ordinateur » (labo de logique, UAL, bus et mémoire,
  processeur, Programmer mon processeur, processeur labyrinthe v2).
- `specs/ateliers/` : labyrinthes à blocs, dés, cartes, chimie, labo des circuits, BD, Mes projets.

## Les faire tourner

```sh
cd tests
npm install
npx cucumber-js                                # tout (environ 2 min 30)
npx cucumber-js --tags "not @navigateur"       # seulement les moteurs, sans navigateur (environ 2 s)
```

Les étapes sont dans `tests/specs-etapes/` : `monde.mjs` lance un petit serveur sur le dépôt et Chrome
sans fenêtre (`/usr/bin/google-chrome`, ou `CHROME=...`). `BASE=https://...` teste un site déjà en ligne.
Une capture d'écran de chaque échec va dans `$CAPTURES` si cette variable est donnée.

Quand une étape passe par le programme plutôt que par un geste (charger un programme, régler une vitesse),
sa phrase le dit : « le programme est chargé en blocs », « l'atelier est mis en pause »…
