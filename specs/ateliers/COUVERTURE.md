# Couverture des specs « ateliers » (specs/ateliers/)

Ce dossier est le plus ancien : sept fonctionnalités écrites avant les tranches par rayon. Elles décrivent les gros
ateliers et leurs moteurs. Depuis, chaque rayon a ses propres features, qui vont plus loin ; ce dossier est gardé pour
ce qu'il est seul à décrire. Il n'a pas de `CONSTATS.md` : un défaut vu ici se note dans la tranche du rayon.

Lancer le dossier : `cd tests && SPECS='../specs/ateliers/**/*.feature' RAPPORT=/tmp/rapport-ateliers.json npx cucumber-js`

| Fonctionnalité | Ce qui est décrit | Le reste est dans |
|---|---|---|
| `labyrinthes-blocs.feature` | L'atelier à blocs des labyrinthes : charger une méthode, lecture, juge, défis, le programme qui ne s'arrête jamais | `specs/labyrinthes/atelier-blocs-souris.feature`, `atelier-libre.feature` |
| `des.feature` | Le moteur exact des dés (tous les cas), l'atelier à blocs des dés : la règle relue en français, chances, simulation | `specs/probabilites/09-atelier-blocs.feature` |
| `cartes.feature` | Les calculs du paquet de 52 cartes (et, ou, sauf, « je sais déjà », deux cartes sans remise). Sans navigateur | `specs/cartes/` (les sept livres, à l'écran) |
| `chimie.feature` | Le « Lego d'atomes » de l'Atelier de chimie : protons, neutrons, électrons, la fiche, le badge de stabilité | `specs/atomes/09-atelier-chimie.feature` (l'accueil et les cinq parties) |
| `labo-circuits.feature` | Le calculateur de circuits (sans navigateur), le juge des défis du labo (circuits tout prêts posés par le programme), « le plan d'abord », le plan de travail gardé | `specs/robots/` (planche « ⚡ L'électricité ») |
| `bd.feature` | L'atelier de bande dessinée : modèles de cases, dessin, personnages, bulles, calques, sauvegarde, export | `specs/creer/bd/atelier-bd.feature` |
| `mes-projets.feature` | « 💾 Mes projets » dans un atelier : emplacements, galerie, copie de sécurité, renommer, dupliquer, jeter | `specs/commun/mes-projets-joueurs.feature`, `mes-projets-fusion.feature` |

## Ce qui n'est pas décrit

- **Atelier de chimie** : les 50 molécules, les 18 missions, les deux jeux et les 13 chapitres ne sont décrits que par
  leur porte d'entrée ; les données par joueur (`lego-atomes`, `mol-builder`) ne sont pas couvertes.
- **Poser des blocs au doigt** (Blockly) : aucun scénario ne glisse un bloc ; les programmes sont chargés par le
  programme (« le programme … est chargé »). Seuls les anciens `tests/*.cjs` glissent des blocs.
- **Labo des circuits** : dans la règle « Le juge des défis », le défi est choisi et le circuit posé sans gestes (les
  phrases le disent). Les vrais gestes ne sont décrits que pour le défi 1 et pour le plan de travail gardé. Six des
  dix défis n'ont pas de scénario.
- **Bande dessinée** : l'impression et les vignettes de la galerie.
- **Tablette** : tout tourne en 1280 × 800 ; rien sur l'écran debout.

## Écriture

Même vocabulaire que le reste du dépôt (`specs/LISEZMOI.md`). `chimie.feature` a ses propres phrases
(« la fiche dit », « le badge dit ») : l'Atelier de chimie n'est pas un livre à double page, et ces deux étapes comparent
le texte ENTIER de la fiche et du badge (égalité), pas un morceau.
