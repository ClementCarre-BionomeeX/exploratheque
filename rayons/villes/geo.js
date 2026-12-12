// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs du rayon Villes, sans rien dessiner (utilisables aussi par les tests sous Node).
//
// Une ville : { x, y } (en km, sur les points de la grille ; un carrefour peut être entre deux).
// Un fil (ou une route) : { a, b } = numéros des deux villes. Sa longueur se calcule « à vol d'oiseau ».
//
//   dist, longueur, total, nomVille, km
//   tousLesFils, Familles, estRelie, nbMorceaux, filsDansBoucle
//   kruskal, prim, reseauMinBrut, echangeQuiRaccourcit
//   dijkstra, cheminMinBrut
//   factorielle, nbTours, longueurTour, meilleurTour, plusProcheVoisin
//   fermat, angles, optimiser, steiner
//   degres, impairs, verdictEuler, cheminEuler

export const EPS = 1e-9;

/** Distance à vol d'oiseau entre deux points (en km) */
export function dist(p, q) { return Math.hypot(p.x - q.x, p.y - q.y); }
/** Longueur d'un fil */
export const longueur = (villes, f) => dist(villes[f.a], villes[f.b]);
/** Longueur totale d'une liste de fils */
export const total = (villes, fils) => fils.reduce((s, f) => s + longueur(villes, f), 0);
/** Nom d'une ville : A, B, C… (les carrefours ont leur propre nom) */
export const nomVille = (i, villes) => (villes && villes[i] && villes[i].nom) || String.fromCharCode(65 + i);
/** Écrit une longueur à la française, arrondie au dixième : « 3,6 » */
export function km(x) {
  const r = Math.round(x * 10) / 10;
  return r.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
/** Écrit des longueurs à comparer : au dixième, sauf si deux longueurs DIFFÉRENTES s'écriraient pareil
 *  (fausse égalité due à l'arrondi) : alors on ajoute des chiffres jusqu'à les distinguer.
 *  Renvoie { texte(x), precis } — precis = true si on a dû regarder de plus près. */
export function kmComparables(valeurs) {
  const vals = valeurs.filter((x) => Number.isFinite(x));
  for (let d = 1; d <= 4; d++) {
    const f = (x) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
    const ok = vals.every((a) => vals.every((b) => Math.abs(a - b) < 1e-9 || f(a) !== f(b)));
    if (ok) return { texte: f, precis: d > 1, chiffres: d };
  }
  return { texte: km, precis: false, chiffres: 1 };
}
/** Clé d'un fil, sans ordre : « 2-5 » */
export const cle = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/** Tous les fils possibles entre n villes, du plus court au plus long (ordre fixe à égalité) */
export function tousLesFils(villes) {
  const t = [];
  for (let a = 0; a < villes.length; a++) for (let b = a + 1; b < villes.length; b++) t.push({ a, b, l: dist(villes[a], villes[b]) });
  return t.sort((u, v) => u.l - v.l || u.a - v.a || u.b - v.b);
}

/** Les familles (groupes de villes reliées), comme dans les labyrinthes */
export class Familles {
  constructor(n) { this.p = Array.from({ length: n }, (_, i) => i); }
  chef(i) { while (this.p[i] !== i) { this.p[i] = this.p[this.p[i]]; i = this.p[i]; } return i; }
  meme(a, b) { return this.chef(a) === this.chef(b); }
  fusion(a, b) { const x = this.chef(a); const y = this.chef(b); if (x === y) return false; this.p[Math.max(x, y)] = Math.min(x, y); return true; }
  /** Le numéro de famille de chaque ville (le plus petit numéro de ville de la famille) */
  couleurs() { return this.p.map((_, i) => this.chef(i)); }
}

/** Les familles d'un réseau */
export function familles(n, fils) { const F = new Familles(n); for (const f of fils) F.fusion(f.a, f.b); return F; }
export const nbMorceaux = (n, fils) => new Set(familles(n, fils).couleurs()).size;
export const estRelie = (n, fils) => n <= 1 || nbMorceaux(n, fils) === 1;

/** Numéros des fils qui font partie d'une boucle (si on l'enlève, ses deux villes restent reliées) */
export function filsDansBoucle(n, fils) {
  const res = [];
  fils.forEach((f, k) => {
    const autres = fils.filter((_, j) => j !== k);
    if (familles(n, autres).meme(f.a, f.b)) res.push(k);
  });
  return res;
}

// ---------------------------------------------------------------- Le réseau le plus court
/**
 * Kruskal : les fils du plus court au plus long ; on prend un fil s'il relie deux familles différentes.
 * Renvoie { fils, etapes: [{ fil, pris, couleurs }] } (couleurs = familles après l'étape).
 */
export function kruskal(villes, candidats = tousLesFils(villes)) {
  const F = new Familles(villes.length);
  const fils = []; const etapes = [];
  const liste = candidats.map((f) => ({ a: f.a, b: f.b, l: f.l ?? longueur(villes, f) })).sort((u, v) => u.l - v.l || u.a - v.a || u.b - v.b);
  for (const f of liste) {
    if (fils.length === villes.length - 1) break;
    const pris = F.fusion(f.a, f.b);
    if (pris) fils.push(f);
    etapes.push({ fil: f, pris, couleurs: F.couleurs() });
  }
  return { fils, etapes, liste };
}

/**
 * Prim : une tache qui part d'une ville ; à chaque étape, le fil le plus court qui sort de la tache.
 * Renvoie { fils, etapes: [{ tache: [villes], candidats: [fils], choisi }] }.
 */
export function prim(villes, depart = 0) {
  const n = villes.length;
  const dans = new Array(n).fill(false); dans[depart] = true;
  const fils = []; const etapes = [];
  while (fils.length < n - 1) {
    const candidats = [];
    for (let a = 0; a < n; a++) if (dans[a]) for (let b = 0; b < n; b++) if (!dans[b]) candidats.push({ a, b, l: dist(villes[a], villes[b]) });
    candidats.sort((u, v) => u.l - v.l || u.a - v.a || u.b - v.b);
    const choisi = candidats[0];
    etapes.push({ tache: dans.flatMap((d, i) => (d ? [i] : [])), candidats, choisi });
    dans[choisi.b] = true; fils.push(choisi);
  }
  return { fils, etapes };
}

/** Le réseau le plus court en essayant TOUS les réseaux de n − 1 fils (petites cartes seulement) */
export function reseauMinBrut(villes) {
  const tous = tousLesFils(villes); const n = villes.length; const k = n - 1;
  let meilleur = Infinity; let choix = null;
  const pris = [];
  (function essayer(i) {
    if (pris.length === k) {
      if (estRelie(n, pris)) { const t = total(villes, pris); if (t < meilleur - EPS) { meilleur = t; choix = pris.slice(); } }
      return;
    }
    if (tous.length - i < k - pris.length) return;
    pris.push(tous[i]); essayer(i + 1); pris.pop();
    essayer(i + 1);
  })(0);
  return { total: meilleur, fils: choix };
}

/**
 * Un réseau qui relie tout (fils de l'enfant) est-il le plus court ?
 * Sinon, renvoie l'échange qui raccourcit : on AJOUTE un fil plus court qui manquait, ça fait une boucle,
 * et on ENLÈVE le plus long fil de cette boucle.
 */
export function echangeQuiRaccourcit(villes, fils) {
  const n = villes.length;
  let meilleur = null;
  for (const g of tousLesFils(villes)) {
    if (fils.some((f) => cle(f.a, f.b) === cle(g.a, g.b))) continue;
    // la boucle créée : le chemin de g.a à g.b dans le réseau
    const ch = cheminDansReseau(n, fils, g.a, g.b);
    if (!ch) continue;
    let plusLong = null;
    for (const k of ch) if (!plusLong || longueur(villes, fils[k]) > longueur(villes, fils[plusLong.k])) plusLong = { k };
    const gain = longueur(villes, fils[plusLong.k]) - g.l;
    if (gain > 1e-6 && (!meilleur || gain > meilleur.gain + EPS)) meilleur = { ajouter: { a: g.a, b: g.b }, enlever: plusLong.k, boucle: ch, gain };
  }
  return meilleur;
}

/** Les numéros des fils sur le chemin de a à b dans un réseau (ou null) */
export function cheminDansReseau(n, fils, a, b) {
  const venu = new Map([[a, null]]); const file = [a];
  while (file.length) {
    const v = file.shift();
    if (v === b) break;
    fils.forEach((f, k) => {
      const w = f.a === v ? f.b : f.b === v ? f.a : -1;
      if (w >= 0 && !venu.has(w)) { venu.set(w, { de: v, k }); file.push(w); }
    });
  }
  if (!venu.has(b)) return null;
  const res = [];
  for (let v = b; venu.get(v); v = venu.get(v).de) res.push(venu.get(v).k);
  return res;
}

// ---------------------------------------------------------------- Le chemin le plus court
/** Longueur de chaque route (une route peut avoir une longueur donnée `l`, sinon à vol d'oiseau) */
const lRoute = (villes, r) => r.l ?? longueur(villes, r);

/**
 * Dijkstra, l'onde d'encre : on écrit à l'encre la ville la plus proche parmi celles au crayon.
 * Renvoie { dist, prec, etapes: [{ ville, encre: [...], crayon: {ville: d}, maj: [villes] }] }.
 */
export function dijkstra(villes, routes, depart) {
  const n = villes.length;
  const d = new Array(n).fill(Infinity); const prec = new Array(n).fill(null); const fini = new Array(n).fill(false);
  d[depart] = 0;
  const etapes = [];
  for (;;) {
    let v = -1;
    for (let i = 0; i < n; i++) if (!fini[i] && d[i] < Infinity && (v < 0 || d[i] < d[v] - EPS)) v = i;
    if (v < 0) break;
    fini[v] = true;
    const maj = [];
    routes.forEach((r, k) => {
      const w = r.a === v ? r.b : r.b === v ? r.a : -1;
      if (w < 0 || fini[w]) return;
      const nd = d[v] + lRoute(villes, r);
      if (nd < d[w] - EPS) { d[w] = nd; prec[w] = { de: v, route: k }; maj.push(w); }
    });
    etapes.push({ ville: v, dist: d.slice(), fini: fini.slice(), prec: prec.slice(), maj });
  }
  return { dist: d, prec, etapes };
}

/** Le chemin trouvé par Dijkstra jusqu'à b : liste de villes et de routes */
export function cheminDijkstra(prec, b) {
  const villes = [b]; const routes = [];
  for (let v = b; prec[v]; v = prec[v].de) { routes.push(prec[v].route); villes.push(prec[v].de); }
  return { villes: villes.reverse(), routes: routes.reverse() };
}

/** Le chemin le plus court en essayant TOUS les chemins (sans repasser deux fois par une ville) */
export function cheminMinBrut(villes, routes, a, b) {
  let meilleur = Infinity;
  const vu = new Set([a]);
  (function aller(v, l) {
    if (v === b) { meilleur = Math.min(meilleur, l); return; }
    for (const r of routes) {
      const w = r.a === v ? r.b : r.b === v ? r.a : -1;
      if (w < 0 || vu.has(w)) continue;
      vu.add(w); aller(w, l + lRoute(villes, r)); vu.delete(w);
    }
  })(a, 0);
  return meilleur;
}

/** Longueur d'un chemin donné par ses villes (null si deux villes de suite n'ont pas de route) */
export function longueurChemin(villes, routes, suite) {
  let l = 0;
  for (let i = 0; i + 1 < suite.length; i++) {
    const r = routes.filter((x) => cle(x.a, x.b) === cle(suite[i], suite[i + 1]));
    if (!r.length) return null;
    l += Math.min(...r.map((x) => lRoute(villes, x)));
  }
  return l;
}

// ---------------------------------------------------------------- Le grand tour
export function factorielle(n) { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return f; }
/** Nombre de grands tours différents par n villes (même départ, sens sans importance) : (n − 1)! / 2 */
export function nbTours(n) { return n < 3 ? 1n : factorielle(n - 1) / 2n; }
/** Longueur d'un tour (on revient au départ) */
export function longueurTour(villes, ordre) {
  let l = 0;
  for (let i = 0; i < ordre.length; i++) l += dist(villes[ordre[i]], villes[ordre[(i + 1) % ordre.length]]);
  return l;
}
/** Le meilleur tour, en essayant tous les tours (jusqu'à 10 villes environ) */
export function meilleurTour(villes) {
  const n = villes.length;
  if (n <= 3) return { ordre: [...Array(n).keys()], longueur: longueurTour(villes, [...Array(n).keys()]), essais: 1 };
  let meilleur = Infinity; let ordre = null; let essais = 0;
  const reste = [...Array(n).keys()].slice(1); const suite = [0];
  (function permuter(l) {
    if (l >= meilleur - EPS) return; // déjà trop long : inutile de continuer
    if (!reste.length) {
      essais++;
      const t = l + dist(villes[suite[suite.length - 1]], villes[0]);
      if (t < meilleur - EPS) { meilleur = t; ordre = suite.slice(); }
      return;
    }
    for (let i = 0; i < reste.length; i++) {
      const v = reste.splice(i, 1)[0];
      suite.push(v); permuter(l + dist(villes[suite[suite.length - 2]], villes[v])); suite.pop();
      reste.splice(i, 0, v);
    }
  })(0);
  return { ordre, longueur: meilleur, essais };
}
/** Le plus proche voisin : de ville en ville, toujours la plus proche pas encore visitée */
export function plusProcheVoisin(villes, depart = 0) {
  const n = villes.length; const vu = new Array(n).fill(false); vu[depart] = true;
  const ordre = [depart]; const etapes = [];
  while (ordre.length < n) {
    const v = ordre[ordre.length - 1];
    let w = -1;
    for (let i = 0; i < n; i++) if (!vu[i] && (w < 0 || dist(villes[v], villes[i]) < dist(villes[v], villes[w]) - EPS)) w = i;
    etapes.push({ de: v, vers: w, l: dist(villes[v], villes[w]) });
    vu[w] = true; ordre.push(w);
  }
  return { ordre, longueur: longueurTour(villes, ordre), etapes };
}

// ---------------------------------------------------------------- Le carrefour (Steiner)
/** Cherche le minimum d'une fonction de plusieurs nombres (on tâtonne, en faisant des pas de plus en plus petits) */
export function optimiser(f, x0, pas = 1) {
  const x = x0.slice(); let v = f(x);
  while (pas > 1e-9) {
    let mieux = false;
    for (let i = 0; i < x.length; i++) {
      for (const s of [pas, -pas]) {
        x[i] += s; const w = f(x);
        if (w < v - 1e-15) { v = w; mieux = true; } else x[i] -= s;
      }
    }
    if (!mieux) pas /= 2;
  }
  return { x, v };
}

/** Le meilleur carrefour pour 3 villes (le point qui rend la somme des trois fils la plus petite) */
export function fermat(p, q, r) {
  const pts = [p, q, r];
  const f = ([x, y]) => pts.reduce((s, c) => s + Math.hypot(c.x - x, c.y - y), 0);
  const { x, v } = optimiser(f, [(p.x + q.x + r.x) / 3, (p.y + q.y + r.y) / 3]);
  return { x: x[0], y: x[1], total: v };
}

/** Les angles (en degrés) entre les fils qui partent d'un point vers d'autres points, rangés autour du point */
export function angles(centre, autres) {
  const dirs = autres.map((o) => Math.atan2(o.y - centre.y, o.x - centre.x)).sort((u, v) => u - v);
  return dirs.map((d, i) => {
    const suivant = i + 1 < dirs.length ? dirs[i + 1] : dirs[0] + 2 * Math.PI;
    return ((suivant - d) * 180) / Math.PI;
  });
}

/**
 * Le réseau le plus court avec des carrefours, pour 3 ou 4 villes.
 * 3 villes : un carrefour (ou aucun si un angle du triangle fait 120° ou plus).
 * 4 villes : on essaie aussi deux carrefours, avec les trois façons de faire les paires.
 * Renvoie { total, carrefours: [{x,y}], fils: [{a,b}] } ; les carrefours ont les numéros n, n+1…
 */
export function steiner(villes) {
  const n = villes.length;
  const sansCarrefour = kruskal(villes);
  let best = { total: total(villes, sansCarrefour.fils), carrefours: [], fils: sansCarrefour.fils.map(({ a, b }) => ({ a, b })) };
  const essayer = (carrefours, fils) => {
    const tous = [...villes, ...carrefours];
    const t = total(tous, fils);
    if (t < best.total - 1e-7) best = { total: t, carrefours, fils };
  };
  // un carrefour relié à 3 villes, la 4e (s'il y en a) reliée au plus proche
  const triplets = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) triplets.push([a, b, c]);
  for (const [a, b, c] of triplets) {
    const F = fermat(villes[a], villes[b], villes[c]);
    const j = { x: F.x, y: F.y };
    const fils = [{ a, b: n }, { a: b, b: n }, { a: c, b: n }];
    const reste = [...Array(n).keys()].filter((i) => i !== a && i !== b && i !== c);
    const tous = [...villes, j];
    for (const d of reste) {
      let meilleurBout = 0; let lm = Infinity;
      for (let k = 0; k < tous.length; k++) if (k !== d && dist(tous[k], villes[d]) < lm) { lm = dist(tous[k], villes[d]); meilleurBout = k; }
      fils.push({ a: d, b: meilleurBout });
    }
    if (estRelie(n + 1, fils)) essayer([j], fils);
  }
  // 4 villes : deux carrefours, chacun relié à une paire de villes, et reliés entre eux
  if (n === 4) {
    for (const paires of [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]]) {
      const r = deuxCarrefours(villes, paires);
      essayer(r.carrefours, r.fils);
    }
  }
  return best;
}

/** 4 villes, deux carrefours : le premier relié à la paire [a, b], le second à [c, d], et les deux carrefours entre eux */
export function deuxCarrefours(villes, [[a, b], [c, d]]) {
  const f = ([x1, y1, x2, y2]) => {
    const s = { x: x1, y: y1 }; const t = { x: x2, y: y2 };
    return dist(villes[a], s) + dist(villes[b], s) + dist(s, t) + dist(villes[c], t) + dist(villes[d], t);
  };
  const m1 = { x: (villes[a].x + villes[b].x) / 2, y: (villes[a].y + villes[b].y) / 2 };
  const m2 = { x: (villes[c].x + villes[d].x) / 2, y: (villes[c].y + villes[d].y) / 2 };
  const { x, v } = optimiser(f, [m1.x * 0.7 + m2.x * 0.3, m1.y * 0.7 + m2.y * 0.3, m2.x * 0.7 + m1.x * 0.3, m2.y * 0.7 + m1.y * 0.3]);
  return { total: v, carrefours: [{ x: x[0], y: x[1] }, { x: x[2], y: x[3] }], fils: [{ a, b: 4 }, { a: b, b: 4 }, { a: 4, b: 5 }, { a: c, b: 5 }, { a: d, b: 5 }] };
}

// ---------------------------------------------------------------- Sans lever le crayon (Euler)
/** Nombre de routes qui partent de chaque ville (une route peut exister en double) */
export function degres(n, routes) {
  const d = new Array(n).fill(0);
  for (const r of routes) { d[r.a]++; d[r.b]++; }
  return d;
}
export const impairs = (n, routes) => degres(n, routes).flatMap((d, i) => (d % 2 ? [i] : []));
/** 'boucle' (on revient au départ), 'chemin' (de l'une à l'autre ville impaire), 'impossible' ou 'coupe' (pas tout relié) */
export function verdictEuler(n, routes) {
  const deg = degres(n, routes);
  const utiles = [...Array(n).keys()].filter((i) => deg[i] > 0);
  const F = familles(n, routes);
  if (utiles.some((i) => !F.meme(i, utiles[0]))) return 'coupe';
  const k = impairs(n, routes).length;
  return k === 0 ? 'boucle' : k === 2 ? 'chemin' : 'impossible';
}
/** Un trajet qui passe une fois par chaque route (Hierholzer) : { villes, routes } ou null */
export function cheminEuler(n, routes, depart) {
  const v = verdictEuler(n, routes);
  if (v === 'impossible' || v === 'coupe') return null;
  const imp = impairs(n, routes);
  let s = depart ?? (imp.length ? imp[0] : routes.length ? routes[0].a : 0);
  if (imp.length && !imp.includes(s)) s = imp[0];
  const utilisee = new Array(routes.length).fill(false);
  const pile = [{ v: s, r: null }]; const res = [];
  while (pile.length) {
    const haut = pile[pile.length - 1];
    const k = routes.findIndex((r, i) => !utilisee[i] && (r.a === haut.v || r.b === haut.v));
    if (k < 0) { res.push(pile.pop()); continue; }
    utilisee[k] = true;
    pile.push({ v: routes[k].a === haut.v ? routes[k].b : routes[k].a, r: k });
  }
  res.reverse();
  return { villes: res.map((x) => x.v), routes: res.slice(1).map((x) => x.r) };
}

// ---------------------------------------------------------------- Le réseau qui résiste à une panne
/** Les fils indispensables : si on coupe l'un d'eux, le pays se casse en deux (= les fils sur aucune boucle) */
export function filsIndispensables(n, fils) {
  return fils.flatMap((f, k) => (estRelie(n, fils.filter((_, j) => j !== k)) ? [] : [k]));
}
/** Les villes fragiles : si une seule tombe en panne, les autres ne sont plus toutes reliées */
export function villesFragiles(n, fils) {
  const res = [];
  for (let v = 0; v < n; v++) {
    const autres = [...Array(n).keys()].filter((i) => i !== v);
    const restants = fils.filter((f) => f.a !== v && f.b !== v);
    const F = familles(n, restants);
    if (autres.some((i) => !F.meme(i, autres[0]))) res.push(v);
  }
  return res;
}
/** Le réseau survit-il à la coupure de N'IMPORTE QUEL fil ? (on essaie toutes les coupures) */
export const resisteAUnFil = (n, fils) => estRelie(n, fils) && filsIndispensables(n, fils).length === 0;
/** … et à la panne de n'importe quelle ville ? */
export const resisteAUneVille = (n, fils) => estRelie(n, fils) && villesFragiles(n, fils).length === 0;
/** Les villes encore reliées à la ville `depuis` quand on coupe le fil k (ou la ville v) */
export function villesCoupees(n, fils, { fil = null, ville = null } = {}) {
  const restants = fils.filter((f, k) => k !== fil && f.a !== ville && f.b !== ville);
  const F = familles(n, restants);
  // la plus grosse famille garde le courant, les autres villes sont coupées
  const tailles = new Map();
  for (let i = 0; i < n; i++) if (i !== ville) tailles.set(F.chef(i), (tailles.get(F.chef(i)) || 0) + 1);
  let gros = null; for (const [c, t] of tailles) if (gros === null || t > tailles.get(gros)) gros = c;
  return [...Array(n).keys()].filter((i) => i !== ville && F.chef(i) !== gros);
}

/**
 * Une méthode simple (pas toujours parfaite) pour un réseau solide :
 * le réseau le plus court, puis, tant qu'il reste un fil indispensable, on ajoute le fil le moins cher
 * qui fait une boucle passant par lui.
 */
export function reseauSolideSimple(villes) {
  const n = villes.length;
  const fils = kruskal(villes).fils.map(({ a, b }) => ({ a, b }));
  const etapes = [{ fils: fils.slice(), ajoute: null }];
  for (;;) {
    const ind = filsIndispensables(n, fils);
    if (!ind.length) break;
    const k = ind[0];
    let meilleur = null;
    for (const g of tousLesFils(villes)) {
      if (fils.some((f) => cle(f.a, f.b) === cle(g.a, g.b))) continue;
      const ch = cheminDansReseau(n, fils, g.a, g.b);
      if (ch && ch.includes(k) && (!meilleur || g.l < meilleur.l - EPS)) meilleur = g;
    }
    fils.push({ a: meilleur.a, b: meilleur.b });
    etapes.push({ fils: fils.slice(), ajoute: { a: meilleur.a, b: meilleur.b }, couvre: k });
  }
  return { fils, total: total(villes, fils), etapes };
}

/** Le réseau solide le moins cher, en essayant TOUS les ensembles de fils (7 villes au plus) */
export function reseauSolideBrut(villes, { panne = 'fil' } = {}) {
  const n = villes.length; const tous = tousLesFils(villes);
  const test = panne === 'ville' ? resisteAUneVille : resisteAUnFil;
  let meilleur = Infinity; let choix = null;
  const pris = [];
  (function essayer(i, l) {
    if (l >= meilleur - EPS) return;
    if (i === tous.length) {
      if (pris.length >= n && test(n, pris)) { meilleur = l; choix = pris.slice(); }
      return;
    }
    // chaque ville doit garder au moins 2 fils possibles : sinon inutile de continuer
    pris.push(tous[i]); essayer(i + 1, l + tous[i].l); pris.pop();
    essayer(i + 1, l);
  })(0, 0);
  return { total: meilleur, fils: choix };
}

/** Nombre de chemins différents de a à b (sans repasser par une ville) */
export function compterChemins(n, routes, a, b) {
  let c = 0; const vu = new Set([a]);
  (function aller(v) {
    if (v === b) { c++; return; }
    for (const r of routes) {
      const w = r.a === v ? r.b : r.b === v ? r.a : -1;
      if (w < 0 || vu.has(w)) continue;
      vu.add(w); aller(w); vu.delete(w);
    }
  })(a);
  return c;
}

/** Décroiser : tant que deux trajets du tour peuvent être échangés pour raccourcir, on retourne le morceau entre eux */
export function decroiser(villes, ordre) {
  const t = ordre.slice(); const n = t.length; const etapes = [];
  let mieux = true;
  while (mieux) {
    mieux = false;
    for (let i = 0; i < n - 1 && !mieux; i++) {
      for (let j = i + 2; j < n && !mieux; j++) {
        if (i === 0 && j === n - 1) continue;
        const a = villes[t[i]]; const b = villes[t[i + 1]]; const c = villes[t[j]]; const d = villes[t[(j + 1) % n]];
        const gain = dist(a, b) + dist(c, d) - dist(a, c) - dist(b, d);
        if (gain > 1e-9) {
          const avant = t.slice();
          t.splice(i + 1, j - i, ...t.slice(i + 1, j + 1).reverse());
          etapes.push({ avant, apres: t.slice(), enleve: [[avant[i], avant[i + 1]], [avant[j], avant[(j + 1) % n]]], gain });
          mieux = true;
        }
      }
    }
  }
  return { ordre: t, longueur: longueurTour(villes, t), etapes };
}
