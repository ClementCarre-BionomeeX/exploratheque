<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Rayon ⚡ L'énergie : questions à revoir

Choix faits sans attendre (règle « décider et avancer ») ; à confirmer ou changer.

1. **La pomme du joule** : la consigne disait « une pomme de ~100 g » ; Wikipédia (Joule) dit 101,97 g pour exactement 1 J. Le livre cite 101,97 g et dit « une petite pomme ».
2. **La batterie de téléphone** (demandée dans les estimations) : aucune source téléchargée ne donne son énergie en joules ; remplacée par la **pile AA** (9 000 J, sourcée) et la barre chocolatée (1,2 million de J). À ajouter si on trouve une source (ex. une page sur les batteries de smartphone).
3. **Le biscuit** : pas de valeur sourcée pour « un biscuit » ; c'est une **barre chocolatée** de 280 kcal (Orders of magnitude (energy)) qui sert d'exemple.
4. **Rendements de l'atelier** : choisis dans les fourchettes sourcées quand il y en a (panneau 20 %, batterie 85 %, muscles 20 %, LED 50 %, ampoule 5 %, éolienne 40 %) ; **sans source chiffrée** : dynamo 80 %, turbine 90 %, treuil 90 %, bouilloire 90 %. Tous dits dans le tableau de la page 1 de l'atelier et dans `donnees/SOURCES.md`.
5. **LED 50 %** : la source dit « les meilleures LED changent plus de la moitié de l'électricité en lumière » ; une LED ordinaire fait moins. Le livre dit « on a dessiné une LED à 50 % ».
6. **Parts de l'électricité** (barrages 14 %, Soleil 9 %, vent 8 %, nucléaire 9 %) : années différentes selon les pages (2025, 2023) ; dites sous le graphique.
7. **Mélange mondial** : on montre l'« offre d'énergie totale » 2024 en exajoules (fossiles ≈ 87 %) ; la page Wikipédia dit aussi « 80 % de la consommation en 2022 » (autre mesure) : on n'affiche que la première pour ne pas mélanger deux chiffres.
8. **Ton calme** : pas de climat ni de CO₂ dans « D'où vient notre énergie ? » (la consigne : factuel, sans angoisse). Une phrase dit seulement que les fossiles mettent des millions d'années à se former. À ajouter plus tard si Clément le souhaite, sobrement.
9. **Repères de température** 0 °C, 37 °C, 100 °C : sans source téléchargée (définition de l'échelle Celsius, connaissance commune).
10. **kJ/mol** : le livre « Le joule » prend l'exemple de 500 kJ/mol (pas une valeur d'élément) et renvoie vers `atomes/atome`. Quand la branche couches-suite (énergies d'ionisation en kJ/mol) sera intégrée, on peut : (a) citer l'énergie du sodium (496 kJ/mol) ; (b) ajouter le prérequis `atomes/atome` → `energie/joule` ou l'inverse (`energie/joule` comme prérequis du défi kJ/mol de l'atome). Pas fait maintenant : l'atome sur main n'a pas encore les kJ/mol.
11. **Prérequis** : `probabilites/fractions` n'est pas un prérequis direct de l'entropie (il l'est déjà de `probabilites/somme-deux-des`, ce serait un doublon) ; la page « 1 sur 2¹⁰ » s'en sert.
12. **Parcours** : deux parcours, « ⚡ Comprendre l'énergie » (but : l'atelier) et « 🔥 Les lois de la chaleur » (but : le zéro absolu). « D'où vient notre énergie ? » et « La vie et la flèche du temps » ne sont dans aucun parcours (ce ne sont des marches vers rien) ; on peut en faire le but d'un 3e parcours plus tard.
13. **Modèles simplifiés** dits dans les livres : la chaleur en « grains » qui sautent au hasard (deux blocs) ; les billes d'Ehrenfest ; la rampe en arc de cercle. Le temps moyen de retour 2ⁿ (théorème de Kac) est affirmé sans source téléchargée, mais vérifié par simulation dans `tests/energie-check.mjs`.
14. **Machine à mouvement perpétuel « de seconde espèce »** (le bateau qui pompe la mer) : la source dit « viole le premier et/ou le second principe » ; le nom « seconde espèce » n'est pas dans la source téléchargée.
15. **Uranium** : on dit seulement que son énergie « ne vient pas de la lumière du Soleil » (pas d'histoire des supernovæ, non sourcée).
16. **Liens retour** ajoutés à la dernière page de `probabilites/somme-deux-des`, `probabilites/classiques` et `cartes/combien-de-facons` (« 🔥 Pour aller plus loin : l'entropie »). Pas trouvé de livre « convergence » dans le rayon probabilités : la phrase de `somme-deux-des` sur « beaucoup de lancers » est la plus proche.
