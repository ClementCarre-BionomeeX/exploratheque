// SPDX-License-Identifier: LGPL-3.0-or-later
// Revue humaine de l'audit « démarche scientifique » (lue par tests/audit-demarche.cjs).
// livres['rayon/id'].pages[n° de page] = { c, note, statut }
//   c : la classe AVANT conversion — 'a' hypothèse puis vérification, 'b' essai-erreur possible, 'c' clic sans enjeu,
//       '-' page repérée à tort (rien à faire cliquer, ou navigation pure) ;
//   note : ce qu'on y faisait ; statut : « converti : … », « gardé : … (pourquoi) », « prévu : … », « autre branche : … ».
// livres['rayon/id'].note : une remarque sur tout le livre.
const conv = (c, note, statut) => ({ c, note, statut: `converti : ${statut}` });
const garde = (c, note, statut) => ({ c, note, statut: `gardé : ${statut}` });
const montre = (note = '« Montre-moi » qui montre, sans question') => garde('c', note, 'un « Montre-moi » montre, il ne pose pas de question');

module.exports = {
  suite: `### Où on en est

- **Atomes** et **Faire de la science** : relus à la main page par page, conversions faites et testées (voir les statuts).
- **Autres rayons** : classe automatique « (auto) » seulement, à relire puis convertir rayon par rayon, dans l'ordre :
  probabilités, cartes, vivant, villes, labyrinthes, robots, créer.
- Le composant : \`commun/hypothese.js\` (API en tête du fichier et dans ECRIRE-UN-LIVRE.md), testé par \`tests/hypothese.cjs\`.`,
  rayons: {
    atomes: { note: 'Relu à la main le 19/12. Le livre « C\'est quoi, un atome ? » est en cours de travail sur la branche frise-atome (autre agent) : seulement listé, conversions prévues à faire après sa fusion.' },
    science: { note: 'Relu à la main le 19/12. L\'atelier des machines et la machine mystère (boite-noire) sont repris par un autre agent (mode « Plan d\'expérience ») : listés, pas modifiés ici.' },
  },
  livres: {
    // ------------------------------------------------------------------ Atomes
    'atomes/atome': {
      note: '⏸️ **Autre branche** (frise-atome) : non modifié ici. Conversions prévues listées ci-dessous.',
      pages: {
        1: montre(),
        2: { c: 'b', note: 'pari « combien de zooms ×10 » en 3 boutons, recliquables', statut: 'prévu : Mon hypothèse (nombre de zooms, curseur 1-20) + « parce que » (1 mm → 100 pm = 7 zéros), puis le zoom' },
        3: { c: 'b', note: 'pari « un cheveu = combien d\'atomes » en 3 boutons, la réponse est sous les yeux', statut: 'prévu : Mon hypothèse (nombre, échelle des zéros) avant le calcul 0,1 mm ÷ 100 pm' },
        5: { c: 'c', note: 'trouver proton / neutron / électron en touchant les billes', statut: 'prévu : garder (repérage), le retenir apparaît après' },
        6: { c: 'b', note: 'défi balance : ajouter des électrons jusqu\'à équilibrer (tâtonnement)', statut: 'prévu : estimer d\'abord « combien d\'électrons pour un proton » (nombre, log), puis la balance compare' },
        8: { c: 'b', note: 'constructeur : changer les protons jusqu\'à trouver l\'élément', statut: 'prévu : prédire l\'élément pour N protons avant de construire' },
        9: { c: 'b', note: 'neutre ou ion : ajouter des électrons jusqu\'à neutre', statut: 'prévu : prédire la charge avant' },
        10: { c: 'b', note: 'neutrons : ajouter des neutrons « jusqu\'à ce que ça marche » (remarque de Clément)', statut: 'prévu : montrer la règle (≈ autant de neutrons que de protons pour les légers, plus pour les lourds), estimer le nombre, puis vérifier' },
        11: { c: 'b', note: 'trois défis du constructeur (tâtonnement possible)', statut: 'prévu : chaque défi commence par l\'estimation chiffrée' },
        13: { c: 'b', note: 'électrons du dehors : compter par essais', statut: 'prévu : prédire le nombre de la dernière couche avec la règle 2-8-8' },
        12: montre(), 14: montre(), 15: garde('c', 'partager des électrons dans l\'appli', 'exploration expliquée (autre branche)'),
        16: { c: 'b', note: 'jeu « qui se tient la main » : essayer des liaisons', statut: 'prévu : prédire le nombre de mains avant d\'assembler' },
        17: montre(), 18: montre(),
      },
    },
    'atomes/tableau': {
      pages: {
        1: montre(), 2: montre(), 3: montre(), 4: montre(), 5: montre(),
        6: conv('b', '« combien de liquides trouves-tu ? » : il suffisait de colorier et de compter', 'Mon hypothèse (nombre 0-40, « parce que »), puis le coloriage montre les 2 liquides, comparaison chiffrée'),
        7: conv('c', '« Montre-moi » fonte et lourdeur, le texte donnait la réponse avant', 'deux hypothèses à choix (où fondent les plus chauds ? où sont les plus lourds ?) avant de colorier'),
        8: montre('« Montre-moi » origine et dates (le texte explique d\'abord)'),
        9: garde('c', 'toucher un élément pour lire sa valeur / ouvrir sa fiche', 'exploration libre, sans question'),
      },
    },
    'atomes/element': {
      note: 'Un seul modèle pour les 118 fiches : les deux hypothèses ne s\'affichent que si les valeurs sont mesurées (pas prévues par le calcul).',
      pages: {
        1: montre(), 2: montre(),
        3: conv('c', 'l\'état à 20 °C était écrit, puis curseur libre', 'Mon hypothèse solide / liquide / gaz avec fonte et ébullition rappelées, carte floutée jusqu\'au verrou, « les métaux sont solides » discuté (mercure)'),
        4: conv('c', '« Plonge-le dans l\'eau » puis « il flotte ! »', 'Mon hypothèse flotte / coule (rappel : 1 litre d\'eau = 1 kg), carte floutée, surprise des métaux légers'),
        5: montre(), 6: montre(), 7: montre(), 8: montre(),
        9: { c: '-', note: 'liens seulement' },
      },
    },
    'atomes/duel': {
      note: 'Jeu de cartes : on choisit la caractéristique où l\'on pense gagner, carte adverse cachée, une seule fois par manche : c\'est déjà un pari raisonné (a).',
      pages: {
        1: garde('a', 'choisir une caractéristique contre une carte cachée, une fois', 'déjà « pari puis vérification », avec les valeurs dites après'),
        2: { c: '-', note: 'astuces à lire (même appli)' },
        3: { c: '-', note: 'impression des cartes' },
      },
    },
    'atomes/qui-suis-je': {
      pages: {
        1: conv('b', 'on pouvait cliquer les 6 éléments jusqu\'au bon (un indice de plus à chaque erreur)', 'une seule hypothèse par élément, « l\'indice qui m\'a décidé », puis l\'indice qui contredisait l\'hypothèse est cité (ou « il fallait un indice de plus »)'),
        2: { c: '-', note: 'astuces à lire (même appli)' },
      },
    },
    'atomes/materiaux-anciens': {
      pages: {
        1: garde('c', 'cartes de l\'atelier : aller à une page', 'navigation'),
        2: montre(),
        3: garde('b', 'mélangeur : essayer des paires jusqu\'à un alliage', 'les trois recettes sont données juste avant dans le texte ; le mélangeur sert à les revoir (exploration), pas à deviner'),
        4: montre(), 5: montre(),
        7: conv('b', 'oui / non par objet, recliquable', 'une hypothèse verrouillée par objet (version compacte), explication sourcée, « Montre-moi les réponses » sans rien noter'),
        8: montre(), 9: montre(),
        10: conv('b', 'relier métal et planète : essayer jusqu\'à « oui »', 'indices d\'abord, on propose les 7 paires, on vérifie une seule fois (bilan sur 7)'),
        11: conv('b', 'verdict par substance, recliquable', 'une hypothèse verrouillée par substance, avec les questions qui aident (peut-on la peser ? un outil plus fort ?)'),
        12: montre(),
        13: garde('c', '« Montre-moi ceux qui demandent l\'électricité » sur l\'échelle', 'lecture d\'un dessin déjà expliqué dans le texte ; le dessin montre l\'outil de chaque métal, une question avant serait déjà répondue'),
        14: montre(), 15: montre(),
        16: conv('b', 'ranger : on touchait jusqu\'à ce que le bon soit accepté', 'on range tout, puis on vérifie une seule fois (places justes, indice av. J.-C.)'),
        17: conv('b', 'élément caché : « essaie encore » jusqu\'au bon', 'une hypothèse verrouillée par matériau, lien vers la fiche après'),
        18: montre(),
        19: garde('c', 'questions à ouvrir sur une annonce', 'ce sont les questions d\'un esprit scientifique à lire, pas un quiz'),
        20: garde('c', 'cartes de l\'atelier', 'navigation'),
      },
    },
    'atomes/lumiere-couleurs': {
      pages: {
        1: montre(),
        2: conv('b', 'ranger l\'arc-en-ciel : on retouchait jusqu\'à la bonne couleur', 'on range les 7, on vérifie une fois ; l\'arc à l\'envers est expliqué (le 2e arc)'),
        3: conv('b', 'trouver le vert / rouge / UV au curseur (tâtonnement)', 'Mon hypothèse « le vert, combien de nm ? » (violet 400, rouge 700), puis la règle ; les défis au curseur viennent après'),
        4: montre(), 5: garde('c', 'lampe et objets : toucher pour l\'explication', 'exploration expliquée, préparation du défi suivant'),
        6: conv('b', 'défi sous la lampe : couleur recliquable', 'une prévision verrouillée par question, explication en 3 étapes'),
        7: conv('b', 'fabriquer des couleurs au curseur jusqu\'à réussir', 'Mon hypothèse « quelles lampes pour le bleu-vert ? » (+ parce que), puis les curseurs'),
        8: garde('c', 'pots de peinture à mélanger (défis)', 'exploration après la règle du texte ; à convertir comme l\'écran si Clément le veut'),
        9: montre(), 10: montre(), 11: montre(), 12: montre(), 13: montre(),
        14: conv('b', 'pigment / structure / lumière, recliquable', 'une hypothèse verrouillée par être vivant, avec l\'indice (angle → structure, noir → lumière)'),
        15: garde('c', 'résumé : cartes vers les pages', 'navigation'),
      },
    },
    'atomes/atelier-chimie': { note: 'Gros livre à part (gros-livres/atelier-chimie) : hors de cet audit, à relire séparément.' },
    // ------------------------------------------------------------------ Faire de la science
    'science/boite-noire': { note: '⏸️ **Traité par le mode Plan d\'expérience** (autre agent) : non modifié ici. Déjà fondé sur « parier OUI / NON avant chaque test ».' },
    'science/atelier-machines': { note: '⏸️ **Traité par le mode Plan d\'expérience** (autre agent) ; le mode scientifique prédit déjà avant de révéler.' },
    'science/remise-en-question': {
      pages: {
        1: garde('c', 'sommaire des enquêtes', 'navigation'),
        2: garde('c', 'cartes « raisons de changer d\'avis » à lire', 'lecture'),
        3: conv('b', 'indices + pari recliquable', 'pari verrouillé + indice d\'appui'),
        4: conv('b', 'tri du dossier de Biot + raison recliquable', 'raison verrouillée, comparaison avec le pari'),
        5: conv('b', 'pari recliquable', 'pari verrouillé + indice'),
        6: conv('b', 'puzzle, rayures, question recliquable', 'questions verrouillées'),
        7: conv('b', 'pari recliquable', 'pari verrouillé + indice'),
        8: conv('b', 'astres rejugeables jusqu\'au juste ; vote', 'un verdict par astre, bilan ; vote gardé (c\'est un avis)'),
        9: conv('b', 'pari recliquable', 'pari verrouillé + indice'),
        10: conv('a', 'pesées prédites sans « pourquoi », « ✗ »', 'Mon hypothèse par pesée + parce que'),
        11: conv('b', 'pari recliquable', 'pari verrouillé + indice'),
        12: conv('b', 'paris ballons facultatifs, modifiables', '3 prévisions obligatoires verrouillées + parce que'),
        13: conv('b', 'pari recliquable', 'pari verrouillé + indice'),
        14: garde('b', 'curseur ajusté jusqu\'à coller', 'c\'est l\'ajustement de Le Verrier lui-même (raison recliquable convertie) — QUESTIONS H4'),
        15: conv('b', 'pari recliquable', 'pari verrouillé + indice'),
        16: conv('c', 'curseur des jours, libre', 'estimation des jours avant le curseur'),
        17: conv('b', 'frise cliquée jusqu\'au bon ordre', 'tout ranger puis vérifier une fois'),
        18: garde('c', 'sommaire', 'navigation'),
      },
    },
    'science/etre-sur': {
      pages: {
        1: garde('a', 'tri preuve / avis, une réponse par carte', 'déjà une réponse par carte ; ton adouci'),
        2: conv('b', 'labos libres, verdict recliquable', 'estimation du grand labo avant, verdict verrouillé'),
        3: conv('b', 'pari Newton / Einstein recliquable', 'pari + raison verrouillés, comparaison finale'),
        4: conv('b', 'cliquer toutes les phrases trouve tout', 'marquer puis rendre l\'avis une fois'),
        5: conv('b', '3 questions recliquables', 'une réponse par question'),
        6: conv('b', 'curseur revalidable', 'une estimation validée par phrase'),
        7: garde('a', 'détecteur : une réponse par carte', 'déjà une réponse par carte'),
        8: garde('c', 'cartes à retourner', 'lecture'),
      },
    },
  },
};
