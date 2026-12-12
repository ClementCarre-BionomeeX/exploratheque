// SPDX-License-Identifier: LGPL-3.0-or-later
// Les données inventées du livre « Ensemble ne veut pas dire "à cause de" » (module pur, utilisé aussi par les tests).
// Toutes ces données sont SIMULÉES (fabriquées avec du hasard), et le livre le dit : ce ne sont pas des mesures d'une vraie ville.
import { hasardGraine } from '../../../commun/outils.js';

function cloche(rnd) {
  const u = Math.max(rnd(), 1e-12), v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const moy = (t) => t.reduce((a, b) => a + b, 0) / t.length;

export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const moisDeSemaine = (w) => MOIS[Math.min(11, Math.floor((w * 12) / 52))];

/** Force du lien (coefficient de corrélation de Pearson) : 1 = les points font une ligne qui monte, 0 = aucun lien, -1 = une ligne qui descend */
export function lien(xs, ys) {
  const mx = moy(xs), my = moy(ys);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < xs.length; i++) { const a = xs[i] - mx, b = ys[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

// ---------- 1. La ville : une année, semaine par semaine ----------
export const VILLE = { semaines: 52, tMoy: 13, tAmpl: 9, tBruit: 2, glacesParDegre: 45, glacesDepuis: 6, glacesBruit: 60, soleilParDegre: 1.6, soleilDepuis: 12, soleilBruit: 2.5 };
/** Chaque semaine : température moyenne (°C), glaces vendues, coups de soleil (personnes venues à la pharmacie pour un coup de soleil).
 *  Les glaces et les coups de soleil dépendent de la température… et PAS l'un de l'autre. */
export function ville(graine = 10, { glacierFerme = [] } = {}) {
  const rnd = hasardGraine(graine);
  const V = VILLE;
  const ferme = new Set(glacierFerme);
  return Array.from({ length: V.semaines }, (_, w) => {
    const temp = Math.max(0, Math.round((V.tMoy - V.tAmpl * Math.cos((2 * Math.PI * (w - 3)) / V.semaines) + V.tBruit * cloche(rnd)) * 10) / 10);
    const glaces = Math.max(0, Math.round(V.glacesParDegre * (temp - V.glacesDepuis) + V.glacesBruit * cloche(rnd)));
    const soleil = Math.max(0, Math.round(V.soleilParDegre * (temp - V.soleilDepuis) + V.soleilBruit * cloche(rnd)));
    return { w, mois: moisDeSemaine(w), temp, glaces: ferme.has(w) ? 0 : glaces, soleil, ferme: ferme.has(w) };
  });
}
export const CHAUD = 18; // une semaine « chaude » : au moins 18 °C
export const TRANCHE = [18, 22]; // « à température égale » : seulement les semaines entre 18 et 22 °C

/** L'expérience : fermer le marchand de glaces la moitié des semaines chaudes, tirées au sort */
export function fermerGlacier(graine = 10, tirage = 13) {
  const base = ville(graine);
  const chaudes = base.filter((s) => s.temp >= CHAUD).map((s) => s.w);
  const rnd = hasardGraine(tirage);
  const ordre = chaudes.slice();
  for (let k = ordre.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [ordre[k], ordre[j]] = [ordre[j], ordre[k]]; }
  const fermees = ordre.slice(0, Math.floor(ordre.length / 2));
  const semaines = ville(graine, { glacierFerme: fermees });
  const f = semaines.filter((s) => s.ferme), o = semaines.filter((s) => !s.ferme && s.temp >= CHAUD);
  return { semaines, fermees, nbChaudes: chaudes.length, soleilFerme: moy(f.map((s) => s.soleil)), soleilOuvert: moy(o.map((s) => s.soleil)), tempFerme: moy(f.map((s) => s.temp)), tempOuvert: moy(o.map((s) => s.temp)) };
}

// ---------- 2. Les enfants : pointure et lecture ----------
export const ENFANTS = { ages: [6, 7, 8, 9, 10, 11], parAge: 10, pied0: 17, piedParAn: 1, piedBruit: 0.8, lecture0: 35, lectureParAn: 17, lectureBruit: 12 };
export const CARTABLES = ['rouge', 'bleu', 'vert'];
/** 60 enfants : longueur du pied (cm), mots lus en une minute, âge, mois de naissance, couleur du cartable.
 *  Le pied et la lecture dépendent de l'âge, et PAS l'un de l'autre. */
export function enfants(graine = 8) {
  const rnd = hasardGraine(graine);
  const E = ENFANTS;
  const liste = [];
  for (const age of E.ages) for (let k = 0; k < E.parAge; k++) {
    liste.push({
      i: liste.length, age,
      pied: Math.round((E.pied0 + E.piedParAn * (age - 6) + E.piedBruit * cloche(rnd)) * 10) / 10,
      lecture: Math.max(5, Math.round(E.lecture0 + E.lectureParAn * (age - 6) + E.lectureBruit * cloche(rnd))),
      mois: 1 + Math.floor(rnd() * 12),
      cartable: CARTABLES[Math.floor(rnd() * 3)],
    });
  }
  return liste;
}

// ---------- 3. Le pur hasard : des courbes qui se ressemblent ----------
export const ANNEES = 10;
export const NOMS_COURBES = ['chaussettes perdues dans la machine à laver', 'escargots vus dans le jardin', 'parapluies oubliés dans le bus', 'bonbons au citron vendus à la boulangerie', 'nuages en forme de lapin', 'cerfs-volants dans le parc', 'flaques sur le chemin de l\'école', 'crayons rouges cassés', 'pigeons sur la place', 'pommes tombées de l\'arbre'];
/** n courbes de 10 années, fabriquées au hasard (chaque année, on monte ou on descend d'un peu, au hasard) */
export function courbes(n, graine = 1) {
  const rnd = hasardGraine(graine);
  return Array.from({ length: n }, (_, k) => {
    let v = 40 + 20 * rnd();
    const valeurs = [];
    for (let a = 0; a < ANNEES; a++) { valeurs.push(Math.round(v * 10) / 10); v = Math.max(3, v + 6 * cloche(rnd)); }
    return { k, nom: NOMS_COURBES[k % NOMS_COURBES.length], numero: k + 1, valeurs };
  });
}
/** Combien d'années les deux courbes vont dans le même sens (montent toutes les deux, ou descendent toutes les deux) */
export function memeSens(a, b) {
  let n = 0;
  for (let i = 1; i < a.length; i++) if (Math.sign(a[i] - a[i - 1]) === Math.sign(b[i] - b[i - 1]) && a[i] !== a[i - 1]) n++;
  return n;
}
/** La paire qui se ressemble le plus (le plus d'années dans le même sens ; à égalité, la plus forte force du lien) */
export function meilleurePaire(liste) {
  let best = null;
  for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) {
    const s = memeSens(liste[i].valeurs, liste[j].valeurs);
    const r = lien(liste[i].valeurs, liste[j].valeurs);
    if (!best || s > best.s || (s === best.s && r > best.r)) best = { a: liste[i], b: liste[j], s, r };
  }
  return best;
}
export const paires = (n) => (n * (n - 1)) / 2;
/** Chance qu'UNE paire de courbes au hasard aille dans le même sens toutes les années : 1 sur 2 × 2 × … (une fois par changement d'année) */
export const UNE_SUR = 2 ** (ANNEES - 1);
