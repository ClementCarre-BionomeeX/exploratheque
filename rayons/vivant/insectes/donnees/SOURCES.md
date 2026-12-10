# Sources de la planche Insectes (rayon Vivant)

Tous les nombres et faits des 9 livres viennent des fichiers de `brut/`, téléchargés le **2026-12-10** par `telecharger.py`
(textes Wikipédia complets, CC BY-SA 4.0, avec le numéro de révision exact ; pour les articles scientifiques,
seulement la référence et les phrases citées du résumé PubMed, droit de courte citation).

## Comment c'est construit

```
python3 telecharger.py          # (re)télécharge brut/ (Wikipédia, PubMed, extrait de wikitexte)
python3 images.py               # photos Wikimedia Commons → ../images/ (640 px) + ../images/CREDITS.md + photos.json
python3 construire.py           # vérifie chaque fait de faits.json (citation mot pour mot dans brut/, valeur dans la citation),
                                # ajoute l'adresse et le nom court de la source, écrit especes-insectes.json
node ../../../../tests/vivant-insectes-check.mjs   # refait ces vérifications + clé + calculs + chaque nombre des textes
```

- `faits.json` : un fait = `{v, u, src, cite, url, court}` ; `v` est un nombre, un intervalle `[min, max]` ou `null` (fait sans nombre).
  Les livres n'écrivent jamais un nombre à la main : ils lisent `faits.json` (fonctions `n()`, `v()`, `src()` de `insectes.js`).
- `cle.json` : la clé de détermination ; chaque question cite la phrase qui la justifie ; les réponses des bêtes sont `true`/`false`,
  ou `null` quand nos sources ne permettent pas de trancher (le lucane et les « lamelles » : l'appli refuse alors la question).
- `especes-insectes.json` : les espèces que la planche met en avant, au format de `rayons/vivant/commun/SCHEMA-ESPECE.md`,
  écrites par `construire.py` (les faits y citent leur fichier brut : `insectes/donnees/brut/…`).
- `photos.json` : auteur, licence et lien Commons de chaque photo (aussi dans `../images/CREDITS.md`).

## Choix et limites

- Le Carbonifère : la source donne un oxygène au plus haut de **25 à 30 %** (et non 30-35 %) ; le livre l'écrit ainsi et rappelle le débat.
- Le hanneton adulte : aucune longueur dans nos sources, il n'apparaît donc pas dans la comparaison des tailles.
- Lucane : durée de l'œuf et de la vie adulte sans chiffre (« quelques semaines ») → case « ? » sur la frise.
- Coccinelle : durée de la larve **calculée** (cycle de 6 semaines − œuf 4 jours − nymphe 8 jours = 30 jours).
- Voiture : masse à vide de la Renault Clio V la plus légère (1 042 kg), extrait du tableau de l'article (wikitexte).
- Indice de la couche mince : l'eau, « à peu près 4 sur 3 » (Newton, cité par l'article « Refractive index »). La simulation garde
  cet indice pour l'empilement de la cétoine (simplification annoncée « simulation »).
- Les couleurs d'écran viennent des fonctions colorimétriques CIE 1931 approchées (Wyman, Sloan & Shirley 2013), code dans `optique.js`.
- Les simulations (prairie, bousiers automatiques, couche mince, glande) sont annoncées comme telles dans les pages.

## Fichiers de `brut/`

| Fichier | Source | Faits qui l'utilisent |
|---|---|---|
| `pubmed-arndt-2015-bombardier.txt` | PubMed PMID 25931557, https://pubmed.ncbi.nlm.nih.gov/25931557/ — téléchargé le 2026-12-10  | arndtRayonsX |
| `pubmed-brady-2010-chrysina.txt` | PubMed PMID 20302426, https://pubmed.ncbi.nlm.nih.gov/20302426/ — téléchargé le 2026-12-10  | bradyNoir, bradyRare, bradyVoient, bradyCommunication, bradyCamouflage |
| `pubmed-dacke-2013-voie-lactee.txt` | PubMed PMID 23352694, https://pubmed.ncbi.nlm.nih.gov/23352694/ — téléchargé le 2026-12-10  | dackeDroit, dackePlanetarium, dackeIndices, dackePremier, dackeEtoilesAutres |
| `pubmed-dean-1990-bombardier.txt` | PubMed PMID 2349480, https://pubmed.ncbi.nlm.nih.gov/2349480/ — téléchargé le 2026-12-10  | deanPulsations, deanV1 |
| `pubmed-saito-2017-ailes-coccinelle.txt` | PubMed PMID 28507159, https://pubmed.ncbi.nlm.nih.gov/28507159/ — téléchargé le 2026-12-10  | saitoTransparent, saitoPliage, saitoRuban |
| `wikipedia-en-arachnid.txt` | Wikipédia (en), « Arachnid », révision 1390536585 du 2026-12-09T20:37:16Z https://en.wikipedia.org/w/index.php?oldid=1390536585 | sixPattes, clé:pattes8 |
| `wikipedia-en-atmosphere-of-earth.txt` | Wikipédia (en), « Atmosphere of Earth », révision 1390640257 du 2026-12-10T08:41:10Z https://en.wikipedia.org/w/index.php?oldid=1390640257 | oxygeneAujourdhui |
| `wikipedia-en-beetle.txt` | Wikipédia (en), « Beetle », révision 1389991330 du 2026-12-06T22:29:30Z https://en.wikipedia.org/w/index.php?oldid=1389991330 | elytres, especesColeopteres, partArthropodes, partAnimaux, identification, antennesSegments, ailesPliees, mandibulesHorizontales, pronotum, tarses, griffes, stigmates, ailesMuscles, elytresVol, antennesOdeur, coleoHolometabole, especesColeopteresTotal, clé:elytres |
| `wikipedia-en-bombardier-beetle.txt` | Wikipédia (en), « Bombardier beetle », révision 1386180804 du 2026-11-17T03:50:15Z https://en.wikipedia.org/w/index.php?oldid=1386180804 | bombardierTemperature, bombardierCadence, bombardierImpulsions, bombardierJets, bombardierEnzymes, bombardierReservoir, reactionCatalase, reactionPeroxydase, reactionBilan, bombardierBruit, bombardierValves, bombardierCinquieme, bombardierRefroidit, bombardierPression, bombardierEvolution, carabesQuinones, bombardierDirige, benzoquinoneIrritant, quinonesCarapace, valveAbdomen, etapeChaleur |
| `wikipedia-en-carboniferous.txt` | Wikipédia (en), « Carboniferous », révision 1390476101 du 2026-12-09T14:51:24Z https://en.wikipedia.org/w/index.php?oldid=1390476101 | oxygeneCarbonifere, carbonifereDates |
| `wikipedia-en-cetonia-aurata.txt` | Wikipédia (en), « Cetonia aurata », révision 1387266807 du 2026-11-23T05:59:15Z https://en.wikipedia.org/w/index.php?oldid=1387266807 | cetoineLongueur, cetoinePolarisee, cetoineLunettes3D, ecusson, cetoineStructure, cetoineSaison |
| `wikipedia-en-chrysina-gloriosa.txt` | Wikipédia (en), « Chrysina gloriosa », révision 1374830749 du 2026-09-14T09:25:30Z https://en.wikipedia.org/w/index.php?oldid=1374830749 | chrysinaLongueur, chrysinaCristal |
| `wikipedia-en-coccinella-septempunctata.txt` | Wikipédia (en), « Coccinella septempunctata », révision 1387267295 du 2026-11-23T06:02:41Z https://en.wikipedia.org/w/index.php?oldid=1387267295 | coccinelleOeuf, coccinelleNymphe, coccinelleCycle, coccinelleMaturite, coccinelleLongueur |
| `wikipedia-en-coccinellidae.txt` | Wikipédia (en), « Coccinellidae », révision 1388848449 du 2026-11-30T12:55:04Z https://en.wikipedia.org/w/index.php?oldid=1388848449 | especesCoccinelles, clé:bombe |
| `wikipedia-en-desert-locust.txt` | Wikipédia (en), « Desert locust », révision 1390133650 du 2026-12-07T18:46:00Z https://en.wikipedia.org/w/index.php?oldid=1390133650 | criquetOeuf, criquetMues |
| `wikipedia-en-dichotomous-key.txt` | Wikipédia (en), « Single-access key », révision 1378947039 du 2026-10-07T01:46:32Z https://en.wikipedia.org/w/index.php?oldid=1378947039 | cleDichotomique, cleArbre |
| `wikipedia-en-dung-beetle.txt` | Wikipédia (en), « Dung beetle », révision 1387651270 du 2026-11-25T00:13:27Z https://en.wikipedia.org/w/index.php?oldid=1387651270 | bousierVoieLactee, bousierLune, satyrusNuit, khepri, bouseElephant, volBoule |
| `wikipedia-en-ficks-laws-of-diffusion.txt` | Wikipédia (en), « Fick's laws of diffusion », révision 1376065888 du 2026-09-21T21:03:43Z https://en.wikipedia.org/w/index.php?oldid=1376065888 | diffusionCarre |
| `wikipedia-en-flea.txt` | Wikipédia (en), « Flea », révision 1388943051 du 2026-12-01T01:25:06Z https://en.wikipedia.org/w/index.php?oldid=1388943051 | pucesHauteur, pucesLongueur, pucesFois, cercopeRecord |
| `wikipedia-en-fly.txt` | Wikipédia (en), « Fly », révision 1387503231 du 2026-11-24T06:47:01Z https://en.wikipedia.org/w/index.php?oldid=1387503231 | clé:unePaire |
| `wikipedia-en-goliathus.txt` | Wikipédia (en), « Goliathus », révision 1368224257 du 2026-08-07T20:07:21Z https://en.wikipedia.org/w/index.php?oldid=1368224257 | goliathLarve, goliathLarveLongueur, goliathAdulte, goliathAdulteMoitie, goliathAdulteMasse |
| `wikipedia-en-ground-beetle.txt` | Wikipédia (en), « Ground beetle », révision 1381071782 du 2026-10-19T20:48:38Z https://en.wikipedia.org/w/index.php?oldid=1381071782 | especesCarabides |
| `wikipedia-en-hemimetabolism.txt` | Wikipédia (en), « Hemimetabolism », révision 1360321665 du 2026-06-20T18:58:25Z https://en.wikipedia.org/w/index.php?oldid=1360321665 | hemimetabole, pasDeNymphe, larveRessemble |
| `wikipedia-en-hemiptera.txt` | Wikipédia (en), « Hemiptera », révision 1387509047 du 2026-11-24T07:50:26Z https://en.wikipedia.org/w/index.php?oldid=1387509047 | clé:bec |
| `wikipedia-en-hercules-beetle.txt` | Wikipédia (en), « Hercules beetle », révision 1387269100 du 2026-11-23T06:17:11Z https://en.wikipedia.org/w/index.php?oldid=1387269100 | herculeLongueur, herculeCorps |
| `wikipedia-en-holometabolism.txt` | Wikipédia (en), « Holometabolism », révision 1388257009 du 2026-11-27T08:27:49Z https://en.wikipedia.org/w/index.php?oldid=1388257009 | holometabole, nympheImmobile, competition |
| `wikipedia-en-hydrogen-peroxide.txt` | Wikipédia (en), « Hydrogen peroxide », révision 1390054494 du 2026-12-07T06:22:03Z https://en.wikipedia.org/w/index.php?oldid=1390054494 | peroxydeDanger |
| `wikipedia-en-hydroquinone.txt` | Wikipédia (en), « Hydroquinone », révision 1380123896 du 2026-10-13T22:53:51Z https://en.wikipedia.org/w/index.php?oldid=1380123896 | hydroquinoneFormule |
| `wikipedia-en-hymenoptera.txt` | Wikipédia (en), « Hymenoptera », révision 1390063424 du 2026-12-07T07:17:36Z https://en.wikipedia.org/w/index.php?oldid=1390063424 | clé:taille |
| `wikipedia-en-insect-flight.txt` | Wikipédia (en), « Insect flight », révision 1386328780 du 2026-11-17T23:37:35Z https://en.wikipedia.org/w/index.php?oldid=1386328780 | battementsAiles, thoraxOscille |
| `wikipedia-en-insect.txt` | Wikipédia (en), « Insect », révision 1386579024 du 2026-11-19T06:55:25Z https://en.wikipedia.org/w/index.php?oldid=1386579024 | especesInsectes, yeuxComposes, clé:pattes6 |
| `wikipedia-en-lepidoptera.txt` | Wikipédia (en), « Lepidoptera », révision 1390048075 du 2026-12-07T05:48:23Z https://en.wikipedia.org/w/index.php?oldid=1390048075 | clé:ecailles |
| `wikipedia-en-longhorn-beetle.txt` | Wikipédia (en), « Longhorn beetle », révision 1382971237 du 2026-10-31T08:08:03Z https://en.wikipedia.org/w/index.php?oldid=1382971237 | especesCerambycides, clé:antennesLongues |
| `wikipedia-en-lucanidae.txt` | Wikipédia (en), « Stag beetle », révision 1365839587 du 2026-07-24T19:01:23Z https://en.wikipedia.org/w/index.php?oldid=1365839587 | especesLucanides, mandibulesCerf, clé:mandibules |
| `wikipedia-en-lucanus-cervus.txt` | Wikipédia (en), « Lucanus cervus », révision 1388768111 du 2026-11-30T00:44:06Z https://en.wikipedia.org/w/index.php?oldid=1388768111 | lucaneLarve, lucaneNymphe, lucaneAdulte, lucaneMale |
| `wikipedia-en-mark-and-recapture.txt` | Wikipédia (en), « Mark and recapture », révision 1347469800 du 2026-04-06T22:29:47Z https://en.wikipedia.org/w/index.php?oldid=1347469800 | petersen1896, tortues, populationFermee, memeChance, marquageSansMal, petersenBiais, chapman, chapmanTortues |
| `wikipedia-en-meganeura.txt` | Wikipédia (en), « Meganeura », révision 1387292517 du 2026-11-23T08:42:10Z https://en.wikipedia.org/w/index.php?oldid=1387292517 | meganeuraEnvergure, meganeuraAile, oxygeneDebat, meganeuraPerche, meganeuraAge |
| `wikipedia-en-melolontha-melolontha.txt` | Wikipédia (en), « Cockchafer », révision 1387345444 du 2026-11-23T14:44:06Z https://en.wikipedia.org/w/index.php?oldid=1387345444 | lamellesHanneton, hannetonLarve, hannetonAdulte, hannetonOeuf, hannetonNymphe, hannetonLarveTaille |
| `wikipedia-en-milky-way.txt` | Wikipédia (en), « Milky Way », révision 1388620181 du 2026-11-29T02:05:39Z https://en.wikipedia.org/w/index.php?oldid=1388620181 | voieLactee, voieBande |
| `wikipedia-en-myriapoda.txt` | Wikipédia (en), « Myriapoda », révision 1390368123 du 2026-12-09T02:48:23Z https://en.wikipedia.org/w/index.php?oldid=1390368123 | myriapodes |
| `wikipedia-en-odonata.txt` | Wikipédia (en), « Odonata », révision 1390479740 du 2026-12-09T15:09:59Z https://en.wikipedia.org/w/index.php?oldid=1390479740 | odonates |
| `wikipedia-en-onthophagus-taurus.txt` | Wikipédia (en), « Onthophagus taurus », révision 1372115886 du 2026-08-30T11:35:43Z https://en.wikipedia.org/w/index.php?oldid=1372115886 | forceBousier, combatTunnels |
| `wikipedia-en-orthoptera.txt` | Wikipédia (en), « Orthoptera », révision 1387723912 du 2026-11-25T06:06:53Z https://en.wikipedia.org/w/index.php?oldid=1387723912 | clé:sauteur |
| `wikipedia-en-polarized-3d-system.txt` | Wikipédia (en), « Polarized 3D system », révision 1385296661 du 2026-11-12T17:46:54Z https://en.wikipedia.org/w/index.php?oldid=1385296661 | lunettes3D, lunettes3Dbloque |
| `wikipedia-en-refractive-index.txt` | Wikipédia (en), « Refractive index », révision 1390610557 du 2026-12-10T05:00:02Z https://en.wikipedia.org/w/index.php?oldid=1390610557 | indiceEau |
| `wikipedia-en-respiratory-system-of-insects.txt` | Wikipédia (en), « Respiratory system of insects », révision 1344030209 du 2026-03-17T21:41:11Z https://en.wikipedia.org/w/index.php?oldid=1344030209 | diffusionLimite, tracheesDiffusion, tracheesBout |
| `wikipedia-en-scarabaeidae.txt` | Wikipédia (en), « Scarabaeidae », révision 1387832474 du 2026-11-25T17:42:09Z https://en.wikipedia.org/w/index.php?oldid=1387832474 | especesScarabeides, lamellesOdeur, clé:lamelles |
| `wikipedia-en-scarabaeus-satyrus.txt` | Wikipédia (en), « Scarabaeus satyrus », révision 1347224461 du 2026-04-05T12:36:11Z https://en.wikipedia.org/w/index.php?oldid=1347224461 | satyrusEnigme |
| `wikipedia-en-square-cube-law.txt` | Wikipédia (en), « Square–cube law », révision 1385017088 du 2026-11-11T12:14:47Z https://en.wikipedia.org/w/index.php?oldid=1385017088 | cubeDouble, muscleCarre, effondrement |
| `wikipedia-en-structural-coloration.txt` | Wikipédia (en), « Structural coloration », révision 1388627879 du 2026-11-29T02:57:07Z https://en.wikipedia.org/w/index.php?oldid=1388627879 | couleurAngle, young1803, elytresStructure, empilement, spiraleScarabees |
| `wikipedia-en-thin-film-interference.txt` | Wikipédia (en), « Thin-film interference », révision 1388792005 du 2026-11-30T03:17:48Z https://en.wikipedia.org/w/index.php?oldid=1388792005 | bulleSavon, conditionBulle |
| `wikipedia-en-tiger-beetle.txt` | Wikipédia (en), « Tiger beetle », révision 1388562112 du 2026-11-28T20:21:44Z https://en.wikipedia.org/w/index.php?oldid=1388562112 | cicindeleVitesse, cicindeleLongueurs |
| `wikipedia-en-titan-beetle.txt` | Wikipédia (en), « Titan beetle », révision 1387175813 du 2026-11-22T22:30:22Z https://en.wikipedia.org/w/index.php?oldid=1387175813 | titanLongueur, pasDeSang |
| `wikipedia-en-weevil.txt` | Wikipédia (en), « Weevil », révision 1389498211 du 2026-12-04T01:49:55Z https://en.wikipedia.org/w/index.php?oldid=1389498211 | especesCharancons, clé:museau |
| `wikipedia-en-woodlouse.txt` | Wikipédia (en), « Woodlouse », révision 1389655292 du 2026-12-04T23:25:09Z https://en.wikipedia.org/w/index.php?oldid=1389655292 | clé:pattes14 |
| `wikipedia-fr-renault-clio-v-extrait.txt` | Wikipédia (fr), « Renault Clio V », révision 239817609 du 2026-09-26T02:21:03Z https://fr.wikipedia.org/w/index.php?oldid=239817609 | clioMasse |
