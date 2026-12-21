# Constats sur le site (tranche « ordinateur »)

Rien n'a été changé dans le site. Chaque scénario décrit le comportement observé ; ce fichier note ce qui
ressemble à un défaut. Aucun scénario n'est marqué `@bug` : là où le comportement surprend, un commentaire dans
le `.feature` renvoie ici.

## Défauts probables

1. **Processeur v2, « Un labyrinthe qu'on peut casser » : la bulle de « Montre-moi » se trompe de case.**
   Elle dit « vers le nord : la case 7, B2 ». La case 7 est **C2** (la voisine au nord de C3), et la phrase de
   l'appli juste en dessous dit bien « la case 7 (C2) ».
   Code : `rayons/robots/livres/processeur-v2.js`, action `montrer` de cette page.
   Scénario : `livres/processeur-v2.feature`, « Le labyrinthe qu'on casse : "Montre-moi" casse le mur à l'est de C3 ».

2. **Processeur labyrinthe, page « Bonk ! » : la phrase « 💥 Bonk ! Lis la phrase jaune pendant T2 » n'apparaît pas
   quand on joue vite.** Le signal part seulement si le dernier tic dessiné est celui du choc. À « 🚀 à fond »
   (et sans doute avec « ⏩ Une instruction » ou « 🐇 »), plusieurs tics passent entre deux dessins : le
   programme finit, le compteur montre bien « 💥 1 bonk », mais la phrase reste cachée. Elle apparaît en
   avançant tic par tic (6 fois « ⏭️ Un tic »).
   Code : `rayons/robots/livres/souris-processeur.js` (`ticParTic`, `quand`), `logique/vue-cpu.js` (`boucle`).
   Scénario : `livres/souris-processeur.feature`, « Bonk : trois AVANCER ne font pas trois cases ».

3. **Mon processeur fabrique des labyrinthes : l'explication d'une ligne de sous-programme disparaît aussitôt.**
   Tant qu'un bloc est choisi (c'est le cas à l'ouverture de la page), toucher une ligne d'un sous-programme
   dans le code machine affiche « 🔗 Case 48 : RETOUR, dans le sous-programme… », puis Blockly lâche le bloc
   choisi et le message redevient « 🔗 Touche un bloc… » en moins de 50 ms. Il faut toucher la ligne une 2e fois.
   Code : `rayons/robots/logique/atelier-generateur.js` (`lierLigne`, puis l'écouteur `SELECTED` → `lierBloc(null)`).
   Scénario : `livres/processeur-generateur.feature`, « Une instruction d'un sous-programme n'appartient à aucun bloc ».

4. **Les portes logiques, « tout essayer » (ET, OU) : le réglage de départ ne compte pas.**
   Le compteur n'ajoute un réglage que quand on bascule un interrupteur. Le réglage affiché à l'ouverture
   (A = 0, B = 0) n'est compté qu'en y revenant : l'enfant qui a vu les 4 cas doit en faire un 5e.
   Code : `rayons/robots/livres/portes-logiques.js` (`compteur()`, événements `valeurs` / `bascule`).
   Scénario : `livres/portes-logiques.feature` (le scénario revient exprès à A = 0, B = 0).

## Petites choses à relire (pas des pannes)

5. **Processeur v2, « Une instruction, deux octets »** : l'exemple dit « code 1, nombre 200 = CHARGER 200 ».
   Le code 1 est CHARGER *la case* 200 (une adresse) ; « CHARGER LE NOMBRE 200 » est le code 8, celui que montre
   le tableau juste à côté. Le mot « nombre » peut embrouiller.

6. **Juge des programmes en octets : « ton programme affiche rien au lieu de 42 »** (mémoire vide).
   La phrase est correcte pour une liste (« affiche 3, 2 au lieu de… ») mais sonne mal avec « rien » ;
   « n'affiche rien » serait plus naturel. Code : `logique/emulateur.js` (`fauteProgramme`).

7. **Deux comptes de niveaux différents, tous deux voulus** : l'arbre du labo annonce « sur 56 », le grand voyage
   de « Du bloc au binaire » « sur 45 » (il s'arrête avant les étages de la souris). Rien à corriger, mais un
   enfant qui compare les deux pages peut se poser la question.
