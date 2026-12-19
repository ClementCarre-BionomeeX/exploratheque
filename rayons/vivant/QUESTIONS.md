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
  — Tranché par Clément le 13/12 : changer, « On ne goûte jamais » en premier. C'est déjà le cas dans `catalogue.js` (ligne déplacée en tête de la planche 🍄 entre-temps) ; `tests/vivant-champignons-check.mjs` le vérifie maintenant pour que ça reste ainsi.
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

## Photos (vignettes à côté des noms, 10/12/2026)

Relevé complet : `rayons/vivant/PHOTOS-A-FAIRE.md`.

- **P1 — Amphipode de Challenger** (réponse à A7) : une photo libre de *Hirondellea gigas* existe (Daiju Azuma, CC BY-SA 2.5). Mais notre source dit seulement « a live amphipod » à 10 900 m, sans l'espèce. *Choix appliqué :* vignette « Un amphipode des grandes fosses (*Hirondellea gigas*) » avec la note « notre source ne dit pas l'espèce de celui remonté de 10 900 m ». Dans « Quand une baleine tombe », la même photo sert d'exemple d'amphipode, légendée comme telle.
- **P2 — Palourdes, patelles, escargots des carcasses de baleine** : pas de photo libre d'une espèce de carcasse trouvée rapidement. *Choix appliqué :* une seule vignette, des moules des grands fonds (*Bathymodiolus childressi*), légendée « photo prise près d'une source froide, pas sur une baleine ».
- **P3 — Requin dormeur, myxine** : espèces du Pacifique (*Somniosus pacificus*, *Eptatretus stoutii*), légendées « une espèce de … » ; la source des carcasses ne dit pas lesquelles.
- **P4 — Arbres sans espèce** (bouleau et douglas du « Wood Wide Web », chêne et hêtre de Windsor) : photo d'une espèce du bon genre, légende « genre *Betula* / *Quercus* / *Fagus* ».
- **P5 — Sosies de l'amanite phalloïde** (oronge, volvaire, agaric, vesse-de-loup) : montrés pour expliquer le danger, avec « pas pour reconnaître » et le rappel « On ne goûte jamais ». À retirer si on préfère ne montrer aucun champignon comestible à côté de la phalloïde.
  — Tranché par Clément le 13/12 : on garde tel quel.
- **P6 — Champignon du rond de Belfort** : espèce non tranchée par les sources (voir Champignons) → pas de photo.
- **P7 — Minotaure** : monstre de légende ; vase grec du Louvre (domaine public), légendé « œuvre d'art, pas une photo ».
- **P8 — Atelier de chimie** (`gros-livres/atelier-chimie`, fourmis, vache, levure…) : appli copiée depuis son propre dépôt (`~/atelier-chimie`). *Choix appliqué :* non modifiée ici, pour ne pas la désynchroniser ; à faire dans son dépôt si on le souhaite.
- **P9 — Atomes** : fiches fabriquées à partir des données ; les photos (vache, coraux, laminaires, chauve-souris) sont posées par numéro d'élément dans `rayons/atomes/livres/element.js` (`PHOTOS_VIVANT`). Les oiseaux des fientes de phosphore n'ont pas de photo (une seule vignette par phrase).
- **P10 — Ver à soie** : la photo principale de Wikipédia montre les papillons adultes ; la légende le dit (« le “ver” est leur chenille »).
- **P11 — Tests « chaque nombre est sourcé »** (`vivant-abysses-check.mjs`, `vivant-champignons-check.mjs`) : ils ignorent maintenant le contenu des `<figure class="vignette">` (les années ou versions de licence des crédits ne sont pas des faits) ; le compte des lignes de CREDITS.md des abysses ne compte pas les lignes `vignette-…`.

## Lire les graphiques (10/12/2026)

- **G1 — Boîte « 📖 Comment lire… »** (`commun/lire-graphique.js`) : ouverte la première fois, puis repliée (souvenir dans le navigateur, page correcte sans). *Choix appliqué :* posée avant chaque graphique, schéma à l'échelle ou jauge des planches Abysses, Champignons et Tout le vivant ; toucher une barre / une case / une étape / une pastille écrit sa valeur en phrase.
- **G2 — Zoom des tailles** : les objets trop petits, trop grands ou en trop (6 au plus) n'étaient pas dessinés sans le dire. *Choix appliqué :* une ligne sous le cadre donne leur nombre.
- **G3 — Thermomètre des sources chaudes** : l'axe des distances (étiré au début) n'avait pas de graduations. *Choix appliqué :* graduations 0 à 5 m + « distance à la fumée (mètres) », et la boîte dit qu'elles ne sont pas régulières.

## Un « Montre-moi » ne déborde pas sur la page suivante (19/12/2026)

Vérifié avec `tests/etat-pages.cjs` (11 livres : fiches-especes, zoom-tailles, couleurs-abysses, arbre-du-vivant, bioluminescence, descente, sources-chaudes, neige-marine, chute-de-baleine, fabrique-abysses, decomposeurs). Aucun `etatGarde` : tout ce qui restait a été remis à zéro.

- **E1 — Remise à zéro à chaque page** (même modèle que le tableau des éléments) : *Choix appliqué :* une méthode `effacer` (ou `fermer`) de l'appli, appelée avant l'`entree` de chaque page. Fiches : la recherche et le tri s'effacent, la famille choisie reste (elle est déjà gardée d'une visite à l'autre). Rouge dans le noir : labo au réglage du départ (soleil, lumière blanche, animal rouge, nos yeux). Baleine : curseur du temps à 3 jours. Neige marine : la neige qui tombe s'arrête, curseurs à 1 000 m et 10 %. Descente : retour à la surface, plus d'animal choisi.
- **E2 — Fabrique ton animal** : l'animal fabriqué est le travail de l'enfant (déjà gardé dans le navigateur) : il reste. *Choix appliqué :* seule l'explication d'étage ouverte par un « Montre-moi » se referme.
- **E3 — Arbre du vivant, atelier** : l'arbre de l'enfant reste (atelier), mais le cadre « Vérification » / « Arbre des scientifiques » se referme en changeant de page. Les deux réponses d'une question de cousinage sont maintenant rangées par ordre alphabétique (avant : au hasard), pour qu'une page donne toujours la même question.
- **E4 — Lumières des abysses** : la page « Ce qu'il faut retenir » remet le jeu du leurre (celui d'un chargement neuf) au lieu de garder la partie de flash finie. Le hasard de chaque jeu ne dépend plus des parties d'un autre jeu, et la première image d'un jeu est dessinée tout de suite (le canevas gardait l'image du jeu d'avant).
- **E5 — Sources chaudes, page bilan** : elle n'avait pas d'`entree` et gardait l'onglet de la page d'avant. *Choix appliqué :* elle ouvre toujours « 🦠 Qui nourrit qui ? ».
- **E6 — La grande descente** : la profondeur affichée sous le trait jaune est maintenant lue dès l'ouverture, et la colonne se recentre après la mise en page (sinon quelques mètres d'écart, ex. 10 935 m au lieu de 10 916 m pour le Trieste).
- **E7 — Faux positifs corrigés dans le livre** : zoom des tailles, les barres sont rangées dans l'ordre du dessin (avant : l'ordre dépendait du zoom d'avant, rien de visible) ; recycleurs de la forêt, l'épaisseur du trait des cernes de la souche est remise à 1 (elle héritait de celle des aiguilles du dessin d'avant).

## Hypothèse d'abord (19/12)

Règle de Clément du 19/12 : toute question passe par « ce qu'on sait → hypothèse verrouillée (+ parce que) → résultat → comparaison sans juger ». Revue page par page dans `tests/demarche-revue.cjs` (85 pages converties, 88 gardées sur 29 livres). Choix appliqués, à revoir si besoin :

### Planche « Tout le vivant » (commun)
- **Arbre du vivant, questions de cousins (p. 4-7)** : la boîte « Mon hypothèse » va dans la page de gauche, l'arbre reste à droite pour raisonner. Toucher l'arbre avant le verrou ne répond plus (il calculait l'ancêtre commun à la place de l'enfant) : message « donne d'abord ton hypothèse ». Les réponses écrites passent de `data-quand="reponse"` (signal commun : la page 4 dévoilait les pages 5 et 6) à `hypothese-cousin-<id>`. Les mêmes trois raisons partout (ressemblance = piège, branches, héritage) pour apprendre à choisir la bonne.
- **Atelier (p. 10)** : l'arbre fini est l'hypothèse. « 🔒 Je vérifie mon arbre » seulement quand il ne reste qu'un arbre ; il se fige, chaque groupe est expliqué, c'est noté dans « 📒 Tes hypothèses ». « ✏️ Corriger » rouvre l'arbre pour une nouvelle vérification (notée aussi) : corriger après une explication, ce n'est pas du tâtonnement. Le trophée « arbre juste » ne compte que la première vérification depuis « Recommencer ». L'arbre des scientifiques s'ouvre après la première vérification.
- **Piège de la mer (p. 11)** : l'ancien « Montre-moi » regroupait requin + calmar *dans l'arbre de l'enfant* ; maintenant une hypothèse, et le jugement du groupe est montré à part, sans toucher à son arbre.
- **Qui suis-je ?** : comme Atomes : une seule hypothèse, « parce que » = l'indice lu qui a décidé, l'indice qui contredisait est cité (planche/branche, groupe, taille, profondeur ; habitat, régime et faits ne se comparent pas). Une partie ratée compte dans « Parties », pas de point perdu. La photo nette n'arrive qu'après un vrai dernier indice.
- **Zoom** : p. 11 retitrée « Bonus : le plus grand être vivant ? » (l'ancien titre donnait la réponse), le zoom attend à 100 m (armillaire hors cadre) jusqu'au verrou ; p. 12 : estimation des spores en file (échelle ×10, tolérance ×3) avant le calcul. Les pages d'échelle (2-10) restent des « Montre-moi ».
- **Fiches** : p. 4, deux hypothèses compactes (le plus grand, le plus profond), cartes fixes avec le vrai record vérifié par le test ; boutons de tri et menu « trier » bloqués jusqu'aux deux verrous (débloqués en quittant la page). Le reste est de la navigation.
- **Fiche d'une espèce** : p. 2 « combien de fois plus grand (ou plus petit) que toi ? » avant les repères ; le repère « toi » est caché jusqu'au verrou. Sans taille connue, pas d'hypothèse.
- **Duel** : gardé, chaque manche est déjà un pari unique (carte adverse cachée). Ajouter un « parce que » à chaque manche alourdirait le jeu.
- **Composant (à voir)** : en version compacte, la carte choisie reste active ; au survol (souris), `button:hover` la repeint en blanc et son texte blanc disparaît. Une règle dans `commun/style.css` (`.hyp-carte.choisie:hover`) réglerait ça partout.

### Planche « Les abysses » (7 livres, 22 pages converties, 23 hypothèses)
- Outil commun de la planche : `voiler(noeud)` (abysses/abysses-ui.js) + `.aby-voile` (abysses.css) : la partie de l'appli qui donne la réponse (barres de lumière, cases du labo, grammes de neige, juge de la fabrique…) est floutée avec « 🔬 Fais d'abord ton hypothèse » jusqu'au verrou. Le voile s'enlève à l'entrée de chaque page (remise à zéro) et au retour sur une page déjà jouée (`reveler` avec `restaure`).
- Les « Montre-moi » qui donnaient la réponse sont passés dans le `data-quand="hypothese-<id>"` (visibles après le verrou) ; ceux qui ne font que montrer sont gardés.
- La grande descente : couleur avalée en premier, température des abysses, profondeur des 100 kg, kg au fond. Everest, étages, animaux, Trieste : gardés (montrer). Le défi « cherche avec la colonne » est devenu une estimation avec la règle 1 atm / 10 m.
- Rouge dans le noir : vert sous lumière rouge, 1 % du rouge, poisson rouge caché, cachette à 50 m (une seule couleur ; la comparaison chiffre « sur 100 » et liste les couleurs qui cachent), portée de la lampe du poisson-dragon (`porteeLampeRouge()`, 3 m). Poisson noir / bleu gardé.
- Les lumières des abysses : 76 % estimé ; leurre éteint/allumé comparé avec une simulation (`simulerLeurre`, mêmes règles que le jeu : 7,8 contre 0,2 proies en moyenne) ; ventre « plus profond = moins fort » avec la lumière à imiter chiffrée. Le jeu du flash est gardé : jeu de réflexe dont la règle est donnée, rien à deviner.
- La neige marine : estimations successives avec la règle de Martin (10 g, 1,4 g, 0,42 g, ×4 à 40 %). Le défi « lâche plusieurs fois » (hasard) reste, après le verrou.
- La vie sans soleil : la plage de températures du ver de Pompéi se raisonne avec les deux plages (thermomètre posé ensuite à 36 °C) ; ébullition à 1 000 m estimée (appui : 100 °C, autocuiseur ≈ 120 °C).
- Quand une baleine tombe : jours pour manger 15 t (division) ; étape à 10 ans avec les durées rappelées. Ton sobre gardé (« festin », « étapes »), pas de nouveau mot sur la mort de l'animal.
- Fabrique ton animal : choix d'atelier → la vérification porte sur un résultat raisonné. Pendant les défis, le juge est voilé ; l'enfant additionne les points des règles et prédit son score avant de voir le verdict (« Une autre version » = nouvelle prédiction, juge revoilé). Le bonus « parfait aux deux étages » devient une hypothèse possible / impossible (le juge a essayé les 720 animaux : 38). Pages des règles : « Montre-moi » gardés.
- Recommandation appliquée sans attendre : chute de baleine p6, la frise reste visible pendant la question (c'est l'outil de lecture, comme un tableau de données) ; seul le moment à 10 ans est montré après le verrou.
- Composant (commun/hypothese.js) : aucun changement demandé.

### Planche Insectes (9 livres : 30 pages converties, 20 gardées)

- **Outil commun de la planche** : `insectes/hypotheses-ins.js` (`masquer`, `masquerContenu`, `attend`) + classe `.ins-masque` dans `insectes.css`. Ce qui donnerait la réponse (curseur, tableau, compteur, bouton de l'appli) reste flou et désactivé jusqu'au verrou ; le `reveler` le dévoile (y compris quand on revient sur la page : la manche restaurée appelle aussi `reveler`). On masque les enfants de `app.corps`, jamais `app.corps` lui-même (il sert à toutes les pages : sinon le flou fuit sur la page suivante).
- **Les « Montre-moi » qui donnaient la réponse** sont rangés dans le bloc `data-quand="hypothese-<id>"` : ils apparaissent avec la réponse écrite. Choix fait plutôt que de les bloquer avec un message : plus simple pour l'enfant (rien d'inactif à l'écran).
- **Qui es-tu, petite bête ?** : la bête mystère commence par une hypothèse compacte (4 groupes : le vrai + 3 autres, toujours les mêmes pour une bête, pour qu'une manche en cours se retrouve) ; la clé fait la vérification, puis la comparaison. Si le chemin suivi n'arrive pas au bon groupe (réponse qui ne collait pas à la photo), la comparaison le dit en plus du message existant. Défis 1 et 3 : prédire le nombre total de questions (k − 1) ; défi 2 : « 3 questions au pire, possible ? » (non, vérifié par `vivant-insectes-check`). La construction est bloquée jusqu'au verrou et la clé repart de zéro ; la comparaison n'arrive qu'à la clé finie (hypothèse « en attente » pendant la construction). Pas de « Refaire » sur ces trois hypothèses (une clé par défi). « Essaie ta clé » gardé : c'est l'usage, pas une question.
- **Records** : les estimations se font avec la taille fixe 1,35 m (et 30 kg) pour que la réponse soit un nombre connu ; le curseur reste ensuite pour essayer sa vraie taille.
- **Compter l'invisible** : la page 2 garde la prairie démonstrative (la règle de trois n'est donnée qu'à la page 3). Dès la page 3, c'est l'enfant qui estime le nombre de scarabées (hypothèse compacte dans l'appli, une par prairie, `memoire: false`) avant de voir le vrai nombre ; la comparaison donne aussi le résultat de la règle et dit si l'écart vient du hasard du filet. Page 6 : l'exemple « les oiseaux mangent les marqués » est remplacé par « la peinture les gêne, ils se cachent plus profond » (règle de table : rien de morbide).
- **Bousier** : les pages 2-3 (jeu de pilotage) gardées : c'est un jeu d'adresse, la rectitude mesure le geste, il n'y a pas de réponse à deviner. Page 6 : la simulation donne environ 50 % de rectitude sous les nuages (pas zéro) ; la comparaison donne ce chiffre honnêtement, avec étoiles et Voie lactée à côté.
- **Bombardier** : l'atelier d'équilibrage n'est plus un tâtonnement récompensé : on prédit le coefficient, l'appli pose ce nombre et le tableau des atomes vérifie ; ensuite seulement les − / + sont actifs.
- **Gardés sans hypothèse** : labo de la couche mince (règle exacte hors de portée d'une estimation), nombre de tarses (vocabulaire), frises du hanneton et du lucane (lecture de données sourcées), animations du bombardier, lamelles et mandibules (observation).
- **Tests** : `tests/vivant-insectes.cjs` répond d'abord à l'hypothèse sur chaque page (réponse écrite cachée avant, une seule réponse, comparaison après, appli plus floue) et refait en entier la bête mystère, les trois défis de clé et une prairie estimée ; `tests/vivant-insectes-check.mjs` vérifie que chaque page convertie place sa boîte et que la phrase-réponse est après le bloc `data-quand`.
- **À revoir** : le composant écrit « 41 jours sur 100 d'écart » (unité accordée au nombre, un peu lourd) ; une unité « points » serait plus naturelle pour un pourcentage — laissé tel quel, `commun/hypothese.js` hors périmètre.

### Planche Champignons

- **On ne goûte jamais** : pas de question « devine s'il est mortel » (le livre l'explique, p. 3) ; les questions portent sur les **astuces** (9 hypothèses compactes « ça marche / ça ne marche pas » appuyées sur la règle « aucun signe général ») et sur les **réflexes** (une réponse par situation). Recommandation appliquée : le signal `toutesBonnes` devient `toutesRepondues` (une erreur ne bloque plus le message final, la réussite « situations » reste réservée au sans-faute). Textes adoucis : « certaines ont tué » → « certaines ont rendu des gens très malades » ; l'astuce du riz n'avance plus un décès.
- **Le réseau sous la forêt** : défi de construction vérifié **une seule fois** (« 🔒 Je vérifie mon réseau »), la longueur du meilleur réseau est cachée jusque-là ; « ↺ Recommencer » ouvre une nouvelle manche (une vérification par réseau). Ta forêt : hypothèse sur la longueur du champignon automatique avant de le lancer ; seuils choisis : moins de 0,8 × ton réseau = « moins », moins de 2 × = « à peu près autant », sinon « beaucoup plus ».
- **Des milliards de spores** : la durée de comptage, la moyenne du jeu et le bouton « Lâcher » sont cachés/bloqués jusqu'au verrou ; le défi « règle les curseurs pour 1 en moyenne » (réussi par tâtonnement) devient une question raisonnée (combien de spores pour 1 champignon ?). La couleur de la sporée se prédit **avant** l'expérience (p. 6), la même hypothèse revient p. 7. Le vent (p. 3) reste un Montre-moi : schéma au hasard, pas une mesure.
- **Ni plante ni animal** : la colonne 🍄 se vérifie une seule fois ; l'arbre de parenté est une hypothèse (les places de l'arbre verrouillent aussi).
- **Les recycleurs** : une question par page avant la simulation (demi-vie de la branche, demi-vie à +10 °C, souche sans champignons, litière sans recycleurs), commandes bloquées avant le verrou, simulation libre après.
- **Les ronds de sorcières** : rayon après 30 ans, estimation du rayon à l'œil avec l'échelle **avant** de mesurer au doigt, fourchette d'âge une fois par rond, âge de Belfort estimé avant le calcul. Les « Montre-moi » de ces hypothèses à nombre n'apparaissent qu'après le verrou (voir ci-dessous).
- **Les champignons zombies** : les réglages hauteur/côté/heure sont l'hypothèse, comparée une seule fois puis figée (gardée au retour) ; « ce qu'on sait » (humidité, chemins des fourmis, côté nord humide) est donné avant. P. 5 : nouvelle hypothèse « va-t-il faire disparaître les fourmis ? ».
- **Composant (à voir par le propriétaire de `commun/hypothese.js`)** : `h.montrer()` sur une hypothèse à **nombre** affiche « 🔒 Hypothèse verrouillée : <valeur de départ du curseur> » (saisieNombre remplit `choisi` quand il est nul). Contourné ici en ne proposant ces « Montre-moi » qu'après le verrou.
- **CSS** : `rayons/robots/robots.css` déclare un `.pastille` global (18 px, rond) qui écrasait les pastilles de la planche ; `champignons.css` les remet à leur taille (`width/height: auto`).
