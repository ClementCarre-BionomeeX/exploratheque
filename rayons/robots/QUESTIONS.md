
## ⚡ Planche « L'électricité » (agent CIRCUITS)

### État au 11/12 soir
- Rien d'écrit encore : lecture du brief, de ECRIRE-UN-LIVRE.md, commun/livre.js, outils.js, lecture.js et du modèle science/modeles (faits sourcés + brut/ + images.py + tests) terminée.
- Livres faits : aucun. Restent : symboles.js (à committer en premier), solveur MNA (rayons/robots/circuits/solveur.js), bac à sable, puis electricite, circuit, tension-courant, composants, lire-schema, labo-circuits, tests.
- Plan retenu pour la reprise :
  - symboles.js : chaque symbole dessiné de (0,0) à (L,0), pattes aux bouts, `stroke="currentColor"` ; options allume / ferme / couleur / grillee ; `svgSymbole(nom)` pour un SVG autonome ; normes européennes (résistance = rectangle).
  - solveur : vraie analyse nodale modifiée ; pile = source idéale + petite résistance interne ; fil = 0,01 Ω (évite les matrices singulières des fils en parallèle) ; LED/diode = modèle à seuil par morceaux (itération sur les états) ; LED grillée au-delà d'un courant max ; court-circuit = courant de pile > moitié de E/r.
  - bac à sable sur grille : pièces posées sur les arêtes entre deux points (toucher pour poser), inverseur à 3 pattes pour le va-et-vient, vue dessin / vue schéma, multimètre (V entre deux points, A dans une pièce).
  - sources : copier telecharger.py / images.py de rayons/science/modeles/donnees (Wikipédia avec révision, Commons ≤ 640 px).
- Question à venir : le brief dit « 220 V » pour la prise ; la valeur sourcée en France est 230 V. Choix prévu : écrire 230 V (sourcé).
