# Photos à côté des noms d'êtres vivants — relevé (10/12/2026)

Demande : « des images partout dès qu'on fait référence à un animal si possible ». Chaque être vivant (animal,
champignon, plante, algue, microbe) **nommé** dans un texte ou une appli a une petite photo libre à côté, avec son
crédit visible ; la photo s'agrandit quand on la touche (`commun/zoom-image.js`).

- Affichage : `commun/vignette.js` (`vignette`, `vignettes`) + styles « Vignettes » dans `commun/style.css`.
- Photos nouvelles : liste `rayons/vivant/vignettes-liste.json` → script `rayons/vivant/telecharger-vignettes.py`
  (Commons, licence libre vérifiée, 600 px max) → `<dossier>/images/vignette-<id>.jpg`, `<dossier>/vignettes.js`,
  section « Vignettes » de `<dossier>/images/CREDITS.md`. Fichiers Commons résolus : `rayons/vivant/vignettes-sources.json`.
- Photos déjà là : celles des espèces (fiches, `especes-*.json`) sont réutilisées telles quelles.
- Identification honnête : la légende dit « genre », « groupe », « une espèce parmi d'autres » quand la photo n'est pas l'espèce exacte.

Hors de ce relevé (autres agents) : livres insectes (`cle-determination`, `scarabee-loupe`, …), `rayons/vivant/insectes/`,
`rayons/vivant/donnees/`, `livres/espece.js`.

Légende : ✅ photo ajoutée (nouvelle) · ♻️ photo déjà présente réutilisée · ➖ pas de photo (raison).

## 🌊 Abysses

| Page | Nom | Photo |
|---|---|---|
| descente « Chacun son étage » | poissons-lanternes, baudroie | ♻️ |
| descente « Les plongeurs… » | cachalot, baleine à bec de Cuvier, calmar géant | ♻️ |
| descente « Jusqu'au fond » | poisson-limace des Mariannes | ♻️ |
| descente « Jusqu'au fond » | amphipode remonté de 10 900 m | ✅ *Hirondellea gigas* (la source ne dit pas l'espèce : légende honnête) |
| descente, appli (cartes) | toutes les espèces de la colonne | ♻️ (déjà) |
| couleurs-abysses | calmar vampire, poisson-dragon | ♻️ (déjà dans le texte) |
| couleurs-abysses | « poisson rouge », « poisson bleu » | ➖ poissons imaginaires du labo (pas une espèce) |
| bioluminescence « Trois animaux sur quatre » | méduses | ♻️ méduse *Atolla* |
| bioluminescence « La chimie… » | baudroie (bactéries du leurre) | ♻️ ; bactéries lumineuses ➖ (pas de photo cherchée : microbes non nommés) |
| bioluminescence jeux | baudroie, poissons-lanternes, méduse *Atolla* | ♻️ (déjà) |
| neige-marine « 100 g en surface » | algues de surface | ✅ diatomées (au microscope) |
| neige-marine « Qui mange la neige ? » | algues, petit plancton, poissons-lanternes, calmar vampire, isopode géant | ✅ diatomées, ✅ copépodes (groupe), ♻️ les 3 autres |
| neige-marine, appli | espèces de chaque étage | ♻️ (déjà) |
| sources-chaudes « Promène le thermomètre » | ver de Pompéi, ver géant, escargot à pied écailleux | ♻️ |
| sources-chaudes « Des animaux étonnants » | ver de Pompéi, crabe yéti (+ ver géant, escargot déjà là) | ♻️ |
| sources-chaudes | bactéries de la chimiosynthèse | ➖ pas d'espèce nommée |
| chute-de-baleine « Étape 1 » (texte + appli) | myxines, requins dormeurs, petits crustacés | ✅ myxine du Pacifique (*Eptatretus stoutii*), ✅ requin dormeur du Pacifique, ✅ amphipode (*Hirondellea gigas*, « il en existe beaucoup d'espèces ») |
| chute-de-baleine « Étape 2 » | baleine grise, Osedax | ✅ baleine grise, ♻️ Osedax |
| chute-de-baleine « Étape 3 » (texte + appli) | moules, palourdes, patelles, escargots | ✅ moules des grands fonds (*Bathymodiolus childressi*, photo d'une source froide, dit) ; palourdes, patelles, escargots de carcasse ➖ (aucune photo libre d'espèce de carcasse trouvée sans chercher plus loin) |
| chute-de-baleine « Étape 4 » | « animaux qui filtrent l'eau » | ➖ pas d'espèce nommée |
| fabrique-abysses « Les vrais animaux » | calmar vampire, baudroie, poisson-dragon | ♻️ |

## 🍄 Champignons

| Page | Nom | Photo |
|---|---|---|
| mycelium « Les arbres se parlent-ils ? » | bouleau, douglas | ✅ (bouleau : genre *Betula*) |
| mycelium « Ta forêt à toi » | taupe | ✅ taupe d'Europe |
| mycelium « Le champignon n'est que le fruit » | pommier (comparaison) | ➖ simple comparaison |
| mycelium « Le plus grand être vivant ? » | armillaire | ♻️ (appli) |
| sporee « Une usine à spores », « Fais ta sporée » | champignon de Paris | ✅ |
| sporee | ganoderme, vesse-de-loup géante | ♻️ (appli) |
| sporee « Qu'observer ? » | amanite phalloïde | ♻️ (livre « On ne goûte jamais ») — pas répétée ici |
| ni-plante-ni-animal « Trois grandes différences » | insectes (élytre du scarabée), crustacés | ✅ hanneton, ✅ tourteau |
| ni-plante-ni-animal | marasme des Oréades | ♻️ (appli) |
| decomposeurs « Les recycleurs » | vers de terre, cloportes | ✅ (une espèce parmi d'autres) |
| decomposeurs « Combien de temps… » | cyprès chauve | ✅ |
| decomposeurs « Plus chaud, plus vite » | chêne, hêtre de Windsor | ✅ genre *Quercus*, genre *Fagus* (espèces non dites) |
| decomposeurs « Le bois mort… » | scarabées du bois mort | ✅ lucane cerf-volant ; armillaire ♻️ |
| decomposeurs « Le bois, un repas difficile » | « pourriture blanche » | ➖ groupe de champignons, pas une espèce |
| ronds-sorcieres « Un cercle… » | marasme des Oréades | ♻️ (appli) |
| ronds-sorcieres « Pourquoi un anneau… » | *Catathelasma imperiale* | ✅ |
| ronds-sorcieres « Des ronds géants… » | lapins | ✅ lapin de garenne |
| ronds-sorcieres « Des ronds géants… » | champignon du rond de Belfort | ➖ espèce non tranchée (voir QUESTIONS, Champignons) |
| champignons-zombies « Un champignon qui guide… » | fourmis charpentières | ✅ genre *Camponotus* ; Ophiocordyceps ♻️ (appli) |
| champignons-zombies « Un équilibre naturel » | ver à soie, pucerons, thrips, termites | ✅ (groupes) ; *Beauveria* ♻️ (appli) |
| securite-champignons « Pourquoi on ne la reconnaît pas… » | oronge, volvaire, agarics, vesse-de-loup (sosies) | ✅ avec « pas pour reconnaître » ; amanite phalloïde ♻️ (appli) |

## 🌳 Tout le vivant (livres communs)

| Page | Nom | Photo |
|---|---|---|
| arbre-du-vivant (7 pages) | goliath, baudroie, amanite tue-mouches, chêne, bactérie, scarabée hercule, humain, requin lutin, calmar géant, isopode | ♻️ (photos des fiches) |
| arbre-du-vivant « Les trois grandes branches » | archées | ✅ *Halobacterium salinarum* au microscope |
| duel-especes « Astuces » | séquoia, baleine bleue, armillaire, poisson-limace | ♻️ |
| zoom-tailles, appli + pages | repère « une spore d'amanite » | ✅ spores d'amanite tue-mouches au microscope |
| zoom-tailles | repères globule rouge, cheveu | ➖ pas des êtres vivants entiers |
| fiches-especes, qui-suis-je, duel (cartes) | toutes les espèces | ♻️ (déjà) |

## Autres rayons

| Page | Nom | Photo |
|---|---|---|
| labyrinthes/course « À l'aveugle » | « une vraie souris dans un vrai labyrinthe » | ✅ souris domestique |
| labyrinthes/backtracker « Le fil d'Ariane » | Minotaure | ✅ vase grec (Louvre), légendé « œuvre d'art, pas une photo : monstre de légende » |
| labyrinthes (main sur le mur, Trémaux, mode souris…) | « souris » | ➖ c'est le joueur qui avance à l'aveugle, pas un animal |
| labyrinthes « serpent », villes « papillon », « à vol d'oiseau » | — | ➖ noms de formes ou expressions |
| atomes, élément 12 (magnésium) « Le savais-tu ? » | vaches | ✅ |
| atomes, élément 20 (calcium) « Le savais-tu ? » | coraux | ✅ |
| atomes, élément 15 (phosphore) « Où le trouver » | oiseaux et chauves-souris (fientes) | ✅ chauve-souris (une espèce parmi d'autres) ; oiseaux ➖ (une photo suffit) |
| atomes, éléments 35 et 53 (brome, iode) | algues | ✅ laminaires (une famille parmi d'autres) |
| gros-livres/atelier-chimie | fourmis, vache, levure… | ➖ appli copiée depuis son propre dépôt : à faire là-bas (voir QUESTIONS) |
