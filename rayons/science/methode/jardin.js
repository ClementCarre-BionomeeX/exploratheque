// SPDX-License-Identifier: LGPL-3.0-or-later
// La simulation des plantes du livre « Une expérience honnête » (module pur, utilisé aussi par les tests).
//
// Chaque pot a une plante. En 4 semaines, elle grandit de :
//   BASE + SOLEIL (si le pot est sur l'étagère près de la fenêtre) + GRANDE (si la plante était déjà grande)
//   + effet de l'engrais (si elle en reçoit) + EAU (si on lui donne aussi plus d'eau) + un peu de hasard (BRUIT).
// Celui qui mesure et qui SAIT quelles plantes ont l'engrais arrondit sans le vouloir un peu vers le haut pour elles (MESUREUR).
// Ces nombres sont inventés pour la simulation (ce ne sont pas des mesures de vraies plantes).
import { hasardGraine } from '../../../commun/outils.js';

export const EFFETS = { base: 6, soleil: 3, grande: 2, eau: 1.5, bruit: 1.5, mesureur: 1 };
export const ENGRAIS = {
  superpousse: { nom: 'SuperPousse', effet: 0, pub: '« SuperPousse : vos plantes poussent deux fois plus vite ! »' },
  mystere: { nom: 'l\'engrais mystère', effet: 4, pub: '« Un engrais tout simple, sans publicité. »' },
};
export const NOMBRES = [2, 6, 12, 24];
export const ASSEZ = 12; // en dessous, trop peu de plantes pour conclure
export const REPARTITIONS = {
  hasard: 'au hasard (on tire au sort)',
  fenetre: 'celles près de la fenêtre',
  grandes: 'les plus grandes',
  moi: 'je choisis moi-même',
};
export const REGLAGES_HONNETES = { temoin: true, n: 24, repartition: 'hasard', eauEnPlus: false, aveugle: true };

/** Nombre au hasard « en cloche » (la plupart près de 0, quelques-uns plus loin) */
function cloche(rnd) {
  const u = Math.max(rnd(), 1e-12), v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Les pots : la moitié sur l'étagère près de la fenêtre (en haut), la moitié loin (en bas). Taille de départ au hasard. */
export function pots(n, graine) {
  const rnd = hasardGraine(graine);
  return Array.from({ length: n }, (_, i) => {
    const grande = rnd() < 0.5;
    return { i, fenetre: i < n / 2, grande, taille0: grande ? 9 + Math.round(rnd() * 3) : 4 + Math.round(rnd() * 3), rangee: i < n / 2 ? 0 : 1, place: i % (n / 2) };
  });
}

/** Quels pots reçoivent l'engrais */
export function choisirTraites(liste, reglages, rnd, choixMoi = []) {
  const n = liste.length;
  if (!reglages.temoin) return new Set(liste.map((p) => p.i));
  if (reglages.repartition === 'fenetre') return new Set(liste.filter((p) => p.fenetre).map((p) => p.i));
  if (reglages.repartition === 'grandes') return new Set([...liste].sort((a, b) => b.taille0 - a.taille0 || a.i - b.i).slice(0, n / 2).map((p) => p.i));
  if (reglages.repartition === 'moi') return new Set(choixMoi.filter((i) => i < n));
  // au hasard : on mélange les numéros et on prend la première moitié
  const ordre = liste.map((p) => p.i);
  for (let k = ordre.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [ordre[k], ordre[j]] = [ordre[j], ordre[k]]; }
  return new Set(ordre.slice(0, n / 2));
}

const moyenne = (t) => (t.length ? t.reduce((a, b) => a + b, 0) / t.length : null);
const demi = (x) => Math.round(x * 2) / 2; // la règle est graduée tous les demi-centimètres

/** Une expérience complète. effet : l'effet réel de l'engrais (en cm). */
export function experience(reglages, graine, { effet = 0, choixMoi = [] } = {}) {
  const liste = pots(reglages.n, graine);
  const rnd = hasardGraine(graine * 7919 + 13);
  const traites = choisirTraites(liste, reglages, rnd, choixMoi);
  for (const p of liste) {
    p.traite = traites.has(p.i);
    p.vraie = EFFETS.base + (p.fenetre ? EFFETS.soleil : 0) + (p.grande ? EFFETS.grande : 0)
      + (p.traite ? effet : 0) + (p.traite && reglages.eauEnPlus ? EFFETS.eau : 0) + EFFETS.bruit * cloche(rnd);
    p.vraie = Math.max(0.5, p.vraie);
    // sans aveugle, le mesureur « voit » un peu plus de croissance chez les plantes qui ont l'engrais
    p.mesure = Math.max(0.5, demi(p.vraie + (!reglages.aveugle && p.traite ? EFFETS.mesureur : 0)));
  }
  const avec = liste.filter((p) => p.traite).map((p) => p.mesure);
  const sans = liste.filter((p) => !p.traite).map((p) => p.mesure);
  const moyAvec = moyenne(avec), moySans = moyenne(sans);
  return { pots: liste, moyAvec, moySans, ecart: moyAvec !== null && moySans !== null ? moyAvec - moySans : null };
}

/** Refaire la même expérience « fois » fois (graines différentes) : la liste des écarts (avec − sans) */
export function repeter(reglages, fois, graine, opts = {}) {
  const ecarts = [];
  for (let k = 0; k < fois; k++) ecarts.push(experience(reglages, graine * 1000 + k + 1, opts).ecart);
  return ecarts;
}

/** Ce que le hasard seul fait : écarts d'une expérience honnête (même nombre de plantes) avec un engrais qui ne fait rien.
 *  On renvoie la limite qui contient 95 écarts sur 100 (de chaque côté de 0). */
export function tremblement(n, fois = 400, graine = 4242) {
  const e = repeter({ ...REGLAGES_HONNETES, n }, fois, graine, { effet: 0 }).map(Math.abs).sort((a, b) => a - b);
  return e[Math.floor(0.95 * (e.length - 1))];
}

/** Les défauts d'une expérience, du plus grave au moins grave */
export function defauts(r) {
  const d = [];
  if (!r.temoin) d.push({ cle: 'temoin', texte: 'Pas de <b>témoin</b> : toutes les plantes ont l\'engrais. Elles ont grandi… mais auraient-elles grandi autant sans ? Impossible à savoir : il n\'y a rien à comparer.' });
  else {
    if (r.repartition === 'fenetre') d.push({ cle: 'hasard', texte: 'Les plantes avec engrais sont toutes <b>près de la fenêtre</b> : elles ont plus de soleil. Si elles grandissent plus, est-ce l\'engrais ou le soleil ? On ne peut pas savoir.' });
    if (r.repartition === 'grandes') d.push({ cle: 'hasard', texte: 'L\'engrais va aux <b>plus grandes</b> plantes, qui poussent déjà plus vite. Le groupe engrais part avec de l\'avance.' });
    if (r.repartition === 'moi') d.push({ cle: 'hasard', texte: 'Tu as <b>choisi toi-même</b> : sans le vouloir, on choisit souvent les plus belles, ou celles qui sont du bon côté. Seul le hasard ne triche pas.' });
    if (r.eauEnPlus) d.push({ cle: 'une', texte: 'Les plantes avec engrais ont aussi <b>plus d\'eau</b> : deux choses changent en même temps. Si elles poussent plus, est-ce l\'engrais ou l\'eau ?' });
  }
  if (!r.aveugle) d.push({ cle: 'aveugle', texte: 'Celui qui mesure <b>sait</b> quelles plantes ont l\'engrais. Sans le vouloir, il peut lire la règle un peu plus haut pour elles (page « En aveugle » : l\'histoire du cheval Hans).' });
  if (r.n < ASSEZ) d.push({ cle: 'nombre', texte: `Seulement <b>${r.n} plantes</b> : avec si peu, le hasard (une plante un peu plus forte) peut tout changer.` });
  return d;
}

/** Que peut-on conclure d'un écart, pour une expérience honnête ? 'oui' (trop grand pour le hasard), 'rien' (dans le tremblement) */
export function conclusion(ecart, n, limite = tremblement(n)) {
  return Math.abs(ecart) > limite ? (ecart > 0 ? 'oui' : 'moins') : 'rien';
}
