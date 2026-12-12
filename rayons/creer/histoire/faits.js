// SPDX-License-Identifier: LGPL-3.0-or-later
// Les mots savants de la planche « Raconter une histoire » : chaque fait garde sa citation mot pour mot,
// le fichier de donnees/brut/ où elle se trouve (wikitexte de la révision citée) et l'adresse de la révision.
// tests/creer-histoire-check.mjs vérifie que chaque citation est bien dans son fichier et que la révision est la bonne.

const WP = (langue, titre, rev) => `https://${langue}.wikipedia.org/w/index.php?title=${encodeURIComponent(titre)}&oldid=${rev}`;

export const SOURCES = {
  schema: { fichier: 'wikipedia-fr-Schéma_narratif.json', url: WP('fr', 'Schéma_narratif', 216837973), nom: 'Wikipédia, « Schéma narratif »' },
  protagoniste: { fichier: 'wikipedia-fr-Protagoniste.json', url: WP('fr', 'Protagoniste', 241509399), nom: 'Wikipédia, « Protagoniste »' },
  antagoniste: { fichier: 'wikipedia-fr-Antagoniste.json', url: WP('fr', 'Antagoniste', 231506404), nom: 'Wikipédia, « Antagoniste »' },
  actantiel: { fichier: 'wikipedia-fr-Schéma_actantiel.json', url: WP('fr', 'Schéma_actantiel', 240865992), nom: 'Wikipédia, « Schéma actantiel »' },
  focalisation: { fichier: 'wikipedia-fr-Focalisation_narratologie.json', url: WP('fr', 'Focalisation_(narratologie)', 240658648), nom: 'Wikipédia, « Focalisation (narratologie) »' },
  narrateur: { fichier: 'wikipedia-fr-Narrateur.json', url: WP('fr', 'Narrateur', 235220633), nom: 'Wikipédia, « Narrateur »' },
  peripetie: { fichier: 'wikipedia-fr-Péripétie.json', url: WP('fr', 'Péripétie', 223076674), nom: 'Wikipédia, « Péripétie »' },
  declencheur: { fichier: 'wikipedia-fr-Élément_déclencheur.json', url: WP('fr', 'Élément_déclencheur', 219717257), nom: 'Wikipédia, « Élément déclencheur »' },
  deus: { fichier: 'wikipedia-fr-Deus_ex_machina.json', url: WP('fr', 'Deus_ex_machina', 241022929), nom: 'Wikipédia, « Deus ex machina »' },
  montrer: { fichier: 'wikipedia-en-Show_dont_tell.json', url: WP('en', "Show,_don't_tell", 1387452299), nom: 'Wikipédia (anglais), « Show, don\'t tell »' },
};

// Chaque fait : src = clé de SOURCES, cite = phrase recopiée mot pour mot (wikitexte), dit = ce que le livre en tire.
export const FAITS = {
  schemaCinq: { src: 'schema', cite: 'Le schéma classique est constitué de 5 éléments qui séquencent le récit', dit: 'Le schéma narratif classique a 5 étapes.' },
  situationInitiale: { src: 'schema', cite: "[[Situation initiale]] ou [[Incipit (livre)|incipit]] : il présente les éléments nécessaires à la mise en route du récit et à la compréhension de celui-ci. Dans un récit au passé, les verbes y sont souvent à l'imparfait. La situation des héros n'y évolue pas, elle reste stable.", dit: 'La situation initiale présente les personnages ; tout est stable ; verbes souvent à l\'imparfait.' },
  perturbateur: { src: 'schema', cite: "[[Élément déclencheur]] ou élément perturbateur : confronté à la situation initiale, il rompt l'équilibre de l'histoire. Il est introduit par un connecteur temporel.", dit: 'L\'élément perturbateur casse l\'équilibre ; il commence souvent par « un jour », « soudain »…' },
  peripeties: { src: 'schema', cite: "[[Péripétie]]s, aventures ou nœud (toutes les actions) : ce sont les événements provoqués par l'élément perturbateur et qui entraînent la ou les actions entreprises par les héros pour atteindre leur but. Dans un récit au passé, les verbes y sont souvent au passé simple.", dit: 'Les péripéties : les actions du héros pour atteindre son but ; verbes souvent au passé simple.' },
  climax: { src: 'schema', cite: "Cet élément est généralement conclu par un [[Tension narrative|point culminant]], ou climax : c'est le plus haut point de l'histoire, c'est là où toute la tension des péripéties va finalement exploser.", dit: 'Le point culminant (climax) : le moment le plus fort.' },
  resolution: { src: 'schema', cite: '[[Dénouement]] ou [[élément de résolution]] : il met un terme aux actions et conduit à la situation finale.', dit: 'L\'élément de résolution termine les actions.' },
  situationFinale: { src: 'schema', cite: "[[Situation finale]] ou [[Explicit (narratologie)|explicit]] : c'est le résultat, la fin du récit qui redevient stable. Dans les contes, la situation des héros s'améliore, mais dans d'autres types d'histoires, il est possible qu'elle se dégrade.", dit: 'La situation finale : de nouveau stable ; pas toujours meilleure.' },
  analepse: { src: 'schema', cite: "Dans certains cas, des retours en arrière sont effectués ([[analepse]]s)", dit: 'Un retour en arrière s\'appelle une analepse.' },
  protagonisteMot: { src: 'protagoniste', cite: "Un '''protagoniste''' (du mot [[grec ancien|grec]] {{grec ancien|πρωταγωνιστής|prōtagōnistḗs}}, « acteur principal » dans le [[théâtre grec antique]])", dit: 'Protagoniste vient du grec : « acteur principal ».' },
  protagonisteEmpathie: { src: 'protagoniste', cite: "Autour de lui se développent les événements d'une histoire et pour lui le [[public]] est souvent censé éprouver de l'[[empathie]].", dit: 'L\'histoire tourne autour de lui, et on se met à sa place.' },
  antihero: { src: 'protagoniste', cite: "L'[[antihéros]] est le protagoniste d'une histoire auquel manquent certaines ou la totalité des qualités conventionnelles d'un héros.", dit: 'Un antihéros : un personnage principal qui n\'a pas les qualités habituelles d\'un héros.' },
  antagonisteMot: { src: 'antagoniste', cite: "de άντι, ''face à'' et άγών, ''combat'' : « opposant, adversaire, rival »", dit: 'Antagoniste vient du grec : « face à » + « combat ».' },
  antagonisteObstacle: { src: 'antagoniste', cite: "L'antagoniste peut également représenter une menace ou un obstacle au personnage principal.", dit: 'L\'antagoniste peut aussi être une menace ou un obstacle, pas forcément un méchant.' },
  antagonisteGroupe: { src: 'antagoniste', cite: "est un personnage, un groupe de personnages, ou une [[Institution (sociologie)|institution]], qui représente l'opposition du [[protagoniste]]", dit: 'L\'antagoniste peut être une personne, un groupe…' },
  greimas: { src: 'actantiel', cite: 'Il a été créé par [[Algirdas Julien Greimas]] en 1966', dit: 'Le schéma actantiel : Algirdas Julien Greimas, 1966.' },
  quete: { src: 'actantiel', cite: "Un personnage, le [[héros]], poursuit la [[Quête (concept)|quête]] d'un objet.", dit: 'Le héros poursuit la quête d\'un objet (ce qu\'il veut).' },
  adjuvants: { src: 'actantiel', cite: "Les personnages, événements, ou objets positifs qui l'aident dans sa quête sont nommés « adjuvants ». Les personnages, événements ou objets négatifs qui cherchent à empêcher sa quête sont nommés « opposants ».", dit: 'Adjuvants = ceux qui aident ; opposants = ceux qui empêchent (personnages, événements ou objets).' },
  narrateurDef: { src: 'narrateur', cite: "le '''narrateur''' ou la '''narratrice''' est l'entité qui se charge de la '''narration'''", dit: 'Le narrateur, c\'est celui qui raconte.' },
  narrateurJe: { src: 'narrateur', cite: "le narrateur peut être un [[Personnage de fiction|personnage]] (on parle alors de « récit à la première personne ») ou être extérieur à l'histoire racontée", dit: 'Le narrateur peut être un personnage (« je ») ou être en dehors de l\'histoire (« il », « elle »).' },
  focaGenette: { src: 'focalisation', cite: "on en distingue usuellement trois types, conceptualisés par le théoricien de la littérature [[Gérard Genette]] : la focalisation externe, la focalisation interne et la focalisation omnisciente (ou zéro)", dit: 'Trois points de vue (Gérard Genette) : externe, interne, omniscient.' },
  focaInterne: { src: 'focalisation', cite: 'Le narrateur ne raconte que ce que sait, voit ou ressent un personnage donné.', dit: 'Point de vue interne : on ne sait que ce que sait un personnage.' },
  focaExterne: { src: 'focalisation', cite: 'Le narrateur voit tout de l\'extérieur, comme une caméra de surveillance qui n\'enregistre que les actions ou comme un témoin étranger à l\'action. Il ne connaît pas les pensées des personnages', dit: 'Point de vue externe : comme une caméra, sans les pensées.' },
  focaOmni: { src: 'focalisation', cite: 'Le narrateur en sait plus que les personnages et a accès à leurs pensées intimes', dit: 'Point de vue omniscient : le narrateur sait tout, même les pensées.' },
  peripetieMot: { src: 'peripetie', cite: 'tout événement soudain qui change la situation', dit: 'Une péripétie : un événement qui change la situation.' },
  declencheurSuite: { src: 'declencheur', cite: "l''''élément déclencheur''' ou '''élément perturbateur''' est, dans le [[schéma narratif]], la suite de la situation initiale, il engendre les [[péripétie]]s", dit: 'L\'élément déclencheur vient après la situation initiale et entraîne les péripéties.' },
  deusMot: { src: 'deus', cite: "est une [[locution latine]] qu'on peut traduire par « Dieu sorti de la machine ».", dit: 'Deus ex machina : « le dieu sorti de la machine ».' },
  deusSens: { src: 'deus', cite: "l'expression peut être étendue à toute résolution d'histoire qui ne suit pas la [[logique]] interne du récit", dit: 'Une fin qui tombe du ciel, sans logique dans l\'histoire.' },
  montrerDef: { src: 'montrer', cite: "to allow the reader to experience the story through [[Action (fiction)|actions]], words, [[subtext]], thoughts, senses, and feelings rather than through the author's [[exposition (narrative)|exposition]], summarization, and [[description]].", dit: 'Montrer plutôt que dire : faire vivre l\'histoire par les actions, les paroles, les sensations, plutôt que l\'expliquer.' },
  tchekhov: { src: 'montrer', cite: 'The concept is often attributed to Russian playwright [[Anton Chekhov]], reputed to have said "Don\'t tell me the moon is shining; show me the glint of light on broken glass."', dit: 'On attribue souvent l\'idée à Anton Tchekhov : « Ne me dis pas que la lune brille ; montre-moi son reflet sur un morceau de verre. »' },
};

/** Petite référence à mettre sous un texte : « Source : Wikipédia, « … » (révision n) » */
export function sourceHTML(...cles) {
  const vues = [...new Set(cles.map((c) => FAITS[c].src))];
  return `<p class="hs-source">Source : ${vues.map((s) => `<a href="${SOURCES[s].url}" target="_blank" rel="noopener">${SOURCES[s].nom}</a>`).join(' ; ')}.</p>`;
}
