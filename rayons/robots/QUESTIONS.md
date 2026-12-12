# Questions du rayon « Les robots »

## ⚙️ Planche « Faire bouger » et 🛠️ « À fabriquer » (agent MOTEURS)

### État au 12/12
- **Livres faits (publiés, sans `bientot`) :** les 10 — electroaimant, moteur, vitesse-sens, actionneurs, engrenages, securite, fabriquer-led, fabriquer-electroaimant, moteur-simple, aller-plus-loin.
- **Fichiers :** `moteurs/faits.js` (≈ 95 faits, citations exactes + révisions), `moteurs/calculs.js`, `moteurs/dessins.js`, `moteurs/donnees/{telecharger.py, images.py, SOURCES.md, brut/}` (37 textes Wikipédia), `moteurs/images/` (16 photos Commons ≤ 640 px, `CREDITS.md`, `credits.js`).
- **Tests :** `tests/robots-moteurs.cjs` (chaque page, chaque Montre-moi, boutons de l'appli, 3 tailles, débordement, gestes) et `tests/robots-moteurs-check.mjs` (faits, photos, calculs, nombres des livres).

### Décisions prises (à revoir si besoin)
- M1. Le module partagé `circuits/symboles.js` n'était pas encore sur main : symboles simples dessinés dans `moteurs/dessins.js` (pile, moteur). À remplacer quand il arrive.
- M2. Les graphiques réutilisent `graphe` et `pari` de `science/modeles/dessins.js` (mêmes règles de lecture, pas de copie).
- M3. Modèles jouets, annoncés comme tels dans les livres : trombones = 0,05 × tours × piles (× 0,1 sans clou), plafond 12 ; moteur = 2 000 tr/min par volt ; rotor à une bobine (force ∝ courant × sin). Les règles (N × I, saturation, vitesse ∝ tension) sont sourcées.
- M4. LED « à seuil » : rouge 2,0 V et bleue 3,0 V, choisies dans les fourchettes sourcées (1,63-2,03 et 2,48-3,7 V) ; vérifié par le test.
- M5. Servo : course de 90° comme dans la source (1,0 ms → 0°, 2,0 ms → 90°) ; le texte dit que beaucoup vont jusqu'à 180°.
- M6. Sturgeon : 1824 (article Electromagnet) ; l'article Electric bell dit 1823. On garde 1824.
- M7. « Loin des stimulateurs cardiaques » : conseil de prudence demandé par le brief, sans source chiffrée (l'article Neodymium magnet ne le cite pas).
- M8. Pas de photo de pelleteuse (résultats Commons douteux) : vérin dessiné en schéma + photo d'un petit vérin.
- M9. Pour aller plus loin renvoie au rayon (`./#robots`) pour « Le cerveau du robot » tant que ces livres sont `bientot` ; à remplacer par un lien direct.
- M10. Imprimante : la Ender-3 S1 de la maison est nommée sans caractéristiques chiffrées (aucune source Wikipédia propre).
