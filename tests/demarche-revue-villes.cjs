// SPDX-License-Identifier: LGPL-3.0-or-later
// Revue humaine de l'audit « démarche scientifique » pour un rayon (fusionnée par tests/demarche-revue.cjs).
const conv = (c, note, statut) => ({ c, note, statut: `converti : ${statut}` });
const garde = (c, note, statut) => ({ c, note, statut: `gardé : ${statut}` });
const montre = (note = '« Montre-moi » qui montre, sans question') => garde('c', note, 'un « Montre-moi » montre, il ne pose pas de question');

module.exports = {
    // ------------------------------------------------------------------ Villes (relu à la main le 19/12)
    'villes/relier': { pages: {
      1: { c: 'c', note: 'relier librement 6 villes (prise en main du geste)', statut: 'gardé : découverte du geste, sans question ; la question du nombre de fils vient p. 4' },
      2: { c: 'c', note: '« Montre-moi un pays coupé » puis ajouter un fil', statut: 'converti : hypothèse « combien de fils ajouter au moins ? » (nombre + parce que), carte bloquée, puis on vérifie en reliant' },
      3: { c: 'c', note: '« Montre-moi une boucle », le texte disait déjà que tout reste relié', statut: 'converti : hypothèse « on coupe un fil rouge : que se passe-t-il ? » avant de pouvoir couper' },
      4: { c: 'b', note: 'relier 7 villes, « J\'ai fini » jusqu\'au bravo', statut: 'converti : hypothèse « combien de fils au moins pour 7 villes ? » verrouillée, puis la construction donne le résultat (comparaison à « J\'ai fini »)' },
      5: { c: 'b', note: 'pari en 5 boutons recliquables', statut: 'converti : hypothèse à choix + parce que (« comme pour 7 villes »), les 3 réseaux au hasard sont le résultat' },
      6: { c: 'c', note: 'film pas à pas des familles', statut: 'gardé : un film qui montre la méthode (la question vient d\'être posée p. 5)' },
    } },
    'villes/moins-de-fil': { pages: {
      1: { c: 'c', note: 'règle libre, la remarque 1,4 km apparaissait au 1er toucher', statut: 'converti : hypothèse « la diagonale d\'un carreau mesure ? » (1 / 1,4 / 2 km + parce que), règle bloquée jusqu\'au verrou' },
      2: { c: 'c', note: 'règle libre avec les carrés', statut: 'converti : hypothèse nombre « fil de 6 × 8 carreaux ? » (appliquer la règle → 10 km), puis la règle le mesure' },
      3: { c: 'b', note: '« Est-ce le plus court ? » répété jusqu\'au bravo', statut: 'converti : hypothèse sur l\'idée qui donne le plus court (les plus courts d\'abord / étoile / chaîne), vérifiée par le réseau de l\'enfant ; comparaison avec son total et le minimum' },
      4: { c: 'c', note: 'film Kruskal', statut: 'gardé : un film qui montre la méthode' },
      5: { c: 'c', note: 'film Prim', statut: 'gardé : un film qui montre la méthode' },
      6: { c: 'c', note: '« Montre-moi sur une nouvelle carte » (même total)', statut: 'converti : hypothèse « même total, différent, ça dépend du départ ? » avant la 1re carte' },
      7: { c: 'c', note: '« Montre-moi des échanges »', statut: 'converti : hypothèse « à la fin des échanges, on aura le plus court / un peu plus / ça dépend ? » puis le film' },
    } },
    'villes/panne': { pages: {
      1: { c: 'c', note: 'saboteur libre (toutes les coupures cassent le pays)', statut: 'converti : hypothèse nombre « combien des 6 fils sont indispensables ? » (parce que : un seul chemin sans boucle), saboteur bloqué jusqu\'au verrou' },
      2: { c: 'c', note: '« Montre-moi : on ajoute un fil »', statut: 'converti : le fil D–E en tirets, hypothèse « combien de fils restent indispensables ? » (3), puis le coloriage' },
      3: { c: 'c', note: 'saboteur villes, E déjà en orange', statut: 'converti : hypothèse « combien de villes fragiles ? » (1), villes non colorées et saboteur bloqué avant le verrou' },
      4: { c: 'b', note: 'défi avec « Vérifier » répété et « 💡 Le meilleur »', statut: 'converti : hypothèse raisonnée « combien de fils au moins ? » (2 fils par ville → 7, une grande boucle) avant de construire ; outils bloqués jusqu\'au verrou' },
      5: { c: 'c', note: 'film de la méthode simple', statut: 'gardé : un film qui montre la méthode' },
      6: { c: 'c', note: 'deux « Montre-moi », le texte donnait les deux totaux', statut: 'converti : hypothèse « le vrai meilleur fera moins / pareil ? » (parce que : pas de retour en arrière), totaux et boutons après' },
      7: { c: 'b', note: 'défi villes en panne, la règle était écrite à la réussite', statut: 'converti : hypothèse « résister aux villes ⇒ résister aux fils ? » avant de construire' },
      8: { c: '-', note: 'explication seulement' },
    } },
    'villes/chemin-court': { pages: {
      1: { c: 'b', note: 'tracer un chemin, « essaie autre chose » jusqu\'au plus court', statut: 'converti : estimation « combien de km le plus court ? » (vol d\'oiseau 10 km rappelé), puis le tracé de l\'enfant ; comparaison avec son chemin et le plus court, sans « réessaie »' },
      2: { c: '-', note: 'le nombre de chemins était écrit', statut: 'converti : estimation « combien de chemins de A à I ? » (échelle log), puis le film des 18 chemins' },
      3: { c: 'c', note: 'film de l\'onde', statut: 'gardé : un film qui montre la méthode' },
      4: { c: 'b', note: 'toucher les villes jusqu\'à la bonne (« Pas encore »)', statut: 'converti : une seule réponse par étape ; un mauvais choix est expliqué et l\'onde avance ; bilan « k fois sur 9 » noté dans Tes hypothèses' },
      5: { c: '-', note: 'démonstration, rien à cliquer' },
      6: { c: '-', note: 'histoire, rien à cliquer' },
    } },
    'villes/grand-tour': { pages: {
      1: { c: 'b', note: 'tracer un tour, verdict, « 💡 Le meilleur tour »', statut: 'converti : après le tracé, hypothèse « ton tour est-il le meilleur ? » (+ parce que avec retours), puis la comparaison aux 60 tours ; « Le meilleur tour » après seulement' },
      2: { c: 'c', note: 'le calcul 24 ÷ 2 = 12 était écrit, « Montre-moi les 12 tours »', statut: 'converti : hypothèse nombre « combien de tours avec 5 villes ? », puis le film et le calcul' },
      3: { c: 'c', note: 'film du plus proche voisin, les totaux écrits', statut: 'converti : hypothèse « le voisin fera le meilleur / un peu plus / beaucoup plus ? », totaux après' },
      4: { c: 'c', note: 'deux « Montre-moi », le % de trop écrit', statut: 'converti : estimation « combien de % de trop ? » puis le meilleur tour' },
      5: { c: 'b', note: 'défi : tracer jusqu\'à battre le voisin', statut: 'converti : après le tracé, hypothèse « ton tour bat-il le voisin ? » puis la comparaison (toi / voisin / meilleur)' },
      6: { c: '-', note: 'les temps de calcul étaient écrits', statut: 'converti : estimation log « 25 villes : combien d\'années ? » à partir de 15 et 20 villes, puis le grand mystère' },
      7: { c: 'c', note: '« Montre-moi : on décroise »', statut: 'converti : hypothèse « en décroisant, on arrive au meilleur / coincé / plus long ? » puis le film' },
    } },
    'villes/carrefour': { pages: {
      2: { c: 'b', note: 'faire glisser jusqu\'au minimum, 120° dit à la réussite', statut: 'converti : hypothèse « avec un carrefour, plus court / pareil / plus long ? » avant de pouvoir glisser ; le 120° est gardé pour la p. 3' },
      3: { c: 'c', note: '« Montre-moi le meilleur carrefour », angles écrits', statut: 'converti : hypothèse « quels angles au meilleur endroit ? » (120° / 90° / pas de règle), puis le carrefour glisse au meilleur' },
      4: { c: 'c', note: 'carrefour libre (élastiques)', statut: 'gardé : exploration après l\'explication, la question est posée p. 3' },
      5: { c: 'b', note: 'faire glisser deux carrefours + « Montre-moi le meilleur »', statut: 'converti : hypothèse « deux carrefours : mieux, pareil ou moins bien que la croix ? » avant de glisser ; « Montre-moi » après' },
      6: { c: 'b', note: 'faire glisser jusqu\'à C, la règle écrite avant', statut: 'converti : hypothèse « où est le meilleur carrefour : milieu, C, dehors ? », règle écrite après le verrou' },
      7: { c: '-', note: 'explication seulement' },
    } },
    'villes/sans-lever': { pages: {
      1: { c: 'b', note: 'essayer la promenade jusqu\'à être coincé', statut: 'converti : hypothèse « possible ou impossible ? » (+ raison libre), puis l\'essai ; la comparaison arrive quand on est coincé (« être coincé ne prouve rien »)' },
      3: { c: 'b', note: 'tracer la maison, « par où commencer ? » dit à la réussite', statut: 'converti : hypothèse « par où commencer ? » (coins du bas / toit / partout) avec les nombres de routes, tracé ensuite' },
      4: { c: 'b', note: 'pari possible/impossible recliquable, « Bien parié ! / Raté ! »', statut: 'converti : une hypothèse par carte (6 cartes), tracé bloqué jusqu\'au verrou, comparaison par la règle d\'Euler sans « raté »' },
      5: { c: 'c', note: 'film du papillon', statut: 'gardé : un film qui illustre la démonstration' },
      6: { c: '-', note: 'la réponse « jamais 1, ni 3 » était écrite', statut: 'converti : hypothèse « un seul point impair, possible ? » avant l\'explication des deux bouts' },
    } },
    'villes/atelier': { note: 'Bac à sable de l\'enfant : les questions sont posées dans les livres.', pages: {
      1: { c: 'c', note: 'fabriquer sa carte', statut: 'gardé : création libre, sans question' },
      2: { c: 'c', note: 'les méthodes sur sa carte + défi « 30 % de trop »', statut: 'gardé : les méthodes ont chacune leur hypothèse dans leur livre ; le défi est une invention de carte, pas un tâtonnement récompensé' },
    } },
};
