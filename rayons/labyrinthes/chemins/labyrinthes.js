// SPDX-License-Identifier: LGPL-3.0-or-later
// Les labyrinthes où l'on cherche la sortie : parfaits (fabriqués par les méthodes du rayon), tressés, ou une salle ouverte.
import { hasardGraine } from '../../../commun/outils.js';
import { Labyrinthe } from '../boite/modele.js';
import { derouler } from '../boite/methode.js';
import { tresser } from '../boite/methodes/tresse.js';
import arbreBinaire from '../boite/methodes/arbre-binaire.js';
import sidewinder from '../boite/methodes/sidewinder.js';
import backtracker from '../boite/methodes/backtracker.js';
import aldousBroder from '../boite/methodes/aldous-broder.js';
import chasseEtTue from '../boite/methodes/chasse-et-tue.js';
import prim from '../boite/methodes/prim.js';
import familles from '../boite/methodes/familles.js';
import wilson from '../boite/methodes/wilson.js';
import eller from '../boite/methodes/eller.js';
import division from '../boite/methodes/division.js';

/** Les méthodes de fabrication, avec le livre qui les explique */
export const FABRIQUES = [
  { id: 'backtracker', nom: 'Fil d\'Ariane', methode: backtracker },
  { id: 'arbre-binaire', nom: 'Arbre binaire', methode: arbreBinaire },
  { id: 'sidewinder', nom: 'Serpentin', methode: sidewinder },
  { id: 'aldous-broder', nom: 'Promenade au hasard', methode: aldousBroder },
  { id: 'chasse-et-tue', nom: 'Chasse et tue', methode: chasseEtTue },
  { id: 'prim', nom: 'Tache qui pousse', methode: prim },
  { id: 'kruskal', nom: 'Familles qui fusionnent', methode: familles },
  { id: 'wilson', nom: 'Wilson', methode: wilson },
  { id: 'eller', nom: 'Ligne par ligne', methode: eller },
  { id: 'division', nom: 'Division', methode: division },
];

const cache = new Map();

/** Un labyrinthe parfait fabriqué par une méthode du rayon (toujours le même pour une graine) */
export function parfait(colonnes, lignes, graine = 1, fabrique = 'backtracker') {
  const k = `${fabrique}:${colonnes}:${lignes}:${graine}`;
  if (!cache.has(k)) {
    const f = FABRIQUES.find((x) => x.id === fabrique) || FABRIQUES[0];
    if (cache.size > 400) cache.clear();
    cache.set(k, derouler(f.methode, colonnes, lignes, hasardGraine(graine), 1e7).plateau.lab);
  }
  return cache.get(k).copie();
}

/** Un labyrinthe tressé : le parfait de même graine, sans culs-de-sac (des boucles) */
export function tresse(colonnes, lignes, graine = 1, fabrique = 'backtracker') {
  return tresser(parfait(colonnes, lignes, graine, fabrique), hasardGraine(graine + 7919)).lab;
}

/**
 * Une salle sans murs avec un grand mur en U, ouvert du côté du départ (au milieu à gauche) :
 * le piège du glouton. Le fond du U est entre le départ et la sortie (au milieu à droite).
 */
export function salle(colonnes, lignes) {
  const lab = new Labyrinthe(colonnes, lignes);
  for (const [a, b] of lab.murs()) lab.casser(a, b);
  const fond = Math.floor(colonnes * 0.6);            // le fond du U : un mur vertical
  const gauche = Math.max(1, Math.floor(colonnes * 0.25));
  const haut = Math.max(1, Math.floor(lignes * 0.2)); const bas = lignes - 1 - haut;
  for (let y = haut; y <= bas; y++) lab.fermer(lab.index(fond, y), lab.index(fond + 1, y));
  for (let x = gauche; x <= fond; x++) {               // les deux bras du U
    lab.fermer(lab.index(x, haut - 1), lab.index(x, haut));
    lab.fermer(lab.index(x, bas), lab.index(x, bas + 1));
  }
  return lab;
}

/** Le départ et la sortie d'une sorte de labyrinthe : coin en haut à gauche → coin en bas à droite (la salle : milieu gauche → milieu droit) */
export function bouts(sorte, lab) {
  if (sorte === 'salle') { const y = Math.floor(lab.lignes / 2); return { depart: lab.index(0, y), sortie: lab.index(lab.colonnes - 1, y) }; }
  return { depart: 0, sortie: lab.n - 1 };
}

/** { lab, depart, sortie, sorte } */
export function scene(sorte, colonnes, lignes, graine = 1, fabrique = 'backtracker') {
  const lab = labyrinthe(sorte, colonnes, lignes, graine, fabrique);
  return { lab, sorte, ...bouts(sorte, lab) };
}

/** Un labyrinthe selon une sorte : 'parfait', 'tresse' ou 'salle' */
export function labyrinthe(sorte, colonnes, lignes, graine = 1, fabrique = 'backtracker') {
  if (sorte === 'tresse') return tresse(colonnes, lignes, graine, fabrique);
  if (sorte === 'salle') return salle(colonnes, lignes);
  return parfait(colonnes, lignes, graine, fabrique);
}
