// SPDX-License-Identifier: LGPL-3.0-or-later
// Revue humaine de l'audit « démarche scientifique » pour un rayon (fusionnée par tests/demarche-revue.cjs).
const conv = (c, note, statut) => ({ c, note, statut: `converti : ${statut}` });
const garde = (c, note, statut) => ({ c, note, statut: `gardé : ${statut}` });
const montre = (note = '« Montre-moi » qui montre, sans question') => garde('c', note, 'un « Montre-moi » montre, il ne pose pas de question');

module.exports = {
// Revue humaine du rayon vivant (hypothèse d'abord, 19/12) : à coller dans tests/demarche-revue.cjs
  // --- planche commun
    'vivant/arbre-du-vivant': { note: 'Explorer l\'arbre reste libre ; les questions de cousins et l\'atelier passent par l\'hypothèse.', pages: {
      1: { c: 'c', note: 'toucher deux espèces dans l\'arbre (exploration libre)', statut: 'gardé : exploration de l\'outil, pas de question' },
      2: { c: 'c', note: '« Montre-moi » deux paires d\'espèces', statut: 'gardé : un « Montre-moi » montre la lecture de l\'arbre' },
      3: { c: 'c', note: '« Montre-moi » une bactérie et l\'humain', statut: 'gardé : un « Montre-moi » montre' },
      4: { c: 'b', note: 'chêne ou goliath ? ✅/❌ en un clic, reposé à chaque visite ; la réponse écrite (signal commun « reponse ») déjà visible après une autre page', statut: 'converti : Mon hypothèse dans la page (rappel, parce que : ressemblance / branches / héritage), arbre bloqué jusqu\'au verrou, comparaison qui explique la fourche, réponse dans data-quand="hypothese-cousin-amanite"' },
      5: { c: 'b', note: 'requin lutin ou humain ? idem', statut: 'converti : même hypothèse (cousin-baudroie), la surprise de l\'os expliquée' },
      6: { c: 'b', note: 'baudroie ou goliath ? idem', statut: 'converti : même hypothèse (cousin-calmar)' },
      7: { c: 'b', note: 'questions au hasard en boucle, ✅/❌', statut: 'converti : une hypothèse par question (memoire: false), « Autre question ▶ » après la comparaison' },
      8: { c: 'c', note: 'le tableau des caractères (lecture)', statut: 'gardé : lecture du tableau, le travail se fait page 10' },
      9: { c: 'c', note: '« Montre-moi » regrouper le goliath et l\'isopode', statut: 'gardé : montre la méthode (la colonne la plus rare d\'abord)' },
      10: { c: 'b', note: '« Vérifier » recliquable jusqu\'au trophée, arbre des scientifiques ouvert avant', statut: 'converti : l\'arbre fini = l\'hypothèse ; « 🔒 Je vérifie » une fois (arbre figé, noté dans Tes hypothèses), chaque groupe expliqué ; « Corriger » = nouvelle vérification notée ; trophée seulement du premier coup ; arbre des scientifiques après la 1re vérification' },
      11: { c: 'c', note: '« Montre-moi » le piège requin + calmar (regroupé dans l\'arbre de l\'enfant)', statut: 'converti : hypothèse « proches cousins ? » (parce que : la mer / la colonne vertébrale), le jugement du groupe montré sans toucher à l\'arbre de l\'enfant' },
    } },
    'vivant/fiches-especes': { note: 'Une galerie : on cherche et on filtre librement.', pages: {
      1: { c: 'c', note: '« Montre-moi toutes les fiches »', statut: 'gardé : navigation' },
      2: { c: 'c', note: 'filtres par planche', statut: 'gardé : navigation' },
      3: { c: 'c', note: 'recherche (calmar, scarabée, Amanita)', statut: 'gardé : apprendre à se servir de l\'outil' },
      4: { c: 'c', note: 'tris « les plus grands / les plus profonds d\'abord » qui donnaient les records', statut: 'converti : deux hypothèses compactes (le plus grand, le plus profond) ; les boutons de tri et le tri de l\'appli bloqués jusqu\'aux verrous' },
    } },
    'vivant/duel-especes': { note: 'Un jeu de cartes : chaque manche est déjà un pari (la caractéristique où l\'on se croit le plus fort, carte adverse cachée), une seule fois.', pages: {
      1: { c: 'a', note: 'le duel : un choix par manche, puis la carte adverse', statut: 'gardé : déjà « parier puis voir », sans deuxième essai' },
      2: { c: 'a', note: 'astuces + le même jeu', statut: 'gardé : idem' },
      3: { c: 'c', note: 'imprimer les cartes', statut: 'gardé : pas de question' },
    } },
    'vivant/qui-suis-je-vivant': { pages: {
      1: { c: 'b', note: 'six propositions : une mauvaise réponse se grisait, on recliquait jusqu\'à la bonne', statut: 'converti : une seule hypothèse par être vivant (parce que = l\'indice qui a décidé), l\'indice déjà lu qui la contredisait est cité, indice et réponse bloqués après le verrou' },
      2: { c: 'c', note: 'choisir une planche (nouvelle partie)', statut: 'gardé : un réglage du jeu (le jeu lui-même est converti)' },
      3: { c: 'c', note: 'exemple guidé (calmar colossal, « Un indice de plus »)', statut: 'gardé : « Montre-moi » qui montre ; la réponse passe par l\'hypothèse du jeu' },
    } },
    'vivant/zoom-tailles': { note: 'Le zoom reste une exploration ; les deux questions de fin passent par l\'hypothèse.', pages: {
      1: { c: 'c', note: 'zoom libre', statut: 'gardé : exploration' },
      2: { c: 'c', note: '« Montre-moi cette échelle »', statut: 'gardé : un « Montre-moi » montre (la liste est dans le texte)' },
      3: { c: 'c', note: 'idem', statut: 'gardé : idem' }, 4: { c: 'c', note: 'idem', statut: 'gardé : idem' }, 5: { c: 'c', note: 'idem', statut: 'gardé : idem' },
      6: { c: 'c', note: 'idem', statut: 'gardé : idem' }, 7: { c: 'c', note: 'idem', statut: 'gardé : idem' }, 8: { c: 'c', note: 'idem', statut: 'gardé : idem' },
      9: { c: 'c', note: 'idem', statut: 'gardé : idem' }, 10: { c: 'c', note: 'idem', statut: 'gardé : idem' },
      11: { c: 'c', note: '« Bonus : le champignon géant » : le titre et le texte donnaient la réponse', statut: 'converti : hypothèse baleine / séquoia / armillaire (parce que…), titre neutre, armillaire hors cadre jusqu\'au verrou' },
      12: { c: 'c', note: 'défi des spores en file : le calcul était écrit sous la question', statut: 'converti : estimation (échelle ×10) avant le calcul, calcul dans data-quand' },
    } },
    'vivant/espece': { note: 'Un seul modèle pour toutes les fiches ; l\'hypothèse ne s\'affiche que si la taille est connue.', pages: {
      1: { c: 'c', note: '« Montre-moi sa photo »', statut: 'gardé : un « Montre-moi » montre' },
      2: { c: 'c', note: 'repères de taille (pièce, règle, toi, bus)', statut: 'converti : « combien de fois plus grand (ou plus petit) que toi ? » estimé avant ; la comparaison avec toi et les autres repères après le verrou' },
      3: { c: 'c', note: '« Montre-moi » où il vit', statut: 'gardé : un « Montre-moi » montre' },
      4: { c: 'c', note: '« Montre-moi » ce qu\'il mange', statut: 'gardé : idem' },
      5: { c: 'c', note: '« Montre-moi les faits »', statut: 'gardé : idem' },
      6: { c: 'c', note: '« Montre-moi » sa place dans l\'arbre', statut: 'gardé : idem' },
      7: { c: 'c', note: '« Montre-moi » les liens', statut: 'gardé : navigation' },
    } },

  // --- planche abysses
'vivant/descente': { note: 'Colonne d\'eau à faire défiler sur toutes les pages ; les mesures du tableau (lumière, température, pression) sont voilées tant que l\'hypothèse de la page n\'est pas verrouillée.', pages: {
  1: { c: 'c', note: '« Montre-moi » le sommet de l\'Everest', statut: 'gardé : un « Montre-moi » montre (repère sur la colonne)' },
  2: { c: 'c', note: 'texte donnait l\'ordre des couleurs, puis « Montre-moi » 10 m / 100 m', statut: 'converti : hypothèse « quelle couleur l\'eau avale en premier ? » (rappel : la mer paraît bleue), barres de lumière voilées, réponse écrite et Montre-moi après le verrou' },
  3: { c: 'c', note: '« Y aller » pour chaque étage', statut: 'gardé : navigation dans la colonne' },
  4: { c: 'c', note: 'températures écrites + « Montre-moi la zone de minuit »', statut: 'converti : hypothèse sur la température à 4 000 m (le Soleil chauffe par le haut), parce que (centre de la Terre, glace) discuté, température du tableau voilée' },
  5: { c: 'b', note: 'défi « cherche 100 kg avec la colonne » : on fait défiler jusqu\'à tomber dessus', statut: 'converti : estimation de la profondeur (règle 1 atm / 10 m rappelée), calcul expliqué, pression voilée jusqu\'au verrou' },
  6: { c: 'c', note: 'la tonne au fond écrite, « Montre-moi le fond »', statut: 'converti : estimation des kg sur l\'ongle au fond (appui : 100 kg vers 960 m), calcul expliqué, pression voilée' },
  7: { c: 'c', note: '« Montre-moi » deux animaux', statut: 'gardé : un « Montre-moi » montre' },
  8: { c: 'c', note: '« Montre-moi » la baleine à bec', statut: 'gardé : un « Montre-moi » montre' },
  9: { c: 'c', note: '« Montre-moi » le Trieste, le poisson-limace', statut: 'gardé : un « Montre-moi » montre' },
  10: { c: 'c', note: 'résumé, colonne libre', statut: 'gardé : bilan' },
} },
'vivant/couleurs-abysses': { note: 'Labo des couleurs : les cases (résultat) sont voilées jusqu\'au verrou ; le labo reste libre après.', pages: {
  1: { c: 'c', note: '« Montre-moi » poisson vert sous lumière rouge, explication écrite à côté', statut: 'converti : hypothèse vert / rouge / marron / noir (un objet renvoie sa couleur), labo voilé, Montre-moi après' },
  2: { c: 'c', note: 'profondeurs du 1 % écrites, deux « Montre-moi »', statut: 'converti : estimation de la profondeur du 1 % de rouge (appui : 444 m pour le bleu), liste et Montre-moi après le verrou' },
  3: { c: 'c', note: '« Montre-moi le poisson rouge », profondeur écrite après', statut: 'converti : estimation de la profondeur où il paraît noir (rappel du 1 % rouge et orange), comparaison qui explique l\'écart' },
  4: { c: 'c', note: '« Montre-moi » poisson noir / bleu', statut: 'gardé : un « Montre-moi » montre (comparaison noir / bleu)' },
  5: { c: 'b', note: 'défi cachette : on change de couleur jusqu\'au « Bravo »', statut: 'converti : une seule couleur choisie avec le tableau du 1 %, labo voilé, comparaison chiffrée (sur 100) + liste des couleurs qui cachent' },
  6: { c: 'c', note: '« Montre-moi » poisson ordinaire / poisson-dragon', statut: 'converti : estimation de la portée de la lampe rouge (aller-retour), Montre-moi après le verrou' },
  7: { c: 'c', note: 'résumé, labo libre', statut: 'gardé : bilan' },
} },
'vivant/bioluminescence': { note: 'Trois jeux ; sur les pages d\'un jeu avec question, le jeu est voilé jusqu\'au verrou puis libre.', pages: {
  1: { c: 'c', note: 'lecture (76 % écrit), jeu du leurre libre', statut: 'converti : estimation « sur 100 animaux, combien brillent ? », résultat écrit après le verrou' },
  2: { c: 'c', note: 'lecture (réaction chimique), jeu libre', statut: 'gardé : lecture' },
  3: { c: 'c', note: 'jeu du leurre + « Montre-moi le leurre allumé »', statut: 'converti : hypothèse « leurre éteint : autant / moins / plus ? », comparaison avec une simulation (10 parties : 7,8 contre 0,2 proies), jeu après' },
  4: { c: 'b', note: 'jeu de l\'ombre : curseur réglé à l\'œil, tour après tour', statut: 'converti : hypothèse « plus profond, le ventre brille plus / pareil / moins ? », lumière à imiter chiffrée pour chaque profondeur, jeu après' },
  5: { c: 'b', note: 'jeu du flash : « Rejouer » jusqu\'à être sauvé', statut: 'gardé : jeu de réflexe, la règle (1 à 3 m) est donnée ; il n\'y a rien à deviner' },
  6: { c: 'c', note: 'résumé, jeu libre', statut: 'gardé : bilan' },
} },
'vivant/neige-marine': { note: 'Flocons et barres des grammes voilés jusqu\'au verrou ; règle de Martin utilisée pour estimer.', pages: {
  1: { c: 'c', note: 'lecture, neige libre', statut: 'gardé : lecture' },
  2: { c: 'c', note: '10 % écrit, « Montre-moi : lâche 100 flocons »', statut: 'converti : estimation des grammes qui quittent la surface, appli voilée, Montre-moi après' },
  3: { c: 'c', note: 'règle de Martin + « Montre-moi à 1 000 m »', statut: 'converti : estimation à 1 000 m avec la règle (×10 → 14 %), calcul expliqué' },
  4: { c: 'c', note: '0,42 g écrit, défi « lâche plusieurs fois » (hasard)', statut: 'converti : estimation à 4 000 m (4 fois plus profond, pas 10) ; le défi du hasard reste après le verrou' },
  5: { c: 'c', note: 'deux « Montre-moi » (chaînes alimentaires)', statut: 'gardé : un « Montre-moi » montre' },
  6: { c: 'c', note: 'valeurs 1 % / 40 % écrites, « Montre-moi un endroit très riche »', statut: 'converti : estimation à 40 % (proportionnalité : 4 fois plus au départ), calcul expliqué' },
  7: { c: 'c', note: 'résumé', statut: 'gardé : bilan' },
} },
'vivant/sources-chaudes': { note: 'Onglets thermomètre / marmite voilés pendant l\'hypothèse de la page.', pages: {
  1: { c: 'c', note: 'lecture, thermomètre libre', statut: 'gardé : lecture' },
  2: { c: 'c', note: 'lecture', statut: 'gardé : lecture' },
  3: { c: 'b', note: 'défi « trouve un endroit » : on promène le thermomètre jusqu\'au « Bravo »', statut: 'converti : hypothèse sur la plage de températures (raisonner avec les deux plages), thermomètre voilé puis posé à 36 °C, comparaison par plage' },
  4: { c: 'c', note: '« Montre-moi » 1 000 / 2 500 m, réponse écrite après', statut: 'converti : estimation de la température d\'ébullition à 1 000 m (appui : 100 °C, autocuiseur), marmite voilée, Montre-moi après' },
  5: { c: 'c', note: '« Montre-moi les deux recettes »', statut: 'gardé : un « Montre-moi » montre' },
  6: { c: 'c', note: 'lecture', statut: 'gardé : lecture' },
  7: { c: 'c', note: 'résumé', statut: 'gardé : bilan' },
} },
'vivant/chute-de-baleine': { note: 'Ton sobre gardé (règle de table) : on parle de repas et d\'étapes, pas de la mort de l\'animal.', pages: {
  1: { c: 'c', note: 'curseur du temps libre', statut: 'gardé : exploration de la frise' },
  2: { c: 'c', note: 'défi de calcul ; la réponse apparaissait en bougeant le curseur', statut: 'converti : estimation des jours (15 t à 40 kg/jour), calcul expliqué après le verrou' },
  3: { c: 'c', note: '« Montre-moi après 3 ans »', statut: 'gardé : un « Montre-moi » montre' },
  4: { c: 'c', note: '« Montre-moi après 30 ans »', statut: 'gardé : un « Montre-moi » montre' },
  5: { c: 'c', note: '« Montre-moi après 140 ans »', statut: 'gardé : un « Montre-moi » montre' },
  6: { c: 'b', note: 'défi « place le curseur » jusqu\'au « ✔ »', statut: 'converti : hypothèse de l\'étape à 10 ans avec les durées rappelées, puis la frise va à 10 ans' },
  7: { c: 'c', note: 'résumé', statut: 'gardé : bilan' },
} },
'vivant/fabrique-abysses': { note: 'Atelier : l\'animal construit reste d\'une page à l\'autre ; pendant un défi le juge est voilé, l\'enfant prédit ses points avant de le voir.', pages: {
  1: { c: 'c', note: 'atelier libre', statut: 'gardé : on invente, le juge explique' },
  2: { c: 'c', note: '« Montre-moi un animal rouge » (règles de la couleur)', statut: 'gardé : un « Montre-moi » montre une règle' },
  3: { c: 'c', note: '« Montre-moi de grands yeux »', statut: 'gardé : un « Montre-moi » montre une règle' },
  4: { c: 'c', note: '« Montre-moi un ventre lumineux »', statut: 'gardé : un « Montre-moi » montre une règle' },
  5: { c: 'c', note: '« Montre-moi un corps mou »', statut: 'gardé : un « Montre-moi » montre une règle' },
  6: { c: 'b', note: 'défi « parfait au crépuscule » : on change les traits jusqu\'au « Bravo » affiché', statut: 'converti : juge voilé ; l\'enfant prédit ses points (somme des règles), le verdict cite les choix qui coûtent ; « Une autre version » = nouvelle prédiction' },
  7: { c: 'b', note: 'défi minuit + bonus deux étages, par tâtonnement', statut: 'converti : même prédiction des points pour minuit ; bonus = hypothèse « possible ? » (38 animaux sur 720)' },
  8: { c: 'c', note: 'deux « Montre-moi » de vrais animaux', statut: 'gardé : un « Montre-moi » montre' },
} },

  // --- planche insectes
    'vivant/cle-determination': {
      note: 'La clé vérifie l\'hypothèse : on prédit (groupe de la bête, nombre de questions) puis on suit ou construit la clé.',
      pages: {
        1: { c: 'c', note: '« Montre-moi la clé du livre »', statut: 'gardé : un « Montre-moi » qui montre l\'arbre, sans question' },
        2: { c: 'c', note: 'bête mystère : on suivait la clé (oui / non) sans rien prévoir ; « Une autre bête » à volonté', statut: 'converti : hypothèse compacte du groupe (4 cartes, une seule réponse) avant les questions de la clé ; la comparaison cite la question qui sépare les deux groupes et signale un chemin qui ne collait pas à la photo' },
        3: { c: 'c', note: 'six familles (galerie) et « coléoptère mystère »', statut: 'converti : le coléoptère mystère passe par la même hypothèse (4 familles) ; la galerie des familles reste un « Montre-moi »' },
        4: { c: 'c', note: '« Montre-moi la clé » (règle k − 1 expliquée)', statut: 'gardé : lecture de la règle, utilisée par les défis suivants' },
        5: { c: 'b', note: 'atelier : une question qui ne sépare rien est refusée, on en essaie une autre jusqu\'à finir', statut: 'converti : prédire le nombre total de questions (3 pour 4 bêtes) ; construction bloquée jusqu\'au verrou ; comparaison avec la clé construite (« chaque question a ajouté une case »)' },
        6: { c: 'b', note: 'défi 2 : construire en tâtonnant, la question « 3 questions au pire, est-ce possible ? » restait ouverte', statut: 'converti : hypothèse oui / non verrouillée avant de construire ; réponse (non : chaque question ne met qu\'une famille du côté oui) donnée quand la clé est finie' },
        7: { c: 'b', note: 'défi 3 : huit bêtes, construire jusqu\'à ce que ça marche', statut: 'converti : prédire le nombre total de questions (7) avant de construire, vérifié sur la clé finie' },
        8: { c: 'c', note: 'essayer sa clé sur une bête au hasard', statut: 'gardé : c\'est l\'usage de la clé déjà construite ; on répond en regardant la photo, rien à deviner' },
      },
    },
    'vivant/scarabee-loupe': {
      note: 'Schéma à explorer : les parties qui donneraient la réponse attendent le verrou (fiche « fais d\'abord ton hypothèse », bouton des élytres flou).',
      pages: {
        1: { c: 'c', note: '« Montre-moi le piège du pronotum » donnait la réponse', statut: 'converti : hypothèse « le pronotum, c\'est… » (tout le thorax / l\'avant / l\'abdomen), parce que « où sont accrochées les pattes » ; la partie pronotum du schéma attend le verrou' },
        2: { c: 'c', note: '« Montre-moi les lamelles »', statut: 'gardé : un « Montre-moi » d\'observation' },
        3: { c: 'c', note: '« Montre-moi les mandibules »', statut: 'gardé : un « Montre-moi » d\'observation' },
        4: { c: 'c', note: 'le texte disait « quatre ailes » avant tout', statut: 'converti : combien d\'ailes (2 / 4 / aucune) avec le rappel « coléoptère = ailes en étui » ; ouvrir les élytres seulement après le verrou' },
        5: { c: 'c', note: '« Réponse : il les plie » écrit d\'avance', statut: 'converti : hypothèse compacte (plier / enrouler / dépasser) + parce que (nervures) ; texte de Saito et dépliage après le verrou' },
        6: { c: 'c', note: '« Montre-moi les tarses »', statut: 'gardé : vocabulaire (nombre de tarses), rien à raisonner avant' },
        7: { c: 'c', note: 'récapitulatif, schéma libre', statut: 'gardé : exploration libre du vocabulaire' },
      },
    },
    'vivant/metamorphose': {
      pages: {
        1: { c: 'c', note: '« Montre-moi les quatre stades » (cycle animé)', statut: 'gardé : un « Montre-moi » qui montre' },
        2: { c: 'c', note: 'frise du hanneton, « temps qui passe »', statut: 'gardé : lecture de frise, durées sourcées données comme faits' },
        3: { c: 'c', note: 'frise du lucane', statut: 'gardé : lecture de frise (les « ? » des sources)' },
        4: { c: 'c', note: 'le calcul de la larve (6 × 7 − 4 − 8 = 30 jours) était écrit', statut: 'converti : estimer la durée de la larve à partir du cycle, de l\'œuf et de la nymphe ; frise et cartes floues jusqu\'au verrou ; comparaison qui montre le calcul (piège des semaines / jours)' },
        5: { c: 'c', note: 'la part de vie en larve (≈ 91 %) était écrite', statut: 'converti : « sur 100 jours de sa vie, combien en larve ? » en lisant la frise ; le calcul et l\'encadré à retenir après le verrou' },
        7: { c: 'c', note: '« Montre-moi les deux » (complète / incomplète)', statut: 'gardé : comparaison visuelle, sans question' },
      },
    },
    'vivant/records-insectes': {
      note: 'Calculs « si tu étais un insecte » : on estime d\'abord avec la règle (× 1 141, × 60, × 125 × 3,6), le curseur et le résultat sont flous jusqu\'au verrou.',
      pages: {
        1: { c: 'c', note: 'curseur libre ; le calcul pour 30 kg était écrit', statut: 'converti : estimation du nombre de voitures pour 30 kg (échelle des ordres de grandeur) ; « Montre-moi 20 / 50 kg » et curseur après le verrou' },
        2: { c: 'c', note: 'le texte disait « il ne pourrait pas »', statut: 'converti : hypothèse compacte « un bousier à ta taille tirerait-il autant ? » + parce que (le poids grandit plus vite que la force)' },
        3: { c: 'c', note: '« Montre-moi les géants à l\'échelle »', statut: 'gardé : lecture d\'un graphique à l\'échelle' },
        5: { c: 'c', note: 'curseur de taille, résultat immédiat', statut: 'converti : hauteur du saut pour 1,35 m (règle × 60), dessin et curseur après le verrou' },
        6: { c: 'c', note: 'curseur de taille, résultat immédiat', statut: 'converti : vitesse en km/h pour 1,35 m (× 125 puis × 3,6) ; le retour « 9 km/h » explique le piège de la taille' },
      },
    },
    'vivant/compter-insectes': {
      pages: {
        2: { c: 'c', note: '« Montre-moi une prairie » : marquer, relâcher, reprendre', statut: 'gardé : présentation de la méthode, la règle de trois n\'est donnée qu\'à la page suivante' },
        3: { c: 'c', note: 'l\'appli calculait l\'estimation, puis « Révéler le vrai nombre »', statut: 'converti : l\'enfant estime lui-même (hypothèse compacte dans l\'appli) avant de voir le vrai nombre ; la comparaison donne aussi la règle et dit si l\'écart vient du hasard du filet' },
        4: { c: 'c', note: '500 prairies ; « Montre-moi 10 / 80 » et le choix des filets', statut: 'converti : « avec des filets de 80, les réponses seront… » (serrées / pareilles / étalées) ; choix des filets flou jusqu\'au verrou, puis la série 80 × 80 se construit' },
        5: { c: 'c', note: 'tableau des réponses possibles écrit d\'avance', statut: 'converti : « la formule peut-elle donner 200 ? » (oui / non) ; tableau et graphique cachés jusqu\'au verrou' },
        6: { c: 'c', note: 'défi « trop grande ou trop petite ? », réponse au « Révéler » de la prairie', statut: 'converti : hypothèse compacte verrouillée + parce que (on divise par un plus petit nombre) ; exemple adouci (les marqués se cachent, plus d\'oiseaux qui les mangent)' },
      },
    },
    'vivant/pas-de-geant': {
      pages: {
        1: { c: 'c', note: 'le texte donnait × 9 et × 27 ; curseur libre', statut: 'converti : volume du cube × 3, avec le rappel × 2 → × 8 ; tableau et curseur flous jusqu\'au verrou' },
        2: { c: 'c', note: 'le texte donnait « 10 fois plus » ; curseur libre', statut: 'converti : charge par cm² de patte à × 10 (poids ÷ force = 1 000 ÷ 100) ; trois raisons proposées, dont les deux pièges' },
        3: { c: 'c', note: 'curseur libre avec la ligne de l\'oxygène', statut: 'gardé : on découvre la règle de la diffusion, la question vient page 4' },
        4: { c: 'c', note: 'le texte donnait « 400 fois »', statut: 'converti : temps de diffusion à × 20 avec la règle du carré ; le lucane × 20 montré après le verrou' },
      },
    },
    'vivant/couleurs-insectes': {
      pages: {
        2: { c: 'c', note: 'labo de la couche mince, curseur d\'épaisseur', statut: 'gardé : exploration libre ; la règle exacte (longueurs d\'onde) est hors de portée d\'une estimation à 10 ans' },
        3: { c: 'c', note: 'la réponse (« vers le bleu ») apparaissait dès l\'arrivée', statut: 'converti : hypothèse bleu / rouge / pareil + parce que (trajet plus court) ; curseur d\'angle flou jusqu\'au verrou' },
        4: { c: 'c', note: 'le texte disait « la bosse devient étroite »', statut: 'converti : hypothèse étroite / large / pareille ; curseur des couches flou jusqu\'au verrou' },
        6: { c: 'c', note: 'deux boutons « un œil / l\'autre œil », réponse écrite', statut: 'converti : « à travers le verre qui bloque la gauche, la cétoine paraît… » (rappel : sa lumière tourne à gauche) ; « l\'autre œil » après le verrou' },
        7: { c: 'c', note: 'lunettes, rappel', statut: 'gardé : rappel visuel, sans question' },
      },
    },
    'vivant/bousier-etoiles': {
      pages: {
        2: { c: 'c', note: 'jeu d\'adresse : garder le soleil en place', statut: 'gardé : jeu d\'adresse (pas une réponse à deviner) ; la rectitude mesure le geste' },
        3: { c: 'c', note: 'même jeu avec la lune', statut: 'gardé : jeu d\'adresse' },
        4: { c: 'c', note: 'le texte donnait le résultat étoiles / nuages', statut: 'converti : « sous les nuages, le bousier… » (droit / se perd / s\'arrête) + parce que ; résultat de Dacke et boutons après le verrou' },
        5: { c: 'c', note: 'le résultat du planétarium était écrit', statut: 'converti : « Voie lactée seule : aussi droit / moins / perdus » ; résultat après le verrou' },
        6: { c: 'c', note: 'la conclusion apparaissait dès l\'arrivée', statut: 'converti : estimer la rectitude moyenne sous les nuages (%) ; chemins flous jusqu\'au verrou ; comparaison avec étoiles et Voie lactée' },
      },
    },
    'vivant/bombardier': {
      pages: {
        2: { c: 'c', note: '« Montre-moi un jet au ralenti »', statut: 'gardé : animation qui montre' },
        3: { c: 'b', note: 'équilibrer en tâtonnant (− / +) jusqu\'à la pastille verte', statut: 'converti : prédire le nombre de H₂O₂ (atomes rappelés) ; réglages et tableau bloqués jusqu\'au verrou ; l\'appli pose le nombre prédit et le tableau des atomes vérifie' },
        4: { c: 'b', note: 'même tâtonnement pour « ? H₂O »', statut: 'converti : prédire le nombre de molécules d\'eau, vérifié par le compte des atomes' },
        5: { c: 'c', note: 'animation de la glande', statut: 'gardé : animation qui montre' },
        6: { c: 'c', note: 'le calcul 70 ÷ 500 = 0,14 s était écrit', statut: 'converti : estimer la durée d\'un tir (repère : un clin d\'œil) ; compteur de temps et ralentis flous jusqu\'au verrou' },
      },
    },

  // --- planche champignons
'vivant/securite-champignons': { note: 'Livre de sécurité : pas de jeu « devine s\'il est mortel » (choix volontaire du livre, p. 3) ; les questions portent sur les astuces et les réflexes.', pages: {
  2: { c: 'c', note: 'Montre-moi la fiche danger', statut: 'gardé : un « Montre-moi » montre, il ne pose pas de question' },
  3: { c: 'c', note: 'Montre-moi les couleurs possibles', statut: 'gardé : deviner si un champignon est mortel ferait croire qu\'on peut le deviner' },
  4: { c: 'c', note: 'cartes à retourner (toutes « faux »), sans avis demandé', statut: 'converti : 9 hypothèses compactes « ça marche / ça ne marche pas » appuyées sur la règle de la p. 1, une seule réponse, puis le pourquoi ; « Montre-moi toutes les réponses » ne note rien' },
  6: { c: 'c', note: 'Montre-moi les numéros', statut: 'gardé : un « Montre-moi » montre, il ne pose pas de question' },
  7: { c: 'b', note: '4 situations, on pouvait recliquer jusqu\'au vert', statut: 'converti : une hypothèse compacte par situation (une seule réponse), le bon réflexe expliqué sans juger' },
} },
'vivant/mycelium': { pages: {
  1: { c: 'c', note: 'Montre-moi ce qu\'il y a sous la terre', statut: 'gardé : un « Montre-moi » montre, il ne pose pas de question' },
  2: { c: 'c', note: 'Montre-moi une spore qui germe ; « 1 km dans 10 cm³ » écrit d\'avance', statut: 'converti : estimation (log) des mètres de filament dans un dé à coudre, parce que (finesse), le chiffre écrit apparaît après le verrou ; la germination reste' },
  3: { c: 'c', note: 'Montre-moi l\'échange', statut: 'gardé : animation qui illustre le texte, rien à prédire qui ne soit déjà écrit' },
  5: { c: 'b', note: 'défi de construction jugé en direct, longueur du meilleur réseau visible : tâtonnement récompensé', statut: 'converti : on construit sans voir la référence, « 🔒 Je vérifie mon réseau » une seule fois, comparaison expliquée (troncs communs, lignes droites) ; ↺ Recommencer = nouvelle manche' },
  6: { c: 'c', note: 'bac à sable + « Laisser pousser »', statut: 'converti : hypothèse « le champignon automatique fera moins / autant / beaucoup plus de filament » avant de le lancer (bloqué jusque-là), réponse calculée sur la pousse réelle ; bac à sable libre ensuite' },
} },
'vivant/sporee': { pages: {
  2: { c: 'c', note: 'Montre-moi combien de temps pour compter (durée affichée d\'emblée)', statut: 'converti : estimation des années pour compter 4,65 milliards de spores (rappel : secondes par an), durée floutée jusqu\'au verrou, Montre-moi après' },
  3: { c: 'c', note: 'Montre-moi avec un grand vent', statut: 'gardé : schéma qualitatif au hasard, pas une mesure sur laquelle parier' },
  4: { c: 'c', note: 'Montre-moi avec 1 000 spores, curseurs libres, moyenne écrite', statut: 'converti : hypothèse (aucun / environ 1 / des centaines) avec le calcul rappelé ; « Lâcher » et la moyenne bloqués jusqu\'au verrou' },
  5: { c: 'b', note: 'Montre-moi 4,65 milliards ; défi « règle les curseurs pour 1 en moyenne » réussi par tâtonnement (moyenne affichée en direct)', statut: 'converti : estimation de la moyenne (4 650), puis question compacte « combien de spores pour 1 en moyenne ? » ; les curseurs servent à vérifier après' },
  6: { c: 'c', note: 'étapes de l\'expérience de la sporée', statut: 'converti : hypothèse sur la couleur de la sporée AVANT l\'expérience (lamelles brunes), la dernière étape (le résultat) bloquée jusqu\'au verrou' },
  7: { c: 'c', note: 'Montre-moi le résultat ; la couleur écrite d\'avance', statut: 'converti : même hypothèse remontrée (ou posée), texte des observations après le verrou ; « Montre-moi le résultat » = h.montrer()' },
} },
'vivant/ni-plante-ni-animal': { pages: {
  2: { c: 'b', note: 'tableau oui/non, « Vérifier » recliquable', statut: 'converti : colonne remplie en entier, « 🔒 Je vérifie ma colonne » une seule fois, cases figées, correction expliquée case par case ; ↺ Recommencer = nouvelle manche' },
  3: { c: 'c', note: 'Montre-moi la digestion', statut: 'gardé : un « Montre-moi » montre, il ne pose pas de question' },
  4: { c: 'b', note: 'toucher une place sur l\'arbre, « Essayer une autre place »', statut: 'converti : Mon hypothèse (plantes / animaux / seul) + parce que (tableau, il ne bouge pas, règne à part), la place de l\'arbre verrouille aussi ; arbre final après' },
} },
'vivant/decomposeurs': { note: 'La simulation reste libre, mais après la question de chaque page (commandes bloquées avant le verrou).', pages: {
  2: { c: 'c', note: 'Montre-moi 10 ans', statut: 'converti : % restant de la branche après 10 ans (demi-vie = 10 ans), parce que, simulation lancée par le verrou' },
  3: { c: 'c', note: 'Montre-moi 100 ans à +10 °C', statut: 'converti : nouvelle demi-vie de la souche à +10 °C (60 ÷ 2,6 ≈ 23 ans), parce que diviser / multiplier' },
  4: { c: 'b', note: '« Essaie : enlève les champignons… » + Montre-moi', statut: 'converti : hypothèse sur ce qui reste de la souche sans champignons (lignine), écart chiffré' },
  5: { c: 'c', note: 'Montre-moi sans recycleurs', statut: 'converti : estimation des couches de litière après 100 automnes sans recycleurs (100)' },
} },
'vivant/ronds-sorcieres': { pages: {
  2: { c: 'c', note: 'curseur des années (rayon écrit) + Montre-moi 30 ans', statut: 'converti : rayon après 30 ans à 20 cm/an (6 m), curseur bloqué jusqu\'au verrou' },
  3: { c: 'b', note: 'toucher centre et bord, « bonne mesure » recliquable', statut: 'converti : estimation du rayon à l\'œil avec la barre d\'échelle, puis la mesure au doigt ; comparaison en nombre de barres ; « Un autre rond » = nouvelle manche' },
  4: { c: 'b', note: '3 fourchettes, recliquables jusqu\'au vert', statut: 'converti : hypothèse compacte par rond (une seule fourchette), le calcul expliqué, « un zéro de trop / de moins »' },
  5: { c: 'c', note: 'calcul de Belfort affiché d\'emblée', statut: 'converti : estimation de l\'âge minimum (30 000 ÷ 40 = 750 ans), parce que (unités cm), calcul et « plus de 700 ans » après le verrou' },
} },
'vivant/champignons-zombies': { note: 'Raconté sobrement (pas d\'image effrayante, pas de mort mise en avant).', pages: {
  2: { c: 'c', note: 'étapes du cycle + Montre-moi la morsure', statut: 'gardé : récit pas à pas, rien à prédire' },
  3: { c: 'b', note: 'réglages + « Comparer » recliquable', statut: 'converti : ce qu\'on sait (humidité, chemins des fourmis) → réglages = hypothèse, « 🔒 Je verrouille et je compare » une seule fois, réglages figés, écart expliqué (plus haut = plus sec…), gardé au retour' },
  4: { c: 'c', note: 'Montre-moi les observations', statut: 'gardé : montre les observations (après l\'hypothèse de la p. 3), sans question' },
  5: { c: '-', note: 'lecture (réponse « Non » écrite d\'emblée)', statut: 'converti : hypothèse « va-t-il faire disparaître les fourmis ? » + parce que, l\'explication de l\'équilibre après le verrou' },
} },
};
