// SPDX-License-Identifier: LGPL-3.0-or-later
// Le journal : tout ce que l'enfant fait pendant « À toi de jouer », sans rien lui dire.
// Chaque entrée est une action du vocabulaire (voir modele.js), un lancer de dé
// { type: 'de', de, valeur, faces }, ou { type: 'annuler' } (bouton ↶).
//
// effectif(entrees) rejoue les « annuler » : une erreur défaite n'existe plus.
// Remettre un mur qu'on vient de casser (re-toucher le même mur) défait aussi ce geste.

export class Journal {
  constructor(entrees = []) { this.entrees = entrees.slice(); }
  noter(entree) { this.entrees.push({ ...entree }); }
  annuler() { if (this.nbActions() > 0) this.entrees.push({ type: 'annuler' }); }
  vider() { this.entrees = []; }
  effectif() { return effectif(this.entrees); }
  /** Nombre d'actions encore en place (les dés ne comptent pas) */
  nbActions() { return this.effectif().filter((e) => e.type !== 'de').length; }
}

function derniereAction(pile) {
  for (let k = pile.length - 1; k >= 0; k--) if (pile[k].type !== 'de') return k;
  return -1;
}

export function effectif(entrees) {
  const pile = [];
  for (const e of entrees) {
    if (e.type === 'annuler') {
      const k = derniereAction(pile);
      if (k >= 0) pile.splice(k, 1);
    } else if (e.type === 'fermer') {
      const k = derniereAction(pile);
      const d = k >= 0 ? pile[k] : null;
      if (d && d.type !== 'fermer' && 'a' in d && ((d.a === e.a && d.b === e.b) || (d.a === e.b && d.b === e.a))) pile.splice(k, 1);
      else pile.push(e);
    } else pile.push(e);
  }
  return pile;
}
