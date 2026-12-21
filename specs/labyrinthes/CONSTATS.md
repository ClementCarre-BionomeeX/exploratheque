# Constats — rayons Labyrinthes et Villes (défauts du site vus en écrivant les specs)

Rien n'a été corrigé dans le site. Les scénarios décrivent le comportement observé.
Dans les features, un scénario qui attend un de ces défauts porte `@bug` et le commentaire
`# CONSTATS labyrinthes n° X` (X = le numéro ci-dessous ; la règle est dans `specs/LISEZMOI.md`). Il décrit ce qu'on voit
aujourd'hui : il passe, et il cassera le jour où le défaut sera corrigé. La liste de tous les défauts du site, tous
rayons confondus, est dans `specs/DEFAUTS.md`.

| # | Où | Constat | Gravité |
|---|---|---|---|
| 1 | `commun/hypothese.js` | **Renvoi : voir `specs/commun/CONSTATS.md` n° 10.** Une réponse exactement juste est commentée « Presque pile ! ». C'est un défaut du composant commun, vu ici en premier (Villes, « Le chemin le plus court ») ; il est noté une seule fois, côté commun, et les scénarios `@bug` des labyrinthes et des villes renvoient à « commun n° 10 ». | texte trompeur |
| 2 | `commun/hypothese.js` (champ nombre sur échelle logarithmique) | Le nombre tapé est arrondi sur l'échelle : dans « La promenade au hasard », taper 273 verrouille « 270 pas ». L'enfant ne peut pas parier la valeur exacte. Scénario `@bug` : `specs/labyrinthes/methode-03-promenade-au-hasard.feature`. | UX |
| 3 | `rayons/labyrinthes/boite/hypotheses.js` (variante « comparer ») | « Il n'y a que une boucle… » : il faut « qu'une ». Pas de scénario. | orthographe |
| 4 | `rayons/labyrinthes/livres/automate.js` (bulle de la mesure, vers la ligne 475) | « 1 cases (en violet) coupées », « 1 culs-de-sac » : pas d'accord au singulier. Scénario `@bug` : `specs/labyrinthes/bizarre-1-automate.feature`, « Défaut : la bulle de la mesure écrit « 1 cases » et « 1 culs-de-sac » ». | orthographe |
| 5 | `rayons/labyrinthes/livres/automate.js`, page des réparations | Le texte dit que la tresse laisse « plus de culs-de-sac » ; sur 20 graines il en reste de 0 à 7 après la réparation (`bizarre-1-automate-regle.feature`). « Couper les boucles » laisse de 0 à 3 boucles, ce que le texte annonce (« on se rapproche »). Pas de `@bug` : le scénario décrit le moteur, qui est juste, et ne fige pas le texte. | texte inexact |
| 6 | `rayons/villes/jeu.js` (`modeSaboteur`), atelier des villes | Sur un réseau qui n'est pas tout relié, les villes qui n'avaient déjà **aucun fil** sont comptées comme « coupées » par la panne : couper C–D dans A–B–C–D (E, F, G isolées) annonce « 4 villes coupées ! ». Scénario `@bug` : `specs/villes/8-atelier.feature`, « Défaut : couper le fil C–D annonce « 4 villes coupées ! »… ». | calcul discutable |
| 7 | Villes, pages où le résultat du pari sort d'un essai (`relier` « À toi : le moins de fils », `moins-de-fil`, `chemin-court`, `sans-lever` Königsberg) | Si on quitte ou recharge le livre **pendant** l'essai (pari verrouillé, essai pas fini), le pari est perdu : la carte attend de nouveau l'hypothèse et il faut reparier. Les fils déjà posés, eux, sont gardés et reviennent après le nouveau pari. Scénario `@bug` : `specs/villes/1-relier.feature`, « Mon réseau est gardé, mais un pari resté sans résultat est à refaire… ». | UX |
