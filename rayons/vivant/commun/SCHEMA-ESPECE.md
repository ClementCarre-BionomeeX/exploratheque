# Schéma d'une espèce (rayon Vivant)

Toutes les fiches `livre.html?l=vivant/espece&id=<id>&cle=vivant/espece-<id>` sont construites à partir de
`rayons/vivant/donnees/especes.json`, produit par `rayons/vivant/donnees/construire.py`.
Ce script fusionne :

- la liste de base de la planche « Tout le vivant » : `rayons/vivant/donnees/especes-commun.json` ;
- **tous** les fichiers `rayons/vivant/<planche>/donnees/especes-<planche>.json` présents (abysses, insectes, champignons…).

Une planche qui veut une fiche pour une espèce l'écrit dans son propre fichier, avec ce schéma.
Si deux fichiers donnent le même `id`, les champs sont **fusionnés** : la liste de base garde ses valeurs,
la planche ajoute ce qui manque (faits ajoutés à la suite, liens ajoutés). Lancer ensuite :

```
python3 rayons/vivant/donnees/construire.py      # (re)fait especes.json, sans réseau
```

## Un fichier `especes-<planche>.json`

Un tableau JSON d'objets. Champs **obligatoires** en gras, les autres sont facultatifs (mettre `null` ou les omettre si la
source ne dit rien : jamais de valeur de mémoire).

| champ | type | exemple | sens |
|---|---|---|---|
| **`id`** | texte `a-z0-9-` | `"baudroie-abyssale"` | identifiant unique, sert dans l'adresse de la fiche |
| **`nomFr`** | texte | `"Baudroie abyssale"` | nom français usuel (majuscule au début) |
| **`nomLatin`** | texte | `"Melanocetus johnsonii"` | nom scientifique (genre + espèce, ou genre seul) |
| **`groupe`** | texte | `"poisson osseux"` | groupe en mots simples, affiché sur la fiche |
| `planche` | `"abysses"`, `"insectes"`, `"champignons"` ou `"reperes"` | `"abysses"` | filtre de la galerie ; par défaut, la planche du fichier |
| `branche` | id d'une feuille de l'arbre (voir plus bas) | `"poissons-osseux"` | place dans l'arbre du vivant ; si absent, deviné depuis `classification` puis `groupe` |
| `classification` | objet | `{"regne":"Animalia","embranchement":"Chordata","classe":"…","ordre":"…","famille":"…"}` | rangs scientifiques (GBIF) |
| **`taille_m`** | nombre ou `null` | `0.18` | plus grande longueur connue (ou hauteur, voir `tailleMesure`), **en mètres** |
| `surface_km2` | nombre | `9.1` | pour une colonie qui s'étale (armillaire) : sa surface en km², quand `taille_m` n'a pas de sens |
| `genre` | `"f"` ou absent | `"f"` | féminin : « la coccinelle » (sinon « le ») |
| `tailleMesure` | texte | `"longueur"`, `"hauteur"`, `"envergure"`, `"diamètre"`, `"surface"` | ce que mesure `taille_m` |
| **`profondeur_m`** | `{"min": n, "max": n}` ou `null` | `{"min": 100, "max": 4500}` | profondeurs où on l'a trouvée, en mètres (positif vers le bas) |
| **`poids_kg`** | nombre ou `null` | `0.5` | masse la plus grande connue, en kg |
| `habitat` | texte | `"toutes les mers, entre…"` | où il vit |
| `mange` | texte | `"des poissons et des crevettes"` | ce qu'il mange (ou comment il se nourrit) |
| `danger` | texte | `"Mortel : …"` | avertissement affiché en rouge en haut de la fiche |
| **`faits`** | tableau de `{texte, source}` | voir plus bas | faits étonnants, un par entrée, **chacun avec sa source** |
| `valeurs` | objet | `{"taille_m": {"source": …, "citation": "…"}}` | d'où viennent `taille_m`, `profondeur_m`, `poids_kg`, `habitat`, `mange` |
| `liens` | tableau de `{l, titre}` | `[{"l":"vivant/bioluminescence","titre":"Les lumières des abysses"}]` | livres du site qui parlent de l'espèce (`l` = ce qu'on met après `livre.html?l=`) |
| **`photo`** | `{fichier, auteur, licence, url}` ou `null` | voir plus bas | photo libre de Wikimedia Commons, déjà téléchargée et réduite |

### Une source

`source` (dans `faits` ou `valeurs`) est soit un texte (le titre + l'adresse), soit un objet
`{"nom": "Wikipédia (fr), « Melanocetus johnsonii »", "url": "https://fr.wikipedia.org/wiki/Melanocetus_johnsonii"}`.
Quand on ajoute `"citation": "…"` (des mots recopiés **tels quels** de la source téléchargée dans `donnees/brut/`),
`construire.py` vérifie que la citation se trouve bien dans le fichier brut indiqué par `"brut": "<fichier>"`.

### Où `construire.mjs` cherche le fichier brut

`"brut"` peut être écrit depuis `rayons/vivant/donnees/brut/`, depuis le dossier du fichier d'espèces de la planche,
depuis `rayons/vivant/` (`"insectes/donnees/brut/wikipedia-en-goliathus.txt"`) ou depuis la racine du site, avec ou sans
extension. Un `.txt` est lu tel quel ; un `.json` est lu comme toutes ses chaînes de caractères mises bout à bout.
Pour du wikitexte, la citation peut aussi être lue sans les notes `<ref>…</ref>`.
Une `"citation"` peut être posée dans la source **ou** directement dans le fait (`{texte, source, citation}`) ; sans `"brut"`,
elle est cherchée dans tous les fichiers de `<planche>/donnees/brut/`.
Une citation introuvable mot pour mot est une **erreur** pour la liste de base ; pour une planche, le fait seul est retiré
avec un avertissement « RETIRÉ » (l'espèce reste).

### Le genre grammatical

`genre` (`"f"`, `"pl"`) peut aussi être donné dans `rayons/vivant/donnees/genres.json` (sert à écrire « la baudroie », « du goliath »).

### La photo

```json
"photo": {
  "fichier": "abysses/images/baudroie.jpg",
  "auteur": "Nom tel qu'il est sur Commons",
  "licence": "CC BY-SA 4.0",
  "url": "https://commons.wikimedia.org/wiki/File:….jpg"
}
```

`fichier` est le chemin **depuis `rayons/vivant/`** (par exemple `insectes/images/goliath.jpg` ou `commun/images/goliath.jpg`).
Un simple nom de fichier (`"goliath.jpg"`) est cherché dans `rayons/vivant/<planche>/images/` ; un chemin qui commence par `rayons/vivant/` est accepté aussi.
La même ligne de crédit doit aussi être dans le `images/CREDITS.md` du dossier.

### Les feuilles de l'arbre (`branche`)

Définies dans `rayons/vivant/commun/arbre.js` :
`bacteries`, `archees`, `plantes`, `champignons`, `insectes`, `crustaces`, `autres-arthropodes`, `cephalopodes`,
`autres-mollusques`, `annelides`, `cnidaires`, `echinodermes`, `poissons-cartilagineux`, `poissons-osseux`, `mammiferes`,
`oiseaux-reptiles`, `amphibiens`, `autres-eucaryotes`.

## Le fichier produit `especes.json`

Même objets, triés par planche puis par nom, avec en plus :
`planche`, `branche` (toujours remplis), `origine` (le fichier d'où vient l'espèce),
et `photo.fichier` toujours donné depuis `rayons/vivant/`.
Les pages ne lisent que ce fichier.
