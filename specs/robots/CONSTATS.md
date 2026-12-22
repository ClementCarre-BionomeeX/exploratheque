# Constats — rayon « Les robots » (hors planche « Comment pense un ordinateur »)

Ce que les specs ont fait apparaître en décrivant le site tel qu'il est. Le site n'a pas été modifié.
Dans les features, un scénario qui attend un de ces défauts porte `@bug` et le commentaire
`# CONSTATS robots n° X` (X = le numéro ci-dessous ; la règle est dans `specs/LISEZMOI.md`). Il décrit ce qu'on voit
aujourd'hui : il passe, et il cassera le jour où le défaut sera corrigé. La liste de tous les défauts du site, tous
rayons confondus, est dans `specs/DEFAUTS.md`.
Les numéros gardent leur lettre : « robots n° C4 ».

## Défauts (un scénario `@bug` les fixe)

### C1 — « La boîte des composants », page « Calculer la résistance » : la réponse montrée est « undefined »
- **✅ corrigé le 22/12** (`rayons/robots/livres/composants.js:275`) : le livre demande la pile `aa`. Le scénario dit maintenant « impossible » et n'attend plus d'erreur de console.
- **Quoi** : après le verrou de l'hypothèse (ou « Montre-moi »), la comparaison affiche « Le calcul dit : undefined. » et
  la calculette ne montre pas le cas impossible ; une erreur JavaScript part dans la console.
- **Où** : `rayons/robots/livres/composants.js` — le `reveler` de la page appelle `app.ledChoisir('ronde', 'bleue')`,
  mais les piles s'appellent `aa`, `plate`, `neuf` : `PILES['ronde']` n'existe pas, d'où un `TypeError` dans `maj` (vers la ligne 126).
- **Reproduire** : ouvrir `livre.html?l=robots/composants`, page « Calculer la résistance », choisir une carte, une raison, verrouiller.
- **Spec** : `composants.feature`, scénario `@bug`.

### C2 — « La jonction PN : la diode », page « La lumière fait du courant » : le dessin et la phrase se contredisent
- **✅ corrigé le 22/12** (`rayons/robots/puce/jonction.js:87`, `rayons/robots/livres/jonction-pn.js:23`) : la phrase reçoit le même courant que le dessin (« 0,02 mA (dans l'autre sens) »).
- **Quoi** : jonction éclairée, le dessin écrit « courant : 0,02 mA (dans l'autre sens) » et la phrase juste dessous
  « Courant : presque rien… ».
- **Où** : `rayons/robots/puce/jonction.js`, `quand('calcul')` : la phrase reçoit le courant sans le courant de lumière.
- **Reproduire** : page « La lumière fait du courant », verrouiller l'hypothèse, allumer la lumière.
- **Spec** : `jonction-pn.feature`, scénario `@bug`.

### C3 — « Le transistor, un robinet à électrons », page « Ouvre le robinet » : 0,05 mA impossible à écrire
- **✅ corrigé le 22/12** (`rayons/robots/livres/transistor.js:103`) : le champ avance par pas de 0,05 mA et écrit deux décimales. Les boutons − et + avancent donc aussi de 0,05 (voir le rapport : à confirmer par Clément).
- **Quoi** : une des raisons proposées parle de « 0,05 mA », mais le champ de l'hypothèse avance par pas de 0,5 :
  « 0,05 » est arrondi à 0.
- **Où** : `rayons/robots/livres/transistor.js` (définition `nombre: { pas: 0.5 }` de l'hypothèse de la page).
- **Reproduire** : écrire 0,05 dans le champ, valider : le champ affiche 0.
- **Spec** : `transistor.feature`, scénario `@bug`.

### C4 — Partout où l'unité est « ms » : la comparaison écrit « 1,5 m » au lieu de « 1,5 ms »
- **✅ corrigé le 22/12** par la tranche « commun » (`commun/hypothese.js:74`, « ms » dans `INVARIABLES`) ; le scénario d'`actionneurs.feature` a été remis à l'endroit par cette tranche.
- **Quoi** : « Ton hypothèse : 2,0 ms. Le résultat : 1,5 m. Il y a 0,5 m d'écart ». Un enfant lit des mètres.
- **Où** : `commun/hypothese.js`, `accorder()` (ligne 83) : pour une valeur inférieure à 2, le « s » final de l'unité est
  retiré comme un pluriel ; « ms » n'est pas dans `INVARIABLES`. Visible dans `rayons/robots/livres/actionneurs.js:112`
  (`unite: 'ms'`) ; toute autre unité abrégée finissant par « s » aurait le même sort.
- **Reproduire** : `livre.html?l=robots/actionneurs`, page « Le langage du servo », écrire 2, choisir une raison, verrouiller.
- **Spec** : `actionneurs.feature`, scénario `@bug`.

### C6 — « Les petits véhicules… », page « Qui est qui ? » : l'explication des fils qui freinent est à l'envers
- **✅ corrigé le 22/12** (`rayons/robots/livres/vehicules.js:59`) : « tourne vers la lampe » quand les fils sont croisés et poussent, ou du même côté et freinent.
- **Quoi** : pour l'Amoureux, l'écran dit « Fils du même côté, qui freinent : il se détourne de la lampe » ; pour
  l'Explorateur, « Fils croisés, qui freinent : il tourne vers la lampe ». Le simulateur fait l'inverse (l'Amoureux
  tourne vers la lampe, l'Explorateur s'en détourne), et la page « Des fils qui freinent » du même livre dit bien que
  l'Amoureux « se tourne vers la lampe ».
- **Où** : `rayons/robots/livres/vehicules.js:59` — le `pourquoi` choisit « tourne vers / se détourne » d'après le seul
  croisement des fils ; quand les fils freinent, le sens s'inverse (`cerveau/robot.js`, `cerveauVehicule`).
- **Reproduire** : page « Qui est qui ? », répondre aux quatre véhicules et lire l'explication de l'Amoureux et de l'Explorateur.
- **Spec** : `vehicules.feature` — la Règle « Quatre câblages, quatre caractères » fixe le vrai comportement du simulateur,
  le scénario `@bug` fixe le texte fautif.

## Défauts d'usage

### C5 — « Allumer une LED » : le banc d'essai oublie mes réglages dès que je passe par la page 1 ou par le défi
- **✅ corrigé le 22/12** (`rayons/robots/livres/fabriquer-led.js:24, 60, 142`) : la page 1 et le défi imposent toujours leurs réglages, mais ne remplacent plus ceux que l'enfant a gardés.
- **Quoi** : le banc enregistre piles, couleur, résistance (`livre.garder('banc', …)`), mais la page 1 le remet d'office sur
  2 piles / rouge / 220 Ω et la page du défi sur les piles du défi. En tournant les pages de « Une LED a un sens » à
  « Et après ? », mes 3 piles redeviennent 2 ; et dès que la page 1 est affichée, tout est remis à zéro.
- **Où** : `rayons/robots/livres/fabriquer-led.js` — `entree` de la page 1 (`app.banc.regler({ piles: 2, … })`) et `poserDefi`.
- **Spec** : `fabriquer-led.feature`, scénario `@bug` « Défaut : en tournant les pages à travers le défi, mes 3 piles redeviennent 2 piles ».

### C7 — « Les capteurs cachés de ta tablette », page « Un robot qui tient debout » : erreur dans la console
- **✅ corrigé le 22/12** (`rayons/robots/livres/capteurs-tablette.js:310`) : l'indice de la première image ne peut plus être négatif.
- **Quoi** : au verrou de l'hypothèse, la console reçoit « <g> attribute transform: Expected number, "…translate(0 84) rotate(undefined)" ».
  Rien de visible pour l'enfant (le robot est dessiné à l'image suivante).
- **Où** : `rayons/robots/livres/capteurs-tablette.js:310-311` — `rotate(${angle})` reçoit un angle non défini au premier dessin :
  l'indice lu dans le tableau des angles peut être négatif à la première image (cause précisée à la revue du 21/12).
- **Reproduire** : ouvrir la page, choisir une carte et une raison, verrouiller, regarder la console.
- **Spec** : aucune (rien à l'écran). Une erreur de console de ce genre doit faire échouer le scénario qui la provoque
  (surveillance posée dans `tests/specs-etapes/monde.mjs`).

### C8 — « Voir avec des échos », page « Freiner avant le mur » : « 19 cm » annoncé, autre chose mesuré
- **Confirmé, ✅ corrigé le 22/12** (`rayons/robots/cerveau/labo.js:29-36`) : le tableau de bord tirait dans le hasard du robot à chaque image, ce qui décalait le bruit lu par le cerveau ; le robot du labo ne s'arrêtait donc pas toujours là où le livre l'avait calculé. Le tableau a maintenant son propre hasard : la bulle dit « Arrêté à 19,0 cm », comme la comparaison (scénario ajouté dans `ultrason.feature`). La jauge de l'ultrason garde son petit bruit de mesure (c'est le sujet de la page d'avant).
- **Quoi** : la comparaison annonce « Le résultat : 19 cm », alors que la jauge de l'ultrason du robot arrêté affichait
  16,5 cm lors d'un essai (la mesure a son bruit et le robot roule encore entre deux lectures). L'enfant qui compare
  les deux nombres ne retrouve pas le résultat annoncé.
- **Où** : `rayons/robots/livres/ultrason.js` (`arretCalcule` pour la réponse, `cerveauArret` + bruit pour l'animation).
- **Spec** : `ultrason.feature` fixe la comparaison ; la règle de calcul dit « entre 17 et 20 cm ». Pas de `@bug` : le scénario
  lit le résultat annoncé, qui est juste ; l'écart avec la jauge n'a pas été rejoué.

### C9 — « Fabriquer une puce », page du jeu de la photolithographie : « 🔄 Nouvelle galette » n'arrête pas la démonstration
- **✅ corrigé le 22/12** (`rayons/robots/puce/litho.js:94`, `rayons/robots/livres/fabriquer-puce.js:92-93`) : le bouton prévient le livre, qui arrête sa démonstration. Scénario ajouté dans `fabriquer-puce.feature`.
- **Quoi** : après le verrou de l'hypothèse, le livre joue les 5 étapes tout seul (une toutes les 450 ms). Si l'enfant
  touche « 🔄 Nouvelle galette » avant la fin, les étapes restantes s'appliquent à la galette neuve et le message
  « Nouvelle galette, dopée P. » est aussitôt remplacé (par exemple par « On enlève toute la résine. On voit les zones dopées. »).
- **Où** : `rayons/robots/livres/fabriquer-puce.js` (boucle de `reveler`, lignes 106-115) ; le bouton de
  `rayons/robots/puce/litho.js:94` ne lève pas le drapeau `fini`.
- **Spec** : `fabriquer-puce.feature`, « Après mon hypothèse, je refais les étapes moi-même sur une nouvelle galette », attend
  la fin de la démonstration avant de toucher le bouton. Pas de `@bug` : aucun scénario n'attend le comportement fautif.
  Trouvé le 21/12/2026 (le scénario échouait une fois sur deux selon la vitesse).

### Petites observations (pas des défauts sûrs : pas de numéro, pas de `@bug`)
⏸ non corrigées le 22/12 : ce ne sont pas des défauts sûrs, elles restent à trancher par Clément.
- **Composants, « Un œil très simple »** : le texte dit que la LED « s'éteint presque », le dessin ne descend jamais sous
  25 % d'éclat (plancher de la formule dans `composants.js`).
- **Transistor, « Amplifier »** : la comparaison dit 11,4 mA, la page et l'appli disent 11 mA (arrondis différents).
- **Planche « Dans la puce »** : la zone bloquée avant l'hypothèse (`.hyp-bloque-puce`) n'arrête que le doigt
  (`pointer-events: none`) ; au clavier, les curseurs répondent encore.
- **Dopage, « Branchons la pile »** : après le verrou, rien ne change dans le cristal tant que l'enfant n'a pas dopé puis
  branché lui-même : le « résultat » de l'étape 3 ne se voit pas tout de suite.
- **Les sens des robots, « Sentir ses propres roues »** : la conduite du robot reste bloquée tant que la deuxième
  hypothèse (celle de l'appli, « Après 40 crans ») n'est pas verrouillée, alors que le texte de gauche invite à conduire
  dès la première (« Maintenant, conduis le robot… »).
- **Plus vite, moins vite…, « La table de vérité »** : le texte promet que la table se remplit « chaque fois que tu
  essaies une position » ; en fait le verrou de l'hypothèse la découvre entièrement d'un coup.
