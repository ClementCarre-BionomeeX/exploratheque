# Questions — rayons Probabilités (dés), Cartes et Atomes

Chaque question a reçu un choix, déjà appliqué. À valider ou à changer.

**Q1 — Fallait-il réécrire `specs/ateliers/des.feature`, `cartes.feature` et `chimie.feature` ?**
Choix appliqué : non. Elles passent telles quelles (28 scénarios) ; les nouvelles features les complètent sans les répéter
(l'atelier à blocs des dés dans `probabilites/09`, l'atelier de chimie dans `atomes/09`).

**Q2 — Comment décrire ce qui dépend du hasard (simulations, duel, quiz, gros lot) ?**
Choix appliqué : on vérifie ce qui est sûr (nombre d'essais, verrous, phrases, scores cohérents) et, pour les fréquences,
une fourchette large autour de la valeur calculée (assez large pour ne presque jamais échouer par malchance).
Quand il faut une situation précise (une manche du duel, la fin d'une partie), le scénario la pose par l'appli du livre
et le dit en clair (« une manche du duel où ma carte est… ») ; le geste qui suit est un vrai toucher.

**Q3 — Quiz « Qui suis-je ? » et « Devine la carte » : l'étape sait quelle est la bonne réponse.**
Choix appliqué : l'étape lit la réponse dans l'appli (« je choisis le bon élément du quiz ») puis touche vraiment la carte.
C'est écrit dans l'en-tête de la feature.

**Q4 — Défaut trouvé : scénario qui décrit le défaut, ou scénario qui décrit ce qu'il faudrait ?**
Choix appliqué : le scénario décrit ce que le site fait aujourd'hui, porte `@bug` et un commentaire, et le défaut est dans
CONSTATS.md. Quand le défaut sera corrigé, le scénario échouera : il faudra alors changer la phrase attendue et retirer `@bug`.

**Q5 — Jusqu'où décrire l'Atelier de chimie ?**
Choix appliqué : l'accueil, les cinq onglets et leurs visites guidées, en plus du Lego d'atomes déjà décrit.
Le constructeur de molécules, les formes 3D, les jeux et le cours (une appli de 400 Ko) demandent leur propre série de specs.

**Q6 — Les 118 fiches d'éléments : combien en décrire ?**
Choix appliqué : cinq éléments choisis pour leurs cas différents (mercure, fer, sodium, hélium, oganesson). Décrire les 118
reviendrait à recopier les données ; un plan de scénario sur plus d'éléments reste possible si on veut surveiller les données.

**Q7 — Une étape d'un autre agent avait le même texte que la mienne (« mon hypothèse est verrouillée sur « … » »).**
Choix appliqué : j'ai renommé la mienne (« mon hypothèse reste verrouillée sur « … », sans rien de modifiable ») plutôt que
de toucher au fichier de l'autre. À terme, une seule étape commune dans `commun-hypothese.mjs` serait plus simple.

**Q8 — Les valeurs de données (1 538 °C pour le fer, 2006 pour l'oganesson…) sont citées dans les scénarios.**
Choix appliqué : oui, quelques-unes, parce qu'elles rendent le scénario lisible. Si les sources changent une valeur,
le scénario concerné devra suivre.

## Mise à jour après la revue du 21/12/2026

- **`@bug` : une seule règle pour tout le dépôt**, écrite dans `specs/LISEZMOI.md`. Tout scénario dont un « Alors » attend un
  défaut noté dans un `CONSTATS.md` porte `@bug` et le commentaire `# CONSTATS <dossier> n° X` ; la ligne fautive est isolée
  dans un petit scénario. Les choix notés plus haut sur ce sujet sont remplacés par cette règle.
- **Vocabulaire commun** : ouvrir un livre, tourner les pages, lire la page de gauche, l'appli et la bulle, toucher un bouton,
  « Mon hypothèse » se disent d'une seule façon dans tous les rayons (`tests/specs-etapes/commun-livre.mjs` et
  `commun-hypothese.mjs`, tableau dans `specs/LISEZMOI.md`). Les phrases propres à cette tranche citées plus haut ont été réécrites.
- Les nombres de scénarios écrits dans `COUVERTURE.md` datent d'avant cette revue : les scénarios `@bug` isolés en ajoutent quelques-uns.
