// SPDX-License-Identifier: LGPL-3.0-or-later
// Le périphérique « labyrinthe 5 × 5 » du processeur labyrinthe (étape A, choix C-L60 à C-L63) : une petite grille
// de 5 × 5 cases avec des murs, une souris (sa case et son regard) et un fromage (la sortie). Comme l'afficheur
// 7 segments, c'est une pièce qu'on branche au processeur : une boîte d'usine scellée (LABYRINTHE) dont l'intérieur
// est ce module. Module pur (aucun document, aucune importation) : le moteur à portes (moteur.js), l'ordinateur de
// référence (emulateur.js), les vues et les tests s'en servent.
//
// LES BROCHES DE LA BOÎTE (ce que l'enfant branche) :
//   entrées  AV (avancer), TG (tourner à gauche), TD (tourner à droite) : agissent AU TIC (l'horloge monte) ;
//            Q (4 fils) : la question posée au capteur (0 devant, 1 à droite, 2 à gauche, 3 le fromage) ;
//   sortie   S (8 fils) : la réponse, tout de suite (sans attendre le tic) : 1 = un mur (ou « pas encore le
//            fromage »), 0 = un passage (ou « sur le fromage »). Toujours « 0 = vas-y ». Une question 4 à 15 : 0.
//   Si plusieurs ordres arrivent au même tic : TG, puis TD, puis AV (l'unité de contrôle n'en envoie qu'un).
//
// L'INTERFACE PROPRE (pour l'étape B, où le périphérique sera branché sur le bus à des adresses réservées) :
//   plan  = { nom, ouverts: [25 nombres] (bit 1 nord, 2 est, 4 sud, 8 ouest : un passage de ce côté),
//             depart (case 0 à 24, ligne par ligne depuis en haut à gauche), regard (0 nord, 1 est, 2 sud, 3 ouest),
//             sortie (la case du fromage) }
//   etat  = { plan, c (la case), r (le regard), pas, virages, bosses, trace: [cases], marques: Uint8Array(25),
//             dernier: null | 'pas' | 'bonk' | 'gauche' | 'droite', h (dernière valeur de l'horloge) }
//   creerSouris(plan) ; remettre(etat) ; poserPlan(etat, plan) ; reponse(etat, q) ; agir(etat, { AV, TG, TD })
//   passage(plan, c, d) ; voisin(c, d) ; nomCase(c) (« C2 », comme aux échecs) ; mursInterieurs(plan) (40 murs)
//   Les marques (une par case) ne servent pas encore : l'étape B les lira et les écrira.

export const COTE = 5;
export const N = COTE * COTE;
/** Les directions : 0 nord, 1 est, 2 sud, 3 ouest (le bit d'un passage : 1 << d) */
export const DIRS = [{ nom: 'nord', dx: 0, dy: -1, fleche: '↑' }, { nom: 'est', dx: 1, dy: 0, fleche: '→' }, { nom: 'sud', dx: 0, dy: 1, fleche: '↓' }, { nom: 'ouest', dx: -1, dy: 0, fleche: '←' }];
/** Les questions du capteur (Q) : de quel côté regarder, par rapport au regard de la souris (en quarts de tour à droite) */
export const QUESTIONS = [{ nom: 'devant', quarts: 0 }, { nom: 'à droite', quarts: 1 }, { nom: 'à gauche', quarts: 3 }, { nom: 'le fromage' }];
export const Q_FROMAGE = 3;

export const xDe = (c) => c % COTE;
export const yDe = (c) => Math.floor(c / COTE);
export const nomCase = (c) => `${String.fromCharCode(65 + xDe(c))}${yDe(c) + 1}`;
/** La case voisine dans la direction d (ou null au bord) */
export function voisin(c, d) {
  const x = xDe(c) + DIRS[d].dx, y = yDe(c) + DIRS[d].dy;
  return x >= 0 && y >= 0 && x < COTE && y < COTE ? y * COTE + x : null;
}
export const passage = (plan, c, d) => !!(plan.ouverts[c] & (1 << d)) && voisin(c, d) !== null;

/** Un plan tout fermé (25 cases sans passage) */
export const planVide = (nom = 'vide') => ({ nom, ouverts: new Array(N).fill(0), depart: 0, regard: 1, sortie: N - 1 });
/** Ouvre le passage entre deux cases voisines (dans les deux sens) */
export function ouvrir(plan, a, b) {
  for (let d = 0; d < 4; d++) if (voisin(a, d) === b) { plan.ouverts[a] |= 1 << d; plan.ouverts[b] |= 1 << ((d + 2) % 4); }
  return plan;
}
/** Les 40 murs intérieurs [a, b] (a < b), et s'ils sont ouverts */
export function mursInterieurs(plan) {
  const r = [];
  for (let c = 0; c < N; c++) for (const d of [1, 2]) { const v = voisin(c, d); if (v !== null) r.push({ a: c, b: v, ouvert: passage(plan, c, d) }); }
  return r;
}

export function creerSouris(plan = null) {
  const e = { plan: null, c: 0, r: 1, pas: 0, virages: 0, bosses: 0, trace: [0], marques: new Uint8Array(N), dernier: null, h: 0 };
  return poserPlan(e, plan || planVide());
}
export function poserPlan(e, plan) { e.plan = plan; return remettre(e); }
/** La souris revient au départ (le plan ne change pas) */
export function remettre(e) {
  e.c = e.plan.depart; e.r = e.plan.regard; e.pas = 0; e.virages = 0; e.bosses = 0; e.trace = [e.c]; e.marques.fill(0); e.dernier = null;
  return e;
}

/** La réponse du capteur à la question q (0 à 15) : 1 = mur (ou pas encore le fromage), 0 = passage (ou fromage) */
export function reponse(e, q) {
  q &= 15;
  if (q === Q_FROMAGE) return e.c === e.plan.sortie ? 0 : 1;
  if (q > Q_FROMAGE) return 0;
  return passage(e.plan, e.c, (e.r + QUESTIONS[q].quarts) % 4) ? 0 : 1;
}

/** Les ordres du tic : TG, puis TD, puis AV. Contre un mur, AV ne bouge pas : bonk. */
export function agir(e, { AV = 0, TG = 0, TD = 0 } = {}) {
  if (TG) { e.r = (e.r + 3) % 4; e.virages++; e.dernier = 'gauche'; }
  if (TD) { e.r = (e.r + 1) % 4; e.virages++; e.dernier = 'droite'; }
  if (AV) {
    if (passage(e.plan, e.c, e.r)) { e.c = voisin(e.c, e.r); e.pas++; e.trace.push(e.c); e.dernier = 'pas'; } else { e.bosses++; e.dernier = 'bonk'; }
  }
  return e;
}

/** Une copie de l'état (pour comparer, pour les tests) */
export const resume = (e) => ({ c: e.c, r: e.r, pas: e.pas, virages: e.virages, bosses: e.bosses });
