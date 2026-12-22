// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de specs/villes/0-calculs.feature : les calculs du rayon Villes (rayons/villes/geo.js), sans navigateur,
// sur les cartes d'exemple des livres (rayons/villes/donnees.js).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal } from './monde.mjs';

const G = await imp('rayons/villes/geo.js');
const D = await imp('rayons/villes/donnees.js');

/** Le nom que le livre donne à la carte → la carte */
const CARTES = {
  'des 7 villes à relier': () => D.SEPT, 'du réseau le plus court': () => D.MST, 'de la tournée du facteur': () => D.TOUR,
  'du saboteur': () => D.PANNE, 'du piège du plus proche voisin': () => D.PIEGE_VOISIN, 'des trois villes en triangle': () => D.TRIANGLE,
  'des quatre villes en carré': () => D.CARRE,
};
const nom = (i, V) => G.nomVille(i, V);
const fils = (t, V) => t.split(/\s*,\s*/).map((x) => { const [a, b] = x.split(/\s*[–-]\s*/).map((n) => V.findIndex((_, i) => nom(i, V) === n)); verifier(a >= 0 && b >= 0, `fil inconnu : ${x}`); return { a, b }; });
const kmDe = (x) => G.km(x);

Given(/^la carte (.+) du rayon Villes$/, function (c) {
  verifier(CARTES[c], `carte inconnue : « ${c} »`);
  this.v.V = CARTES[c]();
});
Given(/^(\d+) cartes de (\d+) villes tirées au hasard$/, function (n, k) { this.v.cartes = Array.from({ length: +n }, (_, g) => D.villesAuHasard(+k, 500 + g)); });
Given('le réseau de routes du livre « Le chemin le plus court »', function () { this.v.V = D.ROUTES_VILLES; this.v.R = D.ROUTES; });
Given(/^le dessin « (.+) » du livre « Tracer sans lever le crayon »$/, function (t) {
  const c = Object.values(D.EULER).find((x) => x.nom === t);
  verifier(c, `pas de dessin « ${t} »`);
  this.v.dessin = c;
});

// ---------------- Mesurer ----------------
Then(/^un fil de (\d+) carreaux? en largeur et (\d+) carreaux? en hauteur mesure « (.+) » km$/, function (dx, dy, t) {
  egal(kmDe(G.dist({ x: 0, y: 0 }, { x: +dx, y: +dy })), t, 'la longueur du fil');
});

// ---------------- Relier, le plus court ----------------
When(/^je pose sur cette carte les fils « (.+) »$/, function (t) { this.v.F = fils(t, this.v.V); });
Then(/^le réseau est en (\d+) morceaux?$/, function (n) { egal(G.nbMorceaux(this.v.V.length, this.v.F), +n, 'morceaux'); });
Then(/^(\d+) fils? (?:est|sont) sur une boucle$/, function (n) { egal(G.filsDansBoucle(this.v.V.length, this.v.F).length, +n, 'fils en boucle'); });
Then(/^les familles \(Kruskal\) relient tout avec (\d+) fils, pour « (.+) » km$/, function (n, t) {
  const k = G.kruskal(this.v.V);
  egal(k.fils.length, +n, 'fils'); verifier(G.estRelie(this.v.V.length, k.fils), 'pas tout relié'); egal(kmDe(G.total(this.v.V, k.fils)), t, 'total');
});
Then(/^la tache \(Prim\), partie de n'importe quelle ville, arrive au même total « (.+) » km$/, function (t) {
  this.v.V.forEach((_, d) => egal(kmDe(G.total(this.v.V, G.prim(this.v.V, d).fils)), t, `total de Prim depuis ${nom(d, this.v.V)}`));
});
Then('essayer tous les réseaux ne trouve pas plus court que les familles', function () {
  const k = G.total(this.v.V, G.kruskal(this.v.V).fils); const b = G.reseauMinBrut(this.v.V);
  verifier(Math.abs(b.total - k) < 1e-6, `en essayant tout : ${b.total}, familles : ${k}`);
});
Then('sur chaque carte, les familles et la tache trouvent le même total, avec villes − 1 fils', function () {
  for (const V of this.v.cartes) {
    const k = G.kruskal(V); const p = G.prim(V, 0);
    egal(k.fils.length, V.length - 1, 'fils de Kruskal'); egal(p.fils.length, V.length - 1, 'fils de Prim');
    verifier(Math.abs(G.total(V, k.fils) - G.total(V, p.fils)) < 1e-6, 'totaux différents');
  }
});
Then(/^un échange raccourcit ce réseau : ajouter « (.+) », enlever « (.+) »$/, function (aj, en) {
  const V = this.v.V; const e = G.echangeQuiRaccourcit(V, this.v.F);
  verifier(e, 'aucun échange proposé');
  const f = (x) => [nom(x.a, V), nom(x.b, V)].sort().join('–');
  egal(f(e.ajouter), aj, 'fil à ajouter'); egal(f(this.v.F[e.enlever]), en, 'fil à enlever');
});
Then('aucun échange ne raccourcit le réseau des familles', function () {
  const k = G.kruskal(this.v.V).fils.map(({ a, b }) => ({ a, b }));
  egal(G.echangeQuiRaccourcit(this.v.V, k), null, 'échange proposé');
});
Then(/^d'échange en échange, ce réseau arrive à « (.+) » km en (\d+) échanges$/, function (t, n) {
  const V = this.v.V; let F = this.v.F.map((f) => ({ ...f })); let k = 0;
  for (; k < 50; k++) { const e = G.echangeQuiRaccourcit(V, F); if (!e) break; F.splice(e.enlever, 1); F.push({ a: e.ajouter.a, b: e.ajouter.b }); }
  egal(kmDe(G.total(V, F)), t, 'total à la fin'); egal(k, +n, 'échanges');
});

// ---------------- Le chemin le plus court ----------------
Then(/^l'onde \(Dijkstra\) trouve de A à I « (.+) » km, par « (.+) »$/, function (t, ch) {
  const r = G.dijkstra(this.v.V, this.v.R, 0);
  egal(kmDe(r.dist[8]), t, 'distance de A à I');
  egal(G.cheminDijkstra(r.prec, 8).villes.map((i) => nom(i, this.v.V)).join(' → '), ch, 'le chemin');
});
Then(/^les villes passent à l'encre dans l'ordre « (.+) », de la plus proche à la plus lointaine$/, function (t) {
  const r = G.dijkstra(this.v.V, this.v.R, 0);
  egal(r.etapes.map((e) => nom(e.ville, this.v.V)).join(', '), t, 'ordre');
  r.etapes.forEach((e, k) => { if (k) verifier(e.dist[e.ville] >= r.etapes[k - 1].dist[r.etapes[k - 1].ville] - 1e-9, 'une ville plus proche passe après'); });
});
Then(/^il y a (\d+) chemins différents de A à I, et essayer tous les chemins donne la même longueur que l'onde$/, function (n) {
  egal(G.compterChemins(this.v.V.length, this.v.R, 0, 8), +n, 'chemins');
  const b = G.cheminMinBrut(this.v.V, this.v.R, 0, 8); const d = G.dijkstra(this.v.V, this.v.R, 0).dist[8];
  const lb = typeof b === 'number' ? b : (b.longueur ?? b.l ?? b.total);
  verifier(Math.abs(lb - d) < 1e-6, `en essayant tout : ${lb}, l'onde : ${d}`);
});

// ---------------- Le grand tour ----------------
Then(/^(\d+) villes donnent (\d+) tours différents$/, function (n, t) { egal(Number(G.nbTours(+n)), +t, `tours pour ${n} villes`); });
Then(/^le meilleur tour fait « (.+) » km et le plus proche voisin « (.+) » km$/, function (a, b) {
  egal(kmDe(G.meilleurTour(this.v.V).longueur), a, 'meilleur tour'); egal(kmDe(G.plusProcheVoisin(this.v.V).longueur), b, 'plus proche voisin');
});
Then('décroiser le tour du voisin le raccourcit, sans jamais battre le meilleur tour', function () {
  const V = this.v.V; const nn = G.plusProcheVoisin(V); const d = G.decroiser(V, nn.ordre); const best = G.meilleurTour(V).longueur;
  const l = G.longueurTour(V, d.ordre ?? d);
  verifier(l < nn.longueur - 1e-6, `décroisé : ${l}, voisin : ${nn.longueur}`); verifier(l >= best - 1e-6, 'mieux que le meilleur ?');
});

// ---------------- Le carrefour ----------------
Then(/^le meilleur carrefour donne « (.+) » km au lieu de « (.+) » km, et ses trois fils font des angles de 120°$/, function (a, b) {
  const T = this.v.V; const F = G.fermat(...T);
  egal(kmDe(F.total), a, 'avec carrefour'); egal(kmDe(G.total(T, G.kruskal(T).fils)), b, 'sans carrefour');
  for (const an of G.angles(F, T)) verifier(Math.abs(an - 120) < 1, `angle de ${an}°`);
});
Then(/^deux carrefours donnent « (.+) » km au lieu de « (.+) » km$/, function (a, b) {
  const V = this.v.V; egal(kmDe(G.steiner(V).total), a, 'avec carrefours'); egal(kmDe(G.total(V, G.kruskal(V).fils)), b, 'sans carrefour');
});

// ---------------- Sans lever le crayon ----------------
Then(/^ce dessin a (\d+) points? impairs? : (?:il est )?« (impossible|possible, de l'un à l'autre|possible, en revenant au départ) »$/, function (n, v) {
  const c = this.v.dessin; const N = c.villes.length;
  egal(G.impairs(N, c.routes).length, +n, 'points impairs');
  egal(G.verdictEuler(N, c.routes), { impossible: 'impossible', 'possible, de l\'un à l\'autre': 'chemin', 'possible, en revenant au départ': 'boucle' }[v], 'verdict');
});
Then('un trajet passe une fois et une seule par chaque route', function () {
  const c = this.v.dessin; const N = c.villes.length; const im = G.impairs(N, c.routes);
  const t = G.cheminEuler(N, c.routes, im[0] ?? 0);
  verifier(t, 'aucun trajet trouvé');
  egal(new Set(t.routes).size, c.routes.length, 'routes parcourues'); egal(t.routes.length, c.routes.length, 'pas du trajet');
});
Then('aucun trajet ne passe une fois par chaque route', function () {
  const c = this.v.dessin; const N = c.villes.length;
  for (let d = 0; d < N; d++) egal(G.cheminEuler(N, c.routes, d), null, `trajet depuis ${nom(d, c.villes)}`);
});

// ---------------- La panne ----------------
Then(/^dans le réseau le plus court, les (\d+) fils sont tous indispensables$/, function (n) {
  const V = this.v.V; const k = G.kruskal(V).fils;
  egal(k.length, +n, 'fils'); egal(G.filsIndispensables(V.length, k).length, +n, 'fils indispensables');
  verifier(!G.resisteAUnFil(V.length, k), 'il résiste ?');
});
Then(/^le réseau solide le moins cher a (\d+) fils et fait « (.+) » km ; la méthode simple en fait « (.+) »$/, function (n, a, b) {
  const V = this.v.V; const best = G.reseauSolideBrut(V); const s = G.reseauSolideSimple(V);
  egal(best.fils.length, +n, 'fils'); egal(kmDe(best.total), a, 'le moins cher'); egal(kmDe(s.total), b, 'méthode simple');
  verifier(G.resisteAUnFil(V.length, best.fils) && G.resisteAUnFil(V.length, s.fils), 'un des deux ne résiste pas');
});
Then(/^avec ces fils, couper « (.+) » isole (\d+) villes?$/, function (f, n) {
  const V = this.v.V; const [x] = fils(f, V);
  const k = this.v.F.findIndex((y) => (y.a === x.a && y.b === x.b) || (y.a === x.b && y.b === x.a));
  verifier(k >= 0, `pas de fil ${f}`);
  egal(G.villesCoupees(V.length, this.v.F, { fil: k }).length, +n, 'villes coupées');
});
