# Sources des planches « 👁️ Sentir » et « 🤖 Le cerveau du robot » (rayon Les robots)

Tout texte vient de Wikipédia, téléchargé le 2026-12-12 par `telecharger.py` (texte brut avec numéro de révision ; appels espacés de 4 s et nouvelle tentative après « too many requests »). Pour tout refaire : `python3 telecharger.py && python3 images.py`.
Chaque fait utilisé par les livres est dans `../faits.js` avec sa phrase exacte (`cite`) ; `tests/robots-cerveau-check.mjs` vérifie que la phrase est dans le fichier brut, que la valeur est dans la phrase et que l'adresse est la bonne révision.
Les photos viennent de Wikimedia Commons (`images.py`, crédits dans `../images/CREDITS.md`) ; la chauve-souris est la vignette déjà présente dans `rayons/atomes/images/` (crédit dans `rayons/atomes/vignettes.js`).

| Fichier de `brut/` | Source | Faits tirés (clés de `faits.js`) |
|---|---|---|
| `wikipedia-en-accelerometer.txt` | Wikipédia (en), « Accelerometer », révision 1388179733 du 2026-11-26T22:56:28Z, <https://en.wikipedia.org/w/index.php?oldid=1388179733> | accelero, acceleroTel, chuteLibre |
| `wikipedia-en-animal-echolocation.txt` | Wikipédia (en), « Animal echolocation », révision 1390646667 du 2026-12-10T09:12:54Z, <https://en.wikipedia.org/w/index.php?oldid=1390646667> | chauveSouris |
| `wikipedia-en-braitenberg-vehicle.txt` | Wikipédia (en), « Braitenberg vehicle », révision 1386932521 du 2026-11-21T14:55:40Z, <https://en.wikipedia.org/w/index.php?oldid=1386932521> | braitenberg, braitenbergNoms |
| `wikipedia-en-continuous-track.txt` | Wikipédia (en), « Continuous track », révision 1391053006 du 2026-12-12T02:26:47Z, <https://en.wikipedia.org/w/index.php?oldid=1391053006> | chenilles |
| `wikipedia-en-differential-wheeled-robot.txt` | Wikipédia (en), « Differential wheeled robot », révision 1340673191 du 2026-02-27T01:18:42Z, <https://en.wikipedia.org/w/index.php?oldid=1340673191> | deuxRouesDroit, deuxRouesTourne, deuxRouesSansVolant |
| `wikipedia-en-gyroscope.txt` | Wikipédia (en), « Gyroscope », révision 1386668416 du 2026-11-19T21:18:56Z, <https://en.wikipedia.org/w/index.php?oldid=1386668416> | gyroTel |
| `wikipedia-en-infrared.txt` | Wikipédia (en), « Infrared », révision 1387108970 du 2026-11-22T16:05:45Z, <https://en.wikipedia.org/w/index.php?oldid=1387108970> | infrarouge |
| `wikipedia-en-inverse-kinematics.txt` | Wikipédia (en), « Inverse kinematics », révision 1380700181 du 2026-10-17T09:20:48Z, <https://en.wikipedia.org/w/index.php?oldid=1380700181> | ik, ikDifficile |
| `wikipedia-en-legged-robot.txt` | Wikipédia (en), « Legged robot », révision 1376108001 du 2026-09-22T03:15:49Z, <https://en.wikipedia.org/w/index.php?oldid=1376108001> | pattes |
| `wikipedia-en-limit-switch.txt` | Wikipédia (en), « Limit switch », révision 1356117510 du 2026-05-25T21:11:59Z, <https://en.wikipedia.org/w/index.php?oldid=1356117510> | lu pour vérifier, rien de chiffré n’en est tiré |
| `wikipedia-en-magnetometer.txt` | Wikipédia (en), « Magnetometer », révision 1386843245 du 2026-11-20T23:50:53Z, <https://en.wikipedia.org/w/index.php?oldid=1386843245> | boussole, magnetoPuce |
| `wikipedia-en-parking-sensor.txt` | Wikipédia (en), « Parking sensor », révision 1360935314 du 2026-06-24T15:42:41Z, <https://en.wikipedia.org/w/index.php?oldid=1360935314> | recul, reculPlat |
| `wikipedia-en-photoresistor.txt` | Wikipédia (en), « Photoresistor », révision 1382072049 du 2026-10-26T12:14:26Z, <https://en.wikipedia.org/w/index.php?oldid=1382072049> | ldr, ldrRetard |
| `wikipedia-en-proprioception.txt` | Wikipédia (en), « Proprioception », révision 1387388084 du 2026-11-23T19:12:34Z, <https://en.wikipedia.org/w/index.php?oldid=1387388084> | proprio |
| `wikipedia-en-robot.txt` | Wikipédia (en), « Robot », révision 1390510658 du 2026-12-09T18:18:16Z, <https://en.wikipedia.org/w/index.php?oldid=1390510658> | robotMot, robota |
| `wikipedia-en-robotic-arm.txt` | Wikipédia (en), « Robotic arm », révision 1390106110 du 2026-12-07T14:53:06Z, <https://en.wikipedia.org/w/index.php?oldid=1390106110> | brasHumain, brasChaine, brasMain |
| `wikipedia-en-rocker-bogie.txt` | Wikipédia (en), « Rocker-bogie », révision 1373856477 du 2026-09-08T10:07:39Z, <https://en.wikipedia.org/w/index.php?oldid=1373856477> | rockerBogie, rockerCuriosity |
| `wikipedia-en-roomba.txt` | Wikipédia (en), « Roomba », révision 1384821488 du 2026-11-10T05:22:09Z, <https://en.wikipedia.org/w/index.php?oldid=1384821488> | roombaChoc, roombaVide, roomba |
| `wikipedia-en-rotary-encoder.txt` | Wikipédia (en), « Rotary encoder », révision 1388869940 du 2026-11-30T16:25:53Z, <https://en.wikipedia.org/w/index.php?oldid=1388869940> | encodeur |
| `wikipedia-en-sensor.txt` | Wikipédia (en), « Sensor », révision 1384649690 du 2026-11-09T09:46:24Z, <https://en.wikipedia.org/w/index.php?oldid=1384649690> | lu pour vérifier, rien de chiffré n’en est tiré |
| `wikipedia-en-sojourner-rover.txt` | Wikipédia (en), « Sojourner (rover) », révision 1388616576 du 2026-11-29T01:41:38Z, <https://en.wikipedia.org/w/index.php?oldid=1388616576> | sojourner, sojournerJours |
| `wikipedia-en-speed-of-sound.txt` | Wikipédia (en), « Speed of sound », révision 1388358889 du 2026-11-27T20:59:39Z, <https://en.wikipedia.org/w/index.php?oldid=1388358889> | son, sonEau, son0 |
| `wikipedia-en-thermostat.txt` | Wikipédia (en), « Thermostat », révision 1375891612 du 2026-09-20T18:30:04Z, <https://en.wikipedia.org/w/index.php?oldid=1375891612> | thermostat |
| `wikipedia-en-ultrasound.txt` | Wikipédia (en), « Ultrasound », révision 1383085225 du 2026-10-31T22:33:16Z, <https://en.wikipedia.org/w/index.php?oldid=1383085225> | oreille, enfants, ultrason |
| `wikipedia-en-unimate.txt` | Wikipédia (en), « Unimate », révision 1389401638 du 2026-12-03T13:32:51Z, <https://en.wikipedia.org/w/index.php?oldid=1389401638> | unimatePremiere, unimate |
| `wikipedia-en-william-grey-walter.txt` | Wikipédia (en), « William Grey Walter », révision 1372012152 du 2026-08-29T21:01:43Z, <https://en.wikipedia.org/w/index.php?oldid=1372012152> | walter |
| `wikipedia-fr-vitesse-du-son.txt` | Wikipédia (fr), « Vitesse du son », révision 240721143 du 2026-10-26T01:06:43Z, <https://fr.wikipedia.org/w/index.php?oldid=240721143> | lu pour vérifier, rien de chiffré n’en est tiré |

## Réglages des simulations (pas des mesures)

Inventés à la taille d'un petit robot de bricolage, et dits comme tels dans les livres : robot de 16 cm, roues écartées de 12 cm, roues de 6 cm, 20 crans par tour, vitesses 10 / 20 / 30 cm/s ; « tourner sur place » réglé pour un quart de tour par seconde (≈ 9,4 cm/s par roue, calculé) ; yeux de lumière tournés de 30°, une lampe en face éclaire deux fois moins à 60 cm, pied de lampe de 5 cm ; cône de l'ultrason ±15°, portée 300 cm, écho perdu au-delà de 60° de biais, bruit de 0,5 cm ; capteurs de ligne 7 cm devant et 2 cm de côté, ruban de 2,5 cm, reflets 90 (blanc) / 45 (gris) / 8 (noir) sur 100, seuil 50, tache de 10 mm ; cerveau du suiveur de ligne et de l'arrêt ultrason : 10 lectures par seconde ; véhicules de Braitenberg (gain 0,3, vitesse au repos 27 cm/s, petit réflexe pare-chocs) ; pièce du thermostat (dehors 8 °C, départ 15 °C, +0,5 °C par minute radiateur allumé, 3 % de l'écart perdu par minute, regard toutes les 2 minutes) ; mur poussé à 15 cm/s ; bras de 10 + 8 cm ; et les réglages des livres tablette et roues listés dans leur fichier.
