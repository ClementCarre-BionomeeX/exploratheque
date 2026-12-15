// SPDX-License-Identifier: LGPL-3.0-or-later
// La bibliothèque de composants du joueur : les niveaux réussis, les boîtes qu'il a fabriquées, le mode libre.
// Une boîte = sa définition seulement (pas d'état) : quelques Ko pour tout l'arbre.
// Gardée dans localStorage (clé CLE) : commun/profils.js y ajoute tout seul le préfixe du joueur actif,
// donc chaque joueur a sa propre bibliothèque, et la synchronisation de la famille la reprend comme le reste.
//
//   etatVide() / charger() / sauver(etat) ; avecPeripheriques(etat) : le périphérique LABYRINTHE (étage souris ouvert)
//   ouvert(etat, niveau)        le niveau peut-il être joué ? (niveaux d'avant réussis, ou mode libre)
//   reussi(etat, id)
//   reussirDans(etat, niveau, schema?)   note la réussite ; range la boîte de l'enfant (definirBoite) si le niveau en donne une
//   portes(etat)                les portes de base débloquées
//   boitesPour(etat)            toutes les boîtes utilisables (celles de l'enfant d'abord, sinon celles d'usine en mode libre)
//   toutDebloquerDans(etat)     mode libre : tout ouvert, boîtes d'usine scellées pour ce qui n'a pas été fabriqué
//   ajouterBoiteLibre(etat, nom, schema)  « Mettre en boîte » un montage libre
import { NIVEAUX, niveau as trouver } from './niveaux.js';
import { definirBoite } from './moteur.js';
import { boiteUsine, boiteLabyrinthe, boiteDe, boiteLabyrinthe2 } from './solutions.js';

export const CLE = 'exploratheque.logique.v1';

export const etatVide = () => ({ reussis: {}, boites: {}, libre: false, montages: {} });

export function charger() {
  let e;
  try { const x = JSON.parse(localStorage.getItem(CLE)); e = x ? { ...etatVide(), ...x } : etatVide(); } catch { e = etatVide(); }
  return avecPeripheriques(e);
}

/**
 * Le périphérique LABYRINTHE (boîte d'usine scellée, choix C-L62) arrive dans la bibliothèque quand l'étage du
 * processeur labyrinthe s'ouvre (ou en mode libre). Il est refait à chaque chargement (sa définition peut changer).
 */
export function avecPeripheriques(etat) {
  const n = NIVEAUX.find((x) => x.id === 'decodeur-souris');
  if (n && ouvert(etat, n)) etat.boites.LABYRINTHE = boiteLabyrinthe();
  // (le processeur v2 : le DÉ et le LABYRINTHE-2, quand son étage s'ouvre)
  const n2 = NIVEAUX.find((x) => x.id === 'cp8');
  if (n2 && ouvert(etat, n2)) { etat.boites['DÉ'] = boiteDe(); etat.boites['LABYRINTHE-2'] = boiteLabyrinthe2(); }
  return etat;
}
export function sauver(etat) {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage plein ou bloqué : tant pis */ }
}

export const reussi = (etat, id) => !!etat.reussis[id];
export function ouvert(etat, n) {
  if (!n || n.bientot) return false;
  return etat.libre || n.apres.every((id) => reussi(etat, id));
}

export function reussirDans(etat, n, schema) {
  etat.reussis[n.id] = Date.now();
  // une boîte à mémoire qui a réussi son juge devient une mémoire rapide (son « modèle », choix C-L30)
  if (n.donne && n.donne.boite && schema) etat.boites[n.donne.boite] = definirBoite(n.donne.boite, schema, { icone: n.donne.icone, niveau: n.id, ...(n.donne.modele ? { modele: n.donne.modele } : {}) });
  return etat;
}

export function portes(etat) {
  const t = [];
  for (const n of NIVEAUX) {
    if (!n.transistors) continue;
    if (etat.libre || reussi(etat, n.id)) t.push(n.donne.porte, ...(n.donne.aussi || []));
  }
  const ordre = ['non', 'et', 'ou', 'nonet', 'nonou'];
  return ordre.filter((x) => t.includes(x));
}

export function toutDebloquerDans(etat) {
  etat.libre = true;
  for (const n of NIVEAUX) {
    if (!n.donne || !n.donne.boite || etat.boites[n.donne.boite]) continue;
    const b = boiteUsine(n.id);
    if (b) etat.boites[n.donne.boite] = b;
  }
  return avecPeripheriques(etat);
}

/** Une boîte libre : le nom est mis en majuscules, sans espace au bout ; on refuse les noms des niveaux */
export function ajouterBoiteLibre(etat, nom, schema) {
  const propre = String(nom || '').trim().toUpperCase().replace(/\s+/g, '-').slice(0, 16);
  if (!propre) return { ok: false, phrase: 'Donne un nom à ta boîte.' };
  if (NIVEAUX.some((n) => n.donne && n.donne.boite === propre)) return { ok: false, phrase: `Le nom ${propre} est déjà pris par une boîte de l'arbre.` };
  if (!schema.pieces.some((p) => p.type === 'lampe')) return { ok: false, phrase: 'Il faut au moins une lampe : ce sera la sortie de la boîte.' };
  if (schema.pieces.some((p) => p.type === 'horloge')) return { ok: false, phrase: 'Une boîte libre ne peut pas contenir son horloge : mets un interrupteur à la place, l\'horloge viendra de dehors.' };
  const noms = schema.pieces.filter((p) => p.type === 'interrupteur' || p.type === 'lampe').map((p) => p.nom);
  if (new Set(noms).size !== noms.length) return { ok: false, phrase: 'Deux interrupteurs ou lampes ont le même nom : renomme-les avant.' };
  etat.boites[propre] = definirBoite(propre, schema, { icone: '🎁', libre: true });
  return { ok: true, nom: propre };
}

export const boitesPour = (etat) => etat.boites;
export const niveau = trouver;
