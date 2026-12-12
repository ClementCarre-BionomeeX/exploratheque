# Sources de la planche « 📜 Mythes, légendes et genres » (rayon Créer et raconter)

Fichiers de `brut/` téléchargés le **2026-12-12** avec l'API de Wikipédia
(`action=query&prop=revisions&rvprop=ids|timestamp|content`) : chaque fichier garde le wikitexte complet de la
révision citée. `../faits.js` recopie mot pour mot chaque phrase utilisée ; `tests/creer-histoire-check.mjs`
vérifie que la phrase est bien dans le fichier et que le numéro de révision est le bon.

| Fichier de `brut/` | Source (révision) | Faits tirés (clés de faits.js) |
|---|---|---|
| `wikipedia-fr-Conte.json` | Wikipédia, « Conte », révision 241534696 | conteDef, conteMerveilleux |
| `wikipedia-fr-Fable.json` | Wikipédia, « Fable », révision 237158096 | fableDef, fableMorale |
| `wikipedia-fr-Mythe.json` | Wikipédia, « Mythe », révision 240916089 | mytheDef, mytheDistingue, mytheOrigine, mytheSaisons |
| `wikipedia-fr-Légende.json` | Wikipédia, « Légende », révision 239854790 | legendeMot, legendeOral, legendeImagination |
| `wikipedia-fr-Épopée.json` | Wikipédia, « Épopée », révision 242181629 | epopeeDef |
| `wikipedia-fr-Odyssée.json` | Wikipédia, « Odyssée », révision 241695078 | odyssee, odysseeHomere |
| `wikipedia-fr-Le_Corbeau_et_le_Renard.json` | Wikipédia, « Le Corbeau et le Renard », révision 239944654 | corbeauSources, corbeauMorale |
| `wikipedia-fr-Ésope.json` | Wikipédia, « Ésope », révision 242182019 | esope, esopeSiecle, esopeInconnu |
| `wikipedia-fr-Le_Roman_de_Renart.json` | Wikipédia, « Roman de Renart », révision 242196934 | renart, renart1174, renartTours |
| `wikipedia-fr-Prométhée.json` | Wikipédia, « Prométhée », révision 239772485 | promethee |
| `wikipedia-fr-Pandore.json` | Wikipédia, « Pandore », révision 241892103 | pandoreJarre, pandoreBoite, pandoreCuriosite |
| `wikipedia-fr-Arachné.json` | Wikipédia, « Arachné », révision 241198544 | arachne |
| `wikipedia-fr-Cheval_de_Troie.json` | Wikipédia, « Cheval de Troie », révision 241742472 | troie, troieUlysse, troieRuse |
| `wikipedia-fr-Thor.json` | Wikipédia, « Thor », révision 241817541 | thor, thorMarteau |
| `wikipedia-fr-Anansi.json` | Wikipédia, « Anansi », révision 240454632 | anansi, anansiCaraibes |
| `wikipedia-fr-Minotaure.json` | Wikipédia, « Minotaure », révision 241923553 | labyrinthe, ariane, theseeVolontaire, arianeFille |
| `wikipedia-fr-Tarasque.json` | Wikipédia, « Tarasque », révision 241577275 | tarasque, tarasqueMarthe, tarasqueUnesco |
| `wikipedia-fr-Grande_Ourse.json` | Wikipédia, « Grande Ourse », révision 241999589 | ourseVieille, ourseCallisto |
| `wikipedia-fr-Téléphone_arabe.json` | Wikipédia, « Téléphone arabe », révision 241061190 | telephone |
| `wikipedia-fr-Monomythe.json` | Wikipédia, « Monomythe », révision 230040839 | monomythe, campbellResume, starWars, monomytheCritique, monomytheEcriture |
| `wikipedia-fr-Joseph_Campbell.json` | Wikipédia, « Joseph Campbell », révision 241396549 | campbell1949 |
| `wikipedia-en-Christopher_Vogler.json` | Wikipédia (anglais), « Christopher Vogler », révision 1372824900 | voglerRoiLion |
| `wikipedia-en-The_Writers_Journey.json` | Wikipédia (anglais), « The Writer's Journey: Mythic Structure for Writers », révision 1384392066 | voglerMemo, voglerDouze, voglerHuit, voglerArchetypes, voglerEtapes |
| `wikipedia-en-Heros_journey.json` | Wikipédia (anglais), « Hero's journey », révision 1388573368 | voglerHollywood |
| `wikipedia-en-Trickster.json` | Wikipédia (anglais), « Trickster », révision 1381061634 | trickster, tricksterAnansi |
| `wikipedia-fr-Morphologie_du_conte.json` | Wikipédia, « Morphologie du conte », révision 237716553 | propp1928, proppCent, propp31, proppOrdre, proppFonction, proppSept, proppListe, proppMefait |
| `wikipedia-fr-Classification_Aarne-Thompson-Uther.json` | Wikipédia, « Classification Aarne-Thompson-Uther », révision 239559163 | atu, atuVariantes, atu1910 |
| `wikipedia-fr-Cendrillon.json` | Wikipédia, « Cendrillon », révision 241471329 | cendrillon510, cendrillonVersions, cendrillonMonde, yexian, yexianPied, rhodopis |
| `wikipedia-en-The_Seven_Basic_Plots.json` | Wikipédia (anglais), « The Seven Basic Plots », révision 1384392653 | booker, booker34, bookerMonstre, bookerRichesse, bookerQuete, bookerVoyage, bookerComedie, bookerTragedie, bookerRenaissance, bookerAutres, bookerPolti, bookerExemples, bookerCendrillon, bookerOdyssee |
| `wikipedia-fr-Fantastique.json` | Wikipédia, « Fantastique », révision 240886318 | fantastiqueDef, todorov |
| `wikipedia-fr-Merveilleux.json` | Wikipédia, « Merveilleux », révision 242091115 | merveilleuxAccepte, merveilleuxArbres |
| `wikipedia-fr-Fantasy.json` | Wikipédia, « Fantasy », révision 241899092 | fantasy |
| `wikipedia-fr-Science-fiction.json` | Wikipédia, « Science-fiction », révision 242066232 | sf |
| `wikipedia-fr-Roman_policier.json` | Wikipédia, « Roman policier », révision 242058866 | policier, policierPoe |

## Raconté avec nos mots, ou inventé

Les exemples (Cendrillon, Le Corbeau et le Renard, Prométhée, la Tarasque, l'Odyssée, Thésée, Pandore, Arachné, le cheval de Troie, Anansi, Callisto) sont des récits du **domaine public** racontés simplement avec nos mots, sans les détails violents (règle « pas d'exemples morbides »). Seule la morale du Corbeau et le Renard est citée (La Fontaine, domaine public).
L'histoire de Plume, les cartes de Propp (phrases), les chaînes du jeu du téléphone, les scènes « merveilleux / fantastique », le mélangeur de genres et les questions « pourquoi » sont **inventés** pour le livre (texte sous CC BY-SA 4.0).
Les « leçons possibles » sont présentées comme des interprétations, jamais comme des faits.
