// SPDX-License-Identifier: LGPL-3.0-or-later
// Le graphe des prérequis et les parcours, calculés (aucun état gardé ici).
// Utilisé par la page des parcours, l'étagère, les livres, et tests/parcours-check.mjs (Node : pas de DOM ici).
import { rayons } from '../rayons/catalogue.js';
import prerequis from '../rayons/parcours/prerequis.js';
import { parcours } from '../rayons/parcours.js';

export { parcours, prerequis };

/** Tous les livres des catalogues : Map « rayon/id » → { cle, rayon, livre, ordre } */
export const livres = new Map();
for (const rayon of rayons) for (const planche of rayon.planches) for (const livre of planche.livres) {
  const cle = `${rayon.id}/${livre.id}`;
  livres.set(cle, { cle, rayon, livre, planche, ordre: livres.size });
}

/** Prérequis directs d'un livre (clés). Un id pas (encore) dans les catalogues est ignoré ici : l'appli ne casse pas,
 * et tests/parcours-check.mjs le signale (il lit prerequis directement). */
export const avant = (cle) => (prerequis[cle] || []).map((p) => p.id).filter((id) => livres.has(id));
/** Livres qui ont ce livre comme prérequis direct (clés) */
export function apres(cle) {
  const t = [];
  for (const [k, ps] of Object.entries(prerequis)) if (livres.has(k) && ps.some((p) => p.id === cle)) t.push(k);
  return t.sort((a, b) => (livres.get(a)?.ordre ?? 0) - (livres.get(b)?.ordre ?? 0));
}
export const pourquoi = (cle, avantCle) => (prerequis[cle] || []).find((p) => p.id === avantCle)?.pourquoi || '';

/** Le but et tous ses prérequis, de proche en proche (Set de clés) */
export function fermeture(but) {
  const vus = new Set();
  const pile = [but];
  while (pile.length) {
    const c = pile.pop();
    if (vus.has(c)) continue;
    vus.add(c);
    pile.push(...avant(c));
  }
  return vus;
}

/** Niveau d'un livre dans un parcours : 0 pour les feuilles, sinon 1 + le plus haut de ses prérequis */
export function niveaux(cles) {
  const n = new Map();
  const calc = (c) => {
    if (n.has(c)) return n.get(c);
    const v = Math.max(-1, ...avant(c).filter((a) => cles.has(a)).map(calc)) + 1;
    n.set(c, v);
    return v;
  };
  for (const c of cles) calc(c);
  return n;
}

/** Un parcours complet : { ...def, cles (Set), niveaux (Map), rangees [[clé…] du bas vers le haut] } */
export function arbre(def) {
  const cles = fermeture(def.but);
  const niv = niveaux(cles);
  const hauteur = Math.max(...niv.values()) + 1;
  const rangees = Array.from({ length: hauteur }, () => []);
  for (const c of cles) rangees[niv.get(c)].push(c);
  for (const r of rangees) r.sort((a, b) => livres.get(a).ordre - livres.get(b).ordre);
  // On range chaque rangée sous ses prérequis (moyenne des places en dessous) : moins de fils qui se croisent
  for (let i = 1; i < hauteur; i++) {
    const place = new Map();
    for (let j = 0; j < i; j++) rangees[j].forEach((c, k) => place.set(c, (k + 0.5) / rangees[j].length));
    const moy = (c) => { const a = avant(c).filter((x) => place.has(x)); return a.length ? a.reduce((s, x) => s + place.get(x), 0) / a.length : 0.5; };
    rangees[i].sort((a, b) => moy(a) - moy(b));
  }
  return { ...def, cles, niveaux: niv, rangees };
}

export const trouverParcours = (id) => parcours.find((p) => p.id === id);
/** Les parcours qui contiennent ce livre */
export const parcoursDe = (cle) => parcours.filter((p) => livres.has(p.but) && fermeture(p.but).has(cle));

/** Adresse d'un livre (comme sur l'étagère) */
export function adresse(cle) {
  const l = livres.get(cle);
  return l?.livre.url || `livre.html?l=${cle}`;
}

/**
 * État d'un livre pour un joueur : 'lu', 'commence', 'pret' (tous ses prérequis lus), 'plus-tard'.
 * progressions = toutesProgressions() (commun/progression.js, déjà propre au joueur actif).
 */
export function etat(cle, progressions) {
  const p = progressions[cle];
  if (p?.termine) return 'lu';
  const pret = avant(cle).every((a) => progressions[a]?.termine);
  if (p?.pagesVues?.length) return 'commence';
  return pret ? 'pret' : 'plus-tard';
}

/** Le livre suivant conseillé : un livre commencé et prêt, sinon le premier prêt (le plus bas de l'arbre), sinon null */
export function suivant(a, progressions) {
  const ordre = [...a.cles].sort((x, y) => a.niveaux.get(x) - a.niveaux.get(y) || livres.get(x).ordre - livres.get(y).ordre);
  const pret = (c) => avant(c).every((p) => progressions[p]?.termine);
  return ordre.find((c) => !progressions[c]?.termine && progressions[c]?.pagesVues?.length && pret(c))
    || ordre.find((c) => !progressions[c]?.termine && pret(c))
    || ordre.find((c) => !progressions[c]?.termine)
    || null;
}

export const nombreLus = (a, progressions) => [...a.cles].filter((c) => progressions[c]?.termine).length;

/** Le parcours choisi par le joueur actif (le stockage est déjà propre au joueur : commun/profils.js) */
const CLE_CHOIX = 'exploratheque.parcours.choisi';
export function parcoursChoisi() {
  try { return trouverParcours(localStorage.getItem(CLE_CHOIX)) || null; } catch { return null; }
}
export function choisirParcours(id) {
  try { localStorage.setItem(CLE_CHOIX, id); } catch { /* navigation privée */ }
}
