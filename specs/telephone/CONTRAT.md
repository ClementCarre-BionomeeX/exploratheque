# Le contrat « téléphone » : ce que la mise en page doit fournir pour que les specs la trouvent

Pour qui écrit le code du chantier téléphone (cadrage : `CADRAGE-TELEPHONE.md`, choix T1 à T7).
Les specs de `specs/telephone/` ne regardent pas comment c'est fait : elles cherchent **ces attributs-là** dans la
page, puis elles **mesurent** (place des barres, ce qui défile, taille des cibles, nombre de touchers).
Les sélecteurs sont recopiés une seule fois dans `tests/specs-etapes/telephone-mesures.mjs` (l'objet `C`) :
si un nom doit changer, on change ce fichier et celui-ci, ensemble.

Règle générale : **rien de ce qui suit n'existe hors téléphone**. Sur tablette et ordinateur, aucun élément
`[data-tel]` n'est visible, et `<html>` ne porte pas `data-ecran="telephone"`.

## 1. Détection

| Quoi | Ce que les specs lisent |
|---|---|
| Le site se sait sur téléphone | `<html data-ecran="telephone">` (attribut retiré, ou autre valeur, sinon) ; mis à jour quand l'écran change (rotation, fenêtre redimensionnée) |
| La règle (T1) | `(max-width: 600px), (max-height: 500px) and (pointer: coarse)`, écrite à l'identique dans `commun/style.css` (`@media …`) et dans `commun/telephone.js` |
| Jamais le nom du navigateur | aucun `navigator.userAgent`, `.platform`, `.vendor`, `.userAgentData`, `maxTouchPoints` dans `commun/`, `index.html`, `livre.html`, `parcours.html` |

Limites testées : 600 × 960 tactile et 900 × 500 tactile sont des téléphones ; 601 × 962 et 960 × 501 n'en sont pas ;
500 × 800 à la souris en est un (fenêtre rétrécie, voulu) ; 1280 × 450 à la souris n'en est pas un.

## 2. Les barres

| Élément | Sélecteur | Exigences mesurées |
|---|---|---|
| Barre de navigation | `[data-tel="barre-navigation"]` | **portrait** : collée en haut, toute la largeur, ≤ 48 px de haut, boutons rangés de gauche à droite ; **paysage** : gouttière collée à gauche, du haut jusqu'à la barre des pages, ≤ 56 px de large, boutons de haut en bas. C'est le même élément dans les deux sens. |
| 📚 Bibliothèque | `[data-tel="bibliotheque"]` dans la barre de navigation | lien vers l'étagère ; son nom (texte ou `aria-label`) contient « Bibliothèque » |
| Onglet Lire | `[data-tel="onglet-lire"]` | `role="tab"`, `aria-selected="true/false"`, nom contenant « Lire » |
| Onglet Faire | `[data-tel="onglet-faire"]` | idem, nom contenant « Faire » |
| Point ● « du nouveau » | `[data-tel="nouveau"]` **dans** l'onglet Lire | visible seulement quand il y a du nouveau (sinon `hidden` ou `display: none`) |
| ☰ | `[data-tel="menu"]` | `<button>`, `aria-expanded="true/false"`, nom contenant « Menu » |
| Barre des pages | `[data-tel="barre-pages"]` | collée en bas, toute la largeur ; ≤ 56 px de haut en portrait, ≤ 44 px en paysage |
| ◀ | `[data-tel="precedent"]` | `<button>` ; `disabled` à la première sous-page de la première page |
| ▶ | `[data-tel="suivant"]` | `<button>` ; à la dernière sous-page de la dernière page, son nom contient « Autre activité » et il ramène à l'étagère |
| Numéro | `[data-tel="numero"]` | texte exact « Page 3/12 » ou « Page 3/12 · 1/2 » (sous-pages seulement s'il y en a plusieurs) ; attributs `data-page`, `data-pages`, `data-sous-page`, `data-sous-pages` (nombres à partir de 1) |
| Points | `[data-tel="points"]` | un enfant par **page** (pas par sous-page) ; celui de la page courante porte la classe `ici` (comme aujourd'hui) |
| Bulle du livre | `.bulle` (classe actuelle) | visible dans les deux onglets, entière à l'écran, collée au-dessus de la barre des pages (moins de 8 px d'écart) |

Toutes les cibles des deux barres font **au moins 44 × 44 px**.

Disparaissent sur téléphone (plus visibles, ou retirés) : `.barre-livre` (barre du haut actuelle, avec ⤢ Agrandir,
💾 Mes projets, le bouton du joueur), `.page-gauche .rabat` (▲ Replier), `.page-gauche nav.chapitres` (onglets de
chapitre), `.page-gauche .nav-pages` (◀ Précédent / Suivant ▶), `.page-droite .vers-bibliotheque` (📚 flottant).

## 3. Les onglets Lire / Faire

| Quoi | Ce que les specs lisent |
|---|---|
| Les deux moitiés | restent `.page-gauche` (Lire) et `.page-droite` (Faire), dans `main.double-page` |
| L'onglet ouvert | `main.double-page[data-onglet="lire"]` ou `="faire"` **et** `aria-selected="true"` sur l'onglet |
| La moitié active | occupe tout l'écran entre les barres (portrait : sous la barre de navigation ; paysage : à droite de la gouttière ; s'arrête à la barre des pages, la bulle peut se glisser entre les deux) |
| La moitié inactive | hors de l'écran **et** `inert` (comme prévu par le cadrage), ou `hidden`. Les mesures ignorent tout ce qui est sous un ancêtre `inert` / `hidden` / `display: none`. |
| À l'arrivée | onglet Lire |
| Bascules automatiques | un clic sur `button[data-action]` du texte (« Montre-moi ») → Faire ; un clic sur `.hyp-verrou` d'une boîte complète du texte → Faire. Une carte `.hyp-compacte` (questionnaire, dans l'appli) ne change pas d'onglet. |
| Le point ● | s'allume quand on est sur Faire et que le texte change : `livre.signaler(nom)` qui dévoile un `[data-quand]`, comparaison d'hypothèse. S'éteint dès qu'on ouvre Lire, et quand on change de page. Ne s'allume pas si on est déjà sur Lire. |
| Tourner la page | ne change pas d'onglet |
| Glissement (bonus) | un glissement du doigt vers la gauche sur `.page-gauche .texte` ouvre Faire. Jamais le seul chemin. |

## 4. Les sous-pages

| Quoi | Ce que les specs lisent |
|---|---|
| Nombre et position | `window.livre.sousPages` (≥ 1), `window.livre.sousPage` (à partir de 0), `window.livre.allerSousPage(k)` ; et sur `[data-tel="numero"]` : `data-sous-page`, `data-sous-pages` (à partir de 1) |
| `window.livre.page`, `window.livre.allerA(i)` | inchangés (les specs existantes s'en servent) ; `allerA(i)` arrive à la première sous-page |
| ▶ / ◀ | sous-page suivante / précédente, puis page suivante / **dernière** sous-page de la page d'avant |
| À chaque sous-page | `.page-gauche .texte` ne défile pas (`scrollHeight − clientHeight ≤ 2`) ; aucun de ces blocs n'est coupé par le bord : `.hypothese`, `figure`, `img`, `svg`, `table`, `button`, `h2`, `h3` (soit entier à l'écran, soit entièrement dehors) ; le `h2` de la page est sur la première sous-page |
| Redécoupage | quand l'écran change (rotation) et quand le texte change (`[data-quand]` dévoilé, hypothèse comparée) : rien ne défile jamais |
| Garder sa place | changer d'onglet ne change pas de sous-page ; tourner l'appareil garde la page (retour à la première sous-page) |

## 5. Le menu ☰

| Élément | Sélecteur |
|---|---|
| Panneau | `[data-tel="menu-panneau"]` (visible seulement ouvert) ; il contient le titre du livre ; il tient à l'écran sans défiler |
| Entrées | `[data-tel-menu="qui-joue"]`, `"mes-projets"`, `"parcours"`, `"sommaire"`, `"hypotheses"`, dans cet ordre de haut en bas, chacune ≥ 44 px |
| Fermer | `[data-tel="menu-fermer"]` ; toucher ☰ une 2e fois ; toucher à côté du panneau (il ne doit donc pas couvrir tout l'écran) |

- `mes-projets` n'existe que dans un atelier à projets ; son texte contient le nom du projet ouvert (ce que disait le bouton 💾).
- `parcours` n'existe que si le livre est dans un parcours ; il mène à `parcours.html…` (même adresse que le 🧭 actuel).
- Ce que chaque entrée ouvre (composants actuels, inchangés) : `.qui-joue[role="dialog"]`, `.projets-fenetre`, `.hyp-historique`,
  et pour le sommaire un nouveau `[data-tel="sommaire"]` dont chaque chapitre est un élément `[data-page]` (toucher → `allerA`, menu fermé, onglet Lire).
- Ces fenêtres ne dépassent pas de l'écran en largeur ; la galerie des projets a toutes ses cibles ≥ 44 px.

## 6. Les cibles et le défilement (ce qui est mesuré partout)

- **Cible** = `a[href]`, `button`, `input` (sauf `hidden`), `select`, `textarea`, `summary`, `[role=button|tab|switch|menuitem|slider]`,
  `[onclick]`, `[tabindex]` (sauf `-1`), visible et non `inert`. Elle fait ≥ 44 px de large **et** de haut (tolérance 0,5 px).
  Une case à cocher ou un bouton radio se mesure par son `<label>`.
  Exceptions : un lien dans une phrase (`<a>` en ligne dans `p, li, td, th, small, figcaption, blockquote, dd`) ; ce qui est sous `[data-tel-hors-mesure]`
  (à n'utiliser que pour un contenu qui n'est pas de nous, et à justifier dans `QUESTIONS.md`).
- **« Lire » ne défile pas** : ni `.page-gauche` ni aucune boîte dedans avec `overflow-y: auto/scroll` n'a plus de contenu que de hauteur, et `.page-gauche` ne sort pas de l'écran par le bas.
- **« Faire » ne défile pas** : pareil pour `.page-droite` (les `textarea`, `select`, `input` et le SVG ne comptent pas). Blockly, qui se déplace sans ascenseur, n'est pas concerné.
- **Largeur** : `document.documentElement.scrollWidth ≤ innerWidth`.
- **« Montre-moi » et verrous** : chaque `button[data-action]` et chaque `.hyp-verrou` visible du texte est entier à l'écran et touchable (rien par-dessus), sur une des sous-pages de sa page.
- Zoom : `[data-tel="zoom-plus"]` et `[data-tel="zoom-moins"]` dans `.page-droite`, ≥ 44 px (à poser sur les boutons de `plan-zoom.js` et sur ceux de Blockly, ou sur de nouveaux boutons).

## 7. Tiroirs et « toucher pour choisir, toucher pour poser »

| Élément | Sélecteur (dans `.page-droite`) |
|---|---|
| Bouton du tiroir | `[data-tel="tiroir-bouton"]`, `aria-expanded` ; nom contenant « Blocs » (ateliers à blocs), « Outils » (labo des circuits), « Pièces » (labo de logique) |
| Tiroir | `[data-tel="tiroir"]`, visible seulement ouvert ; fermé à l'arrivée. Ateliers à blocs : il contient la réserve Blockly (ses blocs `.blocklyDraggable`). Labos : il contient des `<button>` ≥ 44 px. |
| Choisir | un toucher sur un bloc / un bouton du tiroir : le tiroir se ferme, `[data-tel="en-main"]` apparaît (ce que je tiens) avec `[data-tel="en-main-annuler"]` (✖) |
| Poser | un toucher dans le programme (`.blocklySvg`) ou sur le plan de travail (`[data-tel="plan"]`) pose la pièce ; `[data-tel="en-main"]` disparaît |
| Compter | blocs du programme : les `.blocklyBlockCanvas .blocklyDraggable` hors réserve ; plan de travail : `[data-tel="plan"]` porte `data-pieces` (nombre de pièces posées) |
| Jeter un bloc | toucher le bloc, puis `[data-tel="supprimer"]` (🗑) |
| Place du programme | tiroir fermé, la réserve (`.blocklyFlyout`, `.blocklyToolboxDiv`) ne recouvre plus le programme : il garde ≥ 90 % de la largeur de l'appli |

Les huit ateliers à blocs : `labyrinthes/atelier-blocs`, `probabilites/atelier-blocs`, `robots/programmer-blocs`, `robots/atelier-robot`,
`robots/programmer-processeur`, `robots/souris-programmer`, `robots/processeur-generateur`, `science/atelier-machines` (ses blocs n'arrivent qu'après « Montre-moi les blocs », page 4).

## 8. Variantes d'atelier

- La variante se déclare par un élément `[data-variante="telephone"]` dans `.page-droite`.
- Processeur (`ual`, `registres`, `memoire-vive`, `processeur`, `programmer-octets`, `souris-processeur`, `processeur-v2`) et machine à énergie :
  des panneaux, dont les boutons sont des `[role="tab"]` avec `aria-selected` **dans** la variante ; au moins 2, un seul ouvert ;
  chacun s'ouvre en un toucher ; dans chacun, « Faire » ne défile pas et les cibles font 44 px.
- Fiches d'espèces : la galerie `.vv-galerie` en pages, avec `[data-tel="galerie-suivante"]` (et `"galerie-precedente"`) ; « Faire » ne défile pas.
- Quand la variante est là, pas de bandeau « tablette ».

## 9. Bandeau « tablette » et interrupteur

- Bandeau : `[data-tel="bandeau-tablette"]`, texte contenant « 📱 Plus confortable sur tablette », ≤ 48 px de haut, ne recouvre pas le milieu de l'appli ;
  `[data-tel="bandeau-fermer"]` le ferme, et il ne revient pas aux pages suivantes. Plus demandé dans l'atelier de BD depuis le 22/12 (il a sa variante en panneaux) ; permis (T4) pour une appli qui attend sa variante :
  les invariants acceptent alors que « Faire » défile, et `MESURES.md` compte ces livres à part. Jamais sur tablette ni ordinateur.
- vitesse-sens, page « Allumer, éteindre… à la main » : un `[role="switch"]` dans `.page-droite`, nom contenant « Marche », `aria-checked`, ≥ 44 px (lui ou son `<label>`).
  Sur marche, le bouton `.gros-bouton-rob` porte la classe `appuye` (comme quand on le tient) ; changer de page le remet sur arrêt.

## 10. Étagère

- `[data-tel="raccourcis-rayons"]` : visible à l'arrivée sans défiler, un `<a href="#<id du rayon>">` par rayon (10) ; un toucher amène le `.rayon-titre` du rayon à l'écran.
- L'étagère et la page des parcours défilent de haut en bas (T5), jamais en largeur ; toutes leurs cibles font 44 px.
- Rien de tout cela sur tablette ni ordinateur.

## 11. Non-régression (tablette, ordinateur)

- À 1280 × 800 (souris), 1024 × 768 et 800 × 1200 (tactiles) : `<html>` sans `data-ecran="telephone"`, aucun `[data-tel]` visible, `.barre-livre` visible,
  texte et appli côte à côte (ou l'un au-dessus de l'autre à 800 × 1200, avec ▲ Replier).
- `specs/telephone/reference-mise-en-page.json` garde, pour 5 livres × 3 écrans, les boîtes (gauche, haut, largeur, hauteur) de `.barre-livre`, `main.double-page`,
  `.page-gauche`, `.page-droite`, `.nav-pages` et le nombre de boutons de la barre. Tolérance 2 px.
  Elle a été écrite sur `corrections-defauts` (commit 39ce611), sur la machine des specs. **Sur une autre machine (autres polices), la réécrire AVANT de toucher au code**,
  sur la branche de départ : `REFERENCE=ecrire SPECS='../specs/telephone/00-non-regression.feature' TAGS='@telephone' npx cucumber-js`.

## Lancer

```sh
cd tests
SPECS='../specs/telephone/**/*.feature' TAGS='@telephone and not @a-faire' npx cucumber-js   # la non-régression : doit rester verte (1 min)
SPECS='../specs/telephone/**/*.feature' TAGS='@telephone' MESURES=/tmp/mesures.json npx cucumber-js   # tout le chantier, échantillon de 41 livres
SPECS='../specs/telephone/**/*.feature' TAGS='@complet'  MESURES=/tmp/mesures.json npx cucumber-js   # les 192 livres (long)
```

Sur la machine de la maison (elle surveille les caméras) : préfixer par `nice -n 19 ionice -c3`, et ne lancer qu'un passage à la fois.
Les étapes téléphone lancent Chrome avec `--disable-gpu`, un seul navigateur, une seule page à la fois.
Quand un scénario passe, on lui retire `@a-faire` (au niveau du scénario, ou de la feature quand tout y passe).
