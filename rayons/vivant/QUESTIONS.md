## Planche Insectes

- **Oxygène au Carbonifère** : la mission disait « ~30-35 % » ; la source téléchargée (Wikipédia « Carboniferous ») donne « highs of 25–30% ». Choix appliqué : le livre *Pourquoi pas de scarabée géant ?* écrit 25 à 30 % et rappelle le débat (libellules géantes encore présentes au Permien).
- **« Combien de voitures »** : une voiture = la Renault Clio V la plus légère (1 042 kg, tableau de l'article fr). Choix appliqué : c'est dit sous le calcul ; une autre voiture changerait le nombre.
- **Lucane et la question des lamelles** : les sources disent « antennes en massue » sans trancher pour les lamelles. Choix appliqué : réponse `null` dans `cle.json` ; dans la clé du livre la question des mandibules vient avant celle des lamelles, et dans « Fabrique ta clé » l'appli refuse cette question pour le lucane en l'expliquant.
- **Hanneton adulte** : pas de longueur dans nos sources → absent de la frise des géants (pas de valeur de mémoire).
- **Expérience des lunettes 3D** : présentée « avec un adulte », sur une vraie cétoine posée sur une fleur, sans l'attraper ; dans l'appli, l'effet est seulement imité (photo assombrie), et c'est écrit.
- **Résumés d'articles (PubMed)** : pas sous licence libre ; `brut/` ne garde que la référence et les phrases citées. Si ce n'est pas assez, on peut ne garder que l'adresse.
- **Champ `brut` des faits dans `especes-insectes.json`** : chemin donné depuis `rayons/vivant/` (`insectes/donnees/brut/…`). À adapter si le `construire.py` de COMMUN attend autre chose.
- **Identifiants d'espèces** : repris de la liste de COMMUN quand ils existent (goliath, scarabee-hercule, lucane-cerf-volant, bousier = *Scarabaeus satyrus*, scarabee-bombardier = *Brachinus crepitans*, cetoine-doree, chrysina-gloriosa, hanneton, coccinelle, meganeura) ; nouveaux : titan, onthophage, chrysina-resplendens, rosalie-des-alpes, balanin-des-noisettes.

# Questions du rayon Vivant (choix appliqués, à revoir)

### Photos des stades et des bêtes nommées (2026-12-10)

- **Œuf de hanneton** : pas de photo libre identifiée sur Commons. *Choix appliqué :* œuf d'*Oryctes nasicornis* (même famille, scarabéidés), dit « pas un hanneton » sous la photo.
- **Œuf de lucane** : la seule photo est celle de la sous-espèce *Lucanus cervus akbesianus* ; c'est écrit sous la photo.
- **Œufs du criquet pèlerin** : la photo de 1930 (Palestine) dit « probablement » *Schistocerca gregaria* : refusée. *Choix appliqué :* œufs de *Chorthippus brunneus* (autre criquet), dit sous la photo.
- **Larve de goliath** (records, « Le bébé plus gros que ses parents ») : aucune photo libre trouvée ; une ligne le dit sous les géants.
- **Cicindèle du record de vitesse** : l'espèce exacte n'est pas dans notre citation ; photo de *Cicindela chinensis* avec « pas forcément l'espèce du record ».
- **Cercope** : la source dit « the froghopper » sans espèce ; photo du cercope des prés (*Philaenus spumarius*), présenté comme « un cercope ».
- **Tortues de l'exemple de Lincoln-Petersen** : la source ne donne pas l'espèce ; photo d'*Emys orbicularis* avec « l'exemple ne dit pas quelle espèce ».
- **Bêtes citées en passant, sans photo** (choix appliqué : pas de photo, ce ne sont que des comparaisons) : les crevettes (« cousin des crevettes », clé), les oiseaux (compter, bousier), les phoques et les humains (bousier, Voie lactée).
- **Lucane et « Faire passer le temps »** : la durée de l'œuf du lucane est inconnue, donc on ne peut pas dire à quel stade il est ; aucune carte ne s'allume pour lui (l'info dit « ? »). Toucher une case de la frise allume quand même la carte.
- **Saut de la puce dessiné** : hauteur record et longueur record sont deux sauts différents ; le schéma les met sur un seul arc (c'est écrit dessus).
- **Graphique des 500 prairies** : axe des estimations borné à 450 (avec 40 et 40, une réponse au-delà est très rare et serait posée au bord). La « formule maligne » de Chapman est montrée en bonus, avec la source qui dit qu'elle est moins biaisée.

## Planche Champignons

- **Ordre des livres sur l'étagère** : la mission veut « On ne goûte jamais » en premier ; je n'ai le droit de toucher qu'au
  drapeau `bientot` de mes lignes. *Choix appliqué :* ordre du catalogue inchangé (le livre est en dernier) ; chaque livre
  a le bandeau de sécurité et renvoie aux bons gestes. Recommandation au coordinateur : déplacer la ligne
  `securite-champignons` en tête de la planche 🍄.
- **Champ `danger` des espèces** : le brief parle d'un « drapeau danger », SCHEMA-ESPECE.md d'un texte. *Choix appliqué :*
  `danger` (texte, toujours avec « On ne goûte jamais… ») **et** `toxique` / `mortel` (vrai, ou `null` si la source ne dit rien).
- **Chemin `brut` des sources des espèces** : écrit depuis `rayons/vivant/` (`champignons/donnees/brut/<fichier>`) ;
  à adapter si `construire.py` attend autre chose. Chaque fait garde aussi `chiffre` (sa clé dans `chiffres.js`).
- **Noms français** : `Armillaria ostoyae`, `Ophiocordyceps unilateralis` et `Beauveria bassiana` n'ont pas de nom
  français dans Wikipédia (l'article français de l'armillaire s'appelle « Armillaria solidipes », un synonyme latin).
  *Choix appliqué :* nom latin comme `nomFr`.
- **Sporée à la maison** : la mission dit « cap on paper overnight ». *Choix appliqué :* avec un **champignon de Paris
  acheté au magasin** (pas cueilli), avec un adulte, gants ou mains lavées, chapeau jeté ensuite : aucune manipulation
  de champignon sauvage.
- **Distance parcourue par les spores** : aucune source téléchargeable ne donne un nombre de kilomètres. *Choix appliqué :*
  « à travers un continent, et même d'un continent à l'autre » (Brown & Hovmøller 2002), sans nombre.
- **Temps de décomposition** : pas de chiffre unique dans les sources (ça varie au moins de 1 à 244). *Choix appliqué :*
  ordres de grandeur sourcés + demi-vies du jeu annoncées comme réglages.
- **Belfort** : Wikipédia fr dit « Leucopaxille gigantesque », Wikipédia en « Infundibulicybe geotropa » (clitocybe géotrope).
  *Choix appliqué :* le livre ne nomme pas l'espèce ; diamètre ~600 m (fr) = rayon ~300 m (en), plus de 700 ans (les deux).
- **Photo des criquets à Beauveria** (champignons zombies) : scientifique, pas sanglante ; gardée avec une légende neutre.
  À enlever si on la trouve trop impressionnante.

# Questions du rayon Vivant

## 🌊 Abysses

- **A1 — Chemin des photos dans `especes-abysses.json`** : le schéma provisoire ne dit pas d'où part `photo.fichier`. Choix appliqué : chemin depuis la racine du site (`rayons/vivant/abysses/images/<id>.jpg`), utilisable tel quel depuis `livre.html`. Les faits ont un champ en plus, `citation` (la phrase exacte de la source), que COMMUN peut ignorer.
- **A2 — Le bleu va-t-il le plus loin ?** Avec l'absorption de l'eau *pure* (Pope & Fry 1997, notre seule courbe mesurée), c'est le violet-bleu (vers 420 nm) qui va le plus loin, pas le bleu à 470 nm. Choix appliqué : les livres disent « le bleu et le violet vont le plus loin » et précisent que la vraie mer, plus trouble, éteint la lumière plus vite ; pas d'affirmation sur le violet en mer réelle (pas de source téléchargée).
- **A3 — Record du poisson le plus profond** : la consigne citait *Pseudoliparis swirei* à ~8 300 m. Les sources disent : *P. swirei* de 6 198 à 8 076 m ; le record filmé (2023) est un poisson-limace (Liparidae) à 8 336 m dans la fosse d'Izu-Ogasawara. Choix appliqué : « poisson-limace filmé à 8 336 m », et la fiche de *P. swirei* avec ses vraies profondeurs.
- **A4 — Température** : les sources donnent des fourchettes par étage, pas une courbe. Choix appliqué : le tableau de bord de « La grande descente » affiche la fourchette de l'étage, pas un degré précis.
- **A5 — Courbe entre 400 °C et 2-4 °C autour d'un fumeur** : aucune source pour la forme. Choix appliqué : schéma exponentiel dit « à peu près » dans l'appli ; les animaux sont placés selon leurs températures sourcées.
- **A6 — Chute de baleine** : les sources donnent des durées (« des mois jusqu'à 1,5 an », « jusqu'à 4,5 ans », « 50 à peut-être 100 ans ») et pas des dates de début. Choix appliqué : durées maximales mises bout à bout, écrit sous la frise.
- **A7 — Pas de photo libre de *Hirondellea gigas*** (l'amphipode de Challenger n'a pas d'article Wikipédia anglais) : l'amphipode remonté vivant de 10 900 m est un repère sur la colonne, sans fiche d'espèce.
- **A8 — Poisson-dragon** : aucune taille dans la source téléchargée → `taille_m: null` (« on ne sait pas encore » côté fiche).

# Questions du rayon Vivant (choix appliqués, à revoir)

## 🌳 Tout le vivant (agent COMMUN)

1. **Photo de l'humain** : l'image Wikidata d'*Homo sapiens* est la plaque de Pioneer (dessin d'un homme et d'une femme nus). Choix : remplacée par une photo habillée de Commons (`Akha cropped hires.JPG`, CC BY-SA 2.0 de). À revoir si tu préfères une autre image.
2. **Taille du calmar géant** : Wikipédia fr donne 13 m avec les deux longs tentacules, Wikipédia en environ 5 m sans eux (et 10 m de tentacules). Choix : 13 m (« longueur avec les deux longs tentacules ») dans les chiffres, et la fiche cite aussi les 10 m de tentacules.
3. **Armillaire** : ce n'est pas une longueur mais une surface (9,1 km²). Choix : champ `surface_km2` ; dans le zoom et le duel, elle est comparée par le côté du carré de même surface (≈ 3 km), ce qui est dit à l'écran.
4. **« Ta taille »** : pas de source pour la taille d'un enfant de 10 ans. Choix : l'enfant entre sa propre taille (1,40 m au départ, gardée dans le navigateur) ; la règle de 30 cm est une longueur par définition.
5. **Bus** : la seule longueur sourcée est la longueur maximale permise au Royaume-Uni et dans l'UE (13,5 m, un essieu arrière). Choix : « un grand bus » = 13,5 m.
6. **Début du noir complet** : l'article « Aphotic zone » dit « entre 200 et 800 m selon la définition ». Choix : la jauge trace la ligne à 800 m (« au plus tard vers 800 m »).
7. **Caractère « protostomiens »** : la règle « la bouche se forme en premier » n'est pas vraie chez tous (Wikipédia, « Protostome »). Choix : la colonne est marquée 🧬 (ADN) et le texte du livre explique que l'ADN confirme le groupe.
8. **Champignons comestibles** (morille, marasme des Oréades) : aucune fiche ne dit « comestible » ; elles portent toutes l'avertissement « On ne goûte jamais un champignon cueilli… » et signalent leurs sosies toxiques.
9. **Bousier (Scarabaeus satyrus)** et **Riftia** : la source ne donne pas la taille (bousier) ni la profondeur (Riftia). Choix : laissées vides (« la source ne le dit pas ») plutôt que prises ailleurs sans source.
10. **package.json** dans `rayons/vivant/commun/` (`"type": "module"`) : sert seulement à ce que `node` lise les modules sans avertissement (construire.mjs, tests). Sans effet sur le site.
