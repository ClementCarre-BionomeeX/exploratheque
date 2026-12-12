// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs des jeux de la planche « Champignons » (sans dessin : testés par tests/vivant-champignons-check.mjs).
import { hasardGraine } from '../../../commun/outils.js';
export { hasardGraine };

// ---------- Ronds de sorcières ----------
/** Âge d'un rond (années) : rayon (cm) ÷ vitesse d'avancée du bord (cm par an) */
export function ageRond(rayonCm, vitesseCmParAn) { return rayonCm / vitesseCmParAn; }

// ---------- Spores ----------
/** Nombre moyen de spores qui germent : nombre × chance */
export function attendus(nombre, chance) { return nombre * chance; }

/** Tire au hasard combien de spores germent parmi `nombre`, chacune avec la chance `chance`.
 *  Petits nombres : on lance vraiment un « dé » par spore. Grands nombres : loi de Poisson (même résultat en moyenne, bien plus rapide). */
export function tirerGermes(nombre, chance, h = Math.random) {
  if (chance <= 0 || nombre <= 0) return 0;
  if (nombre <= 5000) { let k = 0; for (let i = 0; i < nombre; i++) if (h() < chance) k++; return k; }
  const m = nombre * chance;
  if (m < 60) { // Knuth
    const L = Math.exp(-m); let k = 0; let p = 1;
    do { k++; p *= h(); } while (p > L);
    return k - 1;
  }
  // très grand : loi normale de même moyenne et même écart (Box-Muller), arrondie
  const u = Math.max(h(), 1e-12); const v = h();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return Math.max(0, Math.round(m + z * Math.sqrt(m * (1 - chance))));
}

// ---------- Décomposition ----------
/** Masse restante après `annees` quand la moitié disparaît tous les `demiVie` ans (Infinity : rien ne disparaît) */
export function masseRestante(m0, annees, demiVie) {
  if (!isFinite(demiVie)) return m0;
  return m0 * Math.pow(0.5, annees / demiVie);
}
/** Demi-vie quand il fait `deltaT` °C de plus : 2,6 fois plus vite tous les 10 °C (Harmon et al. 2020) */
export function demiVieChaleur(demiVie, deltaT) { return demiVie / Math.pow(2.6, deltaT / 10); }

// ---------- Réseau ----------
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Sur une grille où l'on peut aller en diagonale, aller de a à b coûte max(|dx|, |dy|) pas */
const distGrille = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
/** Longueur du plus court réseau de lignes droites qui relie tous les points (arbre couvrant minimal, algorithme de Prim).
 *  metrique : 'euclide' (à vol d'oiseau) ou 'chebyshev' (en pas sur la grille du jeu) */
export function longueurArbreCouvrant(pts, metrique = 'euclide') {
  const d = metrique === 'chebyshev' ? distGrille : dist;
  if (pts.length < 2) return 0;
  const dans = new Array(pts.length).fill(false); const best = new Array(pts.length).fill(Infinity);
  best[0] = 0; let total = 0;
  for (let k = 0; k < pts.length; k++) {
    let i = -1;
    for (let j = 0; j < pts.length; j++) if (!dans[j] && (i < 0 || best[j] < best[i])) i = j;
    dans[i] = true; total += best[i];
    for (let j = 0; j < pts.length; j++) if (!dans[j]) best[j] = Math.min(best[j], d(pts[i], pts[j]));
  }
  return total;
}
const VOISINS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** Composante (cases reliées, 8 voisins) qui contient la case de départ */
export function composante(cases, depart) {
  const vu = new Set(); const cle = `${depart.x},${depart.y}`;
  if (!cases.has(cle)) return vu;
  const pile = [cle]; vu.add(cle);
  while (pile.length) {
    const [x, y] = pile.pop().split(',').map(Number);
    for (const [dx, dy] of VOISINS) { const c = `${x + dx},${y + dy}`; if (cases.has(c) && !vu.has(c)) { vu.add(c); pile.push(c); } }
  }
  return vu;
}
/** Tous les points sont-ils sur des cases du réseau, et reliés entre eux ? */
export function tousRelies(cases, pts) {
  if (!pts.length) return true;
  const comp = composante(cases, pts[0]);
  return pts.every((p) => comp.has(`${p.x},${p.y}`));
}
/** Cases d'un segment (tracé de Bresenham) */
export function segment(a, b) {
  const sortie = []; let x = a.x; let y = a.y;
  const dx = Math.abs(b.x - x); const dy = -Math.abs(b.y - y); const sx = x < b.x ? 1 : -1; const sy = y < b.y ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    sortie.push({ x, y });
    if (x === b.x && y === b.y) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
  return sortie;
}
/** Plus court chemin (en cases, 8 voisins) entre deux cases du réseau : sert à faire couler sucre et eau */
export function chemin(cases, a, b) {
  const depart = `${a.x},${a.y}`; const arrivee = `${b.x},${b.y}`;
  if (!cases.has(depart) || !cases.has(arrivee)) return null;
  const avant = new Map([[depart, null]]); const file = [depart];
  while (file.length) {
    const c = file.shift();
    if (c === arrivee) break;
    const [x, y] = c.split(',').map(Number);
    for (const [dx, dy] of VOISINS) { const v = `${x + dx},${y + dy}`; if (cases.has(v) && !avant.has(v)) { avant.set(v, c); file.push(v); } }
  }
  if (!avant.has(arrivee)) return null;
  const sortie = []; let c = arrivee;
  while (c) { const [x, y] = c.split(',').map(Number); sortie.unshift({ x, y }); c = avant.get(c); }
  return sortie;
}
/** Longueur d'un réseau de cases : chaque case compte pour 1 (échelle du jeu : 1 case = 10 cm) */
export function longueurCases(cases) { return cases.size; }

/** Mycélium qui pousse tout seul : des pointes avancent, tournent un peu, se ramifient, et se soudent
 *  (anastomose) quand elles touchent un autre filament. Elles sentent la nourriture et les racines proches.
 *  Renvoie un objet avec pas() ; `cases` = Map "x,y" → {age, depuis} */
export function creerMycelium({ largeur, hauteur, depart, cibles = [], graine = 1, branchement = 0.04, maxPointes = 70 }) {
  const h = hasardGraine(graine);
  const cases = new Map();
  const cle = (x, y) => `${x},${y}`;
  cases.set(cle(depart.x, depart.y), { age: 0 });
  const pointes = [];
  for (let k = 0; k < 4; k++) pointes.push({ x: depart.x, y: depart.y, a: (k / 4) * 2 * Math.PI + h() * 0.5, fx: depart.x, fy: depart.y });
  const etat = { cases, pointes, soudures: 0, temps: 0, atteintes: new Set() };
  etat.pas = () => {
    etat.temps++;
    const nouvelles = [];
    for (const p of pointes) {
      if (p.morte) continue;
      // attirée par la cible pas encore atteinte la plus proche (si elle est assez près pour la « sentir »)
      let cible = null; let dmin = 14;
      for (const c of cibles) { if (etat.atteintes.has(c.id)) continue; const d = Math.hypot(c.x - p.fx, c.y - p.fy); if (d < dmin) { dmin = d; cible = c; } }
      if (cible) {
        const voulu = Math.atan2(cible.y - p.fy, cible.x - p.fx);
        let diff = voulu - p.a; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
        p.a += diff * 0.25;
      }
      p.a += (h() - 0.5) * 0.7;
      p.fx += Math.cos(p.a) * 0.9; p.fy += Math.sin(p.a) * 0.9;
      const x = Math.round(p.fx); const y = Math.round(p.fy);
      if (x < 0 || y < 0 || x >= largeur || y >= hauteur) { p.morte = true; continue; }
      if (x === p.x && y === p.y) continue;
      const k = cle(x, y);
      if (cases.has(k) && cases.get(k).depuis !== cle(p.x, p.y) && k !== p.origine) {
        // touche un autre filament : soudure, la pointe s'arrête
        if (cases.get(k).age < etat.temps - 3) { etat.soudures++; p.morte = true; continue; }
      }
      if (!cases.has(k)) cases.set(k, { age: etat.temps, depuis: cle(p.x, p.y) });
      p.origine = cle(p.x, p.y); p.x = x; p.y = y;
      for (const c of cibles) if (!etat.atteintes.has(c.id) && Math.hypot(c.x - x, c.y - y) <= 1.5) etat.atteintes.add(c.id);
      if (h() < branchement && pointes.filter((q) => !q.morte).length + nouvelles.length < maxPointes) nouvelles.push({ x, y, fx: p.fx, fy: p.fy, a: p.a + (h() < 0.5 ? 1 : -1) * (0.6 + h() * 0.6), origine: k });
    }
    pointes.push(...nouvelles);
    return etat;
  };
  etat.vivantes = () => pointes.filter((p) => !p.morte).length;
  return etat;
}
