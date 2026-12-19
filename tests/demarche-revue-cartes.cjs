// SPDX-License-Identifier: LGPL-3.0-or-later
// Revue humaine de l'audit « démarche scientifique » pour un rayon (fusionnée par tests/demarche-revue.cjs).
const conv = (c, note, statut) => ({ c, note, statut: `converti : ${statut}` });
const garde = (c, note, statut) => ({ c, note, statut: `gardé : ${statut}` });
const montre = (note = '« Montre-moi » qui montre, sans question') => garde('c', note, 'un « Montre-moi » montre, il ne pose pas de question');

module.exports = {
// Bloc à coller dans tests/demarche-revue.cjs (rapport de l'agent « Cartes hypothèse d'abord », 19/12)
  'cartes/compter': { pages: {
    1: montre(), 2: garde('c', '« Tire une carte » au hasard', 'on voit le hasard, rien à deviner'), 3: montre(),
    4: conv('c', '« Montre-moi avec les rois » : 1/13 écrit dessous', 'hypothèse compacte « 4/52 simplifiée = ? » avant la grille'),
    5: montre(),
    6: conv('b', 'défis : toucher des cartes jusqu\'à « Bravo »', 'manches : nombre de cartes verrouillé, puis la grille montre (inactive avant)'),
    7: conv('b', 'choisir des cartes jusqu\'à ce que la fraction tombe juste', 'manches : nombre de cartes calculé avant, puis on construit le jeu'),
    8: conv('a', 'pari cœur / figure + « Dévoile »', 'Mon hypothèse : rappel, parce que, la grille compte au verrou, comparaison'),
    9: conv('c', 'simulation libre', 'prédire les cœurs sur 1 000 tirages, simulateur bloqué jusqu\'au verrou'),
    10: { c: '-', note: 'récapitulatif' } } },
  'cartes/et-ou-sauf': { pages: {
    1: montre(), 2: montre(),
    3: conv('c', '« Montre-moi » OU : 22 affiché', '« cœur OU figure : combien ? » + parce que (double compte), avant la page du piège'),
    4: montre('pastilles du double compte, après l\'hypothèse p. 3'), 5: montre(), 6: montre(), 7: montre(),
    8: conv('b', 'labo : réglages jusqu\'aux ✔', 'chaque réglage = prédiction du nombre de cartes avant le résultat'),
    9: conv('b', '« Vérifier » recliquable (« Pas tout à fait »)', 'une réponse verrouillée par question, puis calcul et grille'),
    10: conv('a', 'pari cœur OU figure, déjà résolu p. 4', 'pari sur un cas nouveau (roi OU rouge) + rappel de la règle + parce que'),
    11: conv('c', 'simulation libre', 'prédire sur 1 000 tirages avant d\'ouvrir le simulateur'),
    12: { c: '-', note: 'récapitulatif' } } },
  'cartes/je-sais-deja': { pages: {
    1: montre(),
    2: conv('c', 'texte donnant 1 sur 3', '« sachant figure, chance du roi ? » avant la réponse écrite'),
    3: montre(),
    4: conv('c', 'texte donnant « rien ne change »', 'monte / pareil / baisse + parce que (un roi par famille)'),
    5: montre(),
    6: conv('b', 'labo : indices et cartes jusqu\'aux ✔', 'trois hypothèses d\'abord, labo flouté jusque-là'),
    7: conv('b', '« Devine la carte » : « essaie encore » jusqu\'à la bonne', 'une seule proposition, chance annoncée, notée dans Tes hypothèses'),
    8: conv('a', 'pari roi / cœur sachant figure', 'rappel, parce que, comparaison ; Dévoile supprimé'),
    9: conv('c', 'simulation libre', 'prédire les rois sur 1 000 figures gardées'),
    10: { c: '-', note: 'récapitulatif' } } },
  'cartes/deux-cartes': { pages: {
    1: garde('c', '« Tirer deux cartes »', 'on voit le hasard, rien à deviner'), 2: montre(),
    3: conv('c', '« Et si la 1re n\'est pas un as ? » montrait 4/51', 'plus / pareil / moins avant de montrer'),
    4: montre(), 5: montre(),
    6: conv('c', 'texte donnant 1/169 > 1/221', '« avec remise : plus ou moins souvent ? » + parce que ; mode avec remise bloqué jusqu\'au verrou'),
    7: montre(),
    8: conv('b', 'défis à explorer dans l\'arbre', 'défis 2 et 3 prédits d\'abord, arbre flouté ; défi 1 = construction vérifiée'),
    9: conv('c', '14,5 % écrit, « Montre-moi les chemins »', 'ordre de grandeur + parce que avant les chemins'),
    10: conv('a', 'pari Léa / Tom, déjà résolu p. 6', '« en 10 000 essais, combien de fois Léa ? » + rappel + parce que'),
    11: conv('c', 'simulation libre (rare)', 'prédire le compte de Tom sur 10 000 essais'),
    12: { c: '-', note: 'récapitulatif' } } },
  'cartes/combien-de-facons': { pages: {
    1: conv('c', '« Réfléchis, puis Montre-moi toutes les façons »', 'nombre de façons verrouillé, puis la liste animée'),
    2: montre(),
    3: conv('c', '4 × 3 × 2 × 1 = 24 écrit', 'hypothèse pour 4 cartes + parce que'),
    4: montre(),
    5: conv('c', '6 paires écrites', 'nombre de paires d\'as + parce que'),
    6: conv('b', 'curseur glissé jusqu\'aux ✔', 'trois estimations verrouillées, curseur bloqué jusque-là'),
    7: conv('c', '52 ! montré d\'entrée', '« combien de chiffres ? » à partir de 20 ! (19 chiffres)'),
    8: conv('a', 'pari mélange unique', 'rappel, parce que, comparaison ; Dévoile supprimé'),
    9: conv('c', 'simulation libre', 'prédire les retours à l\'ordre (4 cartes, 1 000 mélanges)'),
    10: { c: '-', note: 'récapitulatif' } } },
  'cartes/jeu-juste': { pages: {
    1: conv('-', 'lecture de la règle', 'ajout : « qui est avantagé ? » + parce que'),
    2: garde('c', 'quelques parties', 'montre que quelques parties ne concluent rien ; question posée p. 1'),
    3: conv('c', 'bilan −13 écrit', 'estimation du bilan avant la partie parfaite'),
    4: conv('c', 'prix 4 écrit, pastilles +4 d\'entrée', 'estimation du prix juste ; +3 affiché jusqu\'au verrou'),
    5: conv('c', 'bilan +12 écrit', 'estimation du bilan + parce que'),
    6: conv('b', 'curseur et cartes jusqu\'au bilan 0', 'trois prix calculés d\'abord, atelier bloqué jusque-là'),
    7: conv('a', 'pari du forain', 'rappel, parce que, partie parfaite au verrou'),
    8: conv('c', 'simulation libre', 'prédire le bilan après 10 000 parties'),
    9: { c: '-', note: 'récapitulatif' } } },
  'cartes/pieges': { note: 'Pari gardé et remontré verrouillé à la page qui explique.', pages: {
    1: conv('a', 'pari ; tirages du sac possibles avant', 'rappel, parce que, comparaison ; sac bloqué jusqu\'au verrou'),
    2: conv('a', 'explication et Dévoile visibles sans pari', 'explication après le pari'),
    3: conv('c', 'simulation libre', 'prédire sur 1 000 tirages gardés'),
    4: conv('a', 'pari gros lot', 'rappel, parce que, comparaison (quelques parties avant : la règle du jeu)'),
    5: conv('a', 'explication visible sans pari', 'explication après le pari'),
    6: conv('c', 'simulation libre', 'prédire les parties gagnées en changeant'),
    7: conv('a', 'pari anniversaires', 'rappel, parce que (soi / paires), comparaison'),
    8: conv('a', 'explication et courbe sans pari', 'explication et courbe après le pari'),
    9: conv('b', 'curseur jusqu\'aux ✔', '« 99 % dès combien ? » avant courbe et curseur ; simulation libre ensuite'),
    10: { c: '-', note: 'récapitulatif' } } },
};
