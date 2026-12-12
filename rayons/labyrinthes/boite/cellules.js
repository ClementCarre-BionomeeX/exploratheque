// SPDX-License-Identifier: LGPL-3.0-or-later
// Les labyrinthes « en cellules » : chaque case EST un mur ou un sol (pas de murs entre les cases).
// C'est la grille des automates cellulaires (Mazectric, B3/S1234).
//
//   Cellules            la grille (mur[i] = 1 pour un mur, 0 pour du sol)
//   versCellules(lab)   un labyrinthe « murs entre cases » c × l devient une grille de cellules (2c+1) × (2l+1)
//   semer, generation, pousser   l'automate (règle { naissance: [3], survie: [1, 2, 3, 4] })
//   mesurer(g)          les mêmes questions que pour les autres labyrinthes : relié ? boucles ? culs-de-sac ?
//   reparerCadre, reparerRelier, reparerTresse, couperBoucles, reparerChemin, toutReparer
//                       les réparations : chacune renvoie { images: [{ grille, texte, cases, chemin }], grille }
//   creerEtabliCellules(), creerLecteur()   le dessin (SVG) et le lecteur d'images pas à pas

import { el, hasardGraine } from '../../../commun/outils.js';
import { Labyrinthe, analyser } from './modele.js';
import { NB_COULEURS } from './dessin.js';

export class Cellules {
  constructor(colonnes, lignes) {
    this.colonnes = colonnes; this.lignes = lignes; this.n = colonnes * lignes;
    this.mur = new Uint8Array(this.n);
  }
  index(x, y) { return y * this.colonnes + x; }
  x(i) { return i % this.colonnes; }
  y(i) { return Math.floor(i / this.colonnes); }
  dans(x, y) { return x >= 0 && y >= 0 && x < this.colonnes && y < this.lignes; }
  /** Au bord de la grille ? */
  bord(i) { const x = this.x(i); const y = this.y(i); return x === 0 || y === 0 || x === this.colonnes - 1 || y === this.lignes - 1; }
  /** Les 4 voisins (nord, est, sud, ouest) dans la grille */
  voisins4(i) {
    const x = this.x(i); const y = this.y(i); const r = [];
    for (const [dx, dy] of D4) if (this.dans(x + dx, y + dy)) r.push(this.index(x + dx, y + dy));
    return r;
  }
  /** Les 8 voisins (avec les diagonales) */
  voisins8(i) {
    const x = this.x(i); const y = this.y(i); const r = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && this.dans(x + dx, y + dy)) r.push(this.index(x + dx, y + dy));
    return r;
  }
  /** Combien de murs parmi les 8 voisins (dehors = du sol) */
  murs8(i) { let v = 0; for (const j of this.voisins8(i)) v += this.mur[j]; return v; }
  get nbSol() { let s = 0; for (let i = 0; i < this.n; i++) if (!this.mur[i]) s++; return s; }
  copie() { const g = new Cellules(this.colonnes, this.lignes); g.mur = this.mur.slice(); return g; }
  memeQue(h) { for (let i = 0; i < this.n; i++) if (this.mur[i] !== h.mur[i]) return false; return true; }
  empreinte() { let h = 2166136261; for (let i = 0; i < this.n; i++) h = Math.imul(h ^ (this.mur[i] + 1 + (i & 7)), 16777619); return h >>> 0; }
}
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** Un labyrinthe « murs entre cases » devient une grille de cellules : une case = une cellule de sol, un mur = une cellule de mur */
export function versCellules(lab) {
  const g = new Cellules(2 * lab.colonnes + 1, 2 * lab.lignes + 1);
  g.mur.fill(1);
  for (let c = 0; c < lab.n; c++) {
    const x = 2 * lab.x(c) + 1; const y = 2 * lab.y(c) + 1;
    g.mur[g.index(x, y)] = 0;
    const e = lab.voisin(c, 'est'); if (e !== null && lab.ouvert(c, e)) g.mur[g.index(x + 1, y)] = 0;
    const s = lab.voisin(c, 'sud'); if (s !== null && lab.ouvert(c, s)) g.mur[g.index(x, y + 1)] = 0;
  }
  return g;
}

// ---------------------------------------------------------------------------
// L'automate
// ---------------------------------------------------------------------------

export const REGLES = {
  mazectric: { nom: 'Mazectric', naissance: [3], survie: [1, 2, 3, 4] },
  maze: { nom: 'Maze', naissance: [3], survie: [1, 2, 3, 4, 5] },
  vie: { nom: 'Jeu de la vie', naissance: [3], survie: [2, 3] },
};
export const nomRegle = (r) => `B${r.naissance.join('')}/S${r.survie.join('')}`;

/** La graine : quelques murs au départ. forme : 'carre' (carré au hasard au milieu), 'croix', 'points' (un peu partout) */
export function semer(colonnes, lignes, graine = 1, forme = 'carre') {
  const g = new Cellules(colonnes, lignes); const h = hasardGraine(graine);
  const mx = colonnes >> 1; const my = lignes >> 1;
  if (forme === 'croix') {
    for (let k = -3; k <= 3; k++) { if (g.dans(mx + k, my)) g.mur[g.index(mx + k, my)] = 1; if (g.dans(mx, my + k)) g.mur[g.index(mx, my + k)] = 1; }
  } else if (forme === 'points') {
    for (let i = 0; i < g.n; i++) g.mur[i] = h() < 0.12 ? 1 : 0;
  } else {
    const r = Math.max(2, Math.floor(Math.min(colonnes, lignes) / 10));
    for (let y = my - r; y < my + r; y++) for (let x = mx - r; x < mx + r; x++) if (g.dans(x, y)) g.mur[g.index(x, y)] = h() < 0.5 ? 1 : 0;
  }
  return g;
}

/** Une génération : chaque cellule compte ses 8 voisins murs. Renvoie { grille, nes, morts } */
export function generation(g, regle) {
  const h = new Cellules(g.colonnes, g.lignes); const nes = []; const morts = [];
  const naissance = new Set(regle.naissance); const survie = new Set(regle.survie);
  for (let i = 0; i < g.n; i++) {
    const v = g.murs8(i);
    const mur = g.mur[i] ? (survie.has(v) ? 1 : 0) : (naissance.has(v) ? 1 : 0);
    h.mur[i] = mur;
    if (mur && !g.mur[i]) nes.push(i);
    if (!mur && g.mur[i]) morts.push(i);
  }
  return { grille: h, nes, morts };
}

/**
 * Fait pousser jusqu'à ce que ça ne bouge plus, ou que ça tourne en rond, ou max générations.
 * Renvoie { images: [{ grille, nes, morts, gen }], fin: 'fige' | 'cycle' | 'max', periode }
 */
export function pousser(g, regle, max = 150) {
  const images = [{ grille: g, nes: [], morts: [], gen: 0 }];
  const vus = new Map([[g.empreinte(), 0]]);
  let cur = g;
  for (let k = 1; k <= max; k++) {
    const r = generation(cur, regle);
    if (r.grille.memeQue(cur)) return { images, fin: 'fige', periode: 1 };
    images.push({ ...r, gen: k });
    const e = r.grille.empreinte();
    if (vus.has(e)) return { images, fin: 'cycle', periode: k - vus.get(e) };
    vus.set(e, k);
    cur = r.grille;
  }
  return { images, fin: 'max', periode: 0 };
}

// ---------------------------------------------------------------------------
// Mesurer : les mêmes questions que pour un labyrinthe « murs entre cases »
// ---------------------------------------------------------------------------

/** Le graphe des cellules de sol : un Labyrinthe de même taille où deux sols voisins sont reliés par un passage */
export function versLabyrinthe(g) {
  const lab = new Labyrinthe(g.colonnes, g.lignes);
  for (let i = 0; i < g.n; i++) {
    if (g.mur[i]) continue;
    const x = g.x(i); const y = g.y(i);
    if (x + 1 < g.colonnes && !g.mur[i + 1]) lab.casser(i, i + 1);
    if (y + 1 < g.lignes && !g.mur[i + g.colonnes]) lab.casser(i, i + g.colonnes);
  }
  return lab;
}

export const entreeDe = (g) => g.index(1, 0);
export const sortieDe = (g) => g.index(g.colonnes - 2, g.lignes - 1);

/** Les sols reliés : region[i] = numéro du morceau (−1 pour un mur), tailles[k] */
export function regions(g) {
  const region = new Int32Array(g.n).fill(-1); const tailles = [];
  for (let s = 0; s < g.n; s++) {
    if (g.mur[s] || region[s] >= 0) continue;
    const k = tailles.length; let t = 0; const pile = [s]; region[s] = k;
    while (pile.length) { const c = pile.pop(); t++; for (const v of g.voisins4(c)) if (!g.mur[v] && region[v] < 0) { region[v] = k; pile.push(v); } }
    tailles.push(t);
  }
  return { region, tailles };
}

/**
 * Tout ce qu'on mesure : { sol, morceaux, region, principal, nonAtteintes (sols pas dans le morceau de référence),
 * casesBoucle, nbBoucles, culsDeSac, relie, chemin (de l'entrée à la sortie si elles sont ouvertes, sinon null) }.
 * Le morceau de référence : celui de l'entrée si elle est ouverte, sinon le plus grand.
 */
export function mesurer(g) {
  const { region, tailles } = regions(g);
  const lab = versLabyrinthe(g); const a = analyser(lab, 0);
  const e = entreeDe(g); const s = sortieDe(g);
  let principal = tailles.indexOf(Math.max(...tailles, 0));
  if (!g.mur[e]) principal = region[e];
  const nonAtteintes = []; const culsDeSac = [];
  for (let i = 0; i < g.n; i++) {
    if (g.mur[i]) continue;
    if (region[i] !== principal) nonAtteintes.push(i);
    if (g.voisins4(i).filter((v) => !g.mur[v]).length === 1) culsDeSac.push(i);
  }
  const ch = !g.mur[e] && !g.mur[s] && region[e] === region[s] ? cheminSol(g, e, s) : null;
  return {
    sol: g.nbSol, morceaux: tailles.length, region, tailles, principal, nonAtteintes,
    casesBoucle: a.casesBoucle.filter((i) => !g.mur[i]), nbBoucles: a.nbBoucles,
    culsDeSac, relie: tailles.length <= 1, chemin: ch,
  };
}

/** Le plus court chemin sur le sol de a à b (liste de cellules) ou null */
export function cheminSol(g, a, b) {
  const venu = new Int32Array(g.n).fill(-1); venu[a] = a; const file = [a];
  for (let q = 0; q < file.length; q++) {
    const c = file[q]; if (c === b) break;
    for (const v of g.voisins4(c)) if (!g.mur[v] && venu[v] < 0) { venu[v] = c; file.push(v); }
  }
  if (venu[b] < 0) return null;
  const r = [b]; while (r[0] !== a) r.unshift(venu[r[0]]);
  return r;
}

/** Les cases d'une mesure à colorier : { i: 'loin' | 'boucle' | 'attention' } selon ce qu'on veut voir */
export function casesMesure(m, quoi = ['loin', 'boucle', 'attention']) {
  const cases = {};
  if (quoi.includes('attention')) for (const c of m.culsDeSac) cases[c] = 'attention';
  if (quoi.includes('boucle')) for (const c of m.casesBoucle) cases[c] = 'boucle';
  if (quoi.includes('loin')) for (const c of m.nonAtteintes) cases[c] = 'loin';
  return cases;
}

// ---------------------------------------------------------------------------
// Les réparations. Chacune : { images: [{ grille, texte, cases, chemin, familles }], grille }
// ---------------------------------------------------------------------------

/** Paquets : au plus « n » images, chacune regroupant plusieurs petites actions */
function paquets(t, n = 12) { const r = []; const k = Math.max(1, Math.ceil(t.length / n)); for (let i = 0; i < t.length; i += k) r.push(t.slice(i, i + k)); return r; }
const pluriel = (n, mot, s = 's') => `${n} ${mot}${n > 1 ? s : ''}`;

/** 1) Le cadre : toutes les cellules du bord deviennent des murs */
export function reparerCadre(g0) {
  const g = g0.copie(); const images = [];
  const cotes = [
    ['en haut', (i) => g.y(i) === 0], ['à droite', (i) => g.x(i) === g.colonnes - 1],
    ['en bas', (i) => g.y(i) === g.lignes - 1], ['à gauche', (i) => g.x(i) === 0],
  ];
  for (const [nom, sur] of cotes) {
    const ajout = [];
    for (let i = 0; i < g.n; i++) if (sur(i) && !g.mur[i]) { g.mur[i] = 1; ajout.push(i); }
    images.push({ grille: g.copie(), cases: Object.fromEntries(ajout.map((i) => [i, 'bon'])), texte: `Le bord ${nom} : ${ajout.length ? `${pluriel(ajout.length, 'cellule')} de sol ${ajout.length > 1 ? 'deviennent' : 'devient'} des murs (en vert).` : 'il était déjà tout en murs.'}` });
  }
  images[images.length - 1].texte += ' Le labyrinthe a maintenant un <b>cadre</b> : on ne peut plus en sortir par n\'importe où.';
  return { images, grille: g };
}

/** Creuse le plus court passage à travers les murs (pas le cadre) depuis les cellules « depuis » jusqu'à une cellule où « cible(i) » est vrai */
function creuserVers(g, depuis, cible) {
  const venu = new Int32Array(g.n).fill(-2); const file = [];
  for (const c of depuis) { venu[c] = -1; file.push(c); }
  for (let q = 0; q < file.length; q++) {
    const c = file[q];
    for (const v of g.voisins4(c)) {
      if (venu[v] !== -2) continue;
      if (g.bord(v) && !(!g.mur[v] && cible(v))) continue; // on ne creuse jamais le cadre
      venu[v] = c;
      if (!g.mur[v] && cible(v)) {
        const creuse = []; for (let j = c; j >= 0 && g.mur[j]; j = venu[j]) creuse.push(j);
        for (const j of creuse) g.mur[j] = 0;
        return creuse;
      }
      if (g.mur[v]) file.push(v);
    }
  }
  return null;
}

/** 2) Relier les couloirs : tant qu'il y a plusieurs morceaux, creuser le plus court passage du plus grand vers un autre */
export function reparerRelier(g0) {
  const g = g0.copie(); const depart = regions(g);
  if (depart.tailles.length <= 1) {
    return { images: [{ grille: g.copie(), familles: true, texte: depart.tailles.length ? 'Tous les couloirs sont déjà reliés : un seul morceau. Rien à faire !' : 'Il n\'y a aucun couloir ! L\'étape 4 en creusera un.' }], grille: g };
  }
  const liaisons = [];
  for (let k = 0; k < 2000; k++) {
    const { region, tailles } = regions(g);
    if (tailles.length <= 1) break;
    const p = tailles.indexOf(Math.max(...tailles));
    const depuis = []; for (let i = 0; i < g.n; i++) if (region[i] === p) depuis.push(i);
    const creuse = creuserVers(g, depuis, (v) => region[v] !== p);
    if (!creuse) break;
    liaisons.push({ creuse, grille: g.copie() });
  }
  const images = [{ grille: g0.copie(), familles: true, texte: `Il y a <b>${depart.tailles.length} morceaux</b> de couloirs séparés (une couleur par morceau). On part du plus grand, et on creuse <b>le plus court passage</b> à travers les murs jusqu'au morceau le plus proche.` }];
  const pq = paquets(liaisons, 10);
  pq.forEach((lot, k) => {
    const cases = {}; let n = 0;
    for (const l of lot) for (const c of l.creuse) { cases[c] = 'bon'; n++; }
    const reste = regions(lot[lot.length - 1].grille).tailles.length;
    images.push({ grille: lot[lot.length - 1].grille, familles: true, cases,
      texte: `${lot.length > 1 ? `${lot.length} morceaux rattachés` : 'Un morceau rattaché'} : ${pluriel(n, 'mur')} ${n > 1 ? 'creusés' : 'creusé'} (en vert). ${reste > 1 ? `Il reste ${reste} morceaux.` : 'Il ne reste <b>qu\'un seul morceau</b> : tous les couloirs sont reliés !'}`
        + (k === 0 && depart.tailles.filter((t) => t <= 2).length ? ' Les toutes petites <b>poches fermées</b> (1 ou 2 cellules) sont rattachées aussi.' : '') });
  });
  return { images, grille: g };
}

/** 3a) La tresse : un cul-de-sac est ouvert à travers son mur, s'il y a du sol juste derrière */
export function reparerTresse(g0, aleatoire = hasardGraine(11)) {
  const g = g0.copie(); const ouverts = []; let coinces = 0;
  for (let passe = 0; passe < 6; passe++) {
    let change = false; coinces = 0;
    for (let i = 0; i < g.n; i++) {
      if (g.mur[i] || g.voisins4(i).filter((v) => !g.mur[v]).length !== 1) continue;
      const x = g.x(i); const y = g.y(i); const choix = [];
      for (const [dx, dy] of D4) {
        const m = [x + dx, y + dy]; const b = [x + 2 * dx, y + 2 * dy];
        if (!g.dans(...b)) continue;
        const im = g.index(...m); const ib = g.index(...b);
        if (g.mur[im] && !g.bord(im) && !g.mur[ib]) choix.push(im);
      }
      if (!choix.length) { coinces++; continue; }
      const m = choix[Math.floor(aleatoire() * choix.length)];
      g.mur[m] = 0; ouverts.push({ c: i, m, grille: g.copie() }); change = true;
    }
    if (!change) break;
  }
  const depart = mesurer(g0).culsDeSac.length;
  const images = [{ grille: g0.copie(), cases: Object.fromEntries(mesurer(g0).culsDeSac.map((c) => [c, 'attention'])), texte: `On a choisi la <b>tresse</b> : il y a ${pluriel(depart, 'cul')}-de-sac (en orange). Pour chacun, on casse le mur qui le ferme, s'il y a un couloir juste derrière.` }];
  for (const lot of paquets(ouverts, 10)) {
    const h = lot[lot.length - 1].grille; const m = mesurer(h);
    const cases = Object.fromEntries(m.culsDeSac.map((c) => [c, 'attention']));
    for (const o of lot) cases[o.m] = 'bon';
    images.push({ grille: h, cases, texte: `${pluriel(lot.length, 'mur')} ${lot.length > 1 ? 'cassés' : 'cassé'} (en vert). Il reste ${pluriel(m.culsDeSac.length, 'cul')}-de-sac.` });
  }
  const fin = mesurer(g);
  images[images.length - 1].texte += fin.culsDeSac.length ? ` Ceux qui restent n'ont <b>pas de couloir</b> juste derrière leur mur : on les laisse.` : ' Plus aucun cul-de-sac !';
  return { images, grille: g, coinces: fin.culsDeSac.length };
}

/** 3b) Couper les boucles : on remplit de mur des cellules de sol des boucles, sans jamais couper un couloir en deux */
export function couperBoucles(g0, aleatoire = hasardGraine(11)) {
  const g = g0.copie(); const remplis = [];
  const resteRelie = (i) => {
    const voisins = g.voisins4(i).filter((v) => !g.mur[v]);
    if (voisins.length <= 1) return false; // un cul-de-sac n'est pas sur une boucle
    g.mur[i] = 1;
    const vu = new Set([voisins[0]]); const pile = [voisins[0]];
    while (pile.length && vu.size < g.n) { const c = pile.pop(); for (const v of g.voisins4(c)) if (!g.mur[v] && !vu.has(v)) { vu.add(v); pile.push(v); } }
    const ok = voisins.every((v) => vu.has(v));
    if (!ok) g.mur[i] = 0;
    return ok;
  };
  for (let passe = 0; passe < 20; passe++) {
    const m = mesurer(g); if (!m.casesBoucle.length) break;
    const cand = m.casesBoucle.slice();
    for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(aleatoire() * (k + 1)); [cand[k], cand[j]] = [cand[j], cand[k]]; }
    let change = false;
    for (const c of cand) {
      if (g.mur[c] || !mesurerBoucle(g, c)) continue;
      if (resteRelie(c)) { remplis.push({ c, grille: g.copie() }); change = true; }
    }
    if (!change) break;
  }
  const d = mesurer(g0);
  const images = [{ grille: g0.copie(), cases: Object.fromEntries(d.casesBoucle.map((c) => [c, 'boucle'])), texte: `On a choisi de <b>couper les boucles</b> : les cellules en rouge sont sur une boucle (même une petite place 2 × 2 en est une). On les remplit de mur une par une… seulement si ça ne coupe pas un couloir en deux.` }];
  for (const lot of paquets(remplis, 10)) {
    const h = lot[lot.length - 1].grille; const m = mesurer(h);
    const cases = Object.fromEntries(m.casesBoucle.map((c) => [c, 'boucle']));
    for (const o of lot) cases[o.c] = 'bon';
    images.push({ grille: h, cases, texte: `${pluriel(lot.length, 'cellule')} ${lot.length > 1 ? 'remplies' : 'remplie'} de mur (en vert). Il reste ${pluriel(m.nbBoucles, 'boucle')}.` });
  }
  const fin = mesurer(g);
  images[images.length - 1].texte += fin.nbBoucles ? ` Les dernières boucles ne peuvent pas être coupées sans couper un couloir : on les laisse.` : ' Plus aucune boucle : entre deux cellules, un seul chemin.';
  return { images, grille: g };
}
function mesurerBoucle(g, c) { return g.voisins4(c).filter((v) => !g.mur[v]).length >= 2; }

/** 4) Le chemin : ouvrir l'entrée (en haut) et la sortie (en bas), creuser jusqu'aux couloirs si besoin, montrer le chemin */
export function reparerChemin(g0) {
  const g = g0.copie(); const e = entreeDe(g); const s = sortieDe(g); const images = [];
  const porte = (p, nom) => {
    g.mur[p] = 0;
    const dedans = p === e ? p + g.colonnes : p - g.colonnes;
    const { region, tailles } = regions(g);
    const grand = tailles.indexOf(Math.max(...tailles));
    const cases = { [p]: 'bon' };
    let texte = `On ouvre ${nom} dans le cadre (en vert).`;
    if (region[p] !== grand) {
      const creuse = creuserVers(g, [p], (v) => region[v] === grand) || [];
      for (const c of creuse) cases[c] = 'bon';
      texte += creuse.length ? ` Derrière, ${g0.mur[dedans] ? 'c\'est un mur' : 'le couloir est coupé du reste'} : on creuse ${pluriel(creuse.length, 'cellule')} jusqu'au grand morceau de couloirs.` : '';
    } else texte += ' Elle donne directement sur les couloirs.';
    images.push({ grille: g.copie(), cases, texte });
  };
  porte(e, 'l\'<b>entrée</b> (en haut)');
  porte(s, 'la <b>sortie</b> (en bas)');
  let ch = cheminSol(g, e, s);
  if (!ch) { // aucun couloir du tout : on creuse directement de l'entrée à la sortie
    const creuse = creuserVers(g, [e], (v) => v === s) || [];
    ch = cheminSol(g, e, s);
    images.push({ grille: g.copie(), cases: Object.fromEntries(creuse.map((c) => [c, 'bon'])), texte: 'Il n\'y avait pas de couloir entre les deux : on en creuse un.' });
  }
  images.push({ grille: g.copie(), chemin: ch, cases: { [e]: 'bon', [s]: 'bon' }, texte: ch ? `Le chemin le plus court de l'entrée à la sortie : <b>${ch.length - 1} pas</b>. Maintenant, c'est <b>sûr</b> : il existe un chemin.` : 'Toujours pas de chemin ?!' });
  return { images, grille: g };
}

/** Les 4 réparations à la suite. choix : 'tresse' ou 'couper'. Renvoie { etapes: [g0, g1, g2, g3, g4], resultats } */
export function toutReparer(g0, choix = 'tresse') {
  const r1 = reparerCadre(g0); const r2 = reparerRelier(r1.grille);
  const r3 = choix === 'couper' ? couperBoucles(r2.grille) : reparerTresse(r2.grille);
  const r4 = reparerChemin(r3.grille);
  return { etapes: [g0, r1.grille, r2.grille, r3.grille, r4.grille], resultats: [r1, r2, r3, r4] };
}

// ---------------------------------------------------------------------------
// Le dessin et l'établi
// ---------------------------------------------------------------------------

const T = 10;

/**
 * decor : { familles (colorier chaque morceau de sol), cases: { i: 'bon' | 'erreur' | 'attention' | 'boucle' | 'loin' | 'choix' },
 *           nes: [i…] (nés à cette génération, en jaune), chemin: [i…], voisins: { centre, liste } (la règle expliquée),
 *           portes: true (marquer l'entrée et la sortie), cible: true (on peut toucher les cellules) }
 */
export function svgCellules(g, decor = {}) {
  const o = [];
  o.push(`<svg class="lab-svg cel-svg${decor.cible ? ' cible-cases' : ''}" viewBox="-1 ${decor.portes ? -9 : -1} ${g.colonnes * T + 2} ${g.lignes * T + (decor.portes ? 20 : 2)}" role="img" aria-label="grille de ${g.colonnes} sur ${g.lignes} cellules">`);
  o.push(`<rect class="cel-sol" x="0" y="0" width="${g.colonnes * T}" height="${g.lignes * T}"/>`);
  if (decor.familles) {
    const { region } = regions(g);
    for (let i = 0; i < g.n; i++) if (region[i] >= 0) o.push(`<rect x="${g.x(i) * T}" y="${g.y(i) * T}" width="${T}" height="${T}" style="fill:var(--fam-${region[i] % NB_COULEURS})"/>`);
  }
  const nes = new Set(decor.nes || []);
  const d = [];
  for (let i = 0; i < g.n; i++) if (g.mur[i] && !nes.has(i)) d.push(`M${g.x(i) * T} ${g.y(i) * T}h${T}v${T}h-${T}z`);
  o.push(`<path class="cel-mur" d="${d.join('')}"/>`);
  if (nes.size) o.push(`<path class="cel-ne" d="${[...nes].filter((i) => g.mur[i]).map((i) => `M${g.x(i) * T} ${g.y(i) * T}h${T}v${T}h-${T}z`).join('')}"/>`);
  for (const [i, ton] of Object.entries(decor.cases || {})) o.push(`<rect class="surb surb-${ton}" x="${g.x(+i) * T + 1}" y="${g.y(+i) * T + 1}" width="${T - 2}" height="${T - 2}" rx="1.5"/>`);
  if (decor.voisins) {
    const { centre, liste } = decor.voisins;
    for (const v of liste) o.push(`<rect class="cel-voisin${g.mur[v] ? ' mur' : ''}" x="${g.x(v) * T + 0.8}" y="${g.y(v) * T + 0.8}" width="${T - 1.6}" height="${T - 1.6}"/>`);
    o.push(`<rect class="cel-centre" x="${g.x(centre) * T}" y="${g.y(centre) * T}" width="${T}" height="${T}"/>`);
  }
  if (decor.chemin && decor.chemin.length > 1) o.push(`<polyline class="fil cel-fil" points="${decor.chemin.map((i) => `${g.x(i) * T + T / 2},${g.y(i) * T + T / 2}`).join(' ')}"/>`);
  if (decor.portes) {
    for (const [p, txt] of [[entreeDe(g), 'entrée'], [sortieDe(g), 'sortie']]) {
      o.push(`<text class="cel-porte" x="${g.x(p) * T + T / 2}" y="${g.y(p) * T + (g.y(p) ? T + 9 : -2)}">${txt}</text>`);
    }
  }
  if (decor.cible) {
    for (let i = 0; i < g.n; i++) o.push(`<rect class="touche-case" data-case="${i}" x="${g.x(i) * T}" y="${g.y(i) * T}" width="${T}" height="${T}"/>`);
  }
  o.push(`<rect class="cel-bord" x="0" y="0" width="${g.colonnes * T}" height="${g.lignes * T}"/></svg>`);
  return o.join('');
}

/** L'établi des cellules : titre, info, la grille, un côté (panneaux), une barre de boutons */
export function creerEtabliCellules({ surCase } = {}) {
  const plateau = el('div', { class: 'lab-plateau cel-plateau' });
  plateau.addEventListener('click', (e) => { const c = e.target.closest('[data-case]'); if (c && surCase) surCase(Number(c.dataset.case)); });
  const titre = el('div', { class: 'etabli-titre' });
  const info = el('div', { class: 'etabli-info' });
  const cote = el('div', { class: 'etabli-cote' });
  const dessous = el('div', { class: 'cel-dessous' });
  const barre = el('div', { class: 'etabli-barre rangee' });
  const racine = el('div', { class: 'etabli etabli-cellules' },
    el('div', { class: 'etabli-haut' }, titre, info), el('div', { class: 'etabli-corps' }, plateau, cote), dessous, barre);
  let derniere = null;
  return {
    el: racine, plateau, cote, dessous, barre,
    titre(t) { titre.textContent = t || ''; },
    info(h) { info.innerHTML = h || ''; },
    montrer(g, decor = {}) { derniere = g; plateau.innerHTML = svgCellules(g, decor); },
    get grille() { return derniere; },
  };
}

/** Le panneau des mesures (comme le compteur magique) */
export function creerMesures() {
  const corps = el('div', { class: 'mesures-corps' });
  const boite = el('div', { class: 'panneau mesures' }, el('div', { class: 'panneau-titre' }, 'Les mesures'), corps);
  return {
    el: boite,
    montrer(m) {
      boite.classList.toggle('cache', !m);
      if (!m) { corps.replaceChildren(); return; }
      // ok : true ✅, false ❌, null (ni bien ni mal : les culs-de-sac) 🔢
      const ligne = (ok, texte, nb) => el('div', { class: `mesure ${ok === null ? '' : ok ? 'ok' : 'ko'}` }, el('span', {}, `${ok === null ? '🔢' : ok ? '✅' : '❌'} ${texte}`), el('b', {}, String(nb)));
      corps.replaceChildren(
        ligne(m.morceaux <= 1, 'Morceaux', m.morceaux),
        ligne(!m.nonAtteintes.length, 'Cases coupées', m.nonAtteintes.length),
        ligne(!m.nbBoucles, 'Boucles', Math.max(0, m.nbBoucles)),
        ligne(null, 'Culs-de-sac', m.culsDeSac.length),
        ligne(!!m.chemin, 'Chemin entrée → sortie', m.chemin ? `${m.chemin.length - 1} pas` : 'non'),
      );
    },
  };
}

/**
 * Le lecteur pas à pas : ⏮ ◀ Précédent  k / N  Suivant ▶  ⏵ Tout seul.
 * charger(images, montrer(image, k)) ; chaque image peut porter un texte (dit dans la bulle).
 */
export function creerLecteur({ livre, vitesse = 600 } = {}) {
  let images = []; let k = 0; let minuteur = null; let montrerImage = () => {};
  const btnDebut = el('button', { class: 'petit', title: 'Revenir au début', onclick: () => l.aller(0) }, '⏮');
  const btnPrec = el('button', { onclick: () => { l.stop(); l.aller(k - 1); } }, '◀ Précédent');
  const compte = el('span', { class: 'film-compte' });
  const btnSuiv = el('button', { class: 'principal', onclick: () => l.aller(k + 1) }, 'Suivant ▶');
  const btnAuto = el('button', { onclick: () => l.auto() }, '⏵ Tout seul');
  const barre = el('div', { class: 'rangee lecteur' }, btnDebut, btnPrec, compte, btnSuiv, btnAuto);
  const l = {
    el: barre,
    get k() { return k; },
    get images() { return images; },
    charger(ims, montrer, debut = 0) { l.stop(); images = ims; montrerImage = montrer; l.aller(debut); },
    aller(i) {
      if (!images.length) return;
      k = Math.max(0, Math.min(images.length - 1, i));
      montrerImage(images[k], k);
      compte.textContent = `${k} / ${images.length - 1}`;
      btnPrec.disabled = btnDebut.disabled = k === 0;
      btnSuiv.disabled = k === images.length - 1;
      if (livre && images[k].texte) livre.dire(images[k].texte, k === images.length - 1 && images[k].ton !== undefined ? images[k].ton : '');
      if (k === images.length - 1) { l.stop(); if (l.quandFini) l.quandFini(); }
    },
    auto() {
      if (minuteur) return l.stop();
      if (k === images.length - 1) l.aller(0);
      btnAuto.textContent = '⏸ Pause';
      minuteur = setInterval(() => l.aller(k + 1), l.vitesse || vitesse);
    },
    stop() { clearInterval(minuteur); minuteur = null; btnAuto.textContent = '⏵ Tout seul'; },
    vitesse,
    quandFini: null,
  };
  return l;
}
