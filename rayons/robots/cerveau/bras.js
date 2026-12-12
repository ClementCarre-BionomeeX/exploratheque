// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs du bras à deux articulations (livre « Le bras qui attrape »). AUCUN DOM : node peut le tester.
// Le bras est vu de côté : l'épaule est en (0, 0), x vers l'avant, y vers le HAUT, longueurs en cm.
//   épaule : angle du bras avec l'horizontale (degrés, positif = vers le haut) ;
//   coude  : angle de l'avant-bras PAR RAPPORT au bras (0 = tout droit, positif = plié vers le haut).
export const BRAS = 10;       // cm : longueur du bras (épaule → coude), réglage du dessin
export const AVANT_BRAS = 8;  // cm : longueur de l'avant-bras (coude → main)
export const LIMITES = { epaule: [0, 180], coude: [-160, 160] }; // ce que peuvent faire les deux moteurs (réglage)

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

/** Cinématique directe : les angles → où sont le coude et la main */
export function direct(epaule, coude, L1 = BRAS, L2 = AVANT_BRAS) {
  const a = rad(epaule), b = rad(epaule + coude);
  const cx = L1 * Math.cos(a), cy = L1 * Math.sin(a);
  return { coude: [cx, cy], main: [cx + L2 * Math.cos(b), cy + L2 * Math.sin(b)] };
}

/** Le point (x, y) est-il atteignable ? Il faut |L1 − L2| ≤ distance ≤ L1 + L2. */
export function portee(x, y, L1 = BRAS, L2 = AVANT_BRAS) {
  const d = Math.hypot(x, y);
  if (d > L1 + L2 + 1e-9) return 'loin';
  if (d < Math.abs(L1 - L2) - 1e-9) return 'pres';
  return 'ok';
}

/**
 * Cinématique inverse (loi des cosinus) : la main en (x, y) → les angles.
 * Le triangle épaule–coude–main a trois côtés connus : L1, L2 et d (distance épaule–main), donc ses angles aussi :
 *   cos(coude) = (d² − L1² − L2²) / (2·L1·L2)
 * Deux solutions : coude « en haut » (coude < 0) et coude « en bas » (coude > 0). Renvoie null si hors de portée.
 */
export function inverse(x, y, L1 = BRAS, L2 = AVANT_BRAS) {
  if (portee(x, y, L1, L2) !== 'ok') return null;
  const d2 = x * x + y * y;
  const c = Math.max(-1, Math.min(1, (d2 - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const sol = (signe) => {
    const b = signe * Math.acos(c);
    const a = Math.atan2(y, x) - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b));
    let e = deg(a); while (e > 180) e -= 360; while (e <= -180) e += 360;
    return { epaule: e, coude: deg(b) };
  };
  return { haut: sol(-1), bas: sol(1) };
}

/** Les angles sont-ils possibles pour les moteurs ? */
export const dansLimites = ({ epaule, coude }) => epaule >= LIMITES.epaule[0] - 1e-9 && epaule <= LIMITES.epaule[1] + 1e-9 && coude >= LIMITES.coude[0] - 1e-9 && coude <= LIMITES.coude[1] + 1e-9;

/** Choisit la solution : celle demandée si possible, sinon l'autre ; null si aucune */
export function choisir(x, y, prefere = 'haut') {
  const s = inverse(x, y);
  if (!s) return null;
  const autre = prefere === 'haut' ? 'bas' : 'haut';
  if (dansLimites(s[prefere])) return { ...s[prefere], laquelle: prefere };
  if (dansLimites(s[autre])) return { ...s[autre], laquelle: autre };
  return null;
}

// ---------- Le jeu de la balle ----------
export const TABLE = -6;                       // cm : hauteur de la table (sous l'épaule)
export const BALLE = { x: 13, r: 1 };          // la balle posée sur la table
export const GOBELET = { x0: -13, x1: -8, h: 4 }; // le gobelet posé sur la table
export const PRISE = 1.5;                      // cm : la main attrape si elle est à moins de ça du centre de la balle
/** Où tombe une balle lâchée en x : 'gobelet' ou 'table' (elle tombe tout droit) */
export const tombe = (x) => (x - BALLE.r >= GOBELET.x0 && x + BALLE.r <= GOBELET.x1 ? 'gobelet' : 'table');
