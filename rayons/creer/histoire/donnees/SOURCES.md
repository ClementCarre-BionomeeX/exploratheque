# Sources de la planche « ✍️ Raconter une histoire » (rayon Créer et raconter)

Fichiers de `brut/` téléchargés le **2026-12-12** avec l'API de Wikipédia
(`action=query&prop=revisions&rvprop=ids|timestamp|content`) : chaque fichier garde le wikitexte complet de la
révision citée. `../faits.js` recopie mot pour mot chaque phrase utilisée ; `tests/creer-histoire-check.mjs`
vérifie que la phrase est bien dans le fichier et que le numéro de révision est le bon.

| Fichier de `brut/` | Source (révision) | Ce qu'on en tire |
|---|---|---|
| `wikipedia-fr-Schéma_narratif.json` | Wikipédia, « Schéma narratif », révision 216837973 | les 5 étapes (situation initiale, élément perturbateur, péripéties, élément de résolution, situation finale), imparfait / passé simple, point culminant, analepse |
| `wikipedia-fr-Protagoniste.json` | Wikipédia, « Protagoniste », révision 241509399 | le mot (grec : « acteur principal »), l'empathie du lecteur, l'antihéros |
| `wikipedia-fr-Antagoniste.json` | Wikipédia, « Antagoniste », révision 231506404 | le mot (grec : « face à » + « combat »), l'antagoniste peut être un groupe, une menace ou un obstacle |
| `wikipedia-fr-Schéma_actantiel.json` | Wikipédia, « Schéma actantiel », révision 240865992 | Greimas 1966, la quête d'un objet, adjuvants et opposants (personnages, événements ou objets) |
| `wikipedia-fr-Focalisation_narratologie.json` | Wikipédia, « Focalisation (narratologie) », révision 240658648 | les trois points de vue de Gérard Genette (interne, externe, omniscient) |
| `wikipedia-fr-Narrateur.json` | Wikipédia, « Narrateur », révision 235220633 | le narrateur, récit à la première personne ou narrateur extérieur |
| `wikipedia-fr-Péripétie.json` | Wikipédia, « Péripétie », révision 223076674 | une péripétie : un événement qui change la situation |
| `wikipedia-fr-Élément_déclencheur.json` | Wikipédia, « Élément déclencheur », révision 219717257 | l'élément déclencheur suit la situation initiale et entraîne les péripéties |
| `wikipedia-fr-Deus_ex_machina.json` | Wikipédia, « Deus ex machina », révision 241022929 | « le dieu sorti de la machine », la grue du théâtre grec, la fin qui ne suit pas la logique du récit |
| `wikipedia-en-Show_dont_tell.json` | Wikipédia (anglais), « Show, don't tell », révision 1387452299 | « montrer plutôt que dire » ; la phrase attribuée à Tchekhov (le livre dit qu'on ne sait pas s'il l'a dite ainsi) |

## Inventé pour le livre

Toutes les petites histoires (Plume, Tom, Lila, Grignot, Mamie Jo), les BD d'exemple (`../exemples/*.json`,
fabriquées par `../fabriquer-exemples.mjs` à partir de `../exemples-source.js`), les dessins (personnages, décors)
et les cartes à histoires sont inventés pour ce livre (texte et dessins sous CC BY-SA 4.0, code sous LGPL-3.0-or-later).
Les conseils d'écriture (« un héros pas parfait », « un méchant qui a ses raisons », « lire ses dialogues à voix haute »)
sont présentés comme des idées, jamais comme des faits ni des règles.
