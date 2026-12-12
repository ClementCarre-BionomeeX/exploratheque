// SPDX-License-Identifier: LGPL-3.0-or-later
// Le paquet de 52 cartes et les petits calculs du rayon « cartes ».
// Ce module n'utilise pas la page (pas de DOM) : les tests (tests/cartes-check.mjs) l'importent tels quels.

import { simplifier, pourcent, nombre, echapper } from '../../commun/outils.js';

export const FAMILLES = [
  { id: 'coeur', nom: 'cœur', pluriel: 'cœurs', sym: '♥', rouge: true },
  { id: 'carreau', nom: 'carreau', pluriel: 'carreaux', sym: '♦', rouge: true },
  { id: 'trefle', nom: 'trèfle', pluriel: 'trèfles', sym: '♣', rouge: false },
  { id: 'pique', nom: 'pique', pluriel: 'piques', sym: '♠', rouge: false },
];

const NOMS_VALEURS = { 1: 'as', 11: 'valet', 12: 'dame', 13: 'roi' };
const COURTS = { 1: 'A', 11: 'V', 12: 'D', 13: 'R' };
export const VALEURS = Array.from({ length: 13 }, (_, i) => {
  const v = i + 1;
  return { v, court: COURTS[v] || String(v), nom: NOMS_VALEURS[v] || String(v) };
});

/** Les 52 cartes, rangées famille par famille (une ligne de la grille = une famille). */
export const PAQUET = FAMILLES.flatMap((famille, f) => VALEURS.map(({ v, court, nom }) => ({
  id: `${court}${famille.sym}`,
  v, f, famille, court,
  rouge: famille.rouge,
  figure: v >= 11,
  as: v === 1,
  nom: `${v === 12 ? 'la' : v === 1 ? 'l\'' : 'le'}${v === 1 ? '' : ' '}${nom} de ${famille.nom}`,
})));
export const carteParId = new Map(PAQUET.map((c) => [c.id, c]));

/** Conditions toutes prêtes : un nom lisible et un test sur une carte. */
export const CONDITIONS = {
  coeur: { nom: 'un cœur', court: 'cœur', test: (c) => c.f === 0 },
  carreau: { nom: 'un carreau', court: 'carreau', test: (c) => c.f === 1 },
  trefle: { nom: 'un trèfle', court: 'trèfle', test: (c) => c.f === 2 },
  pique: { nom: 'un pique', court: 'pique', test: (c) => c.f === 3 },
  rouge: { nom: 'une carte rouge', court: 'rouge', test: (c) => c.rouge },
  noire: { nom: 'une carte noire', court: 'noire', test: (c) => !c.rouge },
  figure: { nom: 'une figure', court: 'figure', test: (c) => c.figure },
  as: { nom: 'un as', court: 'as', test: (c) => c.as },
  roi: { nom: 'un roi', court: 'roi', test: (c) => c.v === 13 },
  dame: { nom: 'une dame', court: 'dame', test: (c) => c.v === 12 },
  pair: { nom: 'un nombre pair (2, 4, 6, 8, 10)', court: 'nombre pair', test: (c) => c.v >= 2 && c.v <= 10 && c.v % 2 === 0 },
  petite: { nom: 'une carte plus petite que 5 (as, 2, 3, 4)', court: 'plus petite que 5', test: (c) => c.v < 5 },
  chiffre: { nom: 'une carte de 2 à 10', court: 'de 2 à 10', test: (c) => c.v >= 2 && c.v <= 10 },
};

/** Nombre de cartes qui vérifient le test (parmi un tas, le paquet entier par défaut) */
export function compter(test, parmi = PAQUET) { return parmi.filter(test).length; }

/** Tire une carte au hasard parmi un tas */
export function tirerUne(parmi = PAQUET, alea = Math.random) { return parmi[Math.floor(alea() * parmi.length)]; }

/** Tire k cartes : avec remise (on remet et on remélange) ou sans remise */
export function tirer(k, avecRemise, parmi = PAQUET, alea = Math.random) {
  if (avecRemise) return Array.from({ length: k }, () => tirerUne(parmi, alea));
  const pris = new Set(); const res = [];
  while (res.length < k) {
    const i = Math.floor(alea() * parmi.length);
    if (!pris.has(i)) { pris.add(i); res.push(parmi[i]); }
  }
  return res;
}

/** n! en BigInt (exact, même pour 52) */
export function factorielle(n) {
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i++) r *= i;
  return r;
}

/** Écrit un BigInt par paquets de 3 chiffres : 80 658 175 … */
export function grandEntier(b, separateur = '\u202f') {
  return b.toString().replace(/\B(?=(\d{3})+(?!\d))/g, separateur);
}

/** Chance que, parmi n personnes, deux au moins aient le même anniversaire (365 jours) */
export function chanceAnniversaire(n) {
  let toutesDifferentes = 1;
  for (let i = 0; i < n; i++) toutesDifferentes *= (365 - i) / 365;
  return 1 - toutesDifferentes;
}

// ---------- Petits morceaux de texte ----------

/** Un mot expliqué : bulle quand on le touche */
export function mot(texte, definition) {
  return `<span class="mot" data-def="${echapper(definition)}">${texte}</span>`;
}

/** Fraction non simplifiée, en HTML empilé (le « comptage brut ») */
export function brute(n, d) {
  return `<span class="fraction"><span>${nombre(n)}</span><span>${nombre(d)}</span></span>`;
}
/** Fraction simplifiée */
export function simple(n, d) {
  const f = simplifier(n, d);
  if (f.d === 1) return `<b>${f.n}</b>`;
  return brute(f.n, f.d);
}
/** « 13/52 = 1/4 = 25 % » (on saute l'étape quand la fraction est déjà simplifiée) */
export function calcul(n, d, decimales = 1) {
  const f = simplifier(n, d);
  const etape = f.d !== d ? ` = ${simple(n, d)}` : '';
  return `${brute(n, d)}${etape} = <b>${pourcent(n / d, decimales)}</b>`;
}
/** « 1 chance sur 4 » — avec la fraction simplifiée */
export function phraseChance(n, d) {
  if (n === 0) return 'impossible (0 chance)';
  if (n === d) return 'certain (toutes les chances)';
  const f = simplifier(n, d);
  return `${nombre(f.n)} chance${f.n > 1 ? 's' : ''} sur ${nombre(f.d)}`;
}

/** Les mots savants du rayon, expliqués une fois pour toutes */
export const MOTS = {
  famille: mot('famille', 'Les 13 cartes qui ont le même dessin : cœur ♥, carreau ♦, trèfle ♣ ou pique ♠. Les joueurs disent souvent « couleur », mais ici on dit « famille » pour ne pas confondre avec rouge et noir.'),
  familles: mot('familles', 'Les 4 groupes de 13 cartes qui ont le même dessin : cœur ♥, carreau ♦, trèfle ♣, pique ♠.'),
  figure: mot('figure', 'Une carte avec un personnage : le valet (V), la dame (D) ou le roi (R). Il y en a 3 par famille, donc 12 en tout.'),
  figures: mot('figures', 'Les cartes avec un personnage : valet (V), dame (D), roi (R). 3 par famille, 12 en tout.'),
  fraction: mot('fraction', 'Un nombre écrit avec un trait : le nombre du haut compte les cartes qui gagnent, celui du bas compte toutes les cartes possibles.'),
  simplifier: mot('simplifier', 'Diviser le haut et le bas de la fraction par le même nombre. La fraction garde la même valeur, mais elle devient plus facile à lire.'),
  simplifiee: mot('simplifiée', 'On a divisé le haut et le bas par le même nombre, autant que possible. La valeur ne change pas.'),
  pourcentage: mot('pourcentage', '« Pour cent » veut dire « sur 100 ». 25 % veut dire 25 fois sur 100.'),
  hasard: mot('au hasard', 'Personne ne choisit : chaque carte a exactement la même chance d\'être tirée.'),
  probabilite: mot('probabilité', 'Le mot savant pour « la chance que quelque chose arrive ». On l\'écrit avec une fraction ou un pourcentage.'),
  simulation: mot('simulation', 'L\'ordinateur fait l\'expérience à notre place, très vite, des milliers de fois, en tirant au hasard comme nous.'),
  parier: mot('parier', 'Dire à l\'avance ce qu\'on pense, avant de calculer. Ici on ne mise rien : c\'est juste pour tester son intuition.'),
  intuition: mot('intuition', 'Ce que notre tête devine tout de suite, sans calculer. Elle a souvent raison… mais pas toujours avec le hasard !'),
};

/** Mots qui décrivent l'écart entre ce que donne la simulation et le calcul */
export function ecartEnMots(simule, exact, essais) {
  if (!essais) return { mot: 'pas encore d\'essai', classe: '' };
  const e = Math.abs(simule - exact);
  if (e < 0.0005) return { mot: 'presque collé', classe: 'colle' };
  const base = Math.max(Math.min(exact, 1 - exact), 1e-9);
  const r = e / base;
  if (e >= 0.03 || r > 0.5) return { mot: 'très loin', classe: 'loin' };
  if (e >= 0.01 || r > 0.1) return { mot: 'proche', classe: 'proche' };
  return { mot: 'presque collé', classe: 'colle' };
}

export { pourcent, nombre, simplifier };
