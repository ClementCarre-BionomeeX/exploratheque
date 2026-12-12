// SPDX-License-Identifier: LGPL-3.0-or-later
// Les cartes du rayon Villes : cartes d'exemple (fixes) et cartes au hasard (avec une graine).
// Aucun dessin ici : les tests (tests/villes-check.mjs) vérifient ces cartes sous Node.
import { hasardGraine } from '../../commun/outils.js';
import { tousLesFils, kruskal, dist } from './geo.js';

const P = (x, y) => ({ x, y });

/** Des villes au hasard sur les points de la grille, pas trop serrées */
export function villesAuHasard(n, graine = 1, { largeur = 10, hauteur = 7, ecart = 2 } = {}) {
  const h = hasardGraine(graine * 7919 + n);
  const villes = [];
  let essais = 0;
  while (villes.length < n && essais < 5000) {
    essais++;
    const v = P(Math.floor(h() * (largeur + 1)), Math.floor(h() * (hauteur + 1)));
    if (villes.every((w) => dist(v, w) >= (essais > 3000 ? 1 : ecart))) villes.push(v);
  }
  return villes;
}

/** Segments qui se croisent (sans compter les bouts communs) */
function croisent(p, q, r, s) {
  const o = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  if (p === r || p === s || q === r || q === s) return false;
  return o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0;
}

/**
 * Un réseau de routes pour des villes : le réseau le plus court (tout est relié),
 * plus quelques routes courtes qui ne croisent aucune autre route. Pas toutes les routes :
 * il faut faire des détours, sinon le chemin le plus court serait toujours la ligne droite !
 */
export function routesPour(villes, { extra = 0.5, longueurMax = 5 } = {}) {
  const routes = kruskal(villes).fils.map(({ a, b }) => ({ a, b }));
  const ajout = Math.round(villes.length * extra);
  let n = 0;
  for (const f of tousLesFils(villes)) {
    if (n >= ajout) break;
    if (f.l > longueurMax) continue;
    if (routes.some((r) => (r.a === f.a && r.b === f.b) || (r.a === f.b && r.b === f.a))) continue;
    // pas de route qui passe (presque) sur une ville
    if (villes.some((v, i) => i !== f.a && i !== f.b && distSegment(v, villes[f.a], villes[f.b]) < 0.4)) continue;
    if (routes.some((r) => croisent(villes[f.a], villes[f.b], villes[r.a], villes[r.b]))) continue;
    routes.push({ a: f.a, b: f.b }); n++;
  }
  return routes;
}
function distSegment(v, p, q) {
  const L2 = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
  const t = Math.max(0, Math.min(1, ((v.x - p.x) * (q.x - p.x) + (v.y - p.y) * (q.y - p.y)) / L2));
  return Math.hypot(v.x - p.x - t * (q.x - p.x), v.y - p.y - t * (q.y - p.y));
}

// ---------------------------------------------------------------- Cartes d'exemple
/** Livre « Relier » : 6 villes, puis 7 */
export const SIX = [P(1, 1), P(5, 0), P(9, 2), P(2, 5), P(6, 4), P(8, 7)];
export const SEPT = [P(0, 2), P(3, 0), P(7, 1), P(10, 3), P(2, 6), P(5, 4), P(8, 7)];
/** Livre « Le moins de fil » */
export const MST = [P(1, 1), P(4, 0), P(8, 1), P(0, 5), P(4, 3), P(7, 5), P(10, 6)];
/** Un fil tout droit pour apprendre à mesurer */
export const MESURE = [P(1, 5), P(4, 1)];

/** Livre « Le chemin le plus court » : 9 villes et leurs routes */
export const ROUTES_VILLES = [P(0, 3), P(2, 0), P(3, 4), P(5, 1), P(5, 6), P(7, 3), P(8, 0), P(9, 6), P(10, 3)];
export const ROUTES = [
  { a: 0, b: 1 }, { a: 0, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 3 }, { a: 2, b: 4 }, { a: 3, b: 5 }, { a: 3, b: 6 },
  { a: 4, b: 5 }, { a: 4, b: 7 }, { a: 5, b: 8 }, { a: 6, b: 8 }, { a: 7, b: 8 }, { a: 1, b: 6 },
];

/** Livre « Le grand tour » : une carte où le plus proche voisin se trompe beaucoup (vérifié par les tests) */
export const TOUR = [P(0, 0), P(3, 2), P(5, 6), P(9, 5), P(9, 1), P(6, 3)];
export const PIEGE_VOISIN = [P(10, 5), P(6, 7), P(5, 2), P(10, 0), P(0, 4), P(10, 2), P(8, 7)];

/** Livre « Le carrefour » : un triangle et un carré */
export const TRIANGLE = [P(1, 6), P(9, 6), P(4, 1)];
export const CARRE = [P(2, 1), P(8, 1), P(8, 7), P(2, 7)];
/** Un triangle très aplati : le meilleur carrefour… c'est une ville ! */
export const PLAT = [P(1, 4), P(9, 4), P(5, 3)];

/** Livre « Tracer sans lever le crayon » : des cartes de routes (une route peut être en double : des ponts) */
const R = (...paires) => paires.map(([a, b]) => ({ a, b }));
export const EULER = {
  konigsberg: {
    nom: 'Les ponts de Königsberg', riviere: true,
    villes: [{ x: 4, y: 0.6, nom: 'N' }, { x: 3, y: 3.5, nom: 'I' }, { x: 4, y: 6.4, nom: 'S' }, { x: 8.5, y: 3.5, nom: 'E' }],
    routes: R([0, 1], [0, 1], [1, 2], [1, 2], [0, 3], [2, 3], [1, 3]),
  },
  maison: {
    nom: 'La maison',
    villes: [P(3, 6), P(7, 6), P(7, 3), P(3, 3), P(5, 0.5)],
    routes: R([0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]),
  },
  etoile: {
    nom: 'L\'étoile',
    villes: [P(5, 0), P(8, 6.5), P(0.5, 2.5), P(9.5, 2.5), P(2, 6.5)],
    routes: R([0, 1], [1, 2], [2, 3], [3, 4], [4, 0]),
  },
  croix: {
    nom: 'La croix',
    villes: [P(5, 3.5), P(5, 0.5), P(8.5, 3.5), P(5, 6.5), P(1.5, 3.5)],
    routes: R([0, 1], [0, 2], [0, 3], [0, 4]),
  },
  deuxCarres: {
    nom: 'Deux carrés',
    villes: [P(1, 1), P(5, 1), P(5, 5), P(1, 5), P(9, 1), P(9, 5)],
    routes: R([0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [4, 5], [5, 2]),
  },
  papillon: {
    nom: 'Le papillon',
    villes: [P(5, 3.5), P(1, 0.5), P(1, 6.5), P(9, 0.5), P(9, 6.5)],
    routes: R([0, 1], [1, 2], [2, 0], [0, 3], [3, 4], [4, 0]),
  },
};

/** Livre « Le réseau qui résiste à une panne » */
export const PANNE = [P(1, 1), P(5, 0), P(9, 1), P(0, 5), P(4, 4), P(7, 6), P(10, 5)];
export const PANNE_PETIT = [P(1, 1), P(6, 0), P(9, 3), P(6, 6), P(1, 5), P(4, 3)];
