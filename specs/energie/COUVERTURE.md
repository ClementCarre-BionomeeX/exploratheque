# Couverture — rayon « L'énergie » (12 livres)

Pour lancer cette tranche :
`cd tests && SPECS='../specs/energie/**/*.feature' RAPPORT=/tmp/rapport-specs-energie.json npx cucumber-js`

Steps : `tests/specs-etapes/energie-livres.mjs` (navigateur) et `tests/specs-etapes/energie-moteur.mjs` (sans
navigateur), en plus des steps communs (`commun-livre`, `commun-hypothese`, `commun-composants`, `commun-site`).
Les défauts trouvés sont dans `CONSTATS.md` (10 numérotés, tous corrigés le 22 décembre 2026), les choix dans `QUESTIONS.md`.

## Ce qui existait déjà, hors Gherkin

| Fichier | Ce qu'il vérifie |
|---|---|
| `tests/energie-check.mjs` | sans navigateur : les faits sourcés (citations, révisions Wikipédia), la physique (unités, conservation, Carnot, combinaisons, temps de retour), les valeurs des livres recalculées, les nombres écrits en dur dans les textes |
| `tests/energie.cjs` | navigateur : chaque page des douze livres s'ouvre sans erreur, hypothèses jouées par l'API, rien ne dépasse de l'écran |

Les specs ne refont pas la vérification des sources (citations, licences) : elle reste dans `energie-check.mjs`.

## Livre par livre

Toutes les pages de tous les livres ont au moins un scénario. « Hypothèse ✔✘ » : le parcours est joué une fois avec la
bonne réponse et une fois avec une mauvaise (comparaison et règle rappelée lues mot à mot).

### Planche ⚡ L'énergie

| Livre | Feature | Ce qui est couvert |
|---|---|---|
| (le rayon entier) | `00-rayon-et-parcours.feature` | douze livres sur deux planches, nombre de pages et d'hypothèses par livre, les sept formes d'énergie, les renvois ; les deux parcours (« ⚡ Comprendre l'énergie », « 🔥 Les lois de la chaleur ») : étages, prérequis et leurs raisons, livre conseillé, fin de parcours ; « 🧭 Et maintenant ? » à la dernière page (navigateur) |
| (les calculs) | `00-calculs.feature` | sans navigateur : joule, kcal, kWh, eV, kJ/mol ; puissance ; chaînes de rendements ; rampe avec et sans frottement ; Carnot et kelvins ; combinaisons, 2ⁿ, temps de retour ; boîte d'Ehrenfest et deux blocs avec le hasard à graine ; écriture des énergies (`joules`, `puissanceDix`) ; règle des énergies et règle du froid |
| C'est quoi, l'énergie ? | `01-c-est-quoi.feature` | 7 pages : les quatre scènes, les sept formes à toucher, la balle (grisée puis lâchée), les deux tasses (floutées), le rangement des huit exemples vérifié une seule fois, le Soleil, les renvois. Hypothèse ✔✘. Défaut n° 1 |
| Rien ne se perd, tout se transforme | `02-transformations.feature` | 7 pages : la lampe, la chaîne à remettre en ordre, les convertisseurs (palette, maillons rouges, trois défis, « Montre-moi »), la rampe sans puis avec frottement (total constant), la roue perpétuelle, la rampe libre. Hypothèse ✔✘. Défauts n° 2 et 3 |
| Le joule | `03-joule.feature` | 7 pages : pommes et hauteur (curseurs grisés puis libres), l'escalier (repères, ×10), la barre chocolatée, pile ou barre (jauges), la règle des énergies (17 repères, flou, lecture au toucher), eV et kJ/mol, la récap. Hypothèse ✔✘. Défauts n° 4 et 5 |
| Énergie et puissance | `04-puissance.feature` | 7 pages : le compteur (boutons grisés, trois appareils), les barres des puissances (flou, lecture), le cerveau, l'eau des pâtes (curseur), le kWh (appareil, heures), calories en watts, volts × ampères. Hypothèse ✔✘ |
| Où va l'énergie perdue ? | `05-rendement.feature` | 6 pages : les diagrammes de flèches (flou, lecture de chaque flèche jaune, rouge, verte) pour l'ampoule, la LED, le petit moteur, les muscles, la chaîne à trois maillons, la chaîne du vélo. Hypothèse ✔✘. Défaut n° 6 |
| D'où vient notre énergie ? | `06-sources.feature` | 6 pages : Soleil et humanité, le mélange du monde (barres floutées, lecture avec part du total), le Soleil enfoui, qui fait l'électricité, l'uranium, la récap et « Montre-moi ». Hypothèse ✔✘ |
| La machine à énergie (atelier) | `07-machine.feature`, `07-machine-regles.feature` | le tableau des convertisseurs ; monter une chaîne (maillon rouge, message sous la chaîne, six maillons au plus, « enlever », « Montre-moi ») ; verrou refusé sans chaîne juste ou sans la batterie demandée (bulle) ; l'énergie qui coule (diagramme, bilan, comparaison avec notre chaîne, biscuits en kilocalories, réussite notée, « ↺ Essayer une autre chaîne », rechargement) ; les quatre défis ; l'atelier libre (quatre sources, source gardée, chaîne cassée). Sans navigateur : les onze convertisseurs, la règle d'une chaîne juste, le budget des quatre défis, et la règle des chaînes du livre « Rien ne se perd » |

### Planche 🔥 Les lois de la chaleur

| Livre | Feature | Ce qui est couvert |
|---|---|---|
| Du chaud vers le froid : l'entropie | `08-entropie.feature` | 7 pages : la boîte de 30 billes (bouton grisé, échanges, pause), les deux blocs qui deviennent tièdes, les 16 rangements de 4 billes (flou, tableau), la boîte à 4, 10, 100 billes (retours comptés, moyenne), le temps de retour, les 101 colonnes (flou, lecture), les deux dés et « Montre-moi ». Hypothèse ✔✘. Défaut n° 7 |
| L'énergie de bonne qualité | `09-qualite.feature` | 5 pages : l'échelle de la qualité (et la marche mise en avant), le thé et la baignoire, le moteur à 20 °C (flou, curseurs grisés, roue à l'arrêt puis qui tourne), le bateau, la récap. Hypothèse ✔✘ |
| Le moteur à chaleur de Carnot | `10-moteur-thermique.feature` | 6 pages : le moteur (roue, deux curseurs, le froid ne dépasse jamais le chaud), Celsius et kelvins (flou), la formule de Carnot, chauffer ou refroidir, « Montre-moi un moteur sans écart ». Hypothèse ✔✘. Défaut n° 8 |
| La vie et la flèche du temps | `11-vie-entropie.feature` | 5 pages : le corps (100 W sur un jour), rester rangé, le compost, le film des billes (il passe tout seul, se repasse, finit toutes à gauche, compteur à 0), la récap. Hypothèse ✔✘ |
| Le zéro absolu | `12-zero-absolu.feature` | 5 pages : les billes qui ralentissent (curseur grisé, 5 K, 0 K, 400 K), la règle du froid (5 repères, lecture, flou du record), le record de 2018, le troisième principe, « Montre-moi des atomes presque immobiles ». Hypothèse ✔✘. Défauts n° 8, 9 et 10 |

## Ce qui n'est PAS couvert, et pourquoi

- **Les citations et licences des sources** (`rayons/energie/sources/`, `faits.js`) : déjà vérifiées mot à mot par
  `tests/energie-check.mjs`. Les specs vérifient seulement que les liens « [source] » de quelques pages mènent à une
  révision datée de Wikipédia, et que les repères sortent des faits.
- **Chaque mauvaise réponse de chaque hypothèse** : une seule mauvaise réponse par hypothèse est jouée (avec sa raison
  et son retour). Les autres cartes suivent le même chemin du composant commun, décrit dans `specs/commun`.
- **Le dessin lui-même** (couleurs, tailles des flèches, positions des billes) : on vérifie ce qui se lit (textes,
  valeurs, zone de lecture, flou, grisé) et ce qui bouge (roue, billes, compteurs), pas les pixels.
- **Le glossaire des mots soulignés** (rendement, entropie, micro-état…) : composant commun, hors de cette tranche.
- **La mise en page sur petit écran** : déjà surveillée par `tests/energie.cjs` (rien ne dépasse).
- **Le carnet « 📒 Tes hypothèses » et le composant « 🔬 Mon hypothèse » en général** : décrits dans `specs/commun` ;
  ici on n'en vérifie que ce que le rayon règle (questions, rappels, repères, tolérances, retours).
