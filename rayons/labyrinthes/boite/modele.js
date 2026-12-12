// SPDX-License-Identifier: LGPL-3.0-or-later
// Le modèle d'un labyrinthe à murs sur une grille de cases.
//
//   Labyrinthe : la grille, ses murs et ses passages (murs cassés).
//   Plateau    : tout ce qu'on voit pendant qu'on fabrique : le labyrinthe
//                + case courante, cases marquées, couleurs, numéros, pile, liste.
//   analyser() : tout relié ? boucles ? cases pas atteintes ? compteur magique.
//   appliquer() : applique une ACTION (le vocabulaire commun à toutes les méthodes).
//
// Les cases sont numérotées 0, 1, 2… ligne par ligne, en partant d'en haut à gauche.
// Le nord est en haut. Une case s'appelle comme aux échecs : colonne (A, B, C…) + ligne (1 en haut).

export const DIRECTIONS = [
  { nom: 'nord', dx: 0, dy: -1, fleche: '↑', court: 'N' },
  { nom: 'est', dx: 1, dy: 0, fleche: '→', court: 'E' },
  { nom: 'sud', dx: 0, dy: 1, fleche: '↓', court: 'S' },
  { nom: 'ouest', dx: -1, dy: 0, fleche: '←', court: 'O' },
];
export const DIRECTION = Object.fromEntries(DIRECTIONS.map((d) => [d.nom, d]));

export class Labyrinthe {
  constructor(colonnes, lignes) {
    this.colonnes = colonnes;
    this.lignes = lignes;
    this.n = colonnes * lignes;
    this.passages = new Set(); // clés « a-b » avec a < b
  }
  static cle(a, b) { return a < b ? `${a}-${b}` : `${b}-${a}`; }
  index(x, y) { return y * this.colonnes + x; }
  x(i) { return i % this.colonnes; }
  y(i) { return Math.floor(i / this.colonnes); }
  dans(x, y) { return x >= 0 && y >= 0 && x < this.colonnes && y < this.lignes; }
  /** La case voisine dans une direction ('nord'…), ou null au bord */
  voisin(i, dir) {
    const d = DIRECTION[dir]; const x = this.x(i) + d.dx; const y = this.y(i) + d.dy;
    return this.dans(x, y) ? this.index(x, y) : null;
  }
  /** Les voisins d'une case : [{dir, c}] (dans l'ordre nord, est, sud, ouest) */
  voisins(i) {
    const r = [];
    for (const d of DIRECTIONS) { const c = this.voisin(i, d.nom); if (c !== null) r.push({ dir: d.nom, c }); }
    return r;
  }
  /** Direction pour aller de a vers b (voisins), sinon null */
  direction(a, b) {
    for (const d of DIRECTIONS) if (this.voisin(a, d.nom) === b) return d.nom;
    return null;
  }
  sontVoisines(a, b) { return this.direction(a, b) !== null; }
  ouvert(a, b) { return this.passages.has(Labyrinthe.cle(a, b)); }
  casser(a, b) { if (this.sontVoisines(a, b)) this.passages.add(Labyrinthe.cle(a, b)); }
  fermer(a, b) { this.passages.delete(Labyrinthe.cle(a, b)); }
  get nbPassages() { return this.passages.size; }
  /** Les cases reliées à i par un passage */
  relieesA(i) { return this.voisins(i).filter((v) => this.ouvert(i, v.c)).map((v) => v.c); }
  /** Tous les murs intérieurs [a, b] (a < b) */
  murs() {
    const r = [];
    for (let i = 0; i < this.n; i++) {
      const e = this.voisin(i, 'est'); if (e !== null) r.push([i, e]);
      const s = this.voisin(i, 'sud'); if (s !== null) r.push([i, s]);
    }
    return r;
  }
  copie() { const l = new Labyrinthe(this.colonnes, this.lignes); l.passages = new Set(this.passages); return l; }
}

/** « B3 » : colonne en lettre, ligne en chiffre (1 en haut) */
export function nomCase(lab, i) {
  if (i === null || i === undefined) return '?';
  const x = lab.x(i); const y = lab.y(i);
  const lettre = x < 26 ? String.fromCharCode(65 + x) : `C${x + 1}-`;
  return `${lettre}${y + 1}`;
}

/** Tout ce qu'on voit pendant la fabrication d'un labyrinthe. */
export class Plateau {
  constructor(colonnes, lignes) {
    this.lab = new Labyrinthe(colonnes, lignes);
    this.courante = null;        // la case courante (le pion)
    this.visitees = new Set();   // cases marquées « visitée »
    this.couleurs = new Array(this.lab.n).fill(null); // couleur (famille) de chaque case : un entier ou null
    this.numeros = new Array(this.lab.n).fill(null);  // numéro écrit dans la case
    this.pile = [];              // la pile (le haut est à la fin)
    this.liste = [];             // la liste « à visiter » (ou la série du serpentin)
    this.fini = false;
    this.etat = {};              // l'état propre à une méthode (chambres de la division, phase d'Eller…), copié avec le plateau
    this.calque = null;          // { lab, facteur } : un labyrinthe modèle dessiné en grand par-dessus (voir dessin.js)
  }
  get n() { return this.lab.n; }
  copie() {
    const p = Object.create(Plateau.prototype);
    p.lab = this.lab.copie(); p.courante = this.courante; p.visitees = new Set(this.visitees);
    p.couleurs = this.couleurs.slice(); p.numeros = this.numeros.slice();
    p.pile = this.pile.slice(); p.liste = this.liste.slice(); p.fini = this.fini;
    p.etat = structuredClone(this.etat || {});
    if (this.calque) p.calque = this.calque; // { lab, facteur } : un autre labyrinthe dessiné par-dessus (jamais modifié)
    return p;
  }
}

// ---------------------------------------------------------------------------
// Familles (cases reliées entre elles) et vérifications
// ---------------------------------------------------------------------------

/** Familles : famille[i] = numéro (0, 1, 2…) du groupe de cases reliées auquel i appartient */
export function familles(lab) {
  const famille = new Array(lab.n).fill(-1);
  let k = 0;
  for (let s = 0; s < lab.n; s++) {
    if (famille[s] >= 0) continue;
    const file = [s]; famille[s] = k;
    while (file.length) {
      const c = file.pop();
      for (const v of lab.relieesA(c)) if (famille[v] < 0) { famille[v] = k; file.push(v); }
    }
    k++;
  }
  return { famille, nombre: k };
}

/**
 * Tout ce qu'il faut savoir pour dire si un labyrinthe est parfait.
 * depart : la case d'où l'on cherche à tout atteindre (0 par défaut).
 */
export function analyser(lab, depart = 0) {
  const { famille, nombre } = familles(lab);
  const nonAtteintes = [];
  for (let i = 0; i < lab.n; i++) if (famille[i] !== famille[depart]) nonAtteintes.push(i);
  // Cases sur une boucle : on enlève sans arrêt les cases qui n'ont qu'un passage (les culs-de-sac).
  // Ce qui reste appartient à une boucle (ou à un chemin entre deux boucles).
  const degre = Array.from({ length: lab.n }, (_, i) => lab.relieesA(i).length);
  const enleve = new Array(lab.n).fill(false);
  const file = [];
  for (let i = 0; i < lab.n; i++) if (degre[i] <= 1) { enleve[i] = true; file.push(i); }
  while (file.length) {
    const c = file.pop();
    for (const v of lab.relieesA(c)) if (!enleve[v] && --degre[v] <= 1) { enleve[v] = true; file.push(v); }
  }
  const casesBoucle = [];
  for (let i = 0; i < lab.n; i++) if (!enleve[i]) casesBoucle.push(i);
  const passagesBoucle = [];
  for (const k of lab.passages) { const [a, b] = k.split('-').map(Number); if (!enleve[a] && !enleve[b]) passagesBoucle.push([a, b]); }
  const passages = lab.nbPassages;
  return {
    cases: lab.n, passages, cible: lab.n - 1,
    nbFamilles: nombre, famille,
    relie: nombre === 1, nonAtteintes,
    boucle: casesBoucle.length > 0, casesBoucle, passagesBoucle,
    // nombre de boucles « indépendantes » = passages − cases + familles
    nbBoucles: passages - lab.n + nombre,
    parfait: nombre === 1 && casesBoucle.length === 0,
  };
}

/** Le chemin (liste de cases) de a vers b en passant par les passages, ou null */
export function chemin(lab, a, b) {
  const venu = new Array(lab.n).fill(-1);
  venu[a] = a;
  const file = [a];
  while (file.length) {
    const c = file.shift();
    if (c === b) break;
    for (const v of lab.relieesA(c)) if (venu[v] < 0) { venu[v] = c; file.push(v); }
  }
  if (venu[b] < 0) return null;
  const ch = [b];
  while (ch[0] !== a) ch.unshift(venu[ch[0]]);
  return ch;
}

// ---------------------------------------------------------------------------
// Le vocabulaire des actions (commun à toutes les méthodes et à l'atelier à blocs)
// ---------------------------------------------------------------------------
//  { type: 'casser', a, b }      casser le mur entre a et b
//  { type: 'fermer', a, b }      remettre le mur entre a et b
//  { type: 'aller', c }          la case courante devient c
//  { type: 'marquer', c }        marquer c « visitée »
//  { type: 'colorier', c, couleur }   colorier c (couleur = numéro de famille)
//  { type: 'numeroter', c, n }   écrire le numéro n dans c
//  { type: 'empiler', c }        poser c en haut de la pile
//  { type: 'depiler' }           enlever la case du haut de la pile
//  { type: 'ajouter', c }        ajouter c à la liste
//  { type: 'retirer', c }        retirer c de la liste
//  { type: 'vider' }             vider la liste
//  { type: 'fin' }               le labyrinthe est fini
//  { type: 'de', de, valeur, faces }  un lancer de dé (ne change rien au plateau)
// Une méthode peut ajouter ses propres gestes (ex. « avancer » = casser + aller + marquer + empiler).

/** Applique une action du vocabulaire commun. Renvoie true si elle était connue. */
export function appliquerBase(p, a) {
  switch (a.type) {
    case 'casser': p.lab.casser(a.a, a.b); return true;
    case 'fermer': p.lab.fermer(a.a, a.b); return true;
    case 'aller': p.courante = a.c; return true;
    case 'marquer': p.visitees.add(a.c); return true;
    case 'demarquer': p.visitees.delete(a.c); return true;
    case 'colorier': p.couleurs[a.c] = a.couleur; return true;
    case 'numeroter': p.numeros[a.c] = a.n; return true;
    case 'empiler': p.pile.push(a.c); return true;
    case 'depiler': p.pile.pop(); return true;
    case 'ajouter': p.liste.push(a.c); return true;
    case 'retirer': { const k = p.liste.indexOf(a.c); if (k >= 0) p.liste.splice(k, 1); return true; }
    case 'vider': p.liste = []; return true;
    case 'fin': p.fini = true; p.courante = null; return true;
    case 'de': return true;
    default: return false;
  }
}

/** Décrit une action en français (pour les messages) */
export function decrireBase(lab, a) {
  const n = (c) => `<b>${nomCase(lab, c)}</b>`;
  const dir = (x, y) => { const d = lab.direction(x, y); return d ? ` (vers le ${d})` : ''; };
  switch (a.type) {
    case 'casser': return `casser le mur entre ${n(a.a)} et ${n(a.b)}${dir(a.a, a.b)}`;
    case 'fermer': return `remettre le mur entre ${n(a.a)} et ${n(a.b)}`;
    case 'aller': return `aller en ${n(a.c)}`;
    case 'marquer': return `marquer ${n(a.c)}`;
    case 'colorier': return `colorier ${n(a.c)}`;
    case 'numeroter': return `écrire ${a.n} dans ${n(a.c)}`;
    case 'empiler': return `poser ${n(a.c)} sur la pile`;
    case 'depiler': return 'enlever la case du haut de la pile';
    case 'ajouter': return `ajouter ${n(a.c)} à la liste`;
    case 'retirer': return `retirer ${n(a.c)} de la liste`;
    case 'vider': return 'vider la liste';
    case 'fin': return 'dire que c\'est fini';
    case 'de': return 'lancer le dé';
    default: return a.type;
  }
}

/** Deux actions sont-elles la même ? (un mur se casse dans les deux sens) */
export function memeAction(x, y) {
  if (!x || !y || x.type !== y.type) return false;
  if ('a' in x || 'a' in y) {
    if (!((x.a === y.a && x.b === y.b) || (x.a === y.b && x.b === y.a))) return false;
  }
  for (const k of ['c', 'n', 'couleur']) if ((k in x || k in y) && x[k] !== y[k]) return false;
  return true;
}
