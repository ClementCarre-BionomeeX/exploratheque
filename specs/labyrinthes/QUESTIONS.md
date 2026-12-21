# Questions — specs Labyrinthes et Villes (choix appliqués sans attendre)

1. **Aldous-Broder et Wilson : faut-il jouer la partie entière au navigateur ?**
   Choix appliqué : non. La promenade au hasard n'a pas de longueur bornée (plusieurs centaines de gestes possibles).
   Le navigateur joue le début de partie et l'erreur ; la partie complète et la garantie « toujours parfait » sont
   vérifiées sans navigateur dans `00-garantie-et-juge.feature`.

2. **Hypothèses : toutes les cartes, ou deux scénarios par hypothèse ?**
   Choix appliqué : deux scénarios par hypothèse (la bonne réponse, une autre). Toutes les cartes ont été explorées pour
   relever les textes, mais écrire un scénario par carte triplerait la suite sans décrire de règle nouvelle.

3. **Étiquette `@paris` : retirée.** Elle n'existait que dans les rayons Labyrinthes et Villes et n'était décrite nulle part
   (revue du 21/12). Les règles « Hypothèse d'abord, réponse ensuite » se reconnaissent à leur titre. Les trois étiquettes du
   dépôt sont décrites dans `specs/LISEZMOI.md`.

4. **Atelier à blocs : programmes chargés par l'atelier, pas posés au doigt.** Les défis (fabriquer et souris) chargent
   le programme par `app.atelier.charger` / `app.souris.charger`, avec une formulation neutre (« est chargée »). Poser des
   blocs au doigt relève de `specs/ateliers/` (hors de ma tranche).

5. **`specs/ateliers/labyrinthes-blocs.feature`** : les 4 scénarios cassés (bouton « ✔ Vérifie mon programme » disparu,
   « Montre-moi » derrière le verrou) sont réécrits sur le nouveau parcours (pari, verrou, comparaison). Les étapes de
   `ateliers.mjs` devenues inutiles (« je touche le « Montre-moi » du programme qui ne s'arrête jamais », etc.) n'ont pas
   été supprimées : ce fichier n'est pas à moi.

6. **Réussites vérifiées par leur clé.** L'étape « le défi de la page « … » est noté réussi » part du titre de la page
   lu par l'enfant, et retrouve la clé de `livre.reussir` dans une table de l'étape. Quelques scénarios d'atelier plus
   anciens de ma tranche citent encore la clé (« la réussite « … » du livre est gardée ») : à renommer si on veut zéro
   identifiant de code dans les features.

7. **Constat 7 (pari perdu si on recharge pendant l'essai)** : décrit tel quel dans `villes/1-relier.feature`. Si c'est
   un défaut à corriger, le scénario devra changer avec le site.

8. **Valeurs en dur.** Les scénarios Villes citent les km des cartes d'exemple (21,2 km, 12,6 km, 27,4 km…). Si
   `rayons/villes/donnees.js` change, ces nombres changeront : c'est voulu (les nombres font partie de ce que lit l'enfant).

## Mise à jour après la revue du 21/12/2026

- **`@bug` : une seule règle pour tout le dépôt**, écrite dans `specs/LISEZMOI.md`. Tout scénario dont un « Alors » attend un
  défaut noté dans un `CONSTATS.md` porte `@bug` et le commentaire `# CONSTATS <dossier> n° X` ; la ligne fautive est isolée
  dans un petit scénario. Les choix notés plus haut sur ce sujet sont remplacés par cette règle.
- **Vocabulaire commun** : ouvrir un livre, tourner les pages, lire la page de gauche, l'appli et la bulle, toucher un bouton,
  « Mon hypothèse » se disent d'une seule façon dans tous les rayons (`tests/specs-etapes/commun-livre.mjs` et
  `commun-hypothese.mjs`, tableau dans `specs/LISEZMOI.md`). Les phrases propres à cette tranche citées plus haut ont été réécrites.
- Les nombres de scénarios écrits dans `COUVERTURE.md` datent d'avant cette revue : les scénarios `@bug` isolés en ajoutent quelques-uns.
