# Questions du rayon « Créer et raconter »

## Droits (planche ©️ « Ce que je crée m'appartient »)

Décisions prises (recommandation appliquée), à relire :

1. **Niveau.** Correction de Clément en cours de route : pas « 7 ans » mais le niveau du reste du site (≈ 10 ans, en
   profondeur, chaque mot expliqué). Appliqué : droits moraux (paternité, respect, divulgation, retrait/repentir) et
   patrimoniaux (reproduction, représentation, adaptation), exceptions de L122-5 (famille, copie privée, courte citation,
   parodie, enseignement L122-5-4), domaine public (frise de 9 auteurs, dates Wikidata), six licences CC + CC0,
   compatibilité des remix, GPL/LGPL, marque et brevet. Gros boutons et « 🔊 Lis-moi » gardés.
2. **Texte de loi.** Légifrance refuse les téléchargements automatiques (Cloudflare) : le Code de la propriété
   intellectuelle vient du PDF Légifrance publié par l'OMPI (WIPO Lex), version du 13 mars 2025. À comparer à Légifrance
   par un humain si on veut être tout à fait sûr (les articles cités n'ont pas bougé depuis des années).
3. **Badges.** Les logos/icônes Creative Commons sont des marques qu'on ne peut pas modifier : les badges (qui mélangent
   licence, nom, année) utilisent des pictogrammes dessinés pour le site et écrivent « CC BY-SA »… en clair, avec un lien
   vers le résumé officiel. Rien n'est chargé depuis creativecommons.org.
4. **credits.html** (hors de mon périmètre) : ajouter `['Créer : droit d'auteur et licences', 'rayons/creer/droits/donnees/SOURCES.md']`
   dans la liste `sources`. Je ne l'ai pas fait pour ne pas toucher un fichier partagé.
5. **Contrat avec l'atelier BD** : `rayons/creer/droits/badge.js` (élément `{type:'badge', licence:'CC BY-SA', cle, auteur,
   annee, titre, url, w, h}` + `badgeSVG(el)` SVG autonome + `dernierBadge()` lu dans localStorage
   `exploratheque.creer.droits.badge`). Le livre « Choisis ta licence » dit seulement que l'atelier « pourra retrouver »
   le badge : à ajuster quand l'atelier l'affiche vraiment.
6. **Exemples** : auteurs imaginaires (Sacha, Nour, Lou, Max), une Mamie qui reçoit un dessin, une maîtresse qui montre un
   extrait. La durée « 70 ans après » est dite sobrement (« après la vie de l'auteur »), sans insister.
7. **CC0 en France** : présenté avec la nuance « le droit au nom ne s'abandonne pas » (L121-1 inaliénable ; CC0 renonce
   « dans la mesure permise par la loi »). C'est une lecture prudente, pas un avis juridique.
8. **« Tous droits réservés »** est proposé comme un vrai choix dans le questionnaire (réponse « non » à la 1re question).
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
## 🛠️ Les méthodes des écrivains (agent MÉTHODES)

Décisions prises sans attendre (à revoir si besoin) :

1. **Six livres** : Jardinier ou architecte ?, Partir de la fin, Partir du début et déambuler, La méthode du flocon, Contraintes et à plusieurs, et un gros livre « Mélanger les méthodes : mon carnet d'écrivain » (le livre « Mélanger » demandé et le carnet réunis, pour ne pas faire 7 livres).
2. **« Cadavre exquis »** : on garde le vrai nom (c'est celui que tout le monde emploie) en expliquant d'où il vient (« exquis » = délicieux, première phrase du jeu) et que c'était un jeu pour s'amuser. Le livre ne s'attarde pas sur le mot « cadavre ». À remplacer par « le jeu de la feuille pliée » si Clément préfère.
3. **Fusil de Tchekhov** : expliqué avec la citation (fusil au mur) car c'est le nom du principe, puis illustré par une clé dorée et une promesse au lecteur, jamais par une arme.
4. **Poe** : on dit qu'il a écrit « Le Corbeau » en partant de la fin, et aussi qu'on ne sait pas s'il a vraiment travaillé ainsi (sourcé). Le sujet du poème (deuil) n'est pas évoqué.
5. **Hemingway (39 fins)** et **Perec (*La Disparition*)** : on ne raconte pas l'intrigue (tristes toutes les deux), seulement la prouesse d'écriture.
6. **Méthode du flocon** : la page d'Ingermanson est protégée par le droit d'auteur, donc `donnees/brut/` n'en garde que de courts extraits cités (pas la page entière). La version du livre est simplifiée à 5 étapes et le dit.
7. **Carnet partagé** : tous les livres de la planche rangent dans le même carnet (localStorage `exploratheque.creer.carnet`), sur l'appareil seulement ; un bouton imprime le carnet.
8. **Vers l'atelier BD** : le flocon (cartes de scènes) et le plan du carnet ouvrent l'atelier avec `#bd=…` (format.js de la branche creer-bd) : une case par scène avec un récitatif. La branche creer-bd est fusionnée dans creer-methodes pour cela.
9. **Prénom dans la phrase du flocon** : repéré par une majuscule (sauf après un mot courant de début de phrase) ; une petite erreur possible sur un mot rare en tête de phrase, sans gravité (c'est un conseil, pas une note).
