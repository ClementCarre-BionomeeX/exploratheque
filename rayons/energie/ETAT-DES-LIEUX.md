<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# État des lieux : l'énergie dans L'Exploratheque (relevé du 21/12, branche main e56b7a2)

## Résumé (10 lignes)
1. Aucun livre n'explique l'énergie : le mot sert partout (lampes, pile, nourriture, photons) sans être défini.
2. Robots/électricité : « la lampe prend de l'énergie, pas les électrons » (circuit, tension-courant) — mais ni joule ni watt nulle part.
3. Robots : volts et ampères expliqués ; la puissance (W = V × A) et la chaleur d'un court-circuit (securite) ne sont pas reliées à l'énergie.
4. Atomes/lumière : l'énergie d'un photon en électronvolts (lumiere-couleurs p. « photons ») — unité jamais reliée au joule.
5. Atomes/atome (branche couches-suite, pas encore sur main) : énergies d'ionisation en kJ/mol — « kJ » et « mol » non expliqués.
6. Atomes/materiaux-anciens : Lavoisier, Davy, « la chaleur n'est pas une matière » — la conservation n'est pas nommée (1er principe).
7. Vivant : énergie de la nourriture (espece), chaîne Soleil → algues → plancton (neige-marine), vie sans Soleil (sources-chaudes), réaction exothermique (bombardier) — aucune calorie, aucun rendement.
8. Science : thermostat (sentir-decider-agir : la chaleur fuit vers dehors) — la chaleur qui va du chaud au froid n'est jamais expliquée (2e principe, entropie absents).
9. Trous : joule, watt, kWh, calorie, eV ↔ J, kJ/mol, conservation, rendement, chaleur chaud → froid, entropie, moteur thermique, zéro absolu.
10. Le rayon ⚡ L'énergie comble ces trous et renvoie vers chacune de ces pages (liens dans les livres, prérequis dans rayons/parcours/prerequis.js).

## Par rayon : ce qui parle déjà d'énergie

### Atomes
- `atomes/lumiere-couleurs` — chapitre « photons » : chaque couleur porte une énergie, en électronvolts (graphique énergie d'un photon) ; l'UV arrache des électrons ; la lumière rouge suffit à la photosynthèse.
- `atomes/materiaux-anciens` — Lavoisier (la masse se conserve), lumière et chaleur rangées parmi les « éléments », Davy : la chaleur n'est pas une matière ; fours (chaux, verre, poterie) très chauds.
- `atomes/element`, `atomes/tableau` — coloriage « 🔥 chaleur » = conductivité thermique (laisser passer la chaleur), pas d'énergie.
- `atomes/atome` (branche couches-suite) — « effort pour arracher un électron » en kJ/mol (Na, Mg, Al, eau).

### Robots
- `robots/circuit`, `robots/tension-courant` — « les lampes prennent de l'énergie, pas des électrons ».
- `robots/composants` — la pile « source d'énergie ».
- `robots/electricite` — 1,5 V par élément de pile ; `robots/securite` — court-circuit : la pile chauffe (jauge dessinée), tensions jusqu'à 230 V.
- `robots/jonction-pn` — un électron qui « tombe » dans un trou lâche de l'énergie, en lumière (LED).
- `robots/semi-conducteurs`, `robots/dopage` — la chaleur libère des électrons.
- `robots/transistor` — circuits CMOS qui consomment très peu d'énergie ; `robots/roues-pattes` — les pattes dépensent plus d'énergie ; `robots/sentir-decider-agir` — thermostat, la chaleur fuit vers dehors.

### Vivant
- `vivant/espece` — définition-bulle : l'énergie vient de la nourriture, ou de la lumière pour les plantes.
- `vivant/neige-marine` — chaîne alimentaire depuis les algues qui « font la nourriture avec le Soleil » ; économiser son énergie au fond.
- `vivant/sources-chaudes` — des bactéries tirent l'énergie du sulfure d'hydrogène (vie sans Soleil).
- `vivant/bioluminescence` — faire de la lumière coûte un petit pourcentage de l'énergie de l'animal.
- `vivant/bombardier` — réaction exothermique, chaleur, presque 100 °C.
- `vivant/decomposeurs` — la chaleur accélère le recyclage ; `vivant/mycelium` — fabriquer du filament coûte de l'énergie.

### Science
- `science/etre-sur` — la « fusion froide » (énergie nucléaire sans chaleur énorme) ; `science/cause-ou-hasard` — la chaleur, cause cachée (glaces, coups de soleil).

### Autres rayons (labyrinthes, probabilités, cartes, villes, créer)
- Rien sur l'énergie (« puissance » y veut dire « puissance de 2 » ; « énergie » = émotion dans creer/perso-silhouette).

## Les trous : ce qui sert sans être expliqué
- **Le joule** : jamais défini ; aucune échelle des énergies.
- **L'électronvolt** (lumiere-couleurs) : unité donnée sans lien avec le joule (1 eV ≈ 1,6 × 10⁻¹⁹ J).
- **Le kJ/mol** (atome, couches-suite) : ni « kilo-joule » ni « mole » expliqués.
- **Le watt, le kWh** : absents du rayon Robots alors qu'on y parle de volts et d'ampères.
- **La calorie** : absente du Vivant alors que la nourriture « donne de l'énergie ».
- **La conservation** (1er principe), les **chaînes de transformations**, le **rendement** : jamais dits.
- **La chaleur qui va du chaud au froid**, l'**entropie**, le **moteur thermique**, le **zéro absolu** : absents.

## Ce que fait le rayon ⚡ L'énergie
- `energie/c-est-quoi` → renvoie à robots/tension-courant, vivant/espece, atomes/lumiere-couleurs.
- `energie/transformations` (1er principe nommé) → renvoie à atomes/materiaux-anciens (Lavoisier), vivant/neige-marine, vivant/sources-chaudes.
- `energie/joule` → eV (atomes/lumiere-couleurs), kJ/mol (atomes/atome), calories.
- `energie/puissance` → watts = volts × ampères (robots/tension-courant), kWh, kcal.
- `energie/rendement` → LED (robots/jonction-pn), court-circuit qui chauffe (robots/securite).
- `energie/sources` → Soleil, vent, eau, fossiles, nucléaire.
- Planche 🔥 thermodynamique : entropie, qualité de l'énergie, moteur de Carnot, la vie et l'entropie (vivant/decomposeurs, vivant/espece), zéro absolu.
