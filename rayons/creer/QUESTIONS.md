# Questions du rayon « Créer et raconter »

## BD (planche 🎨 : bd-lire, atelier-bd)

Choix faits sans attendre (à revoir si besoin) :

- **Niveau** : bd-lire suit la correction de Clément (niveau du reste du site, ~10 ans) : 12 pages, vocabulaire complet (planche, gouttière, ellipse, plans, angles, rythme, hors-champ, phylactère…). L'atelier garde de très gros boutons.
- **Gomme** : elle masque tout ce qui a été dessiné *avant* elle dans le calque « dessin » (traits et personnages), pas les décors ni les bulles. Pour enlever un objet entier : 👆 Choisir puis 🗑.
- **Découpage dans les cases** : les décors, personnages et images posés dans une case y sont découpés (bouton « ✂ » pour l'enlever) ; les traits, autocollants, bulles et bruits peuvent déborder, comme dans les vraies BD.
- **Images importées** : réduites à 1600 px au plus et gardées en data: URL dans IndexedDB (pour que l'export PNG et l'impression marchent). Une BD passée par l'adresse #bd= ne transporte pas ces images.
- **Personnages** : gardés dans la BD et aussi dans une réserve commune (IndexedDB « persos ») pour les retrouver dans toutes les BD. Modifier un personnage le change dans toutes ses cases ; l'humeur se choisit case par case.
- **Exemple ouvert deux fois** (`&exemple=<id>`) : la 2e fois, l'atelier rouvre la BD déjà créée (champ `source`) au lieu d'en faire une copie.
- **Badge** : celui du livre des licences (rayons/creer/droits/badge.js, branche creer-droits fusionnée) ; il se redessine quand on change le titre ou le nom de l'auteur.
- **PDF** : pas de bibliothèque PDF ; « 🖨️ Imprimer » ouvre l'impression du navigateur (une page A4 par feuille, portrait et paysage mélangés), où l'on peut choisir « Enregistrer en PDF ».

## HISTOIRE (planches ✍️ Raconter une histoire et 📜 Mythes, légendes et genres)

Choix faits sans attendre (à revoir si besoin) :

1. **Niveau** : suivant la correction de Clément, les livres visent le niveau du reste du site (~10 ans, vrais mots expliqués : protagoniste, antagoniste, adjuvants/opposants, schéma narratif complet, point de vue, analepse, deus ex machina), avec gros boutons et « 🔊 Lis-moi » partout.
2. **Les 5 étapes** : « Il était une fois / Un jour / Alors / Tout à coup / Finalement » ; « Tout à coup » est rangé sous l'élément de résolution (le moment décisif).
3. **Six paires d'exemples BD** au lieu de 4-5 : on a ajouté « le rythme » (taille des cases, case muette). Les JSON sont fabriqués par `rayons/creer/histoire/fabriquer-exemples.mjs` depuis `exemples-source.js` (le test vérifie qu'ils sont à jour).
4. **Fiches personnage** gardées dans `localStorage` (clé `exploratheque.creer.histoire.fiches`), partagées par tous les livres des deux planches ; converties en personnage du format BD (le robot et le dragon sont approchés : tête carrée, oreilles d'ours).
5. **Simplifications assumées** et dites dans le texte : les 12 étapes de Vogler regroupées en 8, les 31 fonctions de Propp en 8 cartes (regroupement de notre choix, numéros des fonctions indiqués).
6. **Mythes racontés sans violence** : Thésée « affronte » le Minotaure (pas de tribut dévoré), Perséphone sans l'enlèvement, Prométhée sans le châtiment, Pandore sans liste des maux.
7. **« Téléphone arabe »** : appelé « jeu du téléphone » (l'autre nom existe aussi sur Wikipédia).
8. **Constellations** : il n'y a pas (encore) de livre d'astronomie sur le site, donc pas de lien ; la Grande Ourse est dessinée dans « Pourquoi les mythes ? ».
9. **Clin d'œil à l'arbre du vivant** (contes-types) : présenté comme une comparaison (« un peu comme »), sans affirmer d'étude scientifique sur les arbres de contes (non sourcée ici).
10. **Mélusine, la ville d'Ys** : non citées faute de source téléchargée (seule la Tarasque l'est).
11. Les ids et couleurs de la planche 📜 (`mythes-familles`, `voyage-heros`, `contes-propp`, `genres`, `mythes-pourquoi`) sont de notre choix.
