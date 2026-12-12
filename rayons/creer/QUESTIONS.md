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
