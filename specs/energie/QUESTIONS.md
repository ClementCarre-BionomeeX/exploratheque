# Questions restées ouvertes — rayon « L'énergie »

Aucune n'a arrêté le travail : pour chacune, le choix appliqué est dit, et il se défait facilement.

1. **Où noter les défauts d'écriture des nombres de l'hypothèse (CONSTATS n° 4, 7, 8, 10) ?**
   LISEZMOI demande de noter les défauts de `commun/hypothese.js` une seule fois dans `specs/commun/CONSTATS.md`, qui
   n'est pas dans cette tranche. Choix appliqué : numérotés ici (ils se voient dans des pages précises du rayon, qui
   pourrait aussi les régler en passant un `format`), avec un paragraphe « Pour specs/commun/CONSTATS.md » prêt à
   recopier. À décider : les déplacer dans commun, ou les laisser ici.
   → 22/12 : laissés ici et corrigés (dans `commun/hypothese.js` et, pour 273,15, par un `format` dans les deux pages).

2. **`specs/DEFAUTS.md` et `specs/LISEZMOI.md` ne sont pas à jour pour ce rayon.**
   Ils sont hors de la tranche. Choix appliqué : rien n'y a été écrit ; les dix lignes à ajouter sont les dix titres
   de `CONSTATS.md`.
   → 22/12 : `specs/DEFAUTS.md` a sa section « L'énergie » (dix lignes, toutes ✅). `specs/LISEZMOI.md` reste à mettre à jour
   (193 livres, treize dossiers).

3. **La réussite d'un défi de l'atelier après « Montre-moi une chaîne qui marche » : défaut ou non ?**
   Dans « Rien ne se perd » (CONSTATS n° 2), la chaîne EST la réponse : la donner puis la valider est un défaut.
   Dans l'atelier, la chaîne n'est qu'une étape, l'hypothèse en joules reste à faire. Choix appliqué : décrit comme
   comportement normal (`07-machine.feature`), signalé en remarque.

4. **Comment vérifier « les billes vont plus vite » ?**
   Choix appliqué : on mesure, dans chaque boîte, le plus long chemin fait par une bille pendant un dixième de
   seconde, cinq fois, et on garde la médiane (les rebonds faussent une simple somme). C'est cette mesure qui a montré
   le défaut n° 1.

5. **Simulations au hasard (boîtes de billes, deux blocs).**
   Choix appliqué : les scénarios navigateur n'attendent que des faits sûrs (le total des billes ne change pas, le
   compteur avance, « à droite » finit par dépasser 5, 4 billes reviennent tous les 14 à 18 échanges en moyenne après
   500 retours, 100 billes ne reviennent pas). Les lois exactes sont vérifiées sans navigateur, avec le hasard à
   graine du site, dans `00-calculs.feature`.

6. **Les étapes du parcours et « Et maintenant ? »** réutilisent les steps communs de `commun-site.mjs` plutôt que
   d'en écrire de nouveaux. Si ces steps changent de formulation, `00-rayon-et-parcours.feature` devra suivre.

7. **Le curseur du froid qui ne peut pas dépasser le chaud** est poussé par programme (le step commun « je règle le
   curseur » exige que le curseur arrive à la valeur demandée). Le step est formulé au passif : « le curseur … est
   poussé vers 450 ».
