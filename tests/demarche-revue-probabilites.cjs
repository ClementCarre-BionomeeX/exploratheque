// SPDX-License-Identifier: LGPL-3.0-or-later
// Revue humaine de l'audit « démarche scientifique » pour un rayon (fusionnée par tests/demarche-revue.cjs).
const conv = (c, note, statut) => ({ c, note, statut: `converti : ${statut}` });
const garde = (c, note, statut) => ({ c, note, statut: `gardé : ${statut}` });
const montre = (note = '« Montre-moi » qui montre, sans question') => garde('c', note, 'un « Montre-moi » montre, il ne pose pas de question');

module.exports = {
    // ------------------------------------------------------------------ Probabilités : les dés (relu à la main le 19/12)
    'probabilites/fractions': {
      note: 'Les défis « colorie » se vérifient une seule fois (🔒 Je vérifie), la fraction écrite floutée jusque-là.',
      pages: {
        1: montre(), 2: montre(),
        3: conv('b', 'défis de découpe avec « bravo / est-ce le bon nombre de parts ? » en direct : on tâtonnait jusqu\'au bravo', '« 🔒 Je vérifie » une fois par défi, fraction écrite floutée avant, forme figée après, écart expliqué et noté'),
        4: montre(),
        5: conv('b', 'défis « autant que le modèle » validés en direct', 'même démarche : colorier, « 🔒 Je vérifie » une fois, calcul du bon nombre de parts expliqué'),
        6: montre(),
        7: conv('a', 'choisir A / B / pareil puis voir (déjà un seul choix), mais « ✔ Bien vu / ✘ Pas cette fois »', 'comparaison sans juger (« Ton pari… C\'est bien ça / Une surprise ») + historique ; pas de parce que (10 duels à la suite)'),
        8: montre(),
        9: conv('b', 'grille de 100 avec « pas encore assez / un peu trop » en direct', '« 🔒 Je vérifie » une fois, compte des cases et règle floutés avant, grille figée après'),
        10: montre(), 11: montre(),
        12: conv('b', 'trios jugés un par un (« ✘ essaie encore »)', 'les 4 trios sont proposés (numérotés, défaisables) puis « 🔒 Je vérifie » une fois ; trios faux expliqués'),
        13: montre('« Montre-moi » de chaque citation sur la grille (repéré à tort comme question à choix)'),
      },
    },
    'probabilites/somme-deux-des': {
      pages: {
        1: conv('b', 'pari en touchant une colonne, changeable, contours exacts déjà visibles', 'Mon hypothèse (somme la plus fréquente) + parce que, contours floutés, puis 1 000 lancers avec la colonne pariée'),
        2: montre('« Montre-moi » pas à pas pour apprendre à lire le diagramme'),
        3: conv('c', '« Montre-moi le 7 / 2 / 12 » qui comptaient à la place de l\'enfant', 'hypothèse « combien de cases font 7 ? » avant les « Montre-moi » (bloqués), texte de la réponse caché'),
        4: garde('c', 'toucher des cases pour lire la chance de leur somme', 'exploration après la leçon, le calcul est déjà expliqué'),
        5: garde('c', 'lancer une fois, puis encore', 'montrer qu\'un lancer est imprévisible : rien à prévoir'),
        6: conv('c', '« Lancer 10 000 fois » sans question', 'hypothèse « après 10 000 lancers, les barres seront… » puis la simulation'),
        7: conv('c', '« devine » écrit dans le texte, sans verrou', 'hypothèse « les 4 courses auront-elles la même somme en tête ? », réponse tirée de la simulation'),
        8: conv('c', 'D4 + D6 montré, plateau expliqué avant', 'hypothèse « combien de sommes à égalité en tête ? », chances et contours floutés'),
        9: conv('b', 'défi D6 + D12 vérifié dans l\'appli en changeant les dés jusqu\'au bravo', 'hypothèse avec la règle du plateau (12 − 6 + 1), vérifiée par l\'appli'),
        10: garde('c', 'appli libre', 'page « À retenir »'),
      },
    },
    'probabilites/au-moins': {
      pages: {
        1: montre(),
        2: montre('« Montre-moi » au moins 6, 5, 4, 1 pour lire l\'escalier (repéré à tort comme question à choix)'),
        3: conv('b', 'pari « plus ou moins que 1 sur 3 » en boutons recliquables, escalier visible', 'Mon hypothèse + parce que, escalier flouté, « Montre-moi » bloqué'),
        4: conv('b', 'pari « plus ou moins de la moitié » recliquable', 'Mon hypothèse + parce que (enlever le 7), escalier flouté'),
        5: montre('« le truc du contraire » expliqué puis montré'),
        6: conv('c', '« Lancer 10 000 fois » sans question', 'hypothèse « combien de fois au moins 8 sur 10 000 ? » à partir de la chance calculée, vérifiée par la simulation'),
        7: conv('b', 'choix D20 / 2D6 recliquable', 'Mon hypothèse + parce que, escalier et réglages floutés'),
        8: garde('c', 'appli libre', 'page « À retenir »'),
      },
    },
    'probabilites/meilleur-de-deux': {
      pages: {
        1: conv('b', 'pari en touchant une colonne, contours et comparateur visibles', 'Mon hypothèse (nombre le plus fréquent) + parce que, contours, grille et comparateur floutés, puis 100 lancers'),
        2: conv('c', '« Montre-moi les 6 / les 1 », texte avec la réponse', 'hypothèse « combien de cases gardent un 6 ? » (piège du 6 et 6 compté deux fois)'),
        3: conv('c', 'chances de l\'avantage écrites puis montrées', 'hypothèse « faire 20 avec l\'avantage : pareil, 2 fois, 4 fois, 20 fois plus ? »'),
        4: montre('le désavantage, miroir de la page d\'avant'),
        5: montre('l\'astuce du rectangle, expliquée puis montrée'),
        6: garde('c', 'lancer 10 000 fois, 4 courses', 'vérification libre après les hypothèses des pages 1 à 3'),
        7: garde('c', 'appli libre', 'page « À retenir »'),
      },
    },
    'probabilites/attendre-le-6': {
      pages: {
        1: conv('b', 'pari 3 / 6 / 10 recliquable, réponse donnée 4 pages plus loin', 'hypothèse en nombre (moyenne) + parce que, vérifiée tout de suite par 10 000 parties ; la page 5 la rappelle'),
        2: garde('c', 'jouer des parties à la main', 'expérience pour voir l\'imprévisible, rien à prévoir'),
        3: conv('c', '« Montre-moi les colonnes 1, 2, 3 », réponse dans le texte', 'hypothèse « quel nombre de lancers est le plus fréquent ? » (1, pas 6), contours floutés'),
        4: conv('c', 'texte seul (« le 6 doit-il arriver ? Non. »)', 'hypothèse sur l\'erreur du joueur avant l\'explication'),
        5: garde('c', 'jouer 10 000 parties, 4 courses', 'la courbe de la moyenne ; l\'hypothèse de la page 1 y est rappelée'),
        6: conv('c', '« D4 / D20 » montrés, règle écrite avant', 'hypothèse « moyenne d\'attente du 20 sur un D20 », vérifiée par 10 000 parties'),
        7: garde('c', 'appli libre', 'page « À retenir »'),
      },
    },
    'probabilites/classiques': {
      pages: {
        1: montre('lire le comparateur D20 / 3D6'),
        2: conv('b', 'pari D20 / 3D6 recliquable, comparateur visible', 'Mon hypothèse + parce que, comparateur et contours floutés'),
        3: montre('bords et milieu, expliqués puis montrés'),
        4: conv('c', 'quatre bosses montrées, chances écrites', 'hypothèse « quelle façon fait la bosse la plus serrée ? »'),
        5: conv('c', '4D6 sans le plus petit : moyennes écrites puis montrées', 'hypothèse en nombre (moyenne), comparée à 3D6'),
        6: montre('avantage et désavantage (le livre « Le meilleur de deux dés » pose les questions)'),
        7: conv('c', 'D100 et 10D10 montrés', 'hypothèse « 10D10 est-il équitable ? »'),
        8: conv('b', 'pari en touchant une colonne, contours visibles', 'hypothèse « résultat le plus fréquent de 2D3 », floutés, puis 100 lancers'),
        9: garde('c', 'appli libre', 'page « À retenir »'),
      },
    },
    'probabilites/non-transitifs': {
      pages: {
        1: conv('b', 'pari « meilleur dé » en 4 boutons, cercle « qui bat qui » visible', 'Mon hypothèse + parce que, cercle et score floutés'),
        2: conv('c', '« Montre-moi Rouge contre Vert », total écrit', 'hypothèse « combien de ✔ sur 36 ? », grille et score floutés'),
        3: conv('c', 'changer de dé et voir l\'ordinateur le battre', 'hypothèse « tu prends Bleu : quel dé prend l\'ordinateur ? »'),
        4: conv('c', '« 4 courses de 1 000 duels », pourcentage écrit', 'hypothèse « combien de duels sur 1 000 ? », vérifiée par la simulation'),
        5: garde('c', 'appli libre', 'texte seul (la moyenne ne dit pas tout)'),
        6: conv('c', 'dés d\'Efron montrés, chances écrites', 'hypothèse « le Jaune bat l\'Orange combien de fois sur 6 ? »'),
        7: garde('c', 'défi d\'exploration (« trouves-tu un dé imbattable ? »)', 'dernière page : parcours-livre.js redessine le texte et efface une hypothèse ; la page 1 pose déjà la question'),
      },
    },
    'probabilites/forme-des': {
      pages: {
        1: montre(), 2: montre(), 3: montre(),
        4: garde('c', 'plier 3, 4, 5 triangles, 3 carrés, 3 pentagones', 'atelier de pliage qui montre ; la règle des 360° est demandée page suivante'),
        5: conv('c', '« 6 triangles, 4 carrés, 3 hexagones » montrés, règle écrite avant', 'hypothèse « 6 triangles : coin, à plat ou chevauchement ? », jauge et réglages floutés'),
        6: conv('c', 'formule d\'Euler donnée puis montrée', 'hypothèse par induction (cube, D20 → D30 ?), fiche floutée'),
        7: montre('doubles pyramides au curseur'), 8: montre('le D10'), 9: montre('face ou arête en haut'),
        10: montre('trop plat, trop de faces'), 11: montre('le D30 et le D2'), 12: montre('dés longs'),
        13: garde('c', 'lancer un dé long', 'expérience libre'),
        14: conv('c', 'D5 long déjà affiché (réponse visible), explication écrite', 'page ouverte sur le D4 long, hypothèse « D5 : en haut, face ou arête ? », fiche floutée'),
        15: conv('c', '« D7 : 10 000 lancers » sans question', 'hypothèse « combien de 3 sur 10 000 ? », vérifiée par la simulation'),
        16: garde('c', 'appli libre', 'page « À retenir »'),
      },
    },
    'probabilites/atelier-blocs': {
      note: 'etatGarde sur tout le livre (les règles sont le travail de l\'enfant) : inchangé.',
      pages: {
        1: montre('charger un exemple'), 2: montre('charger un exemple'),
        3: montre('charger l\'avantage / le désavantage (repéré à tort comme question à choix)'),
        4: montre('charger un exemple'), 5: montre('charger un exemple'), 6: montre('charger un exemple'), 7: montre('charger un exemple'),
        8: conv('c', '« Montre-moi : … ou … », 11 cases écrites', 'hypothèse « combien de cases pour le dé n°1 = 6 OU le dé n°2 = 6 ? » avant le « Montre-moi » (bloqué)'),
        9: montre('charger un exemple'), 10: montre('charger un exemple'), 11: montre('charger la comparaison 3D6 / 4D6'),
        12: conv('b', 'règle vérifiée à chaque bloc changé (« dès qu\'elle marche, le livre te le dit »)', 'chances floutées ; prédire le résultat le plus fréquent de sa règle, verrouiller, puis calcul + verdict ; changer la règle redemande une prédiction'),
        13: conv('b', 'idem', 'prédire la chance d\'au moins 15 (en %)'),
        14: conv('b', 'idem', 'prédire « tous pareils de 1 à 12 ? »'),
        15: conv('b', 'idem', 'prédire combien de fois sur 100 la règle bat 3D6'),
        16: conv('b', 'idem', 'prédire combien de 6 sur 100'),
        17: montre('ouvrir un classique en blocs'),
      },
    },
};
