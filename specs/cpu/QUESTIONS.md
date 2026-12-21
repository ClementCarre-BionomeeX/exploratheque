# Questions rencontrées, et le choix appliqué (tranche « ordinateur »)

Aucune de ces questions n'a arrêté le travail : le choix recommandé a été appliqué, il se change facilement.

1. **Une fonctionnalité par livre, ou garder les 6 fonctionnalités par thème ?**
   Choix : les deux. Les 6 fichiers `specs/cpu/0x-*.feature` restent (corrigés pour « hypothèse d'abord ») ;
   chaque livre a en plus son fichier dans `specs/cpu/livres/`. Les livres « processeur » et
   « programmer-processeur » restent décrits par `04` et `05`, qui étaient déjà des fonctionnalités de livre.
   À décider : renommer `04` et `05` en `livres/processeur.feature` et `livres/programmer-processeur.feature` ?

2. **Faut-il monter chaque défi à la main dans le navigateur ?**
   Choix : non. Vrais gestes sur les petits niveaux (poser une porte, tirer des fils, basculer, Vérifier) ;
   pour les gros, le montage de référence est chargé sur le plan, et l'étape le dit. Tous les niveaux sont
   jugés au moins une fois côté moteur.

3. **Les programmes en blocs (Blockly) : gestes ou API ?**
   Choix : toucher la réserve quand le scénario parle de poser des blocs (programmer-blocs,
   programmer-processeur) ; charger par l'API pour les solutions et les programmes faux (« est chargé »).

4. **Comportements douteux du site : `@bug` ou comportement observé ?**
   Choix : comportement observé, avec un commentaire dans le scénario et une ligne dans `CONSTATS.md`
   (4 défauts probables). Ainsi la tranche reste verte ; quand le site sera corrigé, ces scénarios
   échoueront et il faudra les réécrire dans le bon sens.

5. **Les grilles au hasard de « Programmer avec des blocs ».**
   Choix : une étape « un hasard du navigateur fixé d'avance » remplace `Math.random` par une suite toujours la
   même, pour les trois scénarios du défi « si ». Sans cela, 1 fois sur 127 environ le couloir est plein
   d'étoiles et le piège du livre ne rate pas.

6. **« Programmer avec des blocs » est sur la planche « 🤖 Le cerveau du robot », pas sur celle de l'ordinateur.**
   Il était dans la liste de la tranche : il est couvert ici (`livres/programmer-blocs.feature`), avec le code
   de `rayons/robots/blocs/`. À vérifier qu'aucune autre tranche ne le décrit aussi.

7. **Les nombres mesurés (vitesse, moyennes du compteur d'instructions).**
   Choix : vérifier la forme et l'ordre, pas la valeur (voir `COUVERTURE.md`). Les moyennes du juge
   (« En moyenne 760 instructions par labyrinthe ») sont fixes (graines fixes) et sont vérifiées telles quelles.

8. **Durée du passage complet : environ 8 minutes** (402 scénarios, machine partagée). Proche de la limite de
   10 minutes d'une commande ; si la tranche grossit, la lancer en deux moitiés (`specs/cpu/*.feature`, puis
   `specs/cpu/livres/*.feature`).
