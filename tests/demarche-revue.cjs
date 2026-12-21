// SPDX-License-Identifier: LGPL-3.0-or-later
// Revue humaine de l'audit « démarche scientifique » (lue par tests/audit-demarche.cjs).
// livres['rayon/id'].pages[n° de page] = { c, note, statut }
//   c : la classe AVANT conversion — 'a' hypothèse puis vérification, 'b' essai-erreur possible, 'c' clic sans enjeu,
//       '-' page repérée à tort (rien à faire cliquer, ou navigation pure) ;
//   note : ce qu'on y faisait ; statut : « converti : … », « gardé : … (pourquoi) », « prévu : … », « autre branche : … ».
// livres['rayon/id'].note : une remarque sur tout le livre.
const conv = (c, note, statut) => ({ c, note, statut: `converti : ${statut}` });
const garde = (c, note, statut) => ({ c, note, statut: `gardé : ${statut}` });
const plan = (c, note) => ({ c, note, statut: 'autre branche : traité par le mode « Plan d\'expérience »' });
const montre = (note = '« Montre-moi » qui montre, sans question') => garde('c', note, 'un « Montre-moi » montre, il ne pose pas de question');

module.exports = {
  suite: `### Où on en est

- **Tous les rayons** ont été relus à la main page par page le 19/12, et les conversions sont faites et testées (voir les statuts).
  Les quelques lignes « (auto) » restantes sont des pages ajoutées depuis (ex. le mode Plan d'expérience de l'atelier des machines).
- Le composant : \`commun/hypothese.js\` (API en tête du fichier et dans ECRIRE-UN-LIVRE.md), testé par \`tests/hypothese.cjs\`.`,
  rayons: {
    atomes: { note: 'Relu à la main le 19/12. « C\'est quoi, un atome ? » repris après la fusion de frise-atome.' },
    science: { note: 'Relu à la main le 19/12. L\'atelier des machines et la machine mystère (boite-noire) sont repris par un autre agent (mode « Plan d\'expérience ») : listés, pas modifiés ici.' },
  },
  livres: {
    // ------------------------------------------------------------------ Atomes
    'atomes/atome': {
      note: 'Repris après la fusion de frise-atome (qui avait déjà ajouté l\'hypothèse des neutrons et la balance).',
      pages: {
        1: montre(),
        2: conv('b', 'pari « combien de zooms ×10 » en 3 boutons recliquables', 'Mon hypothèse (nombre de zooms) + parce que (compter les zéros), puis le zoom'),
        3: conv('b', 'pari « un cheveu = combien d\'atomes » en 3 boutons', 'Mon hypothèse en ordres de grandeur avant le calcul 0,1 mm ÷ 100 pm'),
        4: garde('c', 'photos à agrandir', 'lecture'),
        5: garde('c', 'trouver proton / neutron / électron', 'repérage, le « à retenir » vient après'),
        6: conv('a', 'hypothèse de la balance en 4 boutons (premier pari gardé), sans pourquoi', 'Mon hypothèse (nombre, ordres de grandeur) + parce que ; puis la balance'),
        7: garde('c', 'frise des découvertes', 'lecture'),
        8: montre(), 9: montre(), 10: montre('« Montre-moi » carbone / fer / plomb : les règles des neutrons'),
        11: garde('a', 'hypothèse des neutrons : règle + nombre, verrouillés, puis le graphique de la nature (frise-atome)', 'déjà la démarche ; maintenant notée dans « Tes hypothèses »'),
        12: montre(), 13: garde('b', 'trois défis du constructeur', 'on construit un atome demandé : le résultat est vérifié, et les règles viennent d\'être montrées ; à convertir en « prédis d\'abord » si Clément le veut'),
        14: montre(),
        15: { c: 'a', note: 'nouvelle page (21/12) : les étagères s, p, d, f', statut: 'nouvelle : Mon hypothèse « combien de places dans la 4e couche ? » (+ parce que), puis la règle 2 × n × n' },
        16: { c: 'a', note: 'nouvelle page (21/12) : l\'immeuble à étagères', statut: 'nouvelle : Mon hypothèse « le 19e électron : 3d ou 4s ? », immeuble et tableau bloqués jusqu\'au verrou' },
        17: garde('c', 'électrons du dehors', 'exploration après la règle'),
        18: { c: 'a', note: '« À retenir » complété (21/12)', statut: 'nouvelle : Mon hypothèse « 2 électrons, 2 fois plus fort ? » (Na, Mg) avant l\'observation et le modèle de l\'écran' },
        19: { c: 'a', note: 'nouvelle page bonus (21/12) : le sodide', statut: 'nouvelle : Mon hypothèse avec le modèle de l\'écran avant la mesure' },
        20: { c: 'a', note: 'nouvelle page (21/12) : au milieu, partager', statut: 'nouvelle : Mon hypothèse « le silicium donne, prend ou autre chose ? » avant le partage' },
        21: { c: 'a', note: 'nouvelle page (21/12) : bore + azote', statut: 'nouvelle : Mon hypothèse « à quoi ressemble BN ? », dessins cachés jusqu\'au verrou' },
        22: garde('c', 'partager des électrons', 'exploration'),
        23: garde('b', 'jeu « qui se tient la main » par niveaux', 'à convertir (prédire le nombre de mains avant d\'assembler)'),
        24: montre(), 25: montre(), 26: garde('c', 'le modèle', 'lecture'), 27: { c: '-', note: 'récapitulatif' },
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
    'science/boite-noire': {
      note: '⏸️ **Traité par le mode Plan d\'expérience** (autre agent) : non modifié ici. Déjà fondé sur « parier OUI / NON avant chaque test ».',
      pages: {
        1: plan('c', 'présentation, premier essai'), 2: plan('a', 'parier OUI / NON avant chaque test'), 3: plan('b', 'annoncer la règle : une fausse idée donne un contre-exemple, on peut réessayer'),
        4: plan('c', 'l\'expérience de Wason racontée'), 5: plan('c', 'chercher le NON (Montre-moi)'),
        6: plan('b', 'machine n° 2 : tester puis annoncer, réessais possibles'), 7: plan('b', 'machine n° 3, idem'), 8: plan('b', 'machine n° 4, idem'), 9: plan('b', 'machine à formes, idem'),
        10: plan('c', 'bilan'),
      },
    },
    'science/atelier-machines': {
      note: '⏸️ **Traité par le mode Plan d\'expérience** (autre agent) ; le mode scientifique prédit déjà avant de révéler.',
      pages: {
        1: plan('c', 'accueil'), 2: plan('c', 'règles du jeu (Montre-moi)'), 3: plan('c', 'chercher le NON (Montre-moi)'), 4: plan('c', 'écrire une règle en blocs'), 5: plan('c', 'les cinq mondes'),
        6: plan('b', 'machine au hasard : tester jusqu\'à deviner'), 7: plan('b', 'parcours de machines'), 8: plan('b', 'défi en peu d\'essais'), 9: plan('b', 'machine du jour'),
        10: plan('c', 'fabriquer sa machine'), 11: plan('c', 'une bonne machine'), 12: plan('b', 'à deux : piéger papa'),
        13: plan('a', 'mode scientifique : prédire avant de révéler'), 14: plan('c', 'tableau d\'honneur'),
      },
    },
    'science/bonne-experience': {
      pages: {
        1: montre(), 2: montre(), 3: montre(), 4: montre(), 5: montre(), 6: montre(),
        7: garde('c', 'réglages du jardin (placebo)', 'exploration expliquée'),
        8: conv('b', 'défi du tricheur : régler et refaire 100 fois jusqu\'à 90 sur 100', 'on règle, on PRÉDIT combien de fois sur 100 (+ quel piège), la prédiction lance les 100 expériences ; « Refaire 100 fois » bloqué avant'),
        9: conv('b', 'conclusion en 3 boutons recliquables', 'une conclusion verrouillée, seulement après avoir lancé l\'expérience (+ parce que : écart / tremblement / défaut)'),
        10: conv('b', 'conclusion en 3 boutons recliquables', 'idem mission 1'),
        11: { c: '-', note: 'récapitulatif' },
      },
    },
    'science/cause-ou-hasard': {
      pages: {
        1: conv('b', 'pari oui / non / je ne sais pas en boutons du texte, recliquable', 'Mon hypothèse (+ parce que), verrouillée ; « on ne peut pas encore savoir » est la réponse du scientifique'),
        2: { c: '-', note: 'lecture' }, 3: montre(), 4: montre(), 5: montre(),
        6: conv('b', 'cause cachée : on recliquait jusqu\'à « l\'âge »', 'on teste ses idées en coloriant, puis UNE réponse (+ parce que), comparaison qui explique chaque fausse piste'),
        7: garde('c', 'courbes au hasard (2, 10, 500)', 'simulation qui montre, après l\'explication'),
        8: { c: '-', note: 'récapitulatif' },
      },
    },
    'science/carnet': {
      note: 'Le carnet fait déjà écrire une hypothèse et une prédiction AVANT l\'expérience (pages 3 et 4).',
      pages: {
        1: montre(), 2: garde('a', 'écrire sa question', 'déjà la démarche'), 3: garde('a', 'écrire son hypothèse « je pense que… parce que… »', 'déjà la démarche'), 4: garde('a', 'écrire sa prédiction avant', 'déjà la démarche'),
        5: garde('a', 'protocole', 'déjà la démarche'),
        6: conv('b', 'repère l\'erreur : 3 questions recliquables', 'une réponse verrouillée par expérience ratée, explication dessous'),
        7: garde('a', 'résultats mesurés', 'déjà la démarche'), 8: garde('a', 'conclusion', 'déjà la démarche'), 9: garde('a', 'ce que je ferais autrement', 'déjà la démarche'),
        10: garde('c', 'six idées d\'expériences à choisir', 'choisir une idée, pas une question'),
        11: garde('a', 'vérifier et imprimer le carnet', 'vérification d\'un travail raisonné'), 12: { c: '-', note: 'récapitulatif' },
      },
    },
    'science/mesurer': {
      pages: {
        1: montre(), 2: garde('c', 'chronométrer une balle', 'mesure, pas une question'), 3: montre(), 4: montre(),
        5: conv('b', 'mesure bizarre : « cherche encore » jusqu\'à la bonne', 'un seul soupçon ; si c\'est une autre, on montre la bizarre et l\'astuce (la plus loin du tas)'),
        6: garde('c', 'jeu du feu vert (temps de réaction)', 'mesure de soi'), 7: montre(),
        8: conv('a', 'pari « combien de chiffres » verrouillé, sans pourquoi', 'Mon hypothèse + parce que (le chiffre qui tremble), comparaison'),
        9: garde('c', 'barre d\'erreur au curseur, vraie durée révélée à la fin', 'on règle sa barre (son estimation) puis on révèle : déjà « estimer puis vérifier »'),
        10: { c: '-', note: 'récapitulatif' },
      },
    },
    'science/modeles': {
      pages: {
        1: { c: '-', note: 'lecture' }, 2: garde('c', 'mesurer un pendule', 'mesure'),
        3: conv('a', 'pari « quelle recette va gagner » (pendule), sans pourquoi', 'Mon hypothèse + parce que (mes points s\'alignent / se courbent), la mesure de la corde de 2 m donne la réponse'),
        4: montre(),
        5: conv('a', 'pari règle / serpent, sans pourquoi', 'Mon hypothèse + parce que (coller aux erreurs de mesure)'),
        6: conv('b', 'défi : toucher les générations jusqu\'à la bonne (« plus loin », « plus tôt »)', 'prédire la génération AVANT de compter la suite (curseur), puis on compte et on compare'),
        7: conv('a', 'pari tout droit / par le tour ; le bouton « terrain » montrait la réponse avant', 'rappel de la recette des randonneurs, parce que, « terrain » bloqué jusqu\'au pari'),
        8: garde('c', 'frise des modèles de l\'atome', 'navigation'), 9: { c: '-', note: 'lecture' }, 10: { c: '-', note: 'lecture' },
        11: garde('c', 'tirer des particules sur l\'atome de Thomson ou de Rutherford', 'simulation qui compare deux modèles, après le texte ; à convertir en « prédis le rebond » si Clément le veut'),
        12: garde('c', 'barreaux de Bohr : trouver les 4 couleurs', 'exploration'), 13: montre(), 14: { c: '-', note: 'lecture' }, 15: { c: '-', note: 'récapitulatif' },
      },
    },
    'science/vrai-ou-utile': {
      pages: {
        1: montre(), 2: montre(), 3: montre(), 4: montre(), 5: montre(), 6: montre(), 7: montre(), 8: montre(),
        9: { c: '-', note: 'lecture' }, 10: { c: '-', note: 'lecture' }, 11: montre(),
        12: garde('a', 'jeu des modèles : une réponse par tâche, verrouillée, expliquée, points', 'déjà une seule réponse par tâche avec l\'explication'),
        13: { c: '-', note: 'lecture' }, 14: { c: '-', note: 'récapitulatif' },
      },
    },
    'science/intuitions': {
      note: 'Livre déjà construit sur « parier → tester → expliquer » ; les paris gagnent le rappel, le « parce que » et la comparaison.',
      pages: {
        1: garde('c', 'tableau de ses paris', 'bilan'),
        2: conv('a', 'pari fer / bois ; « Relancer » montrait la course avant le pari', 'rappel, parce que, comparaison ; « Relancer » seulement après'),
        3: conv('a', 'pari de Galilée', 'parce que (les deux raisons) et comparaison : les deux se défendent, donc l\'idée de départ est fausse'),
        4: conv('a', 'trois paris feuille / livre', 'chacun avec parce que (l\'air, la forme, l\'abri) et comparaison'),
        5: conv('a', 'pari de la ficelle', 'rappel (tour = 6,28 × rayon), parce que, comparaison'),
        6: conv('a', 'pari des scarabées dorés ; on pouvait compter avant de parier', 'rappel, parce que, « Étape suivante » bloquée avant le pari'),
        7: conv('b', 'à toi de compter : « Vérifier » recliquable avec indices', 'une seule vérification, puis le calcul complet expliqué'),
        8: conv('a', 'pari des champions ; « Un autre tournoi » montrait la réponse avant', 'rappel (adresse + chance), parce que, autre tournoi après le pari'),
        9: { c: '-', note: 'lecture' }, 10: { c: '-', note: 'récapitulatif' },
      },
    },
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

// Les rayons relus ensuite ont chacun leur fichier (tests/demarche-revue-<rayon>.cjs)
for (const r of ['cartes', 'probabilites', 'robots', 'villes', 'vivant', 'creer', 'labyrinthes']) Object.assign(module.exports.livres, require(`./demarche-revue-${r}.cjs`));
