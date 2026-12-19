// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les calculs et les nombres annoncés dans les livres du rayon « villes ».
// usage : node tests/villes-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import * as G from '../rayons/villes/geo.js';
import * as D from '../rayons/villes/donnees.js';

let n = 0; const erreurs = [];
const proche = (a, b, e = 1e-9) => Math.abs(a - b) < e;
function egal(nom, obtenu, attendu) { n++; const ok = typeof attendu === 'number' ? proche(obtenu, attendu, 1e-7) : String(obtenu) === String(attendu); if (!ok) erreurs.push(`${nom} : obtenu ${obtenu}, attendu ${attendu}`); }
function vrai(nom, c) { n++; if (!c) erreurs.push(`${nom} : faux`); }

// ---------- Mesurer ----------
egal('3-4-5', G.dist({ x: 1, y: 5 }, { x: 4, y: 1 }), 5);
egal('km arrondi', G.km(Math.SQRT2), '1,4');
egal('km entier', G.km(5), '5,0');

// ---------- Relier : villes − 1 ----------
for (let g = 1; g <= 40; g++) {
  const V = D.villesAuHasard(4 + (g % 5), g);
  const k = G.kruskal(V);
  egal(`kruskal ${g} : villes − 1 fils`, k.fils.length, V.length - 1);
  vrai(`kruskal ${g} : relié`, G.estRelie(V.length, k.fils));
  egal(`kruskal ${g} : pas de boucle`, G.filsDansBoucle(V.length, k.fils).length, 0);
}
egal('livre relier : pays coupé en 2', G.nbMorceaux(6, [{ a: 0, b: 1 }, { a: 0, b: 3 }, { a: 2, b: 4 }, { a: 4, b: 5 }]), 2);
egal('livre relier : boucle de 4 fils', G.filsDansBoucle(6, [{ a: 0, b: 1 }, { a: 1, b: 4 }, { a: 3, b: 4 }, { a: 0, b: 3 }, { a: 2, b: 4 }, { a: 4, b: 5 }]).length, 4);

// ---------- Le moins de fil : Kruskal = Prim = tout essayer ----------
for (let g = 1; g <= 60; g++) {
  const V = D.villesAuHasard(3 + (g % 5), 1000 + g);
  const tk = G.total(V, G.kruskal(V).fils);
  const tp = G.total(V, G.prim(V, g % V.length).fils);
  const tb = G.reseauMinBrut(V).total;
  vrai(`carte ${g} (${V.length} villes) : Kruskal = brut`, proche(tk, tb, 1e-7));
  vrai(`carte ${g} : Prim = brut`, proche(tp, tb, 1e-7));
  // échanges : un arbre au hasard devient le minimum, sans jamais s'allonger
  let fils = G.kruskal(V, G.tousLesFils(V).map((f, k) => ({ ...f, l: (k * 7919 + g) % 97 }))).fils.map(({ a, b }) => ({ a, b }));
  let avant = G.total(V, fils);
  for (let i = 0; i < 50; i++) {
    const e = G.echangeQuiRaccourcit(V, fils);
    if (!e) break;
    fils = fils.filter((_, j) => j !== e.enlever).concat([e.ajouter]);
    const t = G.total(V, fils);
    vrai(`carte ${g} : un échange raccourcit`, t < avant - 1e-9 && G.estRelie(V.length, fils));
    avant = t;
  }
  vrai(`carte ${g} : plus d'échange = minimum`, proche(avant, tb, 1e-7));
  egal(`carte ${g} : minimum sans échange`, G.echangeQuiRaccourcit(V, G.kruskal(V).fils), null);
}
egal('MST livre : 7 villes = brut', G.total(D.MST, G.kruskal(D.MST).fils), G.reseauMinBrut(D.MST).total);
{
  // le réseau au hasard du livre (graine 3) n'est pas le plus court : la démonstration d'échanges a du sens
  const { hasardGraine } = await import('../commun/outils.js');
  const h = hasardGraine(3); const ordre = [];
  for (let a = 0; a < D.MST.length; a++) for (let b = a + 1; b < D.MST.length; b++) ordre.push({ a, b, l: h() });
  const f = G.kruskal(D.MST, ordre).fils;
  vrai('arbre au hasard du livre plus long que le minimum', G.total(D.MST, f) > G.total(D.MST, G.kruskal(D.MST).fils) + 0.5);
}

// ---------- Le chemin le plus court : Dijkstra = tout essayer ----------
for (let g = 1; g <= 30; g++) {
  const V = D.villesAuHasard(5 + (g % 5), 2000 + g);
  const R = D.routesPour(V);
  for (let a = 0; a < V.length; a++) {
    const d = G.dijkstra(V, R, a).dist;
    for (let b = 0; b < V.length; b++) vrai(`routes ${g} : ${a}→${b}`, proche(d[b], a === b ? 0 : G.cheminMinBrut(V, R, a, b), 1e-7));
  }
}
{
  const d = G.dijkstra(D.ROUTES_VILLES, D.ROUTES, 0);
  egal('livre chemin : A→I = brut', d.dist[8], G.cheminMinBrut(D.ROUTES_VILLES, D.ROUTES, 0, 8));
  const ch = G.cheminDijkstra(d.prec, 8);
  egal('livre chemin : longueur du chemin retrouvé', G.longueurChemin(D.ROUTES_VILLES, D.ROUTES, ch.villes), d.dist[8]);
  // chaque nombre à l'encre ne change plus, et les villes passent à l'encre dans l'ordre des distances
  const ordre = d.etapes.map((e) => d.dist[e.ville]);
  vrai('encre dans l\'ordre croissant', ordre.every((x, i) => i === 0 || x >= ordre[i - 1] - 1e-12));
  vrai('encre définitive', d.etapes.every((e, k) => d.etapes.slice(k).every((f) => proche(f.dist[e.ville], e.dist[e.ville]))));
  // nombre de chemins annoncé (compté autrement : par sous-ensembles ordonnés)
  let c = 0; const adj = (x, y) => D.ROUTES.some((r) => G.cle(r.a, r.b) === G.cle(x, y));
  (function ch2(s) { const v = s[s.length - 1]; if (v === 8) { c++; return; } for (let w = 0; w < 9; w++) if (!s.includes(w) && adj(v, w)) ch2([...s, w]); })([0]);
  egal('nombre de chemins de A à I', G.compterChemins(9, D.ROUTES, 0, 8), c);
  // les routes du livre ne se croisent pas
  const o = (a, b, q) => Math.sign((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x));
  const V = D.ROUTES_VILLES;
  for (const r of D.ROUTES) for (const s of D.ROUTES) {
    if ([r.a, r.b].some((x) => x === s.a || x === s.b)) continue;
    vrai(`routes ${r.a}-${r.b} et ${s.a}-${s.b} ne se croisent pas`, !(o(V[r.a], V[r.b], V[s.a]) * o(V[r.a], V[r.b], V[s.b]) < 0 && o(V[s.a], V[s.b], V[r.a]) * o(V[s.a], V[s.b], V[r.b]) < 0));
  }
}

// ---------- Le grand tour ----------
egal('tours de 3 villes', G.nbTours(3), 1n); egal('tours de 4 villes', G.nbTours(4), 3n); egal('tours de 5 villes', G.nbTours(5), 12n);
egal('tours de 10 villes', G.nbTours(10), 181440n); egal('tours de 12 villes', G.nbTours(12), 19958400n);
for (let k = 3; k <= 7; k++) {
  // compter les tours un par un : permutations des villes 1..k-1, un seul sens
  let c = 0; const reste = [...Array(k).keys()].slice(1);
  (function p(s) { if (s.length === k) { if (s[1] < s[k - 1]) c++; return; } for (const v of reste) if (!s.includes(v)) p([...s, v]); })([0]);
  egal(`tours de ${k} villes comptés un par un`, BigInt(c), G.nbTours(k));
}
const tourBrut = (V) => { let m = Infinity; const k = V.length; (function p(s) { if (s.length === k) { m = Math.min(m, G.longueurTour(V, s)); return; } for (let v = 1; v < k; v++) if (!s.includes(v)) p([...s, v]); })([0]); return m; };
for (let g = 1; g <= 25; g++) {
  const V = D.villesAuHasard(4 + (g % 4), 3000 + g);
  const b = G.meilleurTour(V);
  vrai(`tour ${g} : meilleur = brut`, proche(b.longueur, tourBrut(V), 1e-7));
  const nn = G.plusProcheVoisin(V);
  vrai(`tour ${g} : voisin ≥ meilleur`, nn.longueur >= b.longueur - 1e-9);
  const d = G.decroiser(V, nn.ordre);
  vrai(`tour ${g} : décroiser ne rallonge pas`, d.longueur <= nn.longueur + 1e-9 && d.longueur >= b.longueur - 1e-9);
}
{
  const nn = G.plusProcheVoisin(D.PIEGE_VOISIN); const b = G.meilleurTour(D.PIEGE_VOISIN);
  vrai('piège : le voisin fait au moins 30 % de trop', nn.longueur >= 1.3 * b.longueur);
  egal('piège : meilleur = brut', b.longueur, tourBrut(D.PIEGE_VOISIN));
  egal('piège : décroiser atteint le meilleur (annoncé dans le livre)', G.decroiser(D.PIEGE_VOISIN, nn.ordre).longueur, b.longueur);
  const t = G.plusProcheVoisin(D.TOUR); const bt = G.meilleurTour(D.TOUR);
  vrai('carte TOUR : le voisin fait moins de 5 % de trop (« pas mal »)', t.longueur <= 1.05 * bt.longueur);
}

// ---------- Le carrefour ----------
{
  const F = G.fermat(...D.TRIANGLE);
  const mst = G.total(D.TRIANGLE, G.kruskal(D.TRIANGLE).fils);
  vrai('triangle : carrefour plus court que sans carrefour', F.total < mst - 0.5);
  for (const a of G.angles(F, D.TRIANGLE)) vrai(`triangle : angle ${a.toFixed(3)} ≈ 120°`, Math.abs(a - 120) < 0.01);
  // aucun point de la grille fine ne fait mieux
  let m = Infinity; for (let x = 0; x <= 10; x += 0.05) for (let y = 0; y <= 7; y += 0.05) m = Math.min(m, D.TRIANGLE.reduce((s, c) => s + Math.hypot(c.x - x, c.y - y), 0));
  vrai('triangle : point de Fermat = minimum sur une grille fine', F.total <= m + 1e-9 && m - F.total < 0.01);
  const s = G.steiner(D.CARRE);
  egal('carré : 6 × (1 + √3)', s.total, 6 * (1 + Math.sqrt(3)));
  egal('carré : sans carrefour 18 km', G.total(D.CARRE, G.kruskal(D.CARRE).fils), 18);
  egal('carré : paire du livre = meilleur', G.deuxCarrefours(D.CARRE, [[0, 3], [1, 2]]).total, s.total);
  const tous = [...D.CARRE, ...s.carrefours];
  for (let k = 0; k < 2; k++) for (const a of G.angles(tous[4 + k], s.fils.filter((f) => f.a === 4 + k || f.b === 4 + k).map((f) => tous[f.a === 4 + k ? f.b : f.a]))) vrai(`carré : angle ${a.toFixed(3)} ≈ 120°`, Math.abs(a - 120) < 0.01);
  vrai('carré : la croix est moins bonne', 4 * G.dist(D.CARRE[0], { x: 5, y: 4 }) > s.total + 0.3);
  const p = G.steiner(D.PLAT);
  egal('triangle aplati : pas de carrefour', p.carrefours.length, 0);
  vrai('triangle aplati : angle en C ≥ 120°', G.angles(D.PLAT[2], [D.PLAT[0], D.PLAT[1]]).some((a) => a >= 120 && a <= 180));
  vrai('triangle aplati : Fermat sur C', G.dist(G.fermat(...D.PLAT), D.PLAT[2]) < 1e-4);
}

// ---------- Sans lever le crayon ----------
const traceBrut = (nv, R) => { // existe-t-il un trajet qui passe une fois par chaque route ?
  const u = new Array(R.length).fill(false);
  const aller = (v, k) => { if (k === R.length) return true; for (let j = 0; j < R.length; j++) { if (u[j] || (R[j].a !== v && R[j].b !== v)) continue; u[j] = true; if (aller(R[j].a === v ? R[j].b : R[j].a, k + 1)) return true; u[j] = false; } return false; };
  for (let s = 0; s < nv; s++) if (aller(s, 0)) return true; return false;
};
const traceValide = (R, t) => t && t.routes.length === R.length && new Set(t.routes).size === R.length && t.routes.every((k, i) => (R[k].a === t.villes[i] && R[k].b === t.villes[i + 1]) || (R[k].b === t.villes[i] && R[k].a === t.villes[i + 1]));
const attendu = { konigsberg: 'impossible', maison: 'chemin', etoile: 'boucle', croix: 'impossible', deuxCarres: 'chemin', papillon: 'boucle' };
for (const [k, c] of Object.entries(D.EULER)) {
  const v = G.verdictEuler(c.villes.length, c.routes);
  egal(`Euler ${k}`, v, attendu[k]);
  egal(`Euler ${k} : brut d'accord`, traceBrut(c.villes.length, c.routes), v !== 'impossible');
  if (v !== 'impossible') vrai(`Euler ${k} : trajet valide`, traceValide(c.routes, G.cheminEuler(c.villes.length, c.routes)));
}
egal('Königsberg : 5, 3, 3, 3', G.degres(4, D.EULER.konigsberg.routes).join(','), '3,5,3,3');
for (let g = 1; g <= 60; g++) {
  const { hasardGraine } = await import('../commun/outils.js');
  const h = hasardGraine(g); const nv = 3 + (g % 4); const R = [];
  for (let i = 1; i < nv; i++) R.push({ a: Math.floor(h() * i), b: i }); // relié
  for (let i = 0; i < 1 + (g % 4); i++) { const a = Math.floor(h() * nv); const b = Math.floor(h() * nv); if (a !== b) R.push({ a, b }); }
  const v = G.verdictEuler(nv, R);
  egal(`Euler hasard ${g} : règle = brut`, v === 'boucle' || v === 'chemin', traceBrut(nv, R));
  vrai(`Euler hasard ${g} : nombre pair de villes impaires`, G.impairs(nv, R).length % 2 === 0);
  if (v === 'boucle' || v === 'chemin') vrai(`Euler hasard ${g} : trajet valide`, traceValide(R, G.cheminEuler(nv, R)));
}

// ---------- Le réseau qui résiste à une panne ----------
const coupuresBrut = (nv, fils) => fils.every((_, k) => G.estRelie(nv, fils.filter((__, j) => j !== k)));
const villesBrut = (nv, fils) => [...Array(nv).keys()].every((v) => { const reste = fils.filter((f) => f.a !== v && f.b !== v); const F = G.familles(nv, reste); const autres = [...Array(nv).keys()].filter((i) => i !== v); return autres.every((i) => F.meme(i, autres[0])); });
const solideBrutSimple = (V, test) => { // tous les sous-ensembles, sans élagage
  const t = G.tousLesFils(V); let m = Infinity;
  for (let mask = 0; mask < 1 << t.length; mask++) {
    const f = t.filter((_, i) => mask & (1 << i));
    if (f.length < V.length || !G.estRelie(V.length, f) || !test(V.length, f)) continue;
    m = Math.min(m, G.total(V, f));
  }
  return m;
};
for (let g = 1; g <= 30; g++) {
  const V = D.villesAuHasard(4 + (g % 3), 4000 + g);
  const nv = V.length;
  const R = D.routesPour(V, { extra: 0.4 + (g % 3) * 0.3 });
  egal(`panne ${g} : indispensables = fils sur aucune boucle`, G.filsIndispensables(nv, R).join(','), R.map((_, k) => k).filter((k) => !G.filsDansBoucle(nv, R).includes(k)).join(','));
  egal(`panne ${g} : résiste = toutes les coupures essayées`, G.resisteAUnFil(nv, R), coupuresBrut(nv, R));
  egal(`panne ${g} : villes fragiles`, G.resisteAUneVille(nv, R), villesBrut(nv, R));
  const s = G.reseauSolideSimple(V);
  vrai(`panne ${g} : méthode simple résiste`, coupuresBrut(nv, s.fils));
  if (nv <= 5) {
    const b = G.reseauSolideBrut(V);
    egal(`panne ${g} : meilleur solide = brut sans élagage`, b.total, solideBrutSimple(V, coupuresBrut));
    egal(`panne ${g} : meilleur solide (villes) = brut`, G.reseauSolideBrut(V, { panne: 'ville' }).total, solideBrutSimple(V, villesBrut));
  }
  const b = G.reseauSolideBrut(V);
  vrai(`panne ${g} : le meilleur résiste et ne coûte pas plus que la méthode simple`, coupuresBrut(nv, b.fils) && b.total <= s.total + 1e-9);
}
{
  const arbre = G.kruskal(D.PANNE).fils;
  egal('livre panne : dans un arbre, tous les fils sont indispensables', G.filsIndispensables(7, arbre).length, 6);
  const page3 = [[0, 1], [0, 3], [1, 4], [3, 4], [1, 2], [2, 4], [4, 5], [5, 6], [4, 6]].map(([a, b]) => ({ a, b }));
  vrai('livre panne page 3 : résiste à tout fil coupé', G.resisteAUnFil(7, page3));
  egal('livre panne page 3 : E est la seule ville fragile', G.villesFragiles(7, page3).join(','), '4');
  const s = G.reseauSolideSimple(D.PANNE); const b = G.reseauSolideBrut(D.PANNE);
  vrai('livre panne : la méthode simple n\'est pas parfaite sur cette carte', s.total > b.total + 0.5);
  vrai('livre panne : le meilleur n\'utilise pas tous les fils du plus court', !arbre.every((f) => b.fils.some((x) => G.cle(x.a, x.b) === G.cle(f.a, f.b))));
  vrai('livre panne : le meilleur est une grande boucle', G.degres(7, b.fils).every((d) => d === 2) && b.fils.length === 7);
  vrai('livre panne : variante villes possible', G.resisteAUneVille(6, G.reseauSolideBrut(D.PANNE_PETIT, { panne: 'ville' }).fils));
}

// ---------- Les réponses des hypothèses (« hypothèse d'abord », 19/12) ----------
{
  const arbre = G.kruskal(D.PANNE).fils.map(({ a, b }) => ({ a, b }));
  egal('hypothèse panne « secours » : 3 fils restent indispensables avec D–E', G.filsIndispensables(7, [...arbre, { a: 3, b: 4 }]).length, 3);
  egal('hypothèse panne « saboteur » : les 6 fils de l\'arbre sont indispensables', G.filsIndispensables(7, arbre).length, 6);
  const b = G.reseauSolideBrut(D.PANNE);
  egal('hypothèse panne « combien » : le meilleur réseau solide a autant de fils que de villes', b.fils.length, D.PANNE.length);
  vrai('hypothèse panne « combien » : chaque ville a au moins 2 fils dans tout réseau solide', G.degres(7, b.fils).every((d) => d >= 2));
  const bv = G.reseauSolideBrut(D.PANNE_PETIT, { panne: 'ville' });
  vrai('hypothèse panne « ville-fil » : résister aux villes ⇒ résister aux fils', G.resisteAUnFil(6, bv.fils));
  for (let g = 1; g <= 20; g++) {
    const V = D.villesAuHasard(4 + (g % 3), 5000 + g); const R = D.routesPour(V, { extra: 0.6 });
    if (G.resisteAUneVille(V.length, R)) vrai(`hypothèse « ville-fil » carte ${g}`, G.resisteAUnFil(V.length, R));
  }
  const nn = G.plusProcheVoisin(D.TOUR); const bt = G.meilleurTour(D.TOUR);
  vrai('hypothèse grand-tour « voisin » : moins de 10 % de trop (réponse « un peu plus long »)', nn.longueur > bt.longueur + 1e-9 && nn.longueur < 1.1 * bt.longueur);
  egal('hypothèse grand-tour « nb5 » : 12 tours', Number(G.nbTours(5)), 12);
  const ans25 = Number(G.nbTours(25)) / 1e9 / 3600 / 24 / 365.25;
  vrai('hypothèse grand-tour « 25 villes » : entre 1 et 66 millions d\'années (« à peine 7 fois » les dinosaures)', ans25 > 1e6 && 66e6 / ans25 > 6 && 66e6 / ans25 < 7.5);
  const d = G.dijkstra(D.ROUTES_VILLES, D.ROUTES, 0).dist[8];
  vrai('hypothèse chemin « court » : plus long que les 10 km à vol d\'oiseau', d > G.dist(D.ROUTES_VILLES[0], D.ROUTES_VILLES[8]) && proche(G.dist(D.ROUTES_VILLES[0], D.ROUTES_VILLES[8]), 10));
  egal('hypothèse chemin « chemins » : 18 chemins de A à I', G.compterChemins(9, D.ROUTES, 0, 8), 18);
  vrai('hypothèse carrefour « plus-court » : le carrefour raccourcit', G.fermat(...D.TRIANGLE).total < G.total(D.TRIANGLE, G.kruskal(D.TRIANGLE).fils));
  egal('hypothèse maison : les deux points impairs sont les coins du bas', G.impairs(5, D.EULER.maison.routes).join(','), '0,1');
  vrai('hypothèse maison : les coins du bas sont bien en bas', D.EULER.maison.villes[0].y > D.EULER.maison.villes[2].y && D.EULER.maison.villes[1].y > D.EULER.maison.villes[3].y);
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
