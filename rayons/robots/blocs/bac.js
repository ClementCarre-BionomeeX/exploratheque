// SPDX-License-Identifier: LGPL-3.0-or-later
// Le bac à sable du livre « Programmer avec des blocs » : une petite grille, un robot, des étoiles, une boîte.
// Module pur (aucun document, aucun Blockly) : le livre et les tests s'en servent de la même façon.
//
//   const g = grille(['>..#', '##.#', '*..#'])     une grille écrite en texte (voir plus bas)
//   const e = etat(g)                               le robot à son départ, la boîte à 0
//   const it = executer(programme, e)               un générateur : chaque next() fait UN pas et dit quel bloc
//   for (const pas of it) …                         pas = { bloc: id, quoi: 'avancer' | 'tourner' | 'regarder' … }
//   const r = toutDeSuite(programme, g)             tout le programme d'un coup → l'état final (r.erreur, r.pas…)
//
// La grille en texte : une ligne par rangée, un caractère par case.
//   '.' sol   '#' mur   '*' une étoile   '>' 'v' '<' '^' le robot (et le sens où il regarde)
//   '@' le robot sur une étoile (il regarde vers l'est, ou le sens de « depart » donné à part)
// Tout ce qui est hors de la grille est un mur.
import { DEPART, INSTRUCTIONS } from './blocs.js';

export const SENS = ['est', 'sud', 'ouest', 'nord']; // dans l'ordre d'un tour à droite
export const PAS_SENS = { est: [1, 0], sud: [0, 1], ouest: [-1, 0], nord: [0, -1] };
const FLECHES = { '>': 'est', v: 'sud', '<': 'ouest', '^': 'nord' };
/** Au-delà, le programme « tourne en rond » : on l'arrête */
export const PAS_MAX = 400;

export function grille(lignes, { sens } = {}) {
  const h = lignes.length;
  const w = Math.max(...lignes.map((l) => l.length));
  const murs = new Set();
  const etoiles = new Set();
  let depart = null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = lignes[y][x] || '#';
      if (c === '#') murs.add(`${x},${y}`);
      if (c === '*' || c === '@') etoiles.add(`${x},${y}`);
      if (FLECHES[c]) depart = { x, y, sens: FLECHES[c] };
      if (c === '@') depart = { x, y, sens: sens || 'est' };
    }
  }
  if (!depart) throw new Error('grille sans robot');
  return { w, h, murs, etoiles, depart, lignes };
}

export const estMur = (g, x, y) => x < 0 || y < 0 || x >= g.w || y >= g.h || g.murs.has(`${x},${y}`);

export function etat(g) {
  return {
    g, x: g.depart.x, y: g.depart.y, sens: g.depart.sens,
    etoiles: new Set(g.etoiles), ramassees: 0, boite: 0, pas: 0, avances: 0, cogne: false,
    erreur: null, fini: false, chemin: [[g.depart.x, g.depart.y]],
  };
}

/** Le sens après un quart de tour : +1 à droite, −1 à gauche, 2 demi-tour */
export const tourne = (sens, q) => SENS[(SENS.indexOf(sens) + q + 8) % 4];
const QUARTS = { droite: 1, gauche: -1, 'demi-tour': 2, devant: 0 };

/** La case de ce côté du robot */
export function voisine(e, cote) {
  const [dx, dy] = PAS_SENS[tourne(e.sens, QUARTS[cote])];
  return [e.x + dx, e.y + dy];
}

/** Vrai ou faux : une condition (deux menus) dans l'état e */
export function condition(e, sujet, cond) {
  if (sujet === 'ici') { const v = e.etoiles.has(`${e.x},${e.y}`); return cond === 'etoile' ? v : !v; }
  if (sujet === 'boite') return cond === 'zero' ? e.boite === 0 : cond === 'pas-zero' ? e.boite !== 0 : e.boite > 0;
  const [x, y] = voisine(e, sujet);
  const mur = estMur(e.g, x, y);
  return cond === 'mur' ? mur : !mur;
}

/** Les blocs d'une pile (le premier, puis ses « next ») */
function pile(b) {
  const l = [];
  for (let x = b; x; x = x.next && x.next.block) l.push(x);
  return l;
}
const champ = (b, nom) => (b.fields || {})[nom];
const dedans = (b, nom) => (b.inputs && b.inputs[nom] && b.inputs[nom].block) || null;

/** Les blocs 🏁 d'un programme (format de sauvegarde Blockly) */
export const departs = (prog) => ((prog && prog.blocks && prog.blocks.blocks) || []).filter((b) => b.type === DEPART);

/** Combien de blocs sous le 🏁 (sans le compter) */
export function compter(prog) {
  let n = 0;
  const voir = (b) => { for (const x of pile(b)) { if (INSTRUCTIONS.has(x.type)) n++; for (const k of ['FAIRE', 'ALORS', 'SINON']) if (dedans(x, k)) voir(dedans(x, k)); } };
  for (const d of departs(prog)) voir(d);
  return n;
}

class Arret extends Error {}

/**
 * Fait tourner le programme, UN pas à chaque next() : chaque bloc fait (et chaque condition regardée) est un pas.
 * Un programme qui se cogne, ramasse dans le vide ou dépasse PAS_MAX pas s'arrête avec e.erreur.
 */
export function* executer(prog, e) {
  const d = departs(prog)[0];
  const pasFait = function* pasFait(b, quoi) {
    e.pas++;
    if (e.pas > PAS_MAX) { e.erreur = { type: 'rond', texte: `Ton programme a déjà fait ${PAS_MAX} pas : il tourne en rond ! Une boucle « tant que » dont la condition ne devient jamais fausse ?` }; throw new Arret(); }
    yield { bloc: b.id, quoi };
  };
  function* suite(b) {
    for (const x of pile(b)) yield* un(x);
  }
  function* un(b) {
    switch (b.type) {
      case 'b_avancer': {
        const [x, y] = voisine(e, 'devant');
        if (estMur(e.g, x, y)) {
          e.cogne = true;
          e.erreur = { type: 'cogne', texte: 'Bonk ! Le robot s\'est cogné dans un mur : il y avait un mur devant lui.', bloc: b.id };
          yield* pasFait(b, 'cogne');
          throw new Arret();
        }
        e.x = x; e.y = y; e.avances++; e.chemin.push([x, y]);
        yield* pasFait(b, 'avancer');
        break;
      }
      case 'b_tourner': e.sens = tourne(e.sens, QUARTS[champ(b, 'SENS')] ?? 1); yield* pasFait(b, 'tourner'); break;
      case 'b_ramasser': {
        const k = `${e.x},${e.y}`;
        if (!e.etoiles.has(k)) {
          e.erreur = { type: 'vide', texte: 'Il n\'y a pas d\'étoile sur cette case : le robot a ramassé du vide !', bloc: b.id };
          yield* pasFait(b, 'vide');
          throw new Arret();
        }
        e.etoiles.delete(k); e.ramassees++;
        yield* pasFait(b, 'ramasser');
        break;
      }
      case 'b_ajouter': e.boite += Number(champ(b, 'N')) || 0; yield* pasFait(b, 'boite'); break;
      case 'b_zero': e.boite = 0; yield* pasFait(b, 'boite'); break;
      case 'b_repeter': {
        const n = Number(champ(b, 'N')) || 0;
        for (let k = 0; k < n; k++) {
          yield* pasFait(b, 'repeter');
          if (dedans(b, 'FAIRE')) yield* suite(dedans(b, 'FAIRE'));
        }
        break;
      }
      case 'b_si': case 'b_si_sinon': {
        const v = condition(e, champ(b, 'SUJET'), champ(b, 'COND'));
        yield* pasFait(b, v ? 'vrai' : 'faux');
        const k = v ? 'ALORS' : 'SINON';
        if (dedans(b, k)) yield* suite(dedans(b, k));
        break;
      }
      case 'b_tant_que': {
        for (;;) {
          const v = condition(e, champ(b, 'SUJET'), champ(b, 'COND'));
          yield* pasFait(b, v ? 'vrai' : 'faux');
          if (!v) break;
          if (dedans(b, 'FAIRE')) yield* suite(dedans(b, 'FAIRE'));
          else yield* pasFait(b, 'vide'); // une boucle vide tourne quand même (et finit « en rond »)
        }
        break;
      }
      default: break;
    }
  }
  try {
    if (d && d.next) yield* suite(d.next.block);
  } catch (x) {
    if (!(x instanceof Arret)) throw x;
  }
  e.fini = true;
}

/** Tout le programme d'un coup, sur cette grille → l'état final */
export function toutDeSuite(prog, g) {
  const e = etat(g);
  for (const _ of executer(prog, e)) { /* jusqu'au bout */ }
  return e;
}
