# Questions et choix — specs du rayon « Les robots » (hors « Comment pense un ordinateur »)

Chaque point : la question, puis le choix appliqué sans attendre.

1. **Les 8 scénarios d'origine de `specs/ateliers/labo-circuits.feature` nomment les pièces par leur identifiant de code
   (« led », « ledSeule »).** Leurs étapes vivent dans `tests/specs-etapes/ateliers.mjs`, hors de mon lot.
   → Laissés tels quels (ils passent). J'ai ajouté deux Règles `@navigateur` avec mes propres étapes, qui nomment ce que
   l'enfant voit. À reprendre par qui possède `ateliers.mjs`.

2. **Formulations d'étapes proches de celles d'autres lots** (« la page de gauche dit », « l'appli de droite dit »…).
   → Mes étapes ont leurs propres phrases (« je lis « … » dans l'appli », « … dans la page de gauche ») dans
   `robots-commun.mjs` ; je réutilise seulement, à l'identique, « je touche le bouton « … » » (cpu-navigateur.mjs) et les
   étapes d'hypothèse de `commun-hypothese.mjs`. Aucune ambiguïté au dernier passage.

3. **Simulations au hasard ou animées** (cristal de silicium, mesures bruitées de l'ultrason, robot qui roule).
   → Pas de nombre exact à l'écran : « finissent par compter », « la jauge dépasse », « Moyenne de 10 mesures ». Les
   valeurs exactes sont fixées dans les Règles sans navigateur, sur les modules purs.

4. **Jeux à questions mélangées** (« Quel muscle… », « D'accord ou pas d'accord ? », « Qui est qui ? »).
   → La spec porte le tableau complet question → bonne réponse → explication ; l'étape lit la question affichée et
   répond d'après le tableau. Pour « Qui est qui ? », on répond quatre fois la même carte et on relit les quatre explications.

5. **« L'atelier du robot » : assembler les blocs au doigt (Blockly).** C'est la mécanique du livre « Programmer avec des
   blocs », qui appartient à l'autre lot.
   → Ici le programme est posé par le bouton « Montre-moi » de la page (un vrai geste), puis lancé, prédit et jugé. Les
   six missions sont vérifiées sans navigateur (programme d'exemple réussi, programme vide refusé).

6. **Scénarios `@bug` : décrire le défaut ou le comportement voulu ?**
   → Le comportement observé, pour rester verts (consigne du brief), avec un commentaire qui renvoie au constat. À
   inverser quand le site sera corrigé.

7. **Jeux d'adresse en temps réel** (garder la vitesse dans la zone verte 3 secondes, inverser le courant au bon moment,
   niveau à bulle, bille qui roule, suivre la piste 40 secondes à l'écran).
   → Non automatisés : un test au chronomètre serait fragile sur une machine partagée. Leur règle de calcul est couverte
   quand elle existe (collecteur, suiveur de ligne) ; voir COUVERTURE.md.

8. **Vrais capteurs de la tablette** (accéléromètre, boussole). Le navigateur de test n'en a pas.
   → Seul le mode « 🧪 Simulation » est spécifié ; le bouton « 📱 Utiliser les vrais capteurs » n'est pas couvert.

9. **Champs d'hypothèse à virgule.** L'étape partagée « j'écris « N » comme hypothèse » remplit un champ numérique, qui
   refuse « 1,5 ».
   → Dans `actionneurs.feature`, j'écris « 1.5 » (avec un point) ; l'écran, lui, affiche bien « 1,5 ms ».

## Mise à jour après la revue du 21/12/2026

- **`@bug` : une seule règle pour tout le dépôt**, écrite dans `specs/LISEZMOI.md`. Tout scénario dont un « Alors » attend un
  défaut noté dans un `CONSTATS.md` porte `@bug` et le commentaire `# CONSTATS <dossier> n° X` ; la ligne fautive est isolée
  dans un petit scénario. Les choix notés plus haut sur ce sujet sont remplacés par cette règle.
- **Vocabulaire commun** : ouvrir un livre, tourner les pages, lire la page de gauche, l'appli et la bulle, toucher un bouton,
  « Mon hypothèse » se disent d'une seule façon dans tous les rayons (`tests/specs-etapes/commun-livre.mjs` et
  `commun-hypothese.mjs`, tableau dans `specs/LISEZMOI.md`). Les phrases propres à cette tranche citées plus haut ont été réécrites.
- Les nombres de scénarios écrits dans `COUVERTURE.md` datent d'avant cette revue : les scénarios `@bug` isolés en ajoutent quelques-uns.
- Question 1 (identifiants de code dans `specs/ateliers/labo-circuits.feature`) : **réglée**. Les défis sont nommés par le titre de
  leur bouton, les circuits tout prêts par ce qu'ils contiennent (la phrase est vérifiée contre `plans.js`), et les phrases disent
  que le programme pose le circuit.
