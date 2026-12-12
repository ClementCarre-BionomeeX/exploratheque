// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Les formes des dés : fabrique des polyèdres (sans page, marche dans node)
// =====================================================================
//  Chaque forme est { id, nom, sommets: [[x, y, z]…], faces: [[i, j, k…]…], comptent: [indices de faces] }
//  - les faces sont rangées dans le sens inverse des aiguilles d'une montre vue de dehors ;
//  - « comptent » = les faces qui donnent un résultat (toutes, sauf les bouts des dés longs).
//  On donne seulement les SOMMETS : l'enveloppe (le plus petit solide qui les contient) est
//  calculée par enveloppe(points). Les faces qui sont dans le même plan sont réunies.
//
//  formes : tetraedre, cube, octaedre, dodecaedre, icosaedre, bipyramide(n, h),
//           trapezoedre(n, h), triacontaedre(), deLong(n)
//  comptes(forme) → { S, A, F }   (sommets, arêtes, faces : S − A + F = 2 pour tous)
//  sommetPlie(p, k, t) → k polygones réguliers à p côtés autour d'un sommet, pliés à t (0 = à plat, 1 = refermé)
//  angleInterieur(p) → angle d'un coin d'un polygone régulier à p côtés, en degrés
//  faceReguliere(f, i), enHaut(f, i) ('face' | 'arête' | 'pointe'), numeros(f), valeursLong(n)
// =====================================================================

export const PHI = (1 + Math.sqrt(5)) / 2;
const EPS = 1e-7;

// ---------- Petits calculs de vecteurs ----------
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norme = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => mul(a, 1 / (norme(a) || 1));
export const centre = (pts) => mul(pts.reduce(add, [0, 0, 0]), 1 / pts.length);

/** Normale sortante d'une face (polygone plan, sens inverse des aiguilles d'une montre vu de dehors) */
export function normale(pts) {
  let n = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) n = add(n, cross(pts[i], pts[(i + 1) % pts.length]));
  return unit(n);
}

/** Enveloppe convexe de quelques points (au plus une soixantaine) : on essaie tous les plans par 3 points. */
export function enveloppe(points) {
  const n = points.length;
  const g = centre(points);
  const plans = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let nv = cross(sub(points[j], points[i]), sub(points[k], points[i]));
    if (norme(nv) < EPS) continue;
    nv = unit(nv);
    let d = dot(nv, points[i]);
    if (dot(nv, g) > d) { nv = mul(nv, -1); d = -d; } // vers l'extérieur
    let ok = true;
    for (let m = 0; m < n && ok; m++) if (dot(nv, points[m]) > d + 1e-6) ok = false;
    if (!ok) continue;
    if (plans.some((p) => dot(p.n, nv) > 1 - 1e-9 && Math.abs(p.d - d) < 1e-6)) continue;
    plans.push({ n: nv, d });
  }
  const faces = plans.map(({ n: nv, d }) => {
    const ids = points.map((p, i) => i).filter((i) => Math.abs(dot(nv, points[i]) - d) < 1e-6);
    const c = centre(ids.map((i) => points[i]));
    const u = unit(sub(points[ids[0]], c));
    const v = cross(nv, u);
    return ids.map((i) => { const w = sub(points[i], c); return { i, a: Math.atan2(dot(w, v), dot(w, u)) }; })
      .sort((x, y) => x.a - y.a).map((x) => x.i);
  });
  return faces;
}

function forme(id, nom, sommets, extra = {}) {
  const faces = enveloppe(sommets);
  return { id, nom, sommets, faces, comptent: faces.map((_, i) => i), ...extra };
}

/** Sommets, arêtes, faces */
export function comptes(f) {
  const aretes = new Set();
  for (const fa of f.faces) for (let i = 0; i < fa.length; i++) {
    const a = fa[i], b = fa[(i + 1) % fa.length];
    aretes.add(a < b ? `${a}-${b}` : `${b}-${a}`);
  }
  const utilises = new Set(f.faces.flat());
  return { S: utilises.size, A: aretes.size, F: f.faces.length };
}

/** Longueurs des côtés d'une face, et ses angles (en degrés) */
export function mesuresFace(f, k) {
  const pts = f.faces[k].map((i) => f.sommets[i]);
  const cotes = pts.map((p, i) => norme(sub(pts[(i + 1) % pts.length], p)));
  const angles = pts.map((p, i) => {
    const a = sub(pts[(i + pts.length - 1) % pts.length], p), b = sub(pts[(i + 1) % pts.length], p);
    return Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norme(a) * norme(b))))) * 180 / Math.PI;
  });
  return { cotes, angles };
}

/** Deux faces sont-elles pareilles (mêmes côtés et mêmes angles, en tournant ou en retournant) ? */
export function facesPareilles(f, a, b) {
  const A = mesuresFace(f, a), B = mesuresFace(f, b);
  const n = A.cotes.length;
  if (B.cotes.length !== n) return false;
  const proche = (x, y) => Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(x));
  for (const sens of [1, -1]) for (let r = 0; r < n; r++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      const j = ((sens * i + r) % n + n) % n;
      const jc = sens === 1 ? j : ((j - 1) % n + n) % n; // en retournant, le côté i va du coin j au coin j-1
      if (!proche(A.angles[i], B.angles[j]) || !proche(A.cotes[i], B.cotes[jc])) ok = false;
    }
    if (ok) return true;
  }
  return false;
}

// ---------- Ce que dit la fiche d'un dé ----------
const pointsFace = (f, i) => f.faces[i].map((j) => f.sommets[j]);
export function faceReguliere(f, i) {
  const { cotes, angles } = mesuresFace(f, i);
  return cotes.every((c) => Math.abs(c - cotes[0]) < 1e-6) && angles.every((a) => Math.abs(a - angles[0]) < 1e-6);
}
/** Ce qu'on voit tout en haut quand le dé est posé sur la face i : 'face', 'arête' ou 'pointe' */
export function enHaut(f, i) {
  const haut = mul(normale(pointsFace(f, i)), -1);
  const h = f.sommets.map((p) => dot(p, haut));
  const max = Math.max(...h);
  const n = h.filter((x) => x > max - 1e-6).length;
  return n >= 3 ? 'face' : n === 2 ? 'arête' : 'pointe';
}
/** Numéros des faces qui comptent : deux faces opposées font N + 1 quand c'est possible (comme sur un vrai dé) */
export function numeros(f) {
  const N = f.comptent.length;
  const nrm = f.comptent.map((i) => normale(pointsFace(f, i)));
  const num = new Array(N).fill(0);
  let bas = 1;
  for (let a = 0; a < N; a++) {
    if (num[a]) continue;
    const b = nrm.findIndex((n, j) => !num[j] && j !== a && dot(n, nrm[a]) < -1 + 1e-6);
    num[a] = bas;
    if (b >= 0 && N % 2 === 0) num[b] = N + 1 - bas;
    bas++;
    while (num.includes(bas) && bas <= N) bas++;
  }
  // les numéros restants (faces sans opposée) : dans l'ordre
  let libre = 1;
  for (let a = 0; a < N; a++) if (!num[a] || num.indexOf(num[a]) !== a) { while (num.includes(libre)) libre++; num[a] = libre; }
  return num;
}
/** Comme le fichier d'impression : n pair → deux faces opposées font n + 1 ; n impair → dans l'ordre */
export function valeursLong(n) {
  if (n % 2) return Array.from({ length: n }, (_, i) => i + 1);
  const moitie = Array.from({ length: n / 2 }, (_, i) => i + 1);
  return [...moitie, ...moitie.map((v) => n + 1 - v)];
}

// ---------- Les cinq solides de Platon ----------
const cycliques = (pts) => pts.flatMap(([x, y, z]) => [[x, y, z], [z, x, y], [y, z, x]]);
const signes = (x, y, z) => {
  const out = [];
  for (const a of x ? [x, -x] : [0]) for (const b of y ? [y, -y] : [0]) for (const c of z ? [z, -z] : [0]) out.push([a, b, c]);
  return out;
};
export const tetraedre = () => forme('tetraedre', 'tétraèdre', [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], { faceForme: 'triangle' });
export const cube = () => forme('cube', 'cube', signes(1, 1, 1), { faceForme: 'carré' });
export const octaedre = () => forme('octaedre', 'octaèdre', cycliques([[1.5, 0, 0], [-1.5, 0, 0]]), { faceForme: 'triangle' });
export const icosaedre = () => forme('icosaedre', 'icosaèdre', cycliques(signes(0, 1, PHI)).map((p) => mul(p, 0.85)), { faceForme: 'triangle' });
export const dodecaedre = () => forme('dodecaedre', 'dodécaèdre',
  [...signes(1, 1, 1), ...cycliques(signes(0, PHI, 1 / PHI))].map((p) => mul(p, 0.9)), { faceForme: 'pentagone' });

// ---------- Faces pareilles mais pas régulières ----------
/** Double pyramide : base à n côtés (rayon 1), pointes à ±h. 2n faces triangulaires. */
export function bipyramide(n, h = 1.3) {
  const pts = [[0, 0, h], [0, 0, -h]];
  for (let k = 0; k < n; k++) pts.push([Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n), 0]);
  return forme(`bipyramide-${n}`, `double pyramide à ${2 * n} faces`, pts, { faceForme: 'triangle', famille: 'bipyramide', n });
}
/**
 * Trapézoèdre (le D10 pour n = 5) : pointes à ±h, deux couronnes de n sommets (rayon 1) décalées d'un demi-pas,
 * à la hauteur ±z0 choisie pour que chaque face (un cerf-volant) soit bien plate : h = z0 (1 + cos(π/n)) / (1 − cos(π/n)).
 */
export function trapezoedre(n, h = 1.15) {
  const c = Math.cos(Math.PI / n);
  const z0 = h * (1 - c) / (1 + c);
  const pts = [[0, 0, h], [0, 0, -h]];
  for (let k = 0; k < n; k++) {
    pts.push([Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n), z0]);
    pts.push([Math.cos(2 * Math.PI * (k + 0.5) / n), Math.sin(2 * Math.PI * (k + 0.5) / n), -z0]);
  }
  return forme(`trapezoedre-${n}`, `trapézoèdre à ${2 * n} faces`, pts, { faceForme: 'cerf-volant', famille: 'trapezoedre', n });
}
/** Hauteur qui fait du trapézoèdre à 6 faces un vrai cube */
export const H_CUBE = 3 / Math.sqrt(8);
/** Le D30 : les 12 sommets d'un icosaèdre et les 20 d'un dodécaèdre ensemble (Wikipédia, « Rhombic triacontahedron ») */
export function triacontaedre() {
  const pts = [...cycliques(signes(0, 1, PHI)), ...signes(1, 1, 1), ...cycliques(signes(0, PHI, 1 / PHI))];
  return forme('triacontaedre', 'triacontaèdre (30 losanges)', pts.map((p) => mul(p, 0.8)), { faceForme: 'losange' });
}

// ---------- Dés longs ----------
/**
 * Dé long comme ceux imprimés à la maison (~/Documents/des-longs/des_longs.py) : un prisme à n faces,
 * chaque bout taillé en pointe (pointe coupée tout au bout, trop petite pour tenir dessus).
 * Les pointes : hauteur 0,9 × apothème, bout réduit à 0,22 de la taille, comme le fichier d'impression.
 */
export const POINTE = { hauteur: 0.9, bout: 0.22 };
export function deLong(n, longueur = 3.0) {
  const largeur = { 3: 1.4, 4: 1.2, 5: 1.1, 6: 1.0, 7: 0.9, 8: 0.85, 9: 0.8, 10: 0.8 }[n] || 0.8;
  const R = largeur / (2 * Math.sin(Math.PI / n));
  const apotheme = R * Math.cos(Math.PI / n);
  const cap = POINTE.hauteur * apotheme;
  const pts = [];
  for (const [x, s] of [[-longueur / 2 - cap, POINTE.bout], [-longueur / 2, 1], [longueur / 2, 1], [longueur / 2 + cap, POINTE.bout]]) {
    for (let k = 0; k < n; k++) {
      const a = 2 * Math.PI * k / n - Math.PI / 2 - Math.PI / n; // une face à plat en dessous (normale vers −z)
      pts.push([x, s * R * Math.cos(a), s * R * Math.sin(a)]);
    }
  }
  const f = forme(`long-${n}`, `dé long à ${n} faces`, pts, { faceForme: 'rectangle', n, famille: 'long' });
  // les faces qui comptent : celles parallèles à l'axe (normale sans composante x)
  f.comptent = f.faces.map((fa, i) => i).filter((i) => Math.abs(normale(f.faces[i].map((j) => f.sommets[j]))[0]) < 1e-6);
  f.largeur = largeur; f.R = R; f.apotheme = apotheme;
  return f;
}

// ---------- Plier des polygones autour d'un sommet ----------
/** Angle d'un coin d'un polygone régulier à p côtés, en degrés : 180 × (p − 2) / p */
export const angleInterieur = (p) => 180 * (p - 2) / p;

/**
 * k polygones réguliers à p côtés posés autour d'un même sommet (à l'origine).
 * t = 0 : tous à plat sur la table ; t = 1 : pliés jusqu'à se toucher (si c'est possible).
 * Les polygones restent rigides : seul l'angle du « cône » change.
 * Renvoie { sommets, faces, somme (degrés), possible (somme < 360), plat (somme = 360), chevauche (somme > 360), trou (degrés) }
 */
export function sommetPlie(p, k, t = 0) {
  const alpha = angleInterieur(p) * Math.PI / 180;
  const somme = k * angleInterieur(p);
  const possible = somme < 360 - 1e-9;
  // demi-angle du cône quand c'est refermé : cos²θ = (cos α − cos(2π/k)) / (1 − cos(2π/k))
  let thetaFin = Math.PI / 2;
  if (possible) {
    const b = 2 * Math.PI / k;
    thetaFin = Math.acos(Math.sqrt((Math.cos(alpha) - Math.cos(b)) / (1 - Math.cos(b))));
  }
  const theta = Math.PI / 2 + (thetaFin - Math.PI / 2) * Math.max(0, Math.min(1, t));
  // pas autour de l'axe entre deux arêtes voisines, pour des faces d'angle α sur un cône de demi-angle θ
  const s2 = Math.sin(theta) ** 2;
  const cb = s2 > 1e-12 ? Math.max(-1, Math.min(1, (Math.cos(alpha) - Math.cos(theta) ** 2) / s2)) : 1;
  const beta = Math.acos(cb);
  const dir = (i) => {
    const a = beta * i - beta * k / 2 + Math.PI / 2;
    return [Math.sin(theta) * Math.cos(a), Math.sin(theta) * Math.sin(a), Math.cos(theta)];
  };
  const sommets = [[0, 0, 0]];
  const faces = [];
  const cote = 1;
  for (let i = 0; i < k; i++) {
    const e1 = dir(i), e2 = dir(i + 1);
    // polygone régulier dont un coin est à l'origine, côtés le long de e1 et e2
    const nrm = unit(cross(e1, e2));
    const u = e1, v = cross(nrm, u); // repère du plan de la face
    const ids = [0];
    let pos = [0, 0, 0], ang = 0;
    for (let s = 0; s < p - 1; s++) {
      pos = add(pos, add(mul(u, cote * Math.cos(ang)), mul(v, cote * Math.sin(ang))));
      ids.push(sommets.length); sommets.push(pos);
      ang += Math.PI - alpha;
    }
    faces.push(ids);
  }
  return { sommets, faces, somme, possible, plat: Math.abs(somme - 360) < 1e-9, chevauche: somme > 360 + 1e-9, trou: 360 - somme, theta };
}

export const POLYGONES = { 3: 'triangle', 4: 'carré', 5: 'pentagone', 6: 'hexagone' };
/** Le solide obtenu en refermant k polygones à p côtés autour de chaque coin */
export const SOLIDE_DU_COIN = { '3,3': 'tétraèdre (D4)', '3,4': 'octaèdre (D8)', '3,5': 'icosaèdre (D20)', '4,3': 'cube (D6)', '5,3': 'dodécaèdre (D12)' };

/** Toutes les formes du livre, par identifiant */
export const FORMES = {
  tetraedre, cube, octaedre, dodecaedre, icosaedre,
  d10: () => Object.assign(trapezoedre(5), { id: 'd10', nom: 'D10 (trapézoèdre à 10 faces)' }),
  d30: triacontaedre,
  bipyramide6: () => bipyramide(3), bipyramide8: () => bipyramide(4), bipyramide10: () => bipyramide(5),
  long3: () => deLong(3), long4: () => deLong(4), long5: () => deLong(5), long7: () => deLong(7),
};
