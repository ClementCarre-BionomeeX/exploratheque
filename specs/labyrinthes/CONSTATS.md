# Constats — rayons Labyrinthes et Villes (défauts du site vus en écrivant les specs)

Rien n'a été corrigé dans le site. Les scénarios décrivent le comportement observé ; un commentaire « Constat » le signale
dans la feature quand le texte observé est fautif.

| # | Où | Constat | Gravité |
|---|---|---|---|
| 1 | `commun/hypothese.js` (comparaison d'un nombre sur échelle logarithmique, vers la ligne 155) | Une réponse **exactement** juste est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ». Vu dans Villes, « Le chemin le plus court », page « Essayer tous les chemins ? » (pari 18, résultat 18). | texte trompeur |
| 2 | `commun/hypothese.js` (champ nombre sur échelle logarithmique) | Le nombre tapé est arrondi sur l'échelle : dans « La promenade au hasard », taper 273 verrouille « 270 pas ». L'enfant ne peut pas parier la valeur exacte. | UX |
| 3 | `rayons/labyrinthes/boite/hypotheses.js` (variante « comparer ») | « Il n'y a que une boucle… » : il faut « qu'une ». | orthographe |
| 4 | `rayons/labyrinthes/livres/automate.js` (bulle de la mesure, vers la ligne 475) | « 1 cases (en violet) coupées », « 1 culs-de-sac » : pas d'accord au singulier. Scénario : `bizarre-1-automate.feature`, « Je parie « Toujours parfait »… ». | orthographe |
| 5 | `rayons/labyrinthes/livres/automate.js`, page des réparations | Le texte dit que la tresse laisse « plus de culs-de-sac » ; sur 20 graines il en reste de 0 à 7 après la réparation (`bizarre-1-automate-regle.feature`). « Couper les boucles » laisse de 0 à 3 boucles, ce que le texte annonce (« on se rapproche »). | texte inexact |
| 6 | `rayons/villes/jeu.js` (`modeSaboteur`), atelier des villes | Sur un réseau qui n'est pas tout relié, les villes qui n'avaient déjà **aucun fil** sont comptées comme « coupées » par la panne : couper C–D dans A–B–C–D (E, F, G isolées) annonce « 4 villes coupées ! ». Scénario : `villes/8-atelier.feature`, « Le saboteur de l'atelier… ». | calcul discutable |
| 7 | Villes, pages où le résultat du pari sort d'un essai (`relier` « À toi : le moins de fils », `moins-de-fil`, `chemin-court`, `sans-lever` Königsberg) | Si on quitte ou recharge le livre **pendant** l'essai (pari verrouillé, essai pas fini), le pari est perdu : la carte attend de nouveau l'hypothèse et il faut reparier. Les fils déjà posés, eux, sont gardés et reviennent après le nouveau pari. Scénario : `villes/1-relier.feature`, « Mon réseau est gardé… ». | UX |
