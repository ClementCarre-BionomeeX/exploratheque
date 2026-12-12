// SPDX-License-Identifier: LGPL-3.0-or-later
// L'interprète des blocs du robot. AUCUN DOM : tests/robots-cerveau-check.mjs fait tourner les programmes exemples.
//
// Le programme est le JSON de Blockly (comme lireEspace). Seule la pile qui commence par « 🏁 Quand je lance »
// s'exécute. Le temps du robot avance par pas de DT (0,02 s) :
//   - régler les moteurs et tester une condition ne prend pas de temps (le cerveau est très rapide) ;
//   - « attendre 1 seconde » prend 1 seconde : pendant ce temps les moteurs continuent ;
//   - « attendre jusqu'à ce que… » regarde les capteurs à chaque pas ;
//   - un tour de « pour toujours » ou de « tant que » qui n'a pris aucun temps prend un pas (sinon le temps
//     n'avancerait jamais).
// À la fin du programme, les moteurs s'arrêtent.
//
//   const ex = preparer(json, monde, depart, { dureeMax, graine })
//   ex.pas()  (un pas de DT)   ex.jusquAuBout(arret?)   ex.robot, ex.bloc (id du bloc en cours), ex.fini, ex.raison
import * as R from './robot.js';
import { CONDITIONS, allure } from './blocs.js';

export const MAX_DUREE = 120; // s
// « tourner sur place » : roues à ±TOUR_PLACE cm/s, réglées pour qu'UNE seconde fasse un quart de tour :
// ω = 2 × TOUR_PLACE ÷ ECART = π/2 radian par seconde.
export const TOUR_PLACE = (Math.PI / 2) * R.ECART / 2;

/** La condition (SUJET, COND) est-elle vraie maintenant ? */
export function vraie(sujet, cond, r, monde) {
  if (sujet === 'choc') return cond === 'touche' ? !!r.choc : cond === 'libre' ? !r.choc : r.choc === cond;
  if (sujet === 'ligneG' || sujet === 'ligneD') return R.ligne(r, monde)[sujet === 'ligneG' ? 'gauche' : 'droite'] === cond;
  if (sujet === 'us') {
    const d = R.ultrason(r, monde).distance;
    if (cond === 'rien') return d === null;
    const [sens, n] = cond.split('-');
    if (d === null) return sens === 'plus';
    return sens === 'moins' ? d < Number(n) : d > Number(n);
  }
  if (sujet === 'lumiere') {
    const l = R.lumieres(r, monde);
    return cond === 'gauche' ? l.gauche > l.droite : cond === 'droite' ? l.droite > l.gauche : Math.max(l.gauche, l.droite) > 60;
  }
  return false;
}
/** « le pare-chocs est touché » */
export function texteCondition(sujet, cond) {
  const s = CONDITIONS[sujet] || CONDITIONS.choc;
  const o = s.options.find((x) => x[1] === cond);
  return `${s.texte} ${o ? o[0] : cond}`;
}

const champ = (b, n) => (b.fields || {})[n];
const dedans = (b, n) => (b.inputs && b.inputs[n] && b.inputs[n].block) || null;

/** Exécute une suite de blocs (b, puis b.next…) ; chaque « yield » = combien de secondes ce moment dure */
function* suite(b, ctx) {
  while (b) {
    if (ctx.stop) return;
    yield* bloc(b, ctx);
    b = b.next && b.next.block;
  }
}
// Un tour de boucle qui n'a pris aucun temps (ex. « pour toujours : si … ») prend un pas : le cerveau relit ses capteurs.
function* tour(b, entree, ctx) {
  const avant = ctx.consomme;
  yield* suite(dedans(b, entree), ctx);
  if (ctx.consomme === avant) yield { id: b.id, duree: R.DT };
}
function* bloc(b, ctx) {
  const { r, monde } = ctx;
  const ici = (d = 0) => ({ id: b.id, duree: d });
  const cond = () => vraie(champ(b, 'SUJET'), champ(b, 'COND'), r, monde);
  switch (b.type) {
    case 'r_avancer': { const v = allure(champ(b, 'ALLURE')); R.moteurs(r, v, v); yield ici(); break; }
    case 'r_reculer': { const v = allure(champ(b, 'ALLURE')); R.moteurs(r, -v, -v); yield ici(); break; }
    case 'r_tourner': {
      const g = champ(b, 'SENS') === 'gauche', place = champ(b, 'FACON') !== 'virage';
      const [lent, vite] = place ? [-TOUR_PLACE, TOUR_PLACE] : [R.VITESSES.lent / 2, R.VITESSES.moyen];
      R.moteurs(r, g ? lent : vite, g ? vite : lent); yield ici(); break;
    }
    case 'r_moteurs': R.moteurs(r, Number(champ(b, 'G')), Number(champ(b, 'D'))); yield ici(); break;
    case 'r_arreter': R.moteurs(r, 0, 0); yield ici(); break;
    case 'r_attendre': yield ici(Number(champ(b, 'DUREE')) || 1); break;
    case 'r_attendre_que': while (!cond()) yield ici(R.DT); yield ici(); break;
    case 'r_repeter': { const n = Number(champ(b, 'N')) || 1; for (let k = 0; k < n && !ctx.stop; k++) { yield ici(); yield* suite(dedans(b, 'FAIRE'), ctx); } break; }
    case 'r_toujours': for (;;) { if (ctx.stop) return; yield ici(); yield* tour(b, 'FAIRE', ctx); }
    case 'r_si': { const v = cond(); yield ici(); if (v) yield* suite(dedans(b, 'ALORS'), ctx); break; }
    case 'r_si_sinon': { const v = cond(); yield ici(); yield* suite(dedans(b, v ? 'ALORS' : 'SINON'), ctx); break; }
    case 'r_tant_que': for (;;) { if (ctx.stop) return; const v = cond(); yield ici(); if (!v) break; yield* tour(b, 'FAIRE', ctx); } break;
    case 'r_fin': ctx.stop = true; yield ici(); break;
    default: yield ici();
  }
}

/** Les piles de départ du programme */
export function departs(json) {
  return ((json && json.blocks && json.blocks.blocks) || []).filter((b) => b.type === 'r_quand_lancer');
}

export function preparer(json, monde, depart, { dureeMax = MAX_DUREE, graine = 1 } = {}) {
  const r = R.creerRobot(depart, graine);
  const ctx = { r, monde, stop: false, consomme: 0 };
  const pile = departs(json)[0];
  const gen = pile ? suite(pile.next && pile.next.block, ctx) : null;
  const ex = { robot: r, monde, fini: !pile, raison: pile ? null : 'sans-depart', bloc: null, attente: 0, dureeMax };
  ex.pas = () => {
    if (ex.fini) return ex;
    while (ex.attente <= 1e-9) {
      const n = gen.next();
      if (n.done || ctx.stop) { R.moteurs(r, 0, 0); ex.fini = true; ex.raison = 'fin'; ex.bloc = null; return ex; }
      ex.bloc = n.value.id; ex.attente += n.value.duree; ctx.consomme += n.value.duree;
    }
    R.pas(r, monde);
    ex.attente -= R.DT;
    if (r.temps >= dureeMax - 1e-9) { ex.fini = true; ex.raison = 'temps'; }
    return ex;
  };
  /** Jusqu'à la fin du programme (ou du temps), ou jusqu'à arret(ex) */
  ex.jusquAuBout = (arret) => { while (!ex.fini) { ex.pas(); if (arret && arret(ex)) break; } return ex; };
  return ex;
}
