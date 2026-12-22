# Enquête : l'atelier de bande dessinée (« la fille n'arrive pas vraiment à l'utiliser »)

Enquête seulement, rien n'est corrigé. 22/12/2026, depuis `main` (atelier : `rayons/creer/bd/atelier.js`, format : `rayons/creer/bd/format.js`).
Captures : `~/Documents/exploratheque-partage/enquete-bd/` (01 à 09 = essais d'usage, `perf-fin-x*.png` et `lourde-x*.png` = mesures).

## En 10 lignes

1. **Échanger deux cases : impossible.** Déplacer une case la pose *par-dessus* les autres, et seuls le décor, les héros et les images la suivent : **les bulles, les traits, les autocollants et les bruits restent sur place** (vérifié, capture 05).
2. **Enlever une case = 3 gestes dont un toucher précis** : 👆 Choisir, puis toucher le *bord* (bande de 16 px), puis « 🗑 Effacer la case » dans le panneau de droite. Si la case a un décor, toucher son milieu choisit le décor, pas la case (vérifié).
3. **Pas de travail case par case** : 🔍+ grossit par paliers de ×1,4 depuis le coin haut-gauche, et on se déplace à deux doigts. Une case du modèle à 6 mesure environ **175 × 170 px** sur une tablette de 1024 × 768.
4. **Créations par accident** : avec 💬 Bulles ou 🧑 Héros, toucher un objet déjà posé en **ajoute un autre** (vérifié : 1 → 2 bulles, 2 héros empilés). On ne déplace qu'avec 👆 Choisir. Les poignées font **22 px** (il en faudrait au moins 44). La gomme n'efface pas les décors.
5. **↶ Annuler existe** (80 niveaux, en haut), mais il est loin du doigt et il est lent sur une grosse BD : **644 ms** (CPU ×6).
6. **Lenteur : chaque touche ou chaque mouvement redessine toute la feuille** (`innerHTML` du SVG complet). Sur une BD chargée (3 pages, 180 traits de feutre et 20 coups de gomme par page) avec CPU ×6 : **154 ms par lettre tapée**, **186 ms par mouvement** quand on glisse une case (≈ 5 images/s, 33 tâches longues), 205 ms pour poser un décor.
7. **Points chauds** : `cheminTrait` (format.js:431) recalcule le tracé de *tous* les traits à chaque rendu (1,3 s sur un glissement de case) ; l'analyse `innerHTML` (1,0 s) ; `getBoundingClientRect`, qui force la mise en page (0,6 s) ; **un masque pleine page par coup de gomme**, chacun imbriqué dans les précédents (raster 1,7 s).
8. **Mémoire** : l'historique garde la BD entière en texte à chaque action. 5 instantanés font 3,9 Mo, donc environ **60 Mo à 80 niveaux** sur une BD chargée. Les vignettes des pages recopient chaque page en entier (2 634 nœuds contre 876 pour la feuille) et sont refaites 250 ms après chaque changement.
9. **Propositions rapides (perf)** : garder le tracé de chaque trait en cache, déplacer une case ou une poignée par `transform` puis redessiner au lâcher, ne changer que la bulle pendant la frappe, borner les masques de gomme, limiter l'historique.
10. **Propositions d'usage** : un mode « 🔍 Cette case » (`svgPage` sait déjà cadrer avec `cadre`), une barre de case (✖ Enlever, ⇄ Échanger, ◀ ▶ Avancer et Reculer) en un toucher, des poignées de 44 px, un outil de pose qui choisit l'objet touché au lieu d'en ajouter un autre, ↶ près de la feuille.

---

## 1. Usage par une enfant de 7 ans (essai tactile réel, 1024 × 768, `hasTouch`)

Vue de départ (capture 01) : 16 outils en 2 colonnes à gauche (74 × 67 px), feuille A4 au centre (**385 × 544 px, 1,83 px par mm**), panneau d'options à droite (200 px de large). La rangée des pages est en bas, et ↶ Annuler / ↷ Refaire sont en haut (81 × 48 px).

### 1.1 Chaque action, et ce qu'elle coûte aujourd'hui

| Action | Gestes aujourd'hui | Difficulté |
|---|---|---|
| Choisir un découpage | ▦ Modèles, puis un modèle : **2 touchers** | facile ; *remplace* toutes les cases |
| Tracer une case | ⬜ Case, puis un glissement en diagonale : **1 toucher + 1 glissement** | glissement précis ; si le rectangle est trop petit, rien ne se passe et un message s'affiche |
| **Enlever une case** | 👆 Choisir, toucher le **bord** (bande de 16 px), puis 🗑 Effacer la case : **3 touchers, dont 1 précis** | avec un décor, toucher le milieu choisit le décor (capture 02) ; autre chemin : décor, puis « ⬜ Choisir sa case », puis 🗑 (4 touchers) ; « 🧹 Enlever toutes les cases » efface tout |
| **Déplacer une case** | 👆, toucher le bord, puis glisser | la case chevauche les autres ; bulles, traits, autocollants et bruits restent sur place (capture 05) ; les aimants (3 mm) empêchent les petits réglages |
| **Échanger deux cases** | **impossible** | il faudrait trois glissements, et le contenu non découpé ne suit pas |
| Agrandir ou rétrécir une case | 👆, toucher le bord, puis tirer une poignée de **22 px** | poignées minuscules pour un doigt d'enfant, et seulement aux coins |
| Poser un décor | 🏞️, un décor, puis toucher une case : 3 touchers | bien ; remplace le décor de la case |
| Poser un héros | 🧑, ➕ Fabriquer, la fabrique, ✔ Garder, puis toucher une case : 5 touchers ou plus | **chaque toucher suivant en ajoute un autre** (vérifié : 2 héros empilés) |
| Poser une bulle et écrire | 💬, toucher la feuille, puis le clavier (le texte est déjà choisi) : 2 touchers | **toucher la bulle pour la déplacer en crée une 2e** (vérifié, capture 04) |
| Déplacer, grandir ou effacer un objet | 👆, toucher l'objet, puis glisser ou utiliser les boutons à droite : 2 à 3 touchers | il faut changer d'outil : erreurs de mode fréquentes ; « ✔ Fini » pour quitter la sélection |
| Annuler | ↶ en haut : 1 toucher | existe, 80 niveaux ; loin de la feuille ; libellé en .8rem ; lent sur une grosse BD (§2) |
| Gommer | 🧽, puis frotter | **n'efface que le calque « dessin »** : sur un décor ou une bulle, rien ne change (capture 06) |
| Zoomer | 🔍+, ×1,4 à chaque toucher, jusqu'à ×4 | part toujours du coin haut-gauche (capture 07) ; en dessin, il faut **deux doigts** pour se déplacer ; pas de « va sur cette case » |
| Changer de page | toucher une vignette | bien |

### 1.2 Ce qui manque ou gêne (classé)

1. **Pas de geste « case »** : enlever, échanger ou réordonner une case ne se fait pas en un toucher. Toucher l'intérieur d'une case choisit le décor, alors que l'enfant pense « la case ».
2. **Déplacer une case casse la planche** : il n'y a pas de place qui se libère et le contenu non découpé reste derrière (atelier.js, `finir`, branche `deplacerCase`, lignes ≈ 856-862 : seuls les éléments `e.case === k.id` suivent ; les bulles et les traits n'ont jamais de `case`).
3. **Pas de mode « une case en grand »** : la case de 175 px est trop petite pour dessiner au doigt. Le zoom existe mais ne sait pas *où* aller, et le déplacement à deux doigts entre en conflit avec le dessin.
4. **Les outils de pose restent actifs** : toucher pour « reprendre » un objet en crée un autre. Pour une enfant de 7 ans, c'est la première source d'objets en double.
5. **Cibles trop petites** : les poignées font 22 px (`r = 11 * k`, atelier.js:195) et la bande du bord fait 16 px (atelier.js:191). Les boutons ◀ ▶ des pages font 31 × 48 px.
6. **Gomme limitée au calque dessin** : c'est logique pour un adulte (calques), mystérieux pour une enfant.
7. **Le retour se fait dans le panneau de droite**, loin du doigt, avec beaucoup de texte (.92rem). La sélection n'est signalée que par un pointillé bleu fin.
8. Les **calques et les verrous** sont une notion d'adulte. Ce n'est pas bloquant, c'est un outil de plus dans la colonne.
9. Points rassurants : les petits tremblements (4 px) ne déplacent pas une case, grâce aux aimants. Le stylet ignore la paume. Il n'y a pas d'appui long ni de pincement.

## 2. Performance (Chrome headless `--disable-gpu`, CDP `Emulation.setCPUThrottlingRate` ×4 et ×6, gestes tactiles `Input.dispatchTouchEvent`)

Limite de la mesure : le ralentissement CPU ne touche que le fil principal. La peinture et le raster ne sont **pas** ralentis, alors que sur une vieille tablette ils le sont aussi. Les chiffres de raster sont donc des **minorants**.

### 2.1 Scénario léger (6 cases, 6 décors, 3 héros, 2 bulles, une quinzaine de traits, 4 gommes, une photo)

| Geste | ×1 | ×4 | ×6 |
|---|---|---|---|
| Ouvrir l'atelier (jusqu'à la feuille affichée) | 167 ms | 331 ms | 540 ms |
| Poser un décor, un héros ou une bulle (toucher) | 26-35 ms | 46-59 ms | 47-86 ms |
| Taper une lettre dans une bulle | 5 ms | 18 ms | 28 ms |
| Glisser une case (temps du fil principal par mouvement) | ≈ 5 ms | 27 ms | **39 ms** |
| Importer une photo de 12 Mpx (4032 × 3024) | 165 ms | 576 ms | **855 ms**, dont une tâche de 338 ms |

La feuille compte 447 nœuds SVG, le document 1 065 nœuds et le tas JS 7,4 Mo. La photo est réduite à 1 600 px, soit **512 Ko** en data: URL.

### 2.2 Scénario « BD bien remplie » (le vrai problème)

3 pages, chacune avec 6 décors, 3 héros, 2 bulles, **180 traits de feutre de 120 points** et **20 coups de gomme**. Le document pèse 977 Ko et le SVG de la feuille 689 Ko (876 nœuds, 20 masques). Les vignettes des pages ajoutent 2 634 nœuds.

| Geste (CPU ×6) | Réponse | Fil principal | Raster | Tâches > 50 ms |
|---|---|---|---|---|
| Taper une lettre dans une bulle | **154 ms par lettre** (max 204) | 2,1 s pour 10 lettres | 0,7 s | 12 |
| Glisser une case (30 mouvements) | **186 ms par mouvement** (≈ 5 images/s), 294 ms au lâcher | 5,2 s | **1,7 s** | 33 |
| Glisser un héros | 41 ms par mouvement, **178 ms au lâcher** | 1,1 s | 0,2 s | 3 |
| Finir un trait de crayon (lâcher) | 164 ms | 1,0 s | — | 3 |
| ↶ Annuler | **644 ms** | 0,7 s | — | 1 |
| Poser un décor | 205 ms | 0,65 s | — | 3 |

À ×4 : 97 ms par lettre, 147 ms par mouvement de case, 437 ms pour Annuler. Avec une BD moyenne (60 traits, 5 gommes) à ×6 : 65 ms par lettre, 68 ms par mouvement de case, 288 ms pour Annuler.
**Mémoire** : 5 instantanés d'historique occupent **3,9 Mo**, d'où ≈ 60 Mo de texte au plafond de 80 (`MAX_HISTOIRE`). Sur une vieille tablette, c'est de quoi faire recharger l'onglet par le système.

### 2.3 Points chauds (profil CPU, ×6, BD chargée)

| Où | Coût mesuré | Cause |
|---|---|---|
| `cheminTrait` (format.js:431) | 1 323 ms pendant un glissement de case ; 513 ms pour 10 lettres | le tracé `Q…` de **chaque** trait est reconstruit à chaque rendu, deux fois pour une gomme (masque + zone de toucher) |
| `dessinerFeuille` (atelier.js:168-180) | 1 035 ms (analyse `innerHTML`) | **la feuille entière est reconstruite** à chaque frappe (atelier.js:433, `input`), à chaque mouvement de case, de poignée ou de queue (`dessinerFeuilleBientot`, atelier.js:782-814), à chaque `changer()` |
| `getBoundingClientRect` | 576 ms | mise en page forcée par `mmParPx` (atelier.js:182) dans `dessinerSurcouche` et par `ajusterFeuille`, juste après l'`innerHTML` |
| masques de gomme (format.js:513-521) | raster 1,7 s pendant un glissement de case | chaque gomme crée un `<mask>` **pleine page** qui enveloppe tout ce qui a été dessiné avant : 20 gommes font 20 masques imbriqués |
| `dessinerPages` (atelier.js:236-243) | 90 ms par appel, 2 634 nœuds | 250 ms après chaque changement, les vignettes de **toutes** les pages sont refaites par un `svgPage` complet |
| `memoriser` (atelier.js:115) | ≈ 40 ms par action | `JSON.stringify` de toute la BD à chaque action |
| `dessinerOptions` (atelier.js:326) | faible, mais à chaque `changer()` | le panneau est reconstruit, y compris 11 aperçus de décors SVG quand l'outil Décors est actif |
| Sauvegarde IndexedDB | **pas un problème** : 1 écriture par geste (délai de 400 ms) | écrit toute la BD (≈ 1 Mo) à chaque fois ; la synchro (commun/synchro.js:532) se marque « sale » et envoie tout toutes les 5 min (non mesuré) |
| Import d'image (`reduireImage`, atelier.js:634) | tâche de 338 ms | décodage d'une photo de 12 Mpx sur le fil principal, puis `toDataURL` en JPEG à 1 600 px |

Ce qui va bien : le trait au crayon ne met à jour que le chemin de la surcouche pendant le geste (≈ 18 ms par mouvement même chargé), et le héros glissé bouge par `transform` (atelier.js:772).

## 3. Propositions, classées impact / effort

Règles respectées : tout se fait en un toucher, sans appui long ni pincement ; pas d'hypothèse (atelier créatif) ; « 💾 Mes projets » et `projets.js` inchangés ; **contrat `#bd=` inchangé**, aucune clé nouvelle dans le format (échanger = changer les x, y, w, h des cases et des éléments).

| # | Proposition | Impact | Effort |
|---|---|---|---|
| P1 | **Cache des tracés** : `WeakMap(points → d)` dans `cheminTrait` | perf ++ (−40 % du JS au rendu) | XS |
| P2 | **Glissement de case, poignée ou queue par `transform`** sur les nœuds existants (comme pour `deplacer`), un seul `dessinerFeuille` au lâcher | perf +++ (de 186 ms à moins de 20 ms par mouvement) | S |
| P3 | **Frappe** : ne remplacer que le `<g data-id>` de la bulle (son `outerHTML` via `dessinElement`), pas la feuille ; vignettes repoussées à 1 s et seulement celle de la page courante | perf ++ (de 154 ms à ≈ 10 ms par lettre) | S |
| P4 | **Gomme** : masque borné à la boîte du trait (`x/y/width/height` du `<mask>` = bbox + épaisseur) au lieu de la page entière ; plus tard, regrouper les gommes qui se suivent dans un seul masque | perf ++ (raster) | S |
| P5 | **Historique léger** : instantané de la *page courante* seulement (avec son index), plafond par taille (≈ 8 Mo) au lieu de 80 entrées | mémoire +++, Annuler plus rapide | S |
| P6 | **Barre de case** : un toucher dans une case avec 👆 (ou la pastille numéro de la case) la choisit, *même avec un décor* ; une barre de gros boutons sous la feuille : **🔍 Cette case**, **✖ Enlever**, **⇄ Échanger**, **◀ ▶ Avancer / Reculer** | usage +++ | M |
| P7 | **Échanger** : ⇄, puis toucher l'autre case. Les deux rectangles s'échangent, et *tout ce qui est dans la case* les suit (découpés, plus les éléments dont le centre est dans la case : bulles, traits, autocollants), avec une mise à l'échelle si les tailles diffèrent. **Déplacer** = échanger avec la voisine (◀ ▶ dans l'ordre de lecture) | usage +++ | M |
| P8 | **Mode « 🔍 Cette case »** : la feuille se dessine avec `cadre` = la case plus 4 mm (option déjà présente dans `svgPage`, format.js:499) ; tous les outils marchent tels quels (les coordonnées passent par `getScreenCTM`) ; un gros « ↩ Toute la page » et ◀ ▶ « case d'avant / d'après » ; la case de 175 px passe à ≈ 600 px (×3,4) | usage +++ (et téléphone) | M |
| P9 | **Les outils de pose choisissent au lieu d'ajouter** : toucher un objet existant avec 💬, 🧑, ⭐ ou 💥 le choisit et le déplace ; toucher le vide pose. Ou bien revenir à 👆 après une pose (au choix de Clément) | usage ++ | S |
| P10 | **Poignées de 44 px** (r = 22 px à l'écran) et bande de bord de 28 px ; poignées aux milieux des côtés pour les cases | usage ++ | XS |
| P11 | **↶ Annuler près de la feuille** (gros bouton en haut de la colonne d'outils) et un message « Case enlevée, ↶ pour la remettre » après chaque suppression | usage ++ | XS |
| P12 | **Gomme partout** : soit elle masque aussi le décor de la case (calque fond), soit un mode « 🧽 Effacer l'objet » qui enlève l'objet touché | usage + | S-M |
| P13 | **Import d'image** : `createImageBitmap(file, { resizeWidth })` (décodage hors du fil principal), 1 200 px au plus | perf + | XS |
| P14 | **« 🐢 Mode léger »** (un toucher, retenu par appareil) : pas d'ombre sur la feuille, vignettes figées (mises à jour en quittant la page), historique de 20, et proposé tout seul si le premier rendu dépasse 150 ms | perf + sur la vieille tablette | S |
| P15 | Moins de texte dans le panneau, et la sélection signalée par un halo épais | usage + | XS |

Ordre conseillé : **P1, P2, P3, P5, P10, P11** (petits et sûrs, ils règlent l'essentiel du lag), puis **P6, P7, P8, P9** (le vrai « elle n'y arrive pas »), puis P4, P12, P13, P14.

### Maquettes texte

**Case choisie : la barre de case** (sous la feuille, à la place de la rangée des pages tant que la case est choisie)
```
┌──────────────────────────── feuille ────────────────────────────┐
│  ┌─────┐ ┌─────┐                                                 │
│  │  1  │ │ ╔2╗ │  ← case 2 entourée d'un halo orange épais       │
│  └─────┘ └─────┘                                                 │
└──────────────────────────────────────────────────────────────────┘
[ 🔍 Cette case ] [ ⇄ Échanger ] [ ◀ Avant ] [ Après ▶ ] [ ✖ Enlever ] [ ✔ Fini ]
```

**⇄ Échanger**
```
Toucher ⇄ Échanger  →  bandeau : « Touche la case avec laquelle échanger »  (les autres cases clignotent doucement)
Toucher la case 4   →  les cases 2 et 4 changent de place avec tout leur contenu
                       message : « Cases 2 et 4 échangées. ↶ pour revenir »
```

**🔍 Travailler sur cette case**
```
┌ ↩ Toute la page ┐                         ┌ ◀ Case 1 ┐ ┌ Case 3 ▶ ┐
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│            la case 2, en grand (×3,4), outils inchangés          │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

**✖ Enlever (sans confirmation, Annuler rattrape tout)**
```
Toucher ✖ Enlever  →  la case disparaît avec son décor ;
bandeau vert : « Case enlevée. [ ↶ La remettre ] »  (un toucher)
```

**↶ Annuler** : un gros bouton ↶ en tête de la colonne d'outils (74 × 67 px, comme les outils), ↷ juste à côté, grisés quand il n'y a rien à défaire.

## 4. Liens avec les autres chantiers

- **Branche `telephone`** (`CADRAGE-TELEPHONE.md`, verdict « Atelier BD : bandeau "plus confortable sur tablette", utilisable ; barres d'outils en tiroir ; feuille A4 trop petite pour dessiner finement »). Le **mode 🔍 Cette case (P8)** répond directement à « feuille trop petite », aussi sur téléphone. La barre de case (P6) doit passer sous la règle « tout en un clic » et les cibles ≥ 44 px du futur `tests/telephone.cjs`. Les propositions ne touchent pas à la détection téléphone (CSS ou `estTelephone()`), donc rien ne change aux 3 tailles de référence. À faire *après* la fusion de `telephone`, pour ne pas se marcher dessus dans `creer.css`.
- **Specs Gherkin** (`origin/specs-gherkin:specs/ateliers/bd.feature`, 5 scénarios : 4 cases vides, crayon + Annuler / Refaire, règle, persistance après rechargement, calque des bulles caché). Aucune proposition ne casse ces scénarios si l'on garde les libellés « Annuler » et « Refaire » et le comptage des cases. Scénarios à **ajouter** plus tard (sans toucher la branche maintenant) : échanger deux cases (le contenu suit), enlever une case puis Annuler, mode case puis retour, toucher une bulle avec l'outil Bulles = pas de 2e bulle, une lettre tapée ne reconstruit pas la feuille (compteur de rendus).
- **`tests/creer-bd.cjs`** : il déplace un objet et teste Annuler / Refaire ; à étendre avec un test de perf « BD chargée » (mêmes générateurs que ci-dessous) qui vérifie le nombre de reconstructions par geste.
- **QUESTIONS.md, section BD** : la décision « Gomme : masque tout ce qui a été dessiné avant elle dans le calque dessin » est à revoir avec P12 ; la décision « Images réduites à 1 600 px » est à revoir avec P13 (1 200 px).

## Annexe : comment c'est mesuré

Scripts dans le dossier temporaire de session (non versionnés) : `perf.cjs` (scénario léger, ×1/×4/×6, métriques `Performance.getMetrics`, tâches longues, compteur de reconstructions par `MutationObserver` sur `.bd-feuille`, compteur `IDBObjectStore.put`), `lourd.cjs` (BD chargée générée en mémoire, trace `devtools.timeline` : `RunTask` du fil principal, `Paint`, `RasterTask` ; `PROFIL=1` donne le profil CPU par fonction), `usage.cjs` (essais d'usage, captures 01-09). Ils ont été lancés avec `nice -n 19 ionice -c3`, un navigateur à la fois, `--disable-gpu`, sur un serveur `python3 -m http.server` local.

## Idée de Clément (22/12) : les patrons à plusieurs niveaux — proposition d'ergonomie (non validée)
- Un seul bouton « 📐 Modèles » près de la feuille → tiroir à 4 onglets : Case · Bande (enchaînement de cases) · Page · Histoire (enchaînement de pages). Vignettes.
- Utiliser : toucher la vignette, puis toucher l'endroit (case vide, page). Un toucher pour choisir, un pour poser.
- Créer : sélectionner une case/page qu'on aime → « ⭐ En faire un modèle », avec 3-4 cases à cocher (décor, forme, personnages, bulles vides). Pas d'éditeur de modèles séparé.
- Quelques modèles tout prêts par étagère, liés aux livres « Raconter en images » et « Le chemin de l'histoire ».
- Rangés par joueur dans Mes projets, synchronisés.
- Ordre : après les corrections de vitesse et le mode « 🔍 Cette case » (les modèles Case s'appuient dessus) ; specs Gherkin d'abord.

## Après lot 1 (22/12/2026, branche `bd`)

Mesures refaites avec le même scénario « BD bien remplie » (§ 2.2 : 3 pages, 180 traits de feutre de 120 points et 20 coups de gomme par page), CPU ×6, Chrome headless `--disable-gpu`, gestes tactiles CDP, à 1024 × 768. Le script est maintenant versionné : `tests/creer-bd-perf.cjs` (il vérifie les objectifs et sort en erreur sinon). « Avant » = le même script sur `main`, le même jour.

| Geste (CPU ×6) | Avant | Après (fin du lot 1) | Objectif |
|---|---|---|---|
| Taper une lettre dans une bulle (jusqu'à l'image suivante) | 158 ms (max 235), 10 reconstructions de la feuille | **20 ms** (max 35), 0 reconstruction | < 50 ms ✔ |
| Glisser une case : images par seconde | 16 images/s, 197 ms par mouvement, 31 reconstructions | **58 images/s**, 36 ms par mouvement, 1 reconstruction (au lâcher) | ≥ 30 ✔ |
| Glisser une case : lâcher, raster | 284 ms, raster 2 066 ms | 102 ms, raster 615 ms (la case emporte maintenant ses ≈ 30 traits) | |
| Glisser un héros | 44 images/s, 217 ms au lâcher | **60 images/s**, 73 ms au lâcher | ≥ 30 ✔ |
| Finir un trait de crayon (lâcher) | 164 ms | 63 ms | |
| ↶ Annuler | 600 ms | **230 ms** (une seule reconstruction, aucune copie) | |
| Poser un décor | 263 ms | 122 ms | |
| Historique, 5 instantanés | 3 914 Ko de texte | 326 Ko (les tracés sont partagés) | |

Mesures intermédiaires juste après le commit « vitesse » (avant la barre de case) : 19 ms par lettre, 60 images/s, Annuler 173 ms ; l'écart avec la fin du lot est du bruit de mesure, sauf le lâcher d'une case, qui déplace maintenant aussi son contenu.

Ce qui a changé (commit « vitesse ») :
- `cheminTrait` et la boîte d'un trait sont gardés en cache (`WeakMap` par tableau de points : un trait déplacé reçoit un nouveau tableau, jamais modifié sur place).
- Glisser une case : la case, son fond, son bord et ce qu'elle emporte bougent par `transform` ; la feuille est redessinée une seule fois, au lâcher. Une poignée ou la queue d'une bulle : seul l'objet est redessiné (`svgElement`, nouveau dans `format.js`).
- Frappe dans une bulle : seul le `<g data-id>` de la bulle est remplacé ; la vignette de la page seule est refaite après 1 s de pause (les autres vignettes ne bougent pas). Titre et nom : seuls les badges sont redessinés.
- Gomme : plus de masque pleine page imbriqué. Chaque objet touché par une gomme reçoit un masque borné à sa zone, fait des seules gommes qui le recouvrent (tracé défini une fois, repris par `<use>`). Comparaison pixel à pixel ancien / nouveau rendu sur une page de 60 traits, 11 gommes et 3 héros tournés : 27 pixels sur 997 920 diffèrent (anticrénelage), aucun de plus de 60 niveaux.
- Plus de mesure de la feuille (`getBoundingClientRect`) à chaque dessin : la taille à l'écran est gardée et ne se remesure que si la vue, le zoom ou la zone changent.
- Historique par partage de structure : un instantané recopie à plat les cases et les éléments, mais partage les tableaux de points ; Annuler et Refaire échangent les instantanés sans copie. Plafond inchangé : 80.
- Sauvegarde groupée : une écriture 500 ms après le dernier changement, au plus tard 3 s après le premier (même si l'on dessine sans arrêt), et tout de suite quand on quitte la page ou qu'on change d'appli.

Limite : comme au § 2, le raster n'est pas ralenti par l'émulation ; glisser un héros au-dessus de 30 traits masqués coûte encore ≈ 30 ms de raster par image.

Le reste du lot 1 (commits 2 à 5) : poignées de 44 px et ↶ ↷ à côté de la feuille ; barre de case (🔍 Cette case, ⇄ Échanger, ◀ ▶ Avant / Après, ✖ Enlever, ✔ Fini), une case emporte son contenu ; mode « 🔍 Cette case » ; les outils de pose choisissent l'objet touché au lieu d'en ajouter un autre ; la gomme efface aussi les décors (nouvelles gommes). Choix détaillés : `QUESTIONS.md`, section « Atelier BD, lot 1 ». Tests : `tests/creer-bd.cjs` (partie « au doigt », vrais gestes tactiles à 1280 × 800, 1024 × 768 et 800 × 1200), `tests/projets.cjs … bd` (une BD d'avant s'ouvre et se garde à l'identique, échanger puis ↶ la remet à l'octet près), `tests/etat-pages.cjs … creer/atelier-bd` (0 fuite), `tests/creer-bd-perf.cjs` (objectifs tenus).
