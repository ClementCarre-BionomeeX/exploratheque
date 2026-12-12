// SPDX-License-Identifier: LGPL-3.0-or-later
// Les chercheurs de sortie : chaque méthode cherche le chemin de « depart » à « sortie » dans un labyrinthe.
// Aucun dessin ici (utilisable dans node pour les tests).
//
// Chaque chercheur renvoie :
//   { id, trouve, chemin: [cases], explorees: nombre de cases regardées, pas: pas du pion (marcheurs) ou null,
//     images: [ image… ] (si film !== false) }
// Une image (ce que montre le film) :
//   { courante, vus: [cases déjà visitées / sorties de la liste], pile, liste, dist: {c: n}, scores: {c: {g, h}},
//     marques: {'a-b': n}, bouchees: [cases], cote: {c: 0|1} (deux ondes), chemin, texte }
//
// Deux familles :
//   « souris » : elle ne voit que les murs autour d'elle (main sur le mur, Pledge, Trémaux, en profondeur) ;
//   « carte »  : il faut voir tout le labyrinthe d'en haut (culs-de-sac, onde, deux ondes, A*, glouton).

import { DIRECTIONS, Labyrinthe, nomCase } from '../boite/modele.js';

const ORDRE = DIRECTIONS.map((d) => d.nom); // nord, est, sud, ouest : dans le sens des aiguilles d'une montre
const cle = Labyrinthe.cle;

/** Distance « en pas de rue » (en carreaux), sans tenir compte des murs */
export const carreaux = (lab, a, b) => Math.abs(lab.x(a) - lab.x(b)) + Math.abs(lab.y(a) - lab.y(b));

/** Enlève les allers-retours d'une promenade : il reste le chemin sans boucle */
export function effacerBoucles(trace) {
  const r = []; const ou = new Map();
  for (const c of trace) {
    if (ou.has(c)) { const k = ou.get(c); for (const x of r.splice(k + 1)) ou.delete(x); } else { ou.set(c, r.length); r.push(c); }
  }
  return r;
}

/** Le plus court chemin de a à b en n'utilisant que les passages acceptés par « permis(x, y) » */
export function cheminPar(lab, a, b, permis = () => true) {
  const venu = new Map([[a, a]]); const file = [a];
  while (file.length) {
    const c = file.shift();
    if (c === b) break;
    for (const v of lab.relieesA(c)) if (!venu.has(v) && permis(c, v)) { venu.set(v, c); file.push(v); }
  }
  if (!venu.has(b)) return null;
  const ch = [b];
  while (ch[0] !== a) ch.unshift(venu.get(ch[0]));
  return ch;
}

const TOURS = { 1: 'je tourne à <b>droite</b>', 0: 'je vais <b>tout droit</b>', 3: 'je tourne à <b>gauche</b>', 2: 'cul-de-sac : je fais <b>demi-tour</b>' };

function enregistreur(film) {
  const images = [];
  return { images, photo: film === false ? () => {} : (im) => images.push(im) };
}

// ---------------------------------------------------------------------------
// La main sur le mur
// ---------------------------------------------------------------------------

/**
 * Main droite sur le mur : à chaque case, essayer à droite, sinon tout droit, sinon à gauche, sinon demi-tour.
 * S'arrête sur la sortie, ou quand on revient dans la même case en regardant du même côté (on tourne en rond).
 */
export function mainDroite(lab, depart, sortie, { film = true, regard = 'sud', max = 100000 } = {}) {
  const { images, photo } = enregistreur(film);
  let c = depart; let r = ORDRE.indexOf(regard);
  const trace = [c]; const vus = new Set([c]); const etats = new Set();
  const im = (texte, plus = {}) => photo({ courante: c, regard: ORDRE[r], vus: [...vus], pile: trace.slice(), pas: trace.length - 1, texte, ...plus });
  im(`Je pars de <b>${nomCase(lab, c)}</b>, la main droite posée sur le mur.`);
  let trouve = false; let boucle = false;
  for (let k = 0; k < max; k++) {
    if (c === sortie) { trouve = true; break; }
    const e = `${c}:${r}`;
    if (etats.has(e)) {
      // ce pas a déjà été fait, en regardant pareil : on enlève le dernier pas (déjà compté) et on s'arrête
      boucle = true; trace.pop(); images.pop(); c = trace[trace.length - 1]; break;
    }
    etats.add(e);
    let tour = null;
    for (const t of [1, 0, 3, 2]) {
      const d = (r + t) % 4; const v = lab.voisin(c, ORDRE[d]);
      if (v !== null && lab.ouvert(c, v)) { c = v; r = d; tour = t; break; }
    }
    if (tour === null) break; // case fermée de partout
    trace.push(c); vus.add(c);
    im(`${TOURS[tour][0].toUpperCase()}${TOURS[tour].slice(1)} : me voici en <b>${nomCase(lab, c)}</b>.`);
  }
  const chemin = trouve ? effacerBoucles(trace) : null;
  if (trouve) im(`🧀 Trouvé en <b>${trace.length - 1} pas</b> ! Sans les allers-retours, le chemin fait ${chemin.length - 1} pas.`, { chemin });
  else im(`Me revoici en <b>${nomCase(lab, c)}</b>, et le prochain pas sera exactement le même que la première fois : je vais refaire le même tour, pour toujours.${sortie === null ? '' : ' Raté !'}`);
  return { id: 'main-droite', trouve, boucle, chemin, explorees: vus.size, pas: trace.length - 1, trace, images, vus };
}

// ---------------------------------------------------------------------------
// Le Pledge : un cap + un compteur de virages
// ---------------------------------------------------------------------------

/**
 * Pledge : on marche tout droit vers le « cap ». Au premier mur, on tourne à gauche et on suit le mur de la main droite
 * en comptant les virages (+1 à droite, −1 à gauche, −2 pour un demi-tour). Quand le compteur revient à 0 (on regarde
 * de nouveau vers le cap), on lâche le mur et on repart tout droit.
 * naif: true → on lâche le mur dès qu'on regarde vers le cap, sans compteur (la version qui peut tourner en rond).
 */
export function pledge(lab, depart, sortie, { film = true, cap = 'est', naif = false, max = null } = {}) {
  const { images, photo } = enregistreur(film);
  const P = ORDRE.indexOf(cap);
  let c = depart; let r = P; let compteur = 0; let mode = 'droit';
  const trace = [c]; const vus = new Set([c]); const etats = new Set();
  const versCap = cap === 'est' || cap === 'ouest' ? `vers l'${cap}` : `vers le ${cap}`;
  const im = (texte, plus = {}) => photo({ courante: c, regard: ORDRE[r], vus: [...vus], pile: trace.slice(), pas: trace.length - 1, compteur, mode, texte, ...plus });
  im(`Mon cap : <b>${versCap}</b>. Compteur de virages : <b>0</b>. Je marche tout droit ${versCap}.`);
  const limite = max || 40 * lab.n + 100;
  let trouve = false; let boucle = false;
  const signe = (n) => (n > 0 ? `+${n}` : `${n}`.replace('-', '−'));
  for (let k = 0; k < limite; k++) {
    if (c === sortie) { trouve = true; break; }
    const e = `${c}:${r}:${compteur}:${mode}`;
    if (etats.has(e)) { boucle = true; break; }
    etats.add(e);
    if (mode === 'droit') {
      const v = lab.voisin(c, ORDRE[r]);
      if (v !== null && lab.ouvert(c, v)) {
        c = v; trace.push(c); vus.add(c);
        im(`Tout droit ${versCap} : <b>${nomCase(lab, c)}</b>.`);
      } else {
        r = (r + 3) % 4; compteur = -1; mode = 'mur';
        im(`Un mur devant moi ! Je tourne à <b>gauche</b> et je pose la main droite sur le mur. Compteur : <b>−1</b>.`);
      }
      continue;
    }
    let fait = null;
    for (const t of [1, 0, 3, 2]) {
      const d = (r + t) % 4; const v = lab.voisin(c, ORDRE[d]);
      if (v !== null && lab.ouvert(c, v)) { c = v; r = d; fait = t; break; }
    }
    if (fait === null) break;
    const delta = { 1: 1, 0: 0, 3: -1, 2: -2 }[fait];
    compteur += delta;
    trace.push(c); vus.add(c);
    const lache = naif ? r === P : compteur === 0;
    let t = `Main droite : ${TOURS[fait]}${delta ? ` (${signe(delta)})` : ''}. <b>${nomCase(lab, c)}</b>, compteur : <b>${signe(compteur)}</b>.`;
    if (lache) {
      mode = 'droit';
      if (naif) compteur = 0;
      t += naif ? ` Je regarde ${versCap} : je lâche le mur !` : ` Le compteur est revenu à <b>0</b> : je regarde ${versCap}, je lâche le mur !`;
    }
    im(t);
  }
  const chemin = trouve ? effacerBoucles(trace) : null;
  if (trouve) im(`🧀 Sorti en <b>${trace.length - 1} pas</b> !`, { chemin });
  else im(boucle ? 'Je repasse exactement comme avant (même case, même regard, même compteur) : je tourne en rond pour toujours. Raté !' : 'Trop long, j\'abandonne.');
  return { id: naif ? 'pledge-naif' : 'pledge', trouve, boucle, chemin, explorees: vus.size, pas: trace.length - 1, trace, images, vus };
}

// ---------------------------------------------------------------------------
// Trémaux : des traits de craie sur les couloirs
// ---------------------------------------------------------------------------

/** L'état de départ d'une partie de Trémaux */
export function tremauxDepart(depart) {
  return { c: depart, venu: null, marques: {}, vues: [depart], dejaVue: false, pas: 0, regle: 'depart' };
}

/**
 * Les règles de Trémaux : où a-t-on le droit d'aller depuis l'état e ?
 * Renvoie { permis: [cases], regle, texte }.
 */
export function tremauxPermis(lab, e) {
  const m = (v) => e.marques[cle(e.c, v)] || 0;
  const voisins = lab.relieesA(e.c);
  const n = (c) => `<b>${nomCase(lab, c)}</b>`;
  if (e.venu !== null && e.dejaVue && m(e.venu) === 1 && voisins.length > 1) {
    return { permis: [e.venu], regle: 'retour', texte: `${n(e.c)} est une case <b>déjà vue</b>, et je suis arrivé par un couloir <b>neuf</b> : je fais demi-tour (règle 2).` };
  }
  const zero = voisins.filter((v) => m(v) === 0);
  if (zero.length) return { permis: zero, regle: 'neuf', texte: `Il y a ${zero.length > 1 ? `${zero.length} couloirs` : 'un couloir'} sans trait : j'en prends un (règle 1).` };
  const un = voisins.filter((v) => m(v) === 1);
  if (un.length) {
    return { permis: un, regle: 'un-trait', texte: voisins.length === 1 ? `Cul-de-sac : je reviens sur mes pas (règle 3).` : `Plus de couloir sans trait : je reprends le couloir à <b>un</b> trait (règle 3). Jamais celui à deux traits.` };
  }
  return { permis: [], regle: 'bloque', texte: 'Tous les couloirs ont deux traits : il n\'y a pas de sortie.' };
}

/** Avance d'une case (sans vérifier) : un trait de craie de plus sur le couloir */
export function tremauxAller(e, v) {
  const k = cle(e.c, v);
  const marques = { ...e.marques, [k]: (e.marques[k] || 0) + 1 };
  const dejaVue = e.vues.includes(v);
  return { c: v, venu: e.c, marques, vues: dejaVue ? e.vues : [...e.vues, v], dejaVue, pas: e.pas + 1 };
}

/** Les couloirs à un seul trait relient le départ à la case courante : c'est le chemin */
export function tremauxChemin(lab, e, depart) {
  return cheminPar(lab, depart, e.c, (a, b) => e.marques[cle(a, b)] === 1);
}

/** Choix du film : parmi les couloirs permis, d'abord à droite, puis tout droit, puis à gauche (comme la main droite) */
function choixDroite(lab, e, permis, regard) {
  const r = ORDRE.indexOf(regard);
  for (const t of [1, 0, 3, 2]) { const v = lab.voisin(e.c, ORDRE[(r + t) % 4]); if (v !== null && permis.includes(v)) return v; }
  return permis[0];
}

export function tremaux(lab, depart, sortie, { film = true, regard = 'sud', max = 100000 } = {}) {
  const { images, photo } = enregistreur(film);
  let e = tremauxDepart(depart); let reg = regard;
  const trace = [depart];
  const im = (texte, plus = {}) => photo({ courante: e.c, vus: e.vues.slice(), marques: { ...e.marques }, pile: trace.slice(), pas: e.pas, texte, ...plus });
  im(`Je pars de <b>${nomCase(lab, depart)}</b> avec ma craie. Chaque fois que je passe dans un couloir, j'y trace un trait.`);
  let trouve = false;
  for (let k = 0; k < max; k++) {
    if (e.c === sortie) { trouve = true; break; }
    const p = tremauxPermis(lab, e);
    if (!p.permis.length) break;
    const v = choixDroite(lab, e, p.permis, reg);
    reg = lab.direction(e.c, v);
    e = tremauxAller(e, v); trace.push(v);
    im(`${p.texte} → <b>${nomCase(lab, v)}</b>.`);
  }
  const chemin = trouve ? tremauxChemin(lab, e, depart) : null;
  if (trouve) im(`🧀 Trouvé en <b>${e.pas} pas</b> ! Les couloirs à <b>un seul trait</b> forment le chemin du retour : ${chemin.length - 1} pas.`, { chemin });
  else im('Tous les couloirs ont deux traits : pas de sortie.');
  return { id: 'tremaux', trouve, chemin, explorees: e.vues.length, pas: e.pas, trace, images, etat: e };
}

// ---------------------------------------------------------------------------
// Boucher les culs-de-sac
// ---------------------------------------------------------------------------

/** Les culs-de-sac du moment : une seule sortie pas bouchée, et ni le départ ni la sortie */
export function culsDeSacOuverts(lab, bouchees, depart, sortie) {
  const r = [];
  for (let c = 0; c < lab.n; c++) {
    if (c === depart || c === sortie || bouchees.has(c)) continue;
    if (lab.relieesA(c).filter((v) => !bouchees.has(v)).length <= 1) r.push(c);
  }
  return r;
}

/** ensemble: true → tous les culs-de-sac du moment d'un seul coup, à chaque tour */
export function boucher(lab, depart, sortie, { film = true, ensemble = false } = {}) {
  const { images, photo } = enregistreur(film);
  const bouchees = new Set(); let tours = 0;
  const im = (texte, plus = {}) => photo({ courante: null, bouchees: [...bouchees], texte, ...plus });
  const premiers = culsDeSacOuverts(lab, bouchees, depart, sortie);
  im(`Je regarde tout le labyrinthe d'en haut. Il y a <b>${premiers.length} culs-de-sac</b> (en orange).`, { orange: premiers });
  for (;;) {
    const cs = culsDeSacOuverts(lab, bouchees, depart, sortie);
    if (!cs.length) break;
    tours++;
    if (ensemble) {
      for (const c of cs) bouchees.add(c);
      const suivants = culsDeSacOuverts(lab, bouchees, depart, sortie);
      im(`Tour ${tours} : je bouche les <b>${cs.length}</b> culs-de-sac d'un seul coup. ${suivants.length ? `De nouveaux culs-de-sac apparaissent : ${suivants.length}.` : 'Il n\'en reste plus.'}`, { orange: suivants, nouvelles: cs });
    } else {
      const c = cs[0]; bouchees.add(c);
      const suivants = culsDeSacOuverts(lab, bouchees, depart, sortie);
      im(`<b>${nomCase(lab, c)}</b> n'a qu'une sortie : cul-de-sac, je le bouche. ${suivants.length ? `Encore ${suivants.length} cul${suivants.length > 1 ? 's' : ''}-de-sac.` : 'Plus aucun cul-de-sac !'}`, { orange: suivants, nouvelles: [c] });
    }
  }
  const chemin = cheminPar(lab, depart, sortie, (a, b) => !bouchees.has(a) && !bouchees.has(b));
  const reste = lab.n - bouchees.size;
  const unSeul = chemin && reste === chemin.length;
  im(unSeul ? `Il ne reste que <b>${reste} cases</b> : c'est exactement le chemin, ${chemin.length - 1} pas !` : `Plus de cul-de-sac, mais il reste <b>${reste} cases</b> : des boucles, pas un seul couloir.`, { chemin: unSeul ? chemin : null });
  return { id: ensemble ? 'culs-de-sac-ensemble' : 'culs-de-sac', trouve: !!unSeul, unSeul, chemin: unSeul ? chemin : null, explorees: lab.n, pas: null, tours, bouchees: bouchees.size, images };
}

// ---------------------------------------------------------------------------
// En profondeur (le fil) et en largeur (l'onde)
// ---------------------------------------------------------------------------

/** En profondeur : avancer vers un voisin pas encore visité (nord, est, sud, ouest), reculer le long du fil sinon */
export function profondeur(lab, depart, sortie, { film = true } = {}) {
  const { images, photo } = enregistreur(film);
  const pile = [depart]; const vus = new Set([depart]); let pas = 0;
  const im = (texte, plus = {}) => photo({ courante: pile[pile.length - 1] ?? null, vus: [...vus], pile: pile.slice(), pas, texte, ...plus });
  im(`Je pars de <b>${nomCase(lab, depart)}</b> et je déroule mon fil (la pile).`);
  while (pile.length) {
    const c = pile[pile.length - 1];
    if (c === sortie) break;
    const v = lab.relieesA(c).find((x) => !vus.has(x));
    pas++;
    if (v !== undefined) { pile.push(v); vus.add(v); im(`Voisin pas encore visité : <b>${nomCase(lab, v)}</b>. J'y vais et je le pose sur la pile.`); } else {
      pile.pop();
      im(`Plus de voisin libre en <b>${nomCase(lab, c)}</b> : je recule le long du fil${pile.length ? ` jusqu'en <b>${nomCase(lab, pile[pile.length - 1])}</b>` : ''}.`);
    }
  }
  const trouve = pile.length > 0;
  const chemin = trouve ? pile.slice() : null;
  if (trouve) im(`🧀 Trouvé en <b>${pas} pas</b> ! Le fil (la pile) est le chemin : ${chemin.length - 1} pas.`, { chemin });
  return { id: 'profondeur', trouve, chemin, explorees: vus.size, pas, images };
}

/**
 * Une recherche « à la liste » où l'on sort toujours la case de plus petit score :
 *   'onde'    score = pas depuis le départ (g)  → l'onde, en largeur
 *   'etoile'  score = g + estimation (h)        → A*
 *   'glouton' score = estimation seule (h)      → le glouton pressé
 * Égalité : la plus petite estimation, puis la plus ancienne dans la liste.
 * estimation(c) = poids × distance en carreaux jusqu'à la sortie.
 */
export class Recherche {
  constructor(lab, depart, sortie, { mode = 'etoile', poids = 1 } = {}) {
    Object.assign(this, { lab, depart, sortie, mode, poids });
    this.g = new Map([[depart, 0]]); this.venu = new Map([[depart, null]]);
    this.rang = new Map([[depart, 0]]); this.n = 1;
    this.liste = [depart]; this.sorties = []; this.fini = false;
  }
  h(c) { return this.mode === 'onde' ? 0 : this.poids * carreaux(this.lab, c, this.sortie); }
  score(c) { const g = this.g.get(c); const h = this.h(c); return this.mode === 'glouton' ? h : g + h; }
  /** Les cases de la liste qui ont le plus petit score (on peut prendre n'importe laquelle) */
  meilleures() { const m = Math.min(...this.liste.map((c) => this.score(c))); return this.liste.filter((c) => this.score(c) === m); }
  /** La case que prend la méthode (égalité : plus petite estimation, puis la plus ancienne) */
  choix() {
    return this.meilleures().sort((a, b) => this.h(a) - this.h(b) || this.rang.get(a) - this.rang.get(b))[0];
  }
  /** La liste rangée du plus petit score au plus grand */
  rangee() { return this.liste.slice().sort((a, b) => this.score(a) - this.score(b) || this.h(a) - this.h(b) || this.rang.get(a) - this.rang.get(b)); }
  prendre(c) {
    this.liste.splice(this.liste.indexOf(c), 1);
    this.sorties.push(c);
    const ajoutees = [];
    if (c === this.sortie) { this.fini = true; return ajoutees; }
    const fermees = new Set(this.sorties);
    for (const v of this.lab.relieesA(c)) {
      if (fermees.has(v)) continue;
      const ng = this.g.get(c) + 1;
      if (!this.g.has(v)) { this.g.set(v, ng); this.venu.set(v, c); this.rang.set(v, this.n++); this.liste.push(v); ajoutees.push(v); } else if (ng < this.g.get(v) && this.mode !== 'glouton') { this.g.set(v, ng); this.venu.set(v, c); }
    }
    if (!this.liste.length) this.fini = true;
    return ajoutees;
  }
  chemin(c = this.sortie) {
    if (!this.venu.has(c)) return null;
    const ch = [c];
    while (this.venu.get(ch[0]) !== null) ch.unshift(this.venu.get(ch[0]));
    return ch;
  }
  image(texte, plus = {}) {
    const dist = {}; const scores = {};
    for (const [c, g] of this.g) { dist[c] = g; scores[c] = { g, h: this.h(c) }; }
    return { courante: this.sorties[this.sorties.length - 1] ?? null, vus: this.sorties.slice(), liste: this.rangee(), dist, scores, mode: this.mode, texte, ...plus };
  }
}

const NOMS_LISTE = { onde: 'l\'onde', etoile: 'A*', glouton: 'le glouton' };

/** Fait tourner une Recherche jusqu'au bout avec le choix de référence */
export function chercher(lab, depart, sortie, { film = true, mode = 'etoile', poids = 1 } = {}) {
  const { images, photo } = enregistreur(film);
  const R = new Recherche(lab, depart, sortie, { mode, poids });
  const n = (c) => `<b>${nomCase(lab, c)}</b>`;
  const sc = (c) => (mode === 'onde' ? `${R.g.get(c)} pas` : mode === 'glouton' ? `estimation ${R.h(c)}` : `${R.g.get(c)} + ${R.h(c)} = ${R.score(c)}`);
  if (film !== false) photo(R.image(`Je mets le départ ${n(depart)} dans la liste « à visiter ».`, { courante: null }));
  while (!R.fini) {
    const c = R.choix();
    const nouv = R.prendre(c);
    if (film === false) continue;
    let t = mode === 'onde' ? `Je sors la <b>première</b> case de la file : ${n(c)} (${sc(c)}).` : `Plus petit score de la liste : ${n(c)} (${sc(c)}). Je la sors.`;
    if (c === sortie) t += ' C\'est la sortie !';
    else if (nouv.length) t += ` J'ajoute ${nouv.map((v) => `${n(v)} (${sc(v)})`).join(', ')}.`;
    else t += ' Aucun voisin nouveau.';
    photo(R.image(t));
  }
  const chemin = R.chemin();
  if (film !== false) photo(R.image(chemin ? `🧀 Trouvé ! ${NOMS_LISTE[mode][0].toUpperCase()}${NOMS_LISTE[mode].slice(1)} a sorti <b>${R.sorties.length} cases</b> de la liste. Le chemin fait ${chemin.length - 1} pas.` : 'Pas de chemin.', { chemin }));
  return { id: mode === 'onde' ? 'largeur' : mode, trouve: !!chemin, chemin, explorees: R.sorties.length, pas: null, images, recherche: R };
}

export const largeur = (lab, d, s, o = {}) => chercher(lab, d, s, { ...o, mode: 'onde' });
export const etoile = (lab, d, s, o = {}) => chercher(lab, d, s, { ...o, mode: 'etoile' });
export const glouton = (lab, d, s, o = {}) => chercher(lab, d, s, { ...o, mode: 'glouton' });

/**
 * Les deux ondes : une onde part du départ, une autre de la sortie ; chacune avance d'un rang à tour de rôle.
 * Quand elles se touchent, on finit le rang en cours et on garde la meilleure rencontre.
 */
export function deuxOndes(lab, depart, sortie, { film = true } = {}) {
  const { images, photo } = enregistreur(film);
  const g = [new Map([[depart, 0]]), new Map([[sortie, 0]])];
  const venu = [new Map([[depart, null]]), new Map([[sortie, null]])];
  let fronts = [[depart], [sortie]]; const sorties = [[], []];
  const n = (c) => `<b>${nomCase(lab, c)}</b>`;
  const im = (texte, plus = {}) => {
    const cote = {}; const dist = {};
    for (const k of [0, 1]) for (const [c, d] of g[k]) if (!(c in cote)) { cote[c] = k; dist[c] = d; }
    photo({ courante: null, vus: [...sorties[0], ...sorties[1]], liste: [...fronts[0], ...fronts[1]], cote, dist, texte, ...plus });
  };
  im(`Deux ondes : une part de ${n(depart)} (bleue), l'autre de la sortie ${n(sortie)} (rose).`);
  let rencontre = null; let meilleur = Infinity;
  if (depart === sortie) rencontre = depart;
  for (let k = 0; rencontre === null && (fronts[0].length || fronts[1].length); k = 1 - k) {
    if (!fronts[k].length) continue;
    const nouveau = [];
    for (const c of fronts[k]) {
      sorties[k].push(c);
      for (const v of lab.relieesA(c)) {
        if (g[k].has(v)) continue;
        g[k].set(v, g[k].get(c) + 1); venu[k].set(v, c); nouveau.push(v);
        if (g[1 - k].has(v)) { const tot = g[0].get(v) + g[1].get(v); if (tot < meilleur) { meilleur = tot; rencontre = v; } }
      }
    }
    fronts[k] = nouveau;
    im(`L'onde ${k ? 'rose' : 'bleue'} avance d'un rang : ${nouveau.length} case${nouveau.length > 1 ? 's' : ''} nouvelle${nouveau.length > 1 ? 's' : ''}.${rencontre !== null ? ` Elle touche l'autre onde en ${n(rencontre)} !` : ''}`);
  }
  let chemin = null;
  if (rencontre !== null) {
    const a = [rencontre]; while (venu[0].get(a[0]) !== null) a.unshift(venu[0].get(a[0]));
    const b = []; let c = venu[1].get(rencontre); while (c !== null && c !== undefined) { b.push(c); c = venu[1].get(c); }
    chemin = [...a, ...b];
  }
  const explorees = sorties[0].length + sorties[1].length;
  im(chemin ? `🧀 Les ondes se sont rencontrées. On recolle les deux morceaux : un chemin de ${chemin.length - 1} pas. Cases sorties : <b>${explorees}</b>.` : 'Les ondes ne se rencontrent jamais : pas de chemin.', { chemin });
  return { id: 'deux-ondes', trouve: !!chemin, chemin, explorees, pas: null, images, rencontre };
}

// ---------------------------------------------------------------------------
// Le catalogue des chercheurs (pour la course)
// ---------------------------------------------------------------------------

export const CHERCHEURS = [
  { id: 'main-droite', nom: 'Main sur le mur', icone: '✋', vue: 'souris', livre: 'main-sur-le-mur', f: mainDroite },
  { id: 'pledge', nom: 'Pledge', icone: '🧭', vue: 'souris', livre: 'main-sur-le-mur', f: pledge },
  { id: 'tremaux', nom: 'Trémaux', icone: '✏️', vue: 'souris', livre: 'tremaux', f: tremaux },
  { id: 'profondeur', nom: 'En profondeur', icone: '🧵', vue: 'souris', livre: 'profondeur-largeur', f: profondeur },
  { id: 'culs-de-sac', nom: 'Culs-de-sac', icone: '🧱', vue: 'carte', livre: 'culs-de-sac', f: (l, d, s, o) => boucher(l, d, s, { ...o, ensemble: true }) },
  { id: 'largeur', nom: 'L\'onde', icone: '🌊', vue: 'carte', livre: 'profondeur-largeur', f: largeur },
  { id: 'deux-ondes', nom: 'Deux ondes', icone: '🌊🌊', vue: 'carte', livre: 'profondeur-largeur', f: deuxOndes },
  { id: 'etoile', nom: 'A*', icone: '⭐', vue: 'carte', livre: 'a-etoile', f: etoile },
  { id: 'glouton', nom: 'Le glouton', icone: '🏃', vue: 'carte', livre: 'a-etoile', f: glouton },
];

/** Un pas de la main droite depuis c en regardant « regard » : { v, regard, tour, essais: [{ tour, dir, ouvert }] } */
export function pasMainDroite(lab, c, regard) {
  const r = ORDRE.indexOf(regard); const essais = [];
  for (const t of [1, 0, 3, 2]) {
    const d = (r + t) % 4; const v = lab.voisin(c, ORDRE[d]);
    const ouvert = v !== null && lab.ouvert(c, v);
    essais.push({ tour: t, dir: ORDRE[d], ouvert, v });
    if (ouvert) return { v, regard: ORDRE[d], tour: t, essais };
  }
  return { v: null, regard, tour: null, essais };
}

/** Combien de fois chaque couloir est parcouru par une promenade (trace) : { 'a-b': n } */
export function passagesParcourus(trace) {
  const n = {};
  for (let k = 0; k + 1 < trace.length; k++) { const q = cle(trace[k], trace[k + 1]); n[q] = (n[q] || 0) + 1; }
  return n;
}

/** Pour le livre « main sur le mur » : un labyrinthe tressé où la main droite, partie de A1, n'atteint jamais une case du milieu */
export function piegeMainDroite(tresse, colonnes = 7, lignes = 7) {
  for (let g = 1; g < 500; g++) {
    const lab = tresse(colonnes, lignes, g);
    const tour = mainDroite(lab, 0, null, { film: false });
    const centre = (c) => Math.abs(lab.x(c) - (colonnes - 1) / 2) + Math.abs(lab.y(c) - (lignes - 1) / 2);
    const oubliees = [];
    for (let c = 0; c < lab.n; c++) if (!tour.vus.has(c)) oubliees.push(c);
    oubliees.sort((a, b) => centre(a) - centre(b));
    if (oubliees.length >= 3 && centre(oubliees[0]) <= 1) return { graine: g, lab, sortie: oubliees[0], oubliees };
  }
  return null;
}

/** Pour le Pledge : un labyrinthe tressé, départ au milieu, où la main droite tourne en rond, le Pledge sort, et le Pledge sans compteur tourne en rond */
export function piegePledge(tresse, colonnes = 8, lignes = 8, cap = 'est') {
  for (let g = 1; g < 500; g++) {
    const lab = tresse(colonnes, lignes, g);
    const depart = lab.index(Math.floor((colonnes - 1) / 2), Math.floor((lignes - 1) / 2)); const sortie = lab.n - 1;
    const m = mainDroite(lab, depart, sortie, { film: false });
    const p = pledge(lab, depart, sortie, { film: false, cap });
    const nf = pledge(lab, depart, sortie, { film: false, cap, naif: true });
    if (!m.trouve && p.trouve && !nf.trouve && p.pas <= 6 * colonnes * lignes) return { graine: g, lab, depart, sortie, cap };
  }
  return null;
}
