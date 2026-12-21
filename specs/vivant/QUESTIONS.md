# Questions — rayons « Le vivant » et « Faire de la science »

Aucune n'a arrêté le travail : le choix de la dernière colonne est appliqué.

| N° | Question | Choix appliqué |
|---|---|---|
| 1 | Réutiliser les étapes génériques des autres dossiers, ou écrire les miennes ? | Les étapes partagées d'origine (`commun-hypothese.mjs`) sont réutilisées. Le reste est dans `vivant-commun.mjs`, avec des phrases distinctes (« … du livre », « dans l'appli ») pour ne heurter aucune étape existante. |
| 2 | La consigne parle de l'aide « ❓ Comment lire », mais le vivant affiche « 📖 Comment lire X » (dépliée) et la science « ❓ Comment lire ce graphique » (repliée). | Les specs décrivent les deux libellés réels, avec deux étapes distinctes. À harmoniser ? |
| 3 | Les trophées n'ont pas de nom affiché à l'enfant. | Les étapes les nomment par leur clé (« mission-superpousse », « frise », « hasard »). |
| 4 | « Pas d'exemple morbide » : jusqu'où ? Les livres des machines disent qu'une idée « est morte » ; les livres des champignons disent « mortel » et « cadavres ». | Science : les listes de mots des tests existants, sur les 9 livres hors machines ; pour les machines, un scénario dit que « mort » ne vise que des idées éliminées. Vivant : pas de liste de mots (les mots de sécurité sont voulus) ; la règle « jamais de jeu comestible ou mortel » est couverte à part. |
| 5 | Poser un modèle en blocs : vrai glisser-déposer ou API de l'éditeur ? | API de l'éditeur, formulée de façon neutre (« le modèle … est posé en blocs »). Les vrais gestes sont déjà dans `tests/science-machines.cjs`. |
| 6 | Contenu tiré au hasard (bête mystère, prairie, mesures simulées). | La vérité est lue dans les données de la page, ou le scénario ne cite que ce qui est stable. |
| 7 | Le défaut « réponse donnée sans pari » (CONSTATS n° 1) : scénario qui échoue ou qui décrit ? | Il décrit ce qu'on voit, étiqueté `@bug`, comme dans `specs/commun`. |
| 8 | La mission 1 de « Une expérience honnête » donne un écart de 1,7 cm à chaque essai (tirage fixe). | Le scénario cite 1,7 cm. Si le tirage devient vraiment aléatoire, il faudra le rendre tolérant. |
