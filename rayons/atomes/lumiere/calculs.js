// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs du livre « La lumière et les couleurs » (sans dessin : testés par tests/atomes-lumiere-check.mjs).
import { BANDES } from './faits.js';

// h × c en électronvolts × nanomètres (constantes physiques exactes : h = 6,62607015e-34 J·s, c = 299 792 458 m/s,
// 1 eV = 1,602176634e-19 J). Énergie d'un photon E = h·c / λ (Wikipédia « Photon » : E = hc/λ).
export const HC_EV_NM = (6.62607015e-34 * 299792458) / 1.602176634e-19 * 1e9; // ≈ 1239,84
export const energieEV = (nm) => HC_EV_NM / nm;

/** Longueur d'onde au milieu d'une bande */
export const milieu = (b) => (b.nm[0] + b.nm[1]) / 2;

/** Diffusion par l'air (Rayleigh, ∝ 1/λ⁴), comptée en « fois plus que le rouge à 700 nm » */
export const ROUGE_REF = 700;
export const diffusion = (nm) => (ROUGE_REF / nm) ** 4;

/**
 * Couleur d'écran approchée pour une longueur d'onde (dessin seulement : un écran ne sait pas afficher
 * une vraie couleur pure). Approximation classique par morceaux (Dan Bruton), assombrie aux deux bouts.
 * Renvoie [r, g, b] de 0 à 255, ou null hors du visible (380-750 nm).
 */
export function rgbDe(nm) {
  if (nm < 380 || nm > 750) return null;
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = (440 - nm) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
  else { r = 1; }
  const f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
  return [r, g, b].map((x) => Math.round(255 * (x * f) ** 0.8));
}
export const cssDe = (nm) => { const c = rgbDe(nm); return c ? `rgb(${c.join(',')})` : null; };

// ---------- Trois couleurs : rouge, vert, bleu (modèle simplifié du livre) ----------
// Une lumière ou un objet = trois nombres de 0 à 1 : [rouge, vert, bleu].
export const LAMPES = {
  blanche: { nom: 'blanche', rgb: [1, 1, 1] },
  rouge: { nom: 'rouge', rgb: [1, 0, 0] },
  verte: { nom: 'verte', rgb: [0, 1, 0] },
  bleue: { nom: 'bleue', rgb: [0, 0, 1] },
};
// Ce que chaque objet renvoie (1) ou garde pour lui (0), pour le rouge, le vert et le bleu.
export const OBJETS = {
  fraise: { nom: 'la fraise', icone: '🍓', renvoie: [1, 0, 0] },
  feuille: { nom: 'la feuille', icone: '🍃', renvoie: [0, 1, 0] },
  citron: { nom: 'le citron', icone: '🍋', renvoie: [1, 1, 0] },
  ballon: { nom: 'le ballon bleu', icone: '🔵', renvoie: [0, 0, 1] },
  neige: { nom: 'la neige', icone: '⛄', renvoie: [1, 1, 1] },
  charbon: { nom: 'le charbon', icone: '⚫', renvoie: [0, 0, 0] },
};
/** Ce que l'œil reçoit : la lampe, moins ce que l'objet garde */
export const sousLampe = (lampe, objet) => lampe.map((x, i) => x * objet[i]);

/** Mélange de lumières (on ajoute, plafonné à 1) */
export const ajouterLumieres = (...ls) => [0, 1, 2].map((i) => Math.min(1, ls.reduce((s, l) => s + l[i], 0)));

// Les peintures : chacune laisse repartir certaines couleurs (et garde les autres).
export const PEINTURES = {
  cyan: { nom: 'cyan', renvoie: [0, 1, 1], css: '#00b8e6' },
  magenta: { nom: 'magenta', renvoie: [1, 0, 1], css: '#e0189a' },
  jaune: { nom: 'jaune', renvoie: [1, 1, 0], css: '#ffe000' },
};
/** Mélange de peintures : une couleur repart seulement si AUCUNE peinture ne la garde */
export const melangerPeintures = (...ps) => [0, 1, 2].map((i) => ps.reduce((p, x) => p * x[i], 1));

/** Le nom d'une couleur [r, v, b] (0 ou 1) */
const NOMS = { '000': 'noir', '100': 'rouge', '010': 'vert', '001': 'bleu', '110': 'jaune', '011': 'cyan (bleu-vert)', '101': 'magenta (rose-violet)', '111': 'blanc' };
export const nomCouleur = (c) => NOMS[c.map((x) => (x >= 0.5 ? 1 : 0)).join('')];
export const cssRGB = (c) => `rgb(${c.map((x) => Math.round(255 * Math.min(1, x))).join(',')})`;

/** Lumière qui libère des électrons dans du silicium : seulement si la longueur d'onde est dans sa plage */
export const libereSilicium = (nm, plage) => nm >= plage[0] && nm <= plage[1];

export { BANDES };
