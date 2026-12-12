# Sources de la planche « 🛠️ Les méthodes des écrivains » (rayon Créer et raconter)

Fichiers de `brut/` téléchargés le **2026-12-12**. Les pages Wikipédia et Wikiquote viennent de l'API
(`action=query&prop=revisions&rvprop=ids|timestamp|content`) : chaque fichier garde le wikitexte complet de la révision citée.
`../faits.js` recopie mot pour mot chaque phrase utilisée ; `tests/creer-methodes-check.mjs` vérifie que la phrase est
dans le fichier, que le numéro de révision est le bon et que chaque nombre écrit dans les livres est dans la phrase.

| Fichier de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `wikiquote-en-George_R._R._Martin.json` | Wikiquote (anglais), « George R. R. Martin », révision 4042026 (entretien audio Geekson, 4 août 2006) | la comparaison des architectes et des jardiniers ; « I am much more a gardener than an architect » |
| `wikipedia-en-The_Philosophy_of_Composition.json` | Wikipédia (anglais), « The Philosophy of Composition », révision 1386532904 | l'essai de Poe (1846) ; décider de la fin avant d'écrire ; on ne sait pas si Poe a vraiment écrit ainsi |
| `poe-philosophy-of-composition.txt` | Edgar Allan Poe, « The Philosophy of Composition » (1846, domaine public), texte de eapoe.org | « at the end, where all works of art should begin » ; le dénouement toujours en vue ; Godwin et *Caleb Williams* écrit « à l'envers » (selon Dickens) |
| `wikipedia-fr-Fusil_de_Tchekhov.json` | Wikipédia, « Fusil de Tchekhov », révision 233516540 | la « loi de conservation des détails » ; les promesses à tenir ; le hareng rouge (fausse piste) |
| `wikipedia-en-Chekhov's_gun.json` | Wikipédia (anglais), « Chekhov's gun », révision 1388242372 | c'était un conseil aux jeunes auteurs de théâtre |
| `wikipedia-en-Plot_twist.json` | Wikipédia (anglais), « Plot twist », révision 1383460630 | définition du coup de théâtre et de la fin surprise |
| `wikipedia-en-A_Farewell_to_Arms.json` | Wikipédia (anglais), « A Farewell to Arms », révision 1390339902 | Hemingway a écrit 39 versions de la fin ; 47 fins dans l'édition de 2012 |
| `wikipedia-en-Writing_process.json` | Wikipédia (anglais), « Writing process », révision 1388199592 | Donald Murray : écrire est un voyage où l'on découvre |
| `wikipedia-fr-Brouillon.json` | Wikipédia, « Brouillon », révision 241221896 | le brouillon = premier jet ; le « gueuloir » de Flaubert (lire à voix haute) |
| `ingermanson-snowflake-extraits.txt` | Randy Ingermanson, « The Snowflake Method For Designing A Novel », advancedfictionwriting.com | courts extraits seulement (page protégée) : architecte de logiciels, fractale du flocon, une phrase de moins de 15 mots, le paragraphe « trois catastrophes et une fin » (« mon goût personnel »), les personnages, la liste des scènes |
| `wikipedia-fr-Oulipo.json` | Wikipédia, « Oulipo », révision 241577560 | fondé en 1960 par Queneau et Le Lionnais ; la contrainte pousse à trouver des idées |
| `wikipedia-fr-Lipogramme.json` | Wikipédia, « Lipogramme », révision 236528552 | définition et origine grecque ; *Les Revenentes* (seule voyelle e) |
| `wikipedia-fr-La_Disparition.json` | Wikipédia, « La Disparition », révision 241499883 | Perec, 1969, près de 300 pages sans la lettre e, la plus utilisée en français |
| `wikipedia-fr-Exercices_de_style.json` | Wikipédia, « Exercices de style », révision 240279117 | Queneau, 1947, 99 fois la même histoire (un bus) |
| `wikipedia-fr-Cadavre_exquis.json` | Wikipédia, « Cadavre exquis », révision 239769051 | jeu des surréalistes vers 1925, la règle, la phrase qui lui a donné son nom, l'exemple de Breton (1937), « avant tout le divertissement » |

## Ce qui n'est pas une source

- Les histoires d'exemple (le dragon bibliothécaire, la tarte disparue, les phrases à réécrire…), les questions « Et si… ? »,
  le dé des surprises, les dés à histoires et le quiz sont **inventés** pour les livres.
- Les dessins sont faits en SVG pour ces livres.
