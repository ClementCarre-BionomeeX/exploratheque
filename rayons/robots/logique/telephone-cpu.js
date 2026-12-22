// SPDX-License-Identifier: LGPL-3.0-or-later
// Les livres des robots sur téléphone (commun/telephone.js, def.telephonePanneaux) : l'appli rangée en panneaux, un seul à
// l'écran. Un même jeu pour tout le rayon (portes et circuits logiques, processeur, plans de circuits électriques) :
// un panneau sans rien dedans à cette page n'a pas d'onglet ; une page où aucun panneau ne trouve rien n'a pas de bande.
const L = '.corps-logique';
export const PANNEAUX_CPU = [
  { nom: '🔧 Montage', el: `${L} > div:has(> .boite-logique), ${L} > .boite-logique, .corps-sci > div:has(> .boite-bac), .corps-sci > .boite-bac`, remplir: '.plan-logique, .cadre-bac > svg.bac-circuits' },
  { nom: '💾 Mémoire', el: `${L} .bas-cpu2 > div:has(> .memoire-cpu2), ${L} > :is(.memoire-cpu, .table-memoire-cpu), ${L} > div:has(> .defile-table) > .defile-table, ${L} > .defile-table, ${L} > div:has(> .table-instructions), ${L} > .table-programme` },
  { nom: '⚙️ Processeur', el: `${L} > :is(.commandes-cpu, svg, .phrase-cpu, .affiches-cpu, .octet-instr, .lecture-phrase), ${L} .bas-cpu2 > div:has(> .listing-cpu2)` },
  { nom: '📺 Sorties', el: `${L} > :is(.sorties-cpu, div:has(> .sorties-cpu))` },
  { nom: '⏱️ Chronogramme', el: `${L} > div:has(> .boite-chrono)` },
  { nom: '📋 Consigne', el: `${L} > :is(.bulle-logique, .q-sci, .indices-logique, .resultat-logique, .rangee:not(.commandes-cpu), p.petit-texte, details), ${L} > div:has(> .defile-table) > p.petit-texte, .corps-sci:not(${L}) > :is(.q-sci, .bulle-logique, .plan-defi-elec):has(~ div > .boite-bac, ~ .boite-bac)` },
];
/** Les grands tableaux (la mémoire, les instructions) se feuillettent par pages de lignes */
export const GALERIE_CPU = { el: '.memoire-cpu2 > table.grille-mem2, .listing-cpu2 > ol.listing2, .table-memoire-cpu, .instr2-table, .table-instructions, .table-programme, .defile-table > table, .corps-sci > :is(.schemas-elec, .si-lignes, .cartes-elec:has(> :nth-child(5))), .table-rob, .grande-ram', entete: true };
/** Les pages « pari puis expérience » (une boîte « Mon hypothèse » dans l'appli, puis ce qu'on regarde) */
const CORPS = ':is(.corps-sci:not(.corps-logique), .corps-rob)';
const PARI = `${CORPS}:has(> section.hypothese, > .boite-graphe-sci, > figure.figure-sci)`;
export const PANNEAUX_ROBOTS = [
  { nom: '🔬 Mon pari', el: `${CORPS} > section.hypothese` },
  { nom: '👀 L\'expérience', el: `${PARI} > :not(section.hypothese, .boite-graphe-sci, figure.figure-sci)`, },
  { nom: '📈 Le graphique', el: `${CORPS} > .boite-graphe-sci` },
  { nom: '🖼️ Image', el: `${CORPS} > figure.figure-sci` },
  { nom: '📐 Le schéma', el: '.corps-elec:has(.boite-bac) > :is(.schemas-elec, .tel-galerie-pages, b)' },
  ...PANNEAUX_CPU,
];
