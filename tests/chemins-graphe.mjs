// SPDX-License-Identifier: LGPL-3.0-or-later
// Le juge des « chemins du courant » : dans un dessin de circuit, ce qui est allumé (jaune, ou des points qui avancent)
// doit former des BOUCLES FERMÉES qui passent par une source (une pile). Rien d'allumé ne s'arrête en plein chemin.
//
// Un dessin est décrit par des arêtes { a: [x, y], b: [x, y], source?, nom } :
//   - un fil allumé (ligne ou chemin SVG) donne une arête par trait droit ;
//   - une pièce (résistance, LED, transistor, interrupteur, pile…) donne une arête entre ses bornes, seulement quand
//     le courant la traverse (attribut data-aretes du dessin) ; une pile (data-source) est une source.
// Les bouts à moins de `tol` pixels sont le même point ; un bout posé au milieu d'un autre trait le coupe en deux (un T).
// Règle vérifiée : chaque arête est dans un même « bloc » (composante 2-connexe) qu'une source, et ce bloc fait une
// boucle — c.-à-d. il existe une boucle simple qui passe par cette arête ET par une pile.
//
//   juger(aretes, { tol }) → liste de phrases d'erreur (vide = tout va bien)
//   aretesDuTexteSvg(texte) → arêtes, pour un dessin écrit en texte SVG sans transformations (logique/transistor.js)
//   aretesDeChemin(d) → les traits droits d'un attribut d (M L H V Z A, absolus et relatifs ; un arc compte comme un trait)

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** Distance d'un point au segment [a, b], et position (0 à 1) de sa projection */
function surSegment(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  if (!L2) return { d: dist(p, a), t: 0 };
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2;
  const tt = Math.max(0, Math.min(1, t));
  return { d: dist(p, [a[0] + tt * dx, a[1] + tt * dy]), t };
}

export function juger(aretes, { tol = 3 } = {}) {
  const erreurs = [];
  if (!aretes.length) return erreurs;
  // 1. les points : on fusionne les bouts proches
  const points = [];
  const numero = (p) => {
    for (let i = 0; i < points.length; i++) if (dist(points[i], p) <= tol) return i;
    points.push(p); return points.length - 1;
  };
  for (const e of aretes) { numero(e.a); numero(e.b); }
  // 2. un bout qui tombe au milieu d'un autre trait le coupe (jonction en T)
  const morceaux = [];
  for (const e of aretes) {
    const coupes = points.map((p, i) => ({ i, ...surSegment(p, e.a, e.b) }))
      .filter((c) => c.d <= tol && c.t > 0 && c.t < 1 && dist(points[c.i], e.a) > tol && dist(points[c.i], e.b) > tol)
      .sort((p, q) => p.t - q.t);
    const suite = [numero(e.a), ...coupes.map((c) => c.i), numero(e.b)];
    for (let k = 0; k < suite.length - 1; k++) if (suite[k] !== suite[k + 1]) morceaux.push({ u: suite[k], v: suite[k + 1], e });
  }
  // 3. les blocs (Tarjan, arêtes) : deux arêtes sont sur une même boucle simple ⇔ même bloc (et le bloc a ≥ 2 arêtes)
  const adj = points.map(() => []);
  morceaux.forEach((m, k) => { adj[m.u].push([m.v, k]); adj[m.v].push([m.u, k]); });
  const disc = points.map(() => -1), bas = points.map(() => 0);
  const bloc = morceaux.map(() => -1), pile = [];
  let temps = 0, nb = 0;
  const visiter = (u, arrivee) => {
    disc[u] = bas[u] = temps++;
    for (const [v, k] of adj[u]) {
      if (k === arrivee) continue;
      if (disc[v] < 0) {
        pile.push(k); visiter(v, k);
        bas[u] = Math.min(bas[u], bas[v]);
        if (bas[v] >= disc[u]) { let x; do { x = pile.pop(); bloc[x] = nb; } while (x !== k); nb++; }
      } else if (disc[v] < disc[u]) { pile.push(k); bas[u] = Math.min(bas[u], disc[v]); }
    }
  };
  for (let u = 0; u < points.length; u++) if (disc[u] < 0) visiter(u, -1);
  const taille = new Array(nb).fill(0), avecSource = new Array(nb).fill(false);
  morceaux.forEach((m, k) => { taille[bloc[k]]++; if (m.e.source) avecSource[bloc[k]] = true; });
  const deja = new Set();
  const ou = (p) => `(${Math.round(p[0])}, ${Math.round(p[1])})`;
  morceaux.forEach((m, k) => {
    if (deja.has(m.e)) return;
    const b = bloc[k];
    let pb = '';
    if (taille[b] < 2) pb = 'ne fait partie d\'aucune boucle (il s\'arrête en plein chemin)';
    else if (!avecSource[b]) pb = 'tourne en rond sans passer par la pile';
    if (pb) { deja.add(m.e); erreurs.push(`${m.e.nom || 'trait'} ${ou(m.e.a)} → ${ou(m.e.b)} ${pb}`); }
  });
  return erreurs;
}

/** Les traits droits d'un attribut d */
export function aretesDeChemin(d) {
  const jetons = d.match(/[MLHVZAmlhvza]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  const out = [];
  let i = 0, cmd = '', x = 0, y = 0, x0 = 0, y0 = 0;
  const n = () => parseFloat(jetons[i++]);
  while (i < jetons.length) {
    if (/[A-Za-z]/.test(jetons[i])) cmd = jetons[i++];
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    let nx = x, ny = y;
    if (C === 'Z') { if (x !== x0 || y !== y0) out.push([[x, y], [x0, y0]]); x = x0; y = y0; continue; }
    if (C === 'M') { nx = n(); ny = n(); if (rel) { nx += x; ny += y; } x = x0 = nx; y = y0 = ny; cmd = rel ? 'l' : 'L'; continue; }
    if (C === 'L') { nx = n(); ny = n(); if (rel) { nx += x; ny += y; } }
    else if (C === 'H') { nx = n(); if (rel) nx += x; }
    else if (C === 'V') { ny = n(); if (rel) ny += y; }
    else if (C === 'A') { i += 5; nx = n(); ny = n(); if (rel) { nx += x; ny += y; } }
    else { i++; continue; }
    out.push([[x, y], [nx, ny]]);
    x = nx; y = ny;
  }
  return out;
}

const CLASSES_ALLUMEES = /(^|\s)(passe|courant)(\s|$)/;
/** Les arêtes d'un texte SVG (pas de transform) : fils allumés hors des pièces + pièces parcourues (data-aretes) */
export function aretesDuTexteSvg(texte) {
  const out = [];
  const attr = (tag, nom) => { const m = tag.match(new RegExp(`\\s${nom}="([^"]*)"`)); return m ? m[1] : null; };
  const re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g;
  const ouverts = []; // pour chaque <g> ouvert : est-ce une pièce ?
  let m;
  while ((m = re.exec(texte))) {
    const [, ferme, nom, reste, auto] = m;
    if (ferme) { if (nom === 'g') ouverts.pop(); continue; }
    const piece = attr(reste, 'data-composant');
    if (piece !== null) out.push(...aretesDePiece(piece, attr(reste, 'data-aretes'), attr(reste, 'data-source') !== null));
    const dansPiece = piece !== null || ouverts.includes(true);
    if (nom === 'g' && !auto) ouverts.push(piece !== null || ouverts.includes(true));
    if (dansPiece) continue;
    if (!CLASSES_ALLUMEES.test(attr(reste, 'class') || '')) continue;
    if (nom === 'line') out.push({ a: [+attr(reste, 'x1'), +attr(reste, 'y1')], b: [+attr(reste, 'x2'), +attr(reste, 'y2')], nom: 'fil allumé' });
    else if (nom === 'path') for (const [a, b] of aretesDeChemin(attr(reste, 'd'))) out.push({ a, b, nom: 'fil allumé' });
  }
  return out;
}

/** « x,y x,y;x,y x,y » → arêtes d'une pièce */
export function aretesDePiece(nom, texte, source, versRacine = (p) => p) {
  if (!texte) return [];
  return texte.split(';').filter((t) => t.trim()).map((t) => {
    const [a, b] = t.trim().split(/\s+/).map((c) => c.split(',').map(Number));
    return { a: versRacine(a), b: versRacine(b), source, nom: `${nom}${source ? ' (source)' : ''}` };
  });
}
