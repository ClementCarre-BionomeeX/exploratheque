// SPDX-License-Identifier: LGPL-3.0-or-later
// Couleurs structurelles : lumière réfléchie par une couche mince (ou un empilement), et conversion d'un spectre en couleur d'écran.
// Modèle de la couche mince (bulle de savon) : réflexion en haut avec un demi-tour de phase, pas en bas ;
// renforcement quand 2·n·d·cos(θ2) = (m − ½)·λ, extinction quand 2·n·d·cos(θ2) = m·λ (Wikipédia « Thin-film interference »).

/** Angle dans la couche (loi de Snell-Descartes) : cos θ2 pour un angle d'arrivée θ1 (degrés), indice n */
export function cosInterieur(theta1, n) {
  const s = Math.sin((theta1 * Math.PI) / 180) / n;
  return Math.sqrt(1 - s * s);
}

/**
 * Part de lumière renvoyée (de 0 à 1, relative) pour la longueur d'onde lambda (nm).
 * d : épaisseur (nm), n : indice, theta : angle (degrés), couches : 1 = une bulle, plus = un empilement régulier.
 */
export function reflexion(lambda, d, n, theta, couches = 1) {
  const phi = (4 * Math.PI * n * d * cosInterieur(theta, n)) / lambda + Math.PI; // le +π : demi-tour à la surface du haut
  if (couches <= 1) return (1 + Math.cos(phi)) / 2;
  // N couches identiques : les ondes renvoyées s'additionnent (réseau de N fentes)
  const s = Math.sin(phi / 2);
  if (Math.abs(s) < 1e-9) return 1;
  const r = Math.sin((couches * phi) / 2) / (couches * s);
  return r * r;
}

/** Épaisseurs (nm) qui renforcent une longueur d'onde à l'angle theta : 2 n d cosθ2 = (m − ½) λ */
export function epaisseurRenforce(lambda, n, theta, m = 1) { return ((m - 0.5) * lambda) / (2 * n * cosInterieur(theta, n)); }

// ---------- Du spectre à la couleur (fonctions CIE 1931 approchées, Wyman, Sloan & Shirley 2013) ----------
const g = (x, mu, s1, s2) => { const t = (x - mu) / (x < mu ? s1 : s2); return Math.exp(-0.5 * t * t); };
const xb = (l) => 1.056 * g(l, 599.8, 37.9, 31.0) + 0.362 * g(l, 442.0, 16.0, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2);
const yb = (l) => 0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1);
const zb = (l) => 1.217 * g(l, 437.0, 11.8, 36.0) + 0.681 * g(l, 459.0, 26.0, 13.8);
const L = []; for (let l = 380; l <= 720; l += 5) L.push(l);
const BLANC = L.reduce((a, l) => a + yb(l), 0);

/** Couleur d'écran [r, g, b] (0-255) d'un spectre f(lambda) ∈ [0,1] éclairé en lumière blanche */
export function couleurSpectre(f, { eclat = 1 } = {}) {
  let X = 0, Y = 0, Z = 0;
  for (const l of L) { const r = f(l); X += r * xb(l); Y += r * yb(l); Z += r * zb(l); }
  X /= BLANC; Y /= BLANC; Z /= BLANC;
  let R = 3.2406 * X - 1.5372 * Y - 0.4986 * Z, G = -0.9689 * X + 1.8758 * Y + 0.0415 * Z, B = 0.0557 * X - 0.2040 * Y + 1.0570 * Z;
  const m = Math.max(R, G, B, 1e-6);
  const k = eclat * Math.min(1 / m, 1.6); // on éclaircit un peu les couleurs sombres pour bien les voir
  const gamma = (c) => { c = Math.max(0, Math.min(1, c * k)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); };
  return [gamma(R), gamma(G), gamma(B)];
}
export const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

/** Longueur d'onde la plus renvoyée (nm), entre 380 et 720 */
export function pic(f) { let best = 380, v = -1; for (let l = 380; l <= 720; l++) { const r = f(l); if (r > v) { v = r; best = l; } } return best; }
