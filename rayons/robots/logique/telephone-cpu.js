// SPDX-License-Identifier: LGPL-3.0-or-later
// Les livres du processeur sur téléphone (commun/telephone.js, def.telephonePanneaux) : l'appli rangée en panneaux,
// un seul à l'écran. Un même jeu pour toute la famille (UAL, registres, mémoire vive, processeur, octets, souris, v2) :
// un panneau sans rien dedans à cette page n'a pas d'onglet.
export const PANNEAUX_CPU = [
  { nom: '🔧 Montage', el: '.corps-logique > div:has(> .boite-logique), .corps-logique > .boite-logique', remplir: '.plan-logique' },
  { nom: '💾 Mémoire', el: '.corps-logique > :is(.memoire-cpu, .table-memoire-cpu), .corps-logique > div:has(> .defile-table) > .defile-table' },
  { nom: '⚙️ Processeur', el: '.corps-logique > :is(.commandes-cpu, svg, .phrase-cpu, .affiches-cpu)' },
  { nom: '📺 Sorties', el: '.corps-logique > :is(.sorties-cpu, div:has(> .sorties-cpu))' },
  { nom: '⏱️ Chronogramme', el: '.corps-logique > div:has(> .boite-chrono)' },
  { nom: '📋 Consigne', el: '.corps-logique > :is(.bulle-logique, .q-sci, .indices-logique, .resultat-logique, .rangee:not(.commandes-cpu), p.petit-texte), .corps-logique > div:has(> .defile-table) > p.petit-texte' },
];
/** Les grands tableaux (la mémoire, les instructions) se feuillettent par pages de lignes */
export const GALERIE_CPU = { el: '.table-memoire-cpu, .instr2-table', entete: true };
