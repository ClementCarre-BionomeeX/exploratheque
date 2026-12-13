# Sources de la planche « La méthode » (rayon Faire de la science)

Fichiers de `brut/` téléchargés le **2026-12-10** avec l'API de Wikipédia
(`action=query&prop=revisions&rvprop=ids|timestamp|content`) : chaque fichier garde le wikitexte complet de la
révision citée. `../faits.js` recopie mot pour mot chaque phrase utilisée ; `tests/science-methode-check.mjs`
vérifie que la phrase est bien dans le fichier, que le numéro de révision est le bon, et que chaque nombre utilisé est dans la phrase.

| Fichier de `brut/` | Source (révision) | Ce qu'on en tire |
|---|---|---|
| `wikipedia-en-Confirmation_bias.json` | Wikipédia (anglais), « Confirmation bias », révision 1385834609 | l'expérience 2-4-6 de Wason (1960), la règle « any ascending sequence », les règles trop précises des participants, l'exemple 11-13-15 / 11-12-19 |
| `wikipedia-fr-Biais_de_confirmation.json` | Wikipédia, « Biais de confirmation », révision 238248356 | la même expérience en français (1960, 2-4-6) |
| `wikipedia-en-Peter_Cathcart_Wason.json` | Wikipédia (anglais), « Peter Cathcart Wason », révision 1386363248 | dates de Peter Wason (1924-2003) |
| `wikipedia-fr-Hans_le_Malin.json` | Wikipédia, « Hans le Malin », révision 238909136 | le cheval Hans, son secret (signaux du questionneur), l'échec quand le questionneur ne connaît pas la réponse, le livre de Pfungst (1907), l'article de 1904, la méthode « en aveugle » |
| `wikipedia-fr-Placebo.json` | Wikipédia, « Placebo », révision 220722708 (téléchargé le 2026-12-13) | le mot vient du latin et veut dire « je plairai » |
| `wikipedia-en-Placebo.json` | Wikipédia (anglais), « Placebo », révision 1388196024 (téléchargé le 2026-12-13) | le placebo courant : un comprimé sans rien d'actif, comme une pilule de sucre (« faux cachet en sucre ») |
| `wikipedia-fr-Bouton_placebo.json` | Wikipédia, « Bouton placebo », révision 241983384 | définition du bouton placebo, boutons de fermeture d'ascenseur |
| `wikipedia-fr-Groupe_témoin.json` | Wikipédia, « Groupe de contrôle », révision 236502295 | définition du groupe témoin |
| `wikipedia-fr-Double_aveugle.json` | Wikipédia, « Étude randomisée en double aveugle », révision 241707069 | lu pour vérifier l'explication du placebo et de l'aveugle (aucune phrase citée) |
| `wikipedia-fr-Ronald_Aylmer_Fisher.json` | Wikipédia, « Ronald Aylmer Fisher », révision 241391041 | *The Design of Experiments* (1935) |
| `wikipedia-en-Randomized_controlled_trial.json` | Wikipédia (anglais), « Randomized controlled trial », révision 1388562406 | le tirage au sort arrive dans les expériences agricoles au début du XXe siècle (Neyman, Fisher) |
| `wikipedia-en-Correlation_does_not_imply_causation.json` | Wikipédia (anglais), « Correlation does not imply causation », révision 1389702175 | la « cause cachée » (troisième variable qui agit sur les deux) |
| `wikipedia-fr-Placebo.json`, `wikipedia-en-Spurious_relationship.json` | Wikipédia, « Placebo » (rév. 220722708) ; Wikipédia (anglais), « Spurious relationship » (rév. 1384851960) | lus pour cadrer les livres, aucune phrase citée |

## Données simulées (pas des mesures)

- **Plantes** (`../jardin.js`) : croissance de base, soleil, taille, eau, hasard, biais du mesureur : nombres **inventés** pour le jeu, et le livre le dit.
- **Ville** (`../correlation.js`) : 52 semaines de températures, glaces et coups de soleil, **inventées** ; **enfants** : 60 pieds et vitesses de lecture **inventés** ; **courbes** tirées au hasard. Les graines sont fixes et choisies pour que le tirage tombe « normalement » (voir `../../QUESTIONS.md`).
- **Image** : voir `../images/CREDITS.md`.
