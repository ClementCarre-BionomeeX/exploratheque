# Questions du rayon « Les robots »

## ⚙️ Planche « Faire bouger » et 🛠️ « À fabriquer » (agent MOTEURS)

### État au 12/12
- **Livres faits (publiés, sans `bientot`) :** les 10 — electroaimant, moteur, vitesse-sens, actionneurs, engrenages, securite, fabriquer-led, fabriquer-electroaimant, moteur-simple, aller-plus-loin.
- **Fichiers :** `moteurs/faits.js` (≈ 95 faits, citations exactes + révisions), `moteurs/calculs.js`, `moteurs/dessins.js`, `moteurs/donnees/{telecharger.py, images.py, SOURCES.md, brut/}` (37 textes Wikipédia), `moteurs/images/` (16 photos Commons ≤ 640 px, `CREDITS.md`, `credits.js`).
- **Tests :** `tests/robots-moteurs.cjs` (chaque page, chaque Montre-moi, boutons de l'appli, 3 tailles, débordement, gestes) et `tests/robots-moteurs-check.mjs` (faits, photos, calculs, nombres des livres).

### Décisions prises (à revoir si besoin)
- M1. Le module partagé `circuits/symboles.js` n'était pas sur main pendant l'écriture : symboles simples dessinés dans `moteurs/dessins.js` (pile, moteur). Il est arrivé avec la fusion du 12/12 : bascule possible plus tard, rien ne presse.
- M2. Les graphiques réutilisent `graphe` et `pari` de `science/modeles/dessins.js` (mêmes règles de lecture, pas de copie).
- M3. Modèles jouets, annoncés comme tels dans les livres : trombones = 0,05 × tours × piles (× 0,1 sans clou), plafond 12 ; moteur = 2 000 tr/min par volt ; rotor à une bobine (force ∝ courant × sin). Les règles (N × I, saturation, vitesse ∝ tension) sont sourcées.
- M4. LED « à seuil » : rouge 2,0 V et bleue 3,0 V, choisies dans les fourchettes sourcées (1,63-2,03 et 2,48-3,7 V) ; vérifié par le test.
- M5. Servo : course de 90° comme dans la source (1,0 ms → 0°, 2,0 ms → 90°) ; le texte dit que beaucoup vont jusqu'à 180°.
- M6. Sturgeon : 1824 (article Electromagnet) ; l'article Electric bell dit 1823. On garde 1824.
- M7. « Loin des stimulateurs cardiaques » : conseil de prudence demandé par le brief, sans source chiffrée (l'article Neodymium magnet ne le cite pas).
- M8. Pas de photo de pelleteuse (résultats Commons douteux) : vérin dessiné en schéma + photo d'un petit vérin.
- M9. Pour aller plus loin renvoie au rayon (`./#robots`) pour « Le cerveau du robot » tant que ces livres sont `bientot` ; à remplacer par un lien direct.
- M10. Imprimante : la Ender-3 S1 de la maison est nommée sans caractéristiques chiffrées (aucune source Wikipédia propre).


## ⚡ Planche « L'électricité » (agent CIRCUITS)

### État au 12/12
- **Livres faits (tous publiés, `bientot` enlevé) :** electricite, circuit, tension-courant, composants, lire-schema, labo-circuits.
- **Moteur :** `circuits/symboles.js` (module partagé, API en tête de fichier : `symbole`, `svgSymbole`, `dessin`, `NOMS`), `circuits/solveur.js` (vraie analyse nodale modifiée + diodes à seuil itérées), `circuits/pieces.js` (réglages du modèle), `circuits/bac.js` (grille, courant animé, multimètre V/A, vue dessin/schéma, électrons), `circuits/plans.js` (circuits tout prêts).
- **Sources :** 31 textes Wikipédia avec révision dans `circuits/donnees/brut/` (+ un extrait de wikitexte : le tableau des couleurs de LED), `donnees/SOURCES.md`, 61 faits cités dans `faits.js` ; 10 photos Commons ≤ 640 px (`circuits/images/CREDITS.md`). Téléchargements espacés de 6 s et réessayés sur « 429 too many requests ».
- **Tests :** `tests/robots-circuits.cjs` (toutes les pages et Montre-moi aux 3 tailles + gestes de chaque livre) et `tests/robots-circuits-check.mjs` (877 vérifications : faits, photos, calculateur contre la main, réglages dans les fourchettes, chaque nombre des textes).

### Questions et choix appliqués (à revoir)
- **C1 — 220 V ou 230 V ?** Le brief dit 220 V ; la valeur sourcée est 230 V (norme européenne depuis 1990). *Choix appliqué :* 230 V partout, avec la source.
- **C2 — LED qui grille :** aucune source simple pour « le » courant qui grille une LED. *Choix appliqué :* règle du jeu dite comme telle (au-delà de 50 mA), le courant habituel (20 mA) est sourcé.
- **C3 — lampe, moteur, photorésistance, résistance interne des piles :** valeurs choisies (15 Ω, 10 Ω, 1 kΩ–100 kΩ, 0,2 / 0,6 / 1,5 Ω), présentées comme « réglages du modèle » dans les encadrés 🧩.
- **C4 — seuil de la diode simple (0,7 V) :** pas trouvé dans notre extrait Wikipédia ; utilisé seulement dans le calcul, jamais écrit dans les textes.
- **C5 — inverseur sur la grille :** posé sur un point (la patte commune), ses deux sorties vont aux deux voisins (gauche/droite ou haut/bas). Permet le va-et-vient sur la grille.
- **C6 — « Le schéma d'un robot » (lire-schema) :** le petit robot photorésistance + moteur ne marche pas pour de vrai (trop peu de courant) ; *choix :* le dire franchement et en faire une leçon (il faut un cerveau entre capteur et moteur), plutôt que tricher dans le calcul.
- **C7 — photo de pile ronde :** les photos Commons trouvées montrent des marques ; laissée de côté (dessin à la place).
- **C8 — liens vers la planche 🛠️ À fabriquer (agent MOTEURS) :** cités par leur nom, sans lien direct tant que ces livres sont `bientot`.
