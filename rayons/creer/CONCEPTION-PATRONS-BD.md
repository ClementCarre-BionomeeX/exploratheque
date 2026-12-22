# Conception : les patrons de l'atelier BD (lot 2, codé le 22/12 sur la branche `patrons-bd`)

22/12/2026, branche `bd`. Idée de Clément (fin de `ENQUETE-BD.md`) : garder ce qu'on a réussi comme **patron**, à plusieurs niveaux, et le réutiliser. Ce document fixe l'ergonomie, les données, les patrons tout prêts et les scénarios Gherkin. Il s'appuie sur le lot 1 : la barre de case, « 🔍 Cette case », l'échange de cases qui emporte le contenu (`transporter`), l'historique ↶ ↷.

Règles tenues : **tout en un toucher** (ECRIRE-UN-LIVRE.md), pas d'appui long ni de pincement, cibles ≥ 44 px ; on ne perd jamais rien (poser un patron s'annule, garder un patron ne touche pas la BD) ; pas d'éditeur de patrons à part : un patron se fabrique en dessinant une vraie BD.

## En 10 lignes

1. **Un seul geste pour garder : « ⭐ Garder comme patron »**, au même endroit pour tous les niveaux (sous ↶ ↷, en tête de la colonne d'outils).
2. Il garde **ce qui est choisi** : une case choisie (ou la case de « 🔍 Cette case ») → patron de **case** ; rien de choisi → la **page**. Quatre gros onglets permettent de changer d'avis : **Case · Bande · Page · Histoire**.
3. Une **bande** = la case choisie et ses voisines dans l'ordre de lecture (2 à 4, boutons − +). Une **histoire** = toutes les pages de la BD (ou de la page n à la page m).
4. Ce qu'un patron garde se choisit d'un toucher par ligne : ▢ la forme des cases, ▢ les décors, ▢ les personnages, ▢ mes dessins, et les bulles : ◉ vides ○ avec leur texte ○ pas de bulle. Ce qui n'est pas gardé devient un **emplacement à remplir**.
5. **Un tiroir « 📐 Mes patrons »**, juste sous ⭐, avec les **mêmes 4 onglets**. Chaque onglet montre « Tout prêts » puis « Les miens ».
6. **Poser = un toucher pour choisir + un toucher pour placer** : une case (case), une rangée de cases (bande), une vignette de page (page : une nouvelle page s'insère après), le « ➕ » au bout des pages (histoire : les pages s'ajoutent à la fin). ↶ Annuler défait tout d'un toucher.
7. Un patron de **page** est fait de patrons de **case**, avec des **emplacements vides à remplir** : « ici, un personnage qui parle », « ici, le décor », « ici, un bruit ». Un emplacement se remplit en le touchant : l'outil qu'il faut s'ouvre tout seul, en « 🔍 Cette case ».
8. **Tout prêts** : une dizaine par onglet, chacun relié à une page des livres « Raconter en images » (plans, émotion, gouttière, grande case, ordre de lecture) et « Le chemin d'une histoire » (`histoire-chemin`, le « chemin de l'histoire » de Clément) (les cinq étapes, le sommet, le point de vue). Ces livres gagnent un « Montre-moi ce patron dans l'atelier ».
9. **Rangement** : par joueur, dans l'IndexedDB de l'atelier (nouveau magasin `patrons`), donc synchronisé par `commun/synchro.js` comme les BD ; visibles aussi dans « 💾 Mes projets » (renommer, dupliquer, 🔒, jeter, comme une BD).
10. Ordre : specs Gherkin d'abord (fin de ce document), puis 4 petits lots (case, page, bande et histoire, tout prêts et livres) ; aucun ne change le format d'une BD.

---

## 1. Le geste « ⭐ Garder comme patron »

### 1.1 Où et quand

Le bouton ⭐ est **toujours au même endroit** : sous ↶ ↷, en tête de la colonne d'outils, de la taille d'un outil (74 × 64 px), avec « 📐 Mes patrons » à côté. Il ne disparaît jamais (grisé seulement si la page est vide). Raccourcis en plus, qui ouvrent la même fenêtre : « ⭐ » dans la barre de case et dans la barre « 🔍 Cette case ».

Le niveau proposé dépend de ce qui est choisi :

| Situation | Niveau proposé | Ce qui est entouré sur la feuille |
|---|---|---|
| une case choisie (barre de case visible) | Case | la case, halo orange |
| « 🔍 Cette case » | Case | la case montrée |
| ⇄ ou rien de choisi, page avec des cases | Page | toute la page |
| un objet choisi (bulle, héros…) | Case (celle qui le contient) | sa case |

L'enfant peut toujours changer d'onglet ; la feuille entoure alors ce qui sera gardé (même halo orange que la barre de case).

### 1.2 La fenêtre « Garder comme patron » (maquette)

Elle prend la place du panneau de droite (pas une fenêtre par-dessus la feuille : on voit ce qu'on garde).

```
┌─ ⭐ Garder comme patron ───────────────────────────┐
│ [ ▢ Case ] [ ▭▭ Bande ] [ 📄 Page ] [ 📚 Histoire ] │  ← 4 gros onglets, l'onglet proposé est déjà choisi
│                                                    │
│  Bande : 3 cases   [ − ]  [ + ]                    │  ← seulement pour Bande (2 à 4 cases, dans l'ordre de lecture)
│  Histoire : pages 1 à 3   [ − ] [ + ]              │  ← seulement pour Histoire
│                                                    │
│  Ce que je garde :                                 │
│   ☑ la forme des cases                             │
│   ☑ les décors                                     │
│   ☐ les personnages                                │
│   Les bulles :  ◉ vides   ○ avec le texte   ○ non  │
│   ☐ mes dessins                                    │
│                                                    │
│  ┌──────── aperçu (vignette) ────────┐             │
│  │  ce que donnera le patron, avec   │             │
│  │  les emplacements en pointillés   │             │
│  └───────────────────────────────────┘             │
│  Son nom : [ Ma case qui fait peur      ]          │
│                                                    │
│  [ ✔ Garder ]                     [ ✖ Non merci ]  │
└────────────────────────────────────────────────────┘
```

Chemin le plus court : case choisie → ⭐ → ✔ Garder = **2 touchers**. Le nom est proposé tout seul (« Ma case 1 », « Ma page de “Le chat pirate” ») et se change si on veut.

Après ✔ : bandeau vert « ⭐ Gardé dans 📐 Mes patrons, onglet Case. » ; le tiroir ne s'ouvre pas (on continue sa BD).

### 1.3 Ce que gardent les cases à cocher

| Case à cocher | Cochée | Décochée |
|---|---|---|
| la forme des cases | les rectangles (x, y, w, h relatifs), le bord caché ou non | le patron se pose dans les cases existantes, sans les changer |
| les décors | le décor de chaque case | **emplacement « ici, le décor »** |
| les personnages | chaque héros, son humeur, sa place | **emplacement « ici, un personnage »** à sa place et à sa taille (« qui parle » s'il a une bulle dont la queue le vise) |
| les bulles : vides | la forme, la place, la queue ; le texte devient un emplacement « ici, ce qu'il dit » | — |
| les bulles : avec le texte | tout, texte compris | — |
| les bulles : non | rien | — |
| mes dessins | traits, gommes, autocollants, bruits | rien (les bruits deviennent « ici, un bruit » si la case « bulles » n'est pas sur « non ») |

Valeurs par défaut : forme ☑, décors ☑, personnages ☐, bulles vides, dessins ☐. Raison : un patron sert surtout à refaire une **mise en scène** avec d'autres héros et d'autres mots.

Les personnages d'un patron gardé « avec personnages » sont copiés dans le patron (fiche complète), pour qu'il marche dans une autre BD.

## 2. Le tiroir « 📐 Mes patrons »

### 2.1 Maquette

Le tiroir remplace le panneau de droite (comme les autres outils) ; sur téléphone, il passe sous la feuille comme le panneau.

```
┌─ 📐 Mes patrons ───────────────────────────────────┐
│ [ ▢ Case ] [ ▭▭ Bande ] [ 📄 Page ] [ 📚 Histoire ] │
│                                                    │
│ Tout prêts                                         │
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐                    │
│ │ 😱  │ │ 🏞️  │ │ 💬💬 │ │ 💥  │   ← vignettes 96 px │
│ └─────┘ └─────┘ └─────┘ └─────┘                    │
│ Gros plan  Plan    Deux qui  Le bruit              │
│ qui a peur large   parlent                         │
│                                                    │
│ Les miens                                          │
│ ┌─────┐ ┌─────┐                                    │
│ │ ⭐  │ │ ⭐  │                                     │
│ └─────┘ └─────┘                                    │
│ Ma case  La case                                   │
│ qui fait du phare                                  │
│ peur                                               │
│                                                    │
│ 📖 D'où vient ce patron : « Raconter en images »,  │  ← seulement pour un tout prêt choisi
│    page « Choisir le plan de chaque case »         │
└────────────────────────────────────────────────────┘
```

### 2.2 Poser un patron : un toucher pour choisir, un toucher pour placer

Toucher une vignette la choisit (cadre orange) ; un bandeau dit où toucher ; la feuille montre les endroits possibles (tirets orange, comme pour ⇄). Toucher ailleurs que sur un endroit possible annule. ↶ Annuler défait la pose en un toucher. Le patron reste choisi : on peut le poser plusieurs fois (comme un tampon) ; ✔ dans le bandeau ou un autre outil le relâche.

| Onglet | Bandeau | Toucher pour placer | Ce qui se passe |
|---|---|---|---|
| Case | « Touche la case à remplir » | une case | son contenu est remplacé par celui du patron, mis à l'échelle (`transporter` du lot 1) ; si « forme » est gardée et qu'on touche la page hors des cases, une case de la taille du patron naît là |
| Bande | « Touche une rangée de cases » | une case d'une rangée | la rangée est remplacée par les cases de la bande (largeur de la rangée, hauteur gardée) ; hors des cases : la bande se pose là, de marge à marge |
| Page | « Touche une page en bas » | une vignette de page | une **nouvelle page** s'insère après elle (jamais par-dessus une page faite) |
| Histoire | « Touche ➕ au bout des pages » | le ➕ au bout de la rangée des pages | les pages s'ajoutent à la fin ; dans « 💾 Mes projets », « ✨ Nouveau » propose aussi « depuis un patron Histoire » |

Remplacer le contenu d'une case ou une rangée : le contenu remplacé n'est pas détruit en silence : ↶ le remet, et le bandeau le dit (« Case remplie avec “Gros plan qui a peur”. ↶ pour revenir »).

### 2.3 Les emplacements à remplir

Un emplacement est un rectangle en pointillés, avec une icône et quelques mots, dessiné seulement dans l'atelier (pas à l'export PNG ni à l'impression).

```
┌ ─ ─ ─ ─ ─ ─ ─ ─ ┐
  🧑 ici, un
  personnage
  qui parle
└ ─ ─ ─ ─ ─ ─ ─ ─ ┘
```

| Emplacement | Toucher l'emplacement (avec n'importe quel outil) | Une fois rempli |
|---|---|---|
| 🏞️ ici, le décor | l'outil Décors s'ouvre ; toucher un décor dans le panneau le met dans la case | l'emplacement disparaît |
| 🧑 ici, un personnage (qui parle / qui a peur…) | l'outil Héros s'ouvre, avec l'humeur demandée déjà choisie ; toucher un héros le pose **dans le rectangle** | idem |
| 💬 ici, ce qu'il dit | la bulle est choisie et le clavier s'ouvre (texte déjà sélectionné, comme aujourd'hui) | idem |
| 📜 ici, le narrateur | idem, pour un récitatif | idem |
| 💥 ici, un bruit | l'outil Bruits s'ouvre ; toucher un mot le pose dans le rectangle | idem |
| ✏️ ici, ton dessin | « 🔍 Cette case » s'ouvre avec le crayon | l'emplacement s'efface au premier trait dedans |

Un patron de page est **une liste de patrons de case** (un par case, dans l'ordre de lecture), plus la forme des cases. C'est ce qui permet « ici, un personnage qui parle » dans la case 2 et « ici, le décor » dans la case 1. Toucher « ✔ Fini » dans la barre « 🔍 Cette case » d'une case encore pleine d'emplacements ne dit rien : un emplacement vide n'est pas une faute (pas d'« essaie encore »).

Format : un emplacement est **un élément de l'atelier, pas de la BD** : il vit dans `doc.emplacements` (clé facultative ajoutée au format, ignorée par `svgPage` en lecture, par l'export et par `#bd=`). Une BD sans emplacements est exactement une BD d'aujourd'hui.

## 3. Les patrons tout prêts

Une dizaine par onglet au départ, dans `rayons/creer/bd/patrons-tout-prets.js` (données, pas de dessin à la main : générés avec les mêmes fonctions que les cases de « Raconter en images »). Chacun porte `livre` et `page` : le tiroir affiche « 📖 D'où vient ce patron » (un toucher ouvre la page du livre), et la page du livre gagne un bouton « Montre-moi ce patron dans l'atelier » (adresse `livre.html?l=creer/atelier-bd&patron=<id>` : l'atelier s'ouvre avec le tiroir sur le bon onglet et le patron choisi, prêt à poser).

### Case

| Patron | Emplacements | Livre, page |
|---|---|---|
| Plan large : où sommes-nous ? | décor gardé (forêt), 🧑 petit au loin, 📜 « ici, le narrateur » | Raconter en images, « Choisir le plan de chaque case » |
| Plan moyen : qui fait quoi ? | 🧑 en pied, 💬 vide | idem |
| Gros plan qui a peur | 🧑 visage (humeur « peur »), 💭 pensée vide | « Montrer l'émotion sur le visage » |
| Deux qui parlent | 🧑 🧑 face à face, 💬 💬 vides, queues déjà dirigées | « Bulle, récitatif ou onomatopée ? » |
| Le bruit | 💥 grand, décor gardé | idem |
| Case muette | 🏞️ + 🧑, aucune bulle | « Un moment clé par case » |
| « Pendant ce temps… » | 📜 récitatif rempli, 🏞️ ici, le décor | « Le temps passe dans la gouttière » |

### Bande

| Patron | Cases | Livre, page |
|---|---|---|
| Avant, pendant, après | 3 cases égales, même décor, 🧑 qui avance | « Un moment clé par case » |
| Le temps passe | 3 cases, même décor, 📜 « Plus tard… » dans la 3e | « Le temps passe dans la gouttière » |
| Champ, contrechamp | 2 cases, 🧑 qui parle à gauche puis à droite | « Choisir le plan de chaque case » |
| La surprise | petite, petite, grande | « Une grande case pour le grand moment » |
| Monter jusqu'au sommet | 4 cases de plus en plus serrées | Le chemin d'une histoire, « Monter jusqu'au sommet » |

### Page

| Patron | Forme | Livre, page |
|---|---|---|
| Les cinq étapes | 5 cases étiquetées Situation initiale, Élément perturbateur, Péripéties, Élément de résolution, Situation finale (récitatifs « Il était une fois… », « Un jour… », « Alors… », « Heureusement… », « Finalement… ») | Le chemin d'une histoire, « Les cinq étapes » |
| La grande case du grand moment | modèle « Grande case + 3 », la grande vide, 🧑 dans les petites | Raconter en images, « Une grande case pour le grand moment » |
| L'ordre de lecture | 6 cases numérotées en filigrane | « L'ordre de lecture » |
| Gaufrier de 9 | 9 cases, emplacements 🧑 + 💬 | — |
| Par les yeux du héros | 4 cases, 🧑 seulement dans la 1re, les autres « ce qu'il voit » | Le chemin d'une histoire, « Le narrateur et le point de vue » |

### Histoire

| Patron | Pages | Livre, page |
|---|---|---|
| Une histoire en 3 pages | début (situation initiale + élément perturbateur), milieu (péripéties), fin (résolution + situation finale) | Le chemin d'une histoire, « Les cinq étapes » |
| L'histoire de Tom en BD | 5 pages, une par étape, récitatifs tirés de `HISTOIRE_TOM` | Le chemin d'une histoire, « Remets l'histoire dans l'ordre » |
| Mon découpage | les cases faites dans « Mon découpage, puis l'atelier » de Raconter en images (le livre fabrique déjà le découpage : il devient un patron Histoire au lieu d'une BD toute faite, au choix de l'enfant) | Raconter en images, « Mon découpage, puis l'atelier » |

Les tout prêts sont en lecture seule (comme une BD 🔒) : « ⭐ Garder » sur une case posée depuis un tout prêt fait un patron à soi.

## 4. Rangement et synchronisation

- **Où** : un 4e magasin `patrons` dans la base IndexedDB `exploratheque-bd` du joueur (version 2 ; `onupgradeneeded` crée le magasin, les trois autres ne bougent pas). Clé = id du patron. Les images importées gardées dans un patron restent dans le magasin `images` (même clé `idb:`), les personnages sont copiés dans le patron.
- **Synchro** : `commun/synchro.js` synchronise déjà les bases IndexedDB du joueur entrée par entrée (la plus fraîche par `modifie`, tombes pour les effacements) : un patron voyage comme une BD, sans code de synchro en plus. À vérifier par un test : un patron gardé sur l'appareil A apparaît sur B, un patron jeté sur A disparaît de B.
- **Par joueur** : la base est déjà propre à chaque joueur (préfixe de `commun/profils.js`) ; Bob ne voit pas les patrons d'Alice.
- **Dans « 💾 Mes projets »** : sous les cartes des BD, un titre « 📐 Mes patrons » et une carte par patron (vignette, nom, niveau), avec les mêmes boutons que les BD : ✏️ Renommer, ⧉ Dupliquer, 🔒 Verrouiller, 🗑 Jeter (avec la question « Es-tu sûr ? » de Mes projets). Ouvrir un patron = ouvrir le tiroir sur lui.
- **Jamais de perte** : garder un patron ne change pas la BD ; jeter un patron ne change aucune BD où il a été posé (poser = copier) ; un patron 🔒 ne se jette pas.

Données (brouillon, format « ajouts seulement ») :

```
{ format: 'exploratheque-bd-patron', version: 1, id: 'pt…', nom, niveau: 'case'|'bande'|'page'|'histoire',
  cree, modifie, verrou?, source?: 'tout-pret:<id>',
  garde: { forme: true, decors: true, personnages: false, bulles: 'vides'|'texte'|'non', dessins: false },
  personnages: [ …fiches… ],
  // case : une case et son contenu en coordonnées relatives (0..1 de la case)
  case?: { ratio, bord?, elements: [ …éléments BD, x/y/w/h relatifs… ], emplacements: [ { type, x, y, w, h, aide, humeur? } ] },
  // bande : des cases relatives à la boîte de la bande, chacune avec son contenu de case
  bande?: { ratio, cases: [ { x, y, w, h, case: {…comme ci-dessus…} } ] },
  // page : orientation et cases en mm, chacune avec son contenu de case
  page?: { orientation, cases: [ { x, y, w, h, case: {…} } ] },
  // histoire : une liste de pages
  histoire?: { pages: [ {…comme page…} ] } }
```

Coordonnées relatives : un patron de case se pose dans une case de n'importe quelle taille avec la règle du lot 1 (bulles et récitatifs s'étirent, héros, autocollants et bruits gardent leurs proportions).

## 5. Ordre de travail proposé

1. **Specs** : envoyer les scénarios ci-dessous au fil « specs-gherkin » (`specs/ateliers/bd-patrons.feature`), les faire valider.
2. **Lot A — Case** : magasin `patrons`, ⭐ + fenêtre (onglet Case seul), tiroir (onglet Case), poser dans une case, emplacements. Tests au doigt aux trois tailles.
3. **Lot B — Page** : un patron de page = patrons de case + forme ; poser = nouvelle page après la vignette touchée.
4. **Lot C — Bande et Histoire** : sélection de 2 à 4 cases voisines, remplacement d'une rangée ; histoire = pages ajoutées à la fin, « ✨ Nouveau depuis un patron ».
5. **Lot D — Tout prêts et livres** : `patrons-tout-prets.js`, « 📖 D'où vient ce patron », boutons « Montre-moi ce patron » dans Raconter en images et Le chemin d'une histoire, adresse `&patron=`.
6. Chaque lot : `tests/creer-bd.cjs` (au doigt), `tests/projets.cjs … bd` (patrons dans Mes projets, rien de perdu), `tests/etat-pages.cjs` (0 fuite), `tests/creer-bd-perf.cjs` (les objectifs du lot 1 tiennent toujours).

Points à trancher plus tard (ma recommandation entre parenthèses) : un patron de case peut-il garder le « plan » (large, moyen, gros) comme une étiquette ? (oui, comme un tag, sans effet sur le dessin) ; faut-il des patrons partagés entre joueurs de la famille ? (non au début : `#patron=` sur le modèle de `#bd=` plus tard).

## 6. Scénarios Gherkin (brouillon pour le fil des specs)

```gherkin
# language: fr
# Rayon « Créer et raconter » — les patrons de l'atelier BD (lot 2, conception : rayons/creer/CONCEPTION-PATRONS-BD.md)

@navigateur @doigt
Fonctionnalité: Les patrons de l'atelier BD
  L'enfant garde une case, une bande, une page ou une histoire qu'il a réussie comme patron,
  et la reprend en deux touchers : un pour choisir, un pour placer.

  Contexte:
    Étant donné l'atelier de bande dessinée ouvert sur une tablette de 1024 × 768
    Et une nouvelle BD est créée avec le modèle à 4 cases

  Scénario: Garder une case comme patron en deux touchers
    Étant donné un décor « forêt », un héros et une bulle « Au secours ! » dans la case 1
    Quand je touche la case 1 avec l'outil « Choisir »
    Et je touche « ⭐ Garder »
    Alors l'onglet « Case » est déjà choisi
    Quand je touche « ✔ Garder »
    Alors « 📐 Mes patrons » a 1 patron dans l'onglet « Case »
    Et la BD n'a pas changé

  Scénario: Le même geste garde une page quand rien n'est choisi
    Étant donné rien n'est choisi
    Quand je touche « ⭐ Garder »
    Alors l'onglet « Page » est déjà choisi
    Et toute la page est entourée

  Scénario: Par défaut, un patron garde la forme et les décors, et vide les bulles
    Étant donné un décor « forêt », un héros et une bulle « Au secours ! » dans la case 1
    Quand je garde la case 1 comme patron sans rien changer
    Alors le patron garde la forme de la case et le décor « forêt »
    Et le patron a un emplacement « ici, un personnage qui parle »
    Et le patron a une bulle vide avec un emplacement « ici, ce qu'il dit »

  Scénario: Poser un patron de case : un toucher pour choisir, un pour placer
    Étant donné un patron de case « Gros plan qui a peur »
    Quand j'ouvre « 📐 Mes patrons »
    Et je touche le patron « Gros plan qui a peur »
    Et je touche la case 3
    Alors la case 3 a les emplacements du patron
    Et les autres cases n'ont pas changé
    Quand je touche « Annuler »
    Alors la page est comme avant

  Scénario: Un patron de case se met à l'échelle de la case touchée
    Étant donné un patron de case gardé depuis une petite case
    Quand je le pose dans la grande case du modèle « Grande case + 3 »
    Alors la bulle s'étire avec la case
    Et l'emplacement du héros garde ses proportions

  Scénario: Remplir un emplacement « ici, un personnage qui parle »
    Étant donné la case 2 remplie avec le patron « Deux qui parlent »
    Quand je touche l'emplacement « ici, un personnage qui parle »
    Alors l'outil « Héros » est choisi
    Quand je touche mon héros dans le panneau
    Alors mon héros est posé dans le rectangle de l'emplacement
    Et l'emplacement a disparu

  Scénario: Un patron de page est fait de patrons de case
    Étant donné une page gardée comme patron avec ses 4 cases
    Alors le patron de page a 4 patrons de case dans l'ordre de lecture

  Scénario: Poser un patron de page ajoute une page sans en écraser
    Étant donné une BD de 2 pages
    Et le patron de page tout prêt « Les cinq étapes »
    Quand je touche le patron « Les cinq étapes »
    Et je touche la vignette de la page 1
    Alors la BD a 3 pages
    Et la page 2 a 5 cases avec les récitatifs « Il était une fois… » à « Finalement… »
    Et la page qui était la 2 est maintenant la 3, sans changement

  Scénario: Garder une bande de cases voisines
    Étant donné le modèle « Bande de 4 »
    Quand je touche la case 2 avec l'outil « Choisir »
    Et je touche « ⭐ Garder »
    Et je touche l'onglet « Bande »
    Et je touche « + » une fois
    Alors les cases 2, 3 et 4 sont entourées
    Quand je touche « ✔ Garder »
    Alors « 📐 Mes patrons » a 1 patron dans l'onglet « Bande »

  Scénario: Poser une bande remplace une rangée de cases, et Annuler la remet
    Étant donné le modèle à 6 cases
    Et le patron de bande tout prêt « La surprise »
    Quand je touche le patron « La surprise »
    Et je touche une case de la 2e rangée
    Alors la 2e rangée a 3 cases : petite, petite, grande
    Quand je touche « Annuler »
    Alors la page est comme avant

  Scénario: Poser un patron d'histoire ajoute ses pages à la fin
    Étant donné une BD de 1 page
    Et le patron d'histoire tout prêt « Une histoire en 3 pages »
    Quand je touche le patron « Une histoire en 3 pages »
    Et je touche « ➕ » au bout des pages
    Alors la BD a 4 pages

  Scénario: Un patron tout prêt dit de quel livre il vient
    Quand j'ouvre « 📐 Mes patrons » sur l'onglet « Page »
    Et je touche le patron « Les cinq étapes »
    Alors je lis « Le chemin d'une histoire »
    Quand je touche « 📖 D'où vient ce patron »
    Alors la page « Les cinq étapes » du livre « Le chemin d'une histoire » est ouverte

  Scénario: Un livre ouvre l'atelier avec un patron prêt à poser
    Étant donné le livre « Raconter en images » ouvert à la page « Une grande case pour le grand moment »
    Quand je touche « Montre-moi ce patron dans l'atelier »
    Alors l'atelier BD est ouvert
    Et « 📐 Mes patrons » est ouvert sur l'onglet « Page » avec « La grande case du grand moment » choisi

  Scénario: Les patrons sont gardés par joueur et rangés dans Mes projets
    Étant donné un patron de case gardé par Alice
    Quand je recharge la page
    Alors « 📐 Mes patrons » a toujours ce patron
    Et « 💾 Mes projets » montre ce patron sous « 📐 Mes patrons »
    Quand Bob devient le joueur actif
    Alors « 📐 Mes patrons » de Bob n'a aucun patron à lui

  Scénario: Un patron verrouillé ne se jette pas, et jeter un patron ne change aucune BD
    Étant donné un patron de case posé dans la case 1
    Quand je jette ce patron dans « 💾 Mes projets »
    Alors la case 1 n'a pas changé
    Étant donné un autre patron verrouillé 🔒
    Alors son bouton « Jeter » est grisé

  Scénario: Les emplacements ne s'impriment pas
    Étant donné la case 2 remplie avec le patron « Deux qui parlent »
    Quand j'enregistre la page en image PNG
    Alors l'image n'a aucun pointillé d'emplacement

  Scénario: Une BD sans patron est inchangée
    Étant donné une BD gardée avant les patrons
    Quand je l'ouvre
    Alors elle est identique, octet pour octet
    Et son adresse « #bd= » est la même qu'avant
```

## 7. Ce qui a changé en codant (22/12, branche `patrons-bd`)

Les scénarios du § 6 sont exécutables : `tests/creer-bd-patrons.cjs` (au doigt, 1024 × 768, plus les trois tailles pour « tout en un toucher »). Écarts avec ce document, détaillés dans `QUESTIONS.md` (« Atelier BD, lot 2 ») :
- ⭐ **Garder** et 📐 **Patrons** sont dans la barre du haut (à côté de 🖼️ PNG), pas sous ↶ ↷ : la colonne d'outils est pleine à 1024 × 768 et il aurait fallu la faire défiler.
- **Poser relâche le patron** (un toucher pour choisir, un pour poser) : pas de tampon. En tampon, toucher un emplacement qu'on venait de poser reposait le patron au lieu de le remplir.
- Les emplacements sont rangés **dans la page** (`page.emplacements`, clé facultative), pas dans `doc.emplacements` : ils suivent leur page quand on la déplace, la copie ou l'enlève.
- Un emplacement **décor** ou **dessin** couvre toute la case : seule son étiquette (en haut à gauche) se touche, pour qu'on puisse encore choisir la case ou dessiner dedans. Les emplacements héros, texte et bruit se touchent partout.
- Dans le panneau ⭐, la case « les cadres » n'existe que pour l'onglet Case (une bande, une page, une histoire gardent toujours leurs cases).
