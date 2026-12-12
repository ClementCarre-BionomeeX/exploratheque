// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits outils communs aux « labyrinthes bizarres » (Hilbert, fractal, tressé, à un seul chemin).
//
//   labyrintheParfait(c, l, graine)   un labyrinthe parfait (fil d'Ariane), toujours le même pour une graine
//   DE_GRAINE                         l'étape « dé discret » qui choisit ce labyrinthe dans un film
//   culsDeSac(lab)                    les cases qui n'ont qu'un seul passage
//   degres(lab)                       nombre de passages de chaque case
//   suivreMur(lab, depart, sortie)    la promenade « main droite sur le mur »
//   jugerCouloir(lab, depart, arrivee) un seul couloir sans embranchement qui passe par toutes les cases ?

import { hasardGraine } from '../../../commun/outils.js';
import { analyser, nomCase, DIRECTIONS } from './modele.js';
import { derouler } from './methode.js';
import backtracker from './methodes/backtracker.js';

export function labyrintheParfait(colonnes, lignes, graine = 1) {
  return derouler(backtracker, colonnes, lignes, hasardGraine(graine)).plateau.lab;
}

/** Le dé qui choisit le labyrinthe de départ d'un film (on ne montre pas son résultat) */
export const GRAINES = 9999;
export const deGraine = (texte) => ({ type: 'de', de: 'nombre', faces: GRAINES, cle: 'graine', discret: true, texte });

export function degres(lab) { return Array.from({ length: lab.n }, (_, i) => lab.relieesA(i).length); }
export function culsDeSac(lab) { const d = degres(lab); const r = []; for (let i = 0; i < lab.n; i++) if (d[i] === 1) r.push(i); return r; }

/**
 * « Main droite sur le mur » : depuis depart, en regardant vers « regard », on tourne à droite si on peut,
 * sinon tout droit, sinon à gauche, sinon demi-tour. S'arrête sur « sortie », ou quand on revient
 * dans la même case avec le même regard (on tourne en rond pour toujours).
 * Renvoie { trace: [cases], arrive: bool, visitees: Set }.
 */
export function suivreMur(lab, depart, sortie = null, regard = 'est', max = 20000) {
  const ordre = DIRECTIONS.map((d) => d.nom); // nord, est, sud, ouest (dans le sens des aiguilles)
  let c = depart; let r = ordre.indexOf(regard);
  const trace = [c]; const vus = new Set(); const visitees = new Set([c]);
  for (let k = 0; k < max; k++) {
    if (c === sortie) return { trace, arrive: true, visitees };
    const cle = `${c}:${r}`;
    if (vus.has(cle)) return { trace, arrive: false, visitees };
    vus.add(cle);
    for (const t of [1, 0, 3, 2]) { // droite, tout droit, gauche, demi-tour
      const d = (r + t) % 4; const v = lab.voisin(c, ordre[d]);
      if (v !== null && lab.ouvert(c, v)) { c = v; r = d; break; }
    }
    trace.push(c); visitees.add(c);
  }
  return { trace, arrive: false, visitees };
}

/**
 * Un seul couloir, sans embranchement, de depart à arrivee, qui passe par toutes les cases ?
 * Renvoie { ok, boucle (un seul couloir fermé en rond), message, ton, decor }.
 */
export function jugerCouloir(lab, depart, arrivee) {
  const a = analyser(lab, depart);
  const d = degres(lab);
  const carrefours = []; const bouts = [];
  for (let i = 0; i < lab.n; i++) { if (d[i] >= 3) carrefours.push(i); if (d[i] <= 1) bouts.push(i); }
  const cases = {};
  for (const c of a.nonAtteintes) cases[c] = 'loin';
  for (const c of a.casesBoucle) cases[c] = 'boucle';
  for (const c of carrefours) cases[c] = 'erreur';
  const boucleFermee = a.relie && carrefours.length === 0 && bouts.length === 0;
  const bonsBouts = bouts.length === 2 && bouts.includes(depart) && bouts.includes(arrivee);
  const ok = a.parfait && carrefours.length === 0 && bonsBouts;
  const n = (c) => `<b>${nomCase(lab, c)}</b>`;
  const lignes = [];
  lignes.push(a.relie ? '✅ Tout est relié.' : `❌ ${a.nonAtteintes.length} case(s) en violet ne sont pas reliées à ${n(depart)}.`);
  lignes.push(carrefours.length ? `❌ ${carrefours.length} carrefour(s) en rouge foncé : une case a plus de deux sorties, on aurait le choix.` : '✅ Aucun carrefour : jamais de choix à faire.');
  if (boucleFermee) lignes.push('🔁 C\'est un seul couloir… fermé en rond ! Il n\'a ni début ni fin.');
  else if (a.boucle) lignes.push('❌ Il y a une boucle (en rouge).');
  else if (a.relie && !carrefours.length) lignes.push(bonsBouts ? `✅ Le couloir va de ${n(depart)} à ${n(arrivee)}.` : `❌ Le couloir doit commencer en ${n(depart)} et finir en ${n(arrivee)}.`);
  const message = (ok ? '<b>Bravo : un seul couloir qui passe par toutes les cases !</b><br>' : '<b>Pas encore.</b><br>') + lignes.join('<br>');
  return { ok, parfait: ok, boucle: boucleFermee, analyse: a, message, ton: ok ? 'bon' : 'erreur', decor: { cases } };
}

/** Les cases d'un labyrinthe dans l'ordre d'un couloir unique qui part de depart (ou null s'il y a un carrefour) */
export function ordreCouloir(lab, depart) {
  const ordre = [depart]; let avant = -1; let c = depart;
  for (;;) {
    const suite = lab.relieesA(c).filter((v) => v !== avant);
    if (suite.length > 1 && ordre.length > 1) return null;
    if (!suite.length || (ordre.length > 1 && suite[0] === depart)) return ordre;
    if (ordre.length > lab.n) return null;
    avant = c; c = suite[0]; ordre.push(c);
  }
}
