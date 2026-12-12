// SPDX-License-Identifier: LGPL-3.0-or-later
// Des « cerveaux » tout faits et des pistes, partagés par les livres et vérifiés par tests/robots-cerveau-check.mjs.
// Aucun DOM.
import * as R from './robot.js';

/** Une piste en ovale (ligne brisée fermée) : centre (cx, cy), demi-axes rx, ry */
export function ovale(cx, cy, rx, ry, n = 72) {
  const pts = [];
  for (let k = 0; k <= n; k++) { const a = (2 * Math.PI * k) / n; pts.push([+(cx + rx * Math.cos(a)).toFixed(2), +(cy + ry * Math.sin(a)).toFixed(2)]); }
  return pts;
}
/** Un rectangle aux coins arrondis (x0, y0) – (x1, y1) ; rayons des coins : bas-droit, haut-droit, haut-gauche, bas-gauche */
export function arrondi(x0, y0, x1, y1, rs) {
  const pts = [];
  const coins = [[x1 - rs[0], y0 + rs[0], rs[0], -Math.PI / 2], [x1 - rs[1], y1 - rs[1], rs[1], 0], [x0 + rs[2], y1 - rs[2], rs[2], Math.PI / 2], [x0 + rs[3], y0 + rs[3], rs[3], Math.PI]];
  for (const [cx, cy, r, a0] of coins) for (let k = 0; k <= 8; k++) { const a = a0 + (k * Math.PI) / 16; pts.push([+(cx + r * Math.cos(a)).toFixed(2), +(cy + r * Math.sin(a)).toFixed(2)]); }
  pts.push(pts[0].slice());
  return pts;
}
/** La piste des livres : deux virages larges (20 cm) et deux virages serrés (10 cm) */
export const PISTE = { largeur: 200, hauteur: 140, rubans: [arrondi(20, 20, 180, 120, [20, 10, 20, 10])] };
export const PERIODE_LIGNE = 0.1; // s : le cerveau du suiveur lit ses capteurs 10 fois par seconde (réglage)
export const DEPART_PISTE = { x: 100, y: 20, cap: 0, periode: PERIODE_LIGNE };

/**
 * Deux capteurs de part et d'autre du ruban :
 *   blanc / blanc → tout droit ; noir à gauche → tourner à gauche ; noir à droite → tourner à droite ; noir / noir → tout droit.
 * vitesse (cm/s) ; virage (0 à 2) : de combien on ralentit la roue du côté où il faut tourner (2 = elle recule à fond).
 */
export function cerveauLigne({ vitesse = 15, virage = 1.2 } = {}) {
  return (c) => {
    const { gauche: g, droite: d } = c.ligne;
    const lent = vitesse * (1 - virage);
    if (g === 'noir' && d === 'blanc') return { vg: lent, vd: vitesse };
    if (d === 'noir' && g === 'blanc') return { vg: vitesse, vd: lent };
    return { vg: vitesse, vd: vitesse };
  };
}
/** Un seul capteur (le gauche) qui suit le BORD droit du ruban : noir → tourner à droite, blanc → tourner à gauche */
export function cerveauUnCapteur({ vitesse = 12 } = {}) {
  return (c) => (c.ligne.gauche === 'noir' ? { vg: vitesse, vd: vitesse * 0.2 } : { vg: vitesse * 0.2, vd: vitesse });
}

/** Juge un tour de piste : angle parcouru autour du centre (en tours) et plus grand écart à la ligne (cm) */
export function jugerPiste(r, monde, cx = 100, cy = 70) {
  let tours = 0, ecartMax = 0;
  for (let i = 1; i < r.trace.length; i++) {
    const [x0, y0] = r.trace[i - 1], [x1, y1] = r.trace[i];
    let da = Math.atan2(y1 - cy, x1 - cx) - Math.atan2(y0 - cy, x0 - cx);
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    tours += da / (2 * Math.PI);
    ecartMax = Math.max(ecartMax, R.distRuban(monde, x1, y1));
  }
  return { tours, ecartMax, perdu: ecartMax > 10 };
}
/** Fait rouler un cerveau de ligne sur la piste pendant `duree` secondes ; renvoie le jugement */
export function essaiPiste(reglages, duree = 40, piste = PISTE, depart = DEPART_PISTE) {
  const m = R.creerMonde(piste), r = R.creerRobot(depart);
  R.vivre(r, m, cerveauLigne(reglages), duree);
  return { ...jugerPiste(r, m), robot: r, monde: m };
}
