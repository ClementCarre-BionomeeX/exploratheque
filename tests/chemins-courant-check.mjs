// SPDX-License-Identifier: LGPL-3.0-or-later
// Les chemins du courant, sans navigateur : ce qui est allumé dans un dessin de circuit forme des boucles fermées qui
// passent par une pile, et rien d'allumé ne s'arrête en plein chemin (le juge : tests/chemins-graphe.mjs).
//   1. le juge lui-même (une boucle, un bout pendant, un tour sans pile, un T, un arc) ;
//   2. les circuits à transistors (logique/transistor.js : oui, non, nonet, nonou) pour toutes les positions de A et B,
//      et par où passent le gros et le petit courant (la LED en parallèle s'éteint quand le transistor conduit…) ;
//   3. le bac à sable des circuits (circuits/bac.js + solveur.js) : chaque plan tout prêt, chaque énigme, pour toutes
//      les positions des interrupteurs et inverseurs, puis des centaines de circuits tirés au hasard.
// Les dessins faits dans la page (électroaimant, pont en H, LED à fabriquer…) sont vérifiés dans le navigateur :
// tests/chemins-courant.cjs.
// usage : node tests/chemins-courant-check.mjs
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { juger, aretesDuTexteSvg, aretesDeChemin } from './chemins-graphe.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
let ok = 0, ko = 0;
const vrai = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log(`✗ ${nom}${detail ? ` : ${detail}` : ''}`); } };

// ---------- 1. le juge ----------
const A = (a, b, source = false) => ({ a, b, source, nom: source ? 'pile' : 'fil' });
const carre = [A([0, 0], [10, 0], true), A([10, 0], [10, 10]), A([10, 10], [0, 10]), A([0, 10], [0, 0])];
vrai('juge : une boucle par la pile', juger(carre).length === 0, juger(carre).join(' | '));
vrai('juge : un fil qui pend est refusé', juger([...carre, A([10, 10], [20, 10])]).length === 1);
vrai('juge : un tour sans pile est refusé', juger([...carre, A([10, 0], [20, 0]), A([20, 0], [20, 10]), A([20, 10], [10, 10])]).length === 0
  && juger([A([0, 0], [10, 0]), A([10, 0], [10, 10]), A([10, 10], [0, 0])]).length === 3);
vrai('juge : deux boucles reliées par un seul fil (pont) sont refusées pour celle sans pile',
  juger([...carre, A([10, 10], [30, 10]), A([30, 10], [40, 10]), A([40, 10], [40, 20]), A([40, 20], [30, 10])]).length === 4);
vrai('juge : un T (bout posé au milieu d\'un fil) est une jonction', juger([...carre, A([5, 0], [5, 10])]).length === 0
  && juger([...carre, A([5, 0], [5, 6])]).length === 1);
vrai('juge : un trou de 2 px est fermé, un trou de 10 px non', juger(carre.map((e, i) => (i === 1 ? A([12, 0], [10, 10]) : e))).length === 0
  && juger(carre.map((e, i) => (i === 1 ? A([20, 0], [10, 10]) : e))).length > 0);
vrai('juge : les chemins SVG (M H V L Z et un arc)', JSON.stringify(aretesDeChemin('M0 0 H10 V10 A5,5 0 0 1 0 10 Z')) === JSON.stringify([[[0, 0], [10, 0]], [[10, 0], [10, 10]], [[10, 10], [0, 10]], [[0, 10], [0, 0]]]));

// ---------- 2. les transistors ----------
const T = await imp('rayons/robots/logique/transistor.js');
for (const m of ['oui', 'non', 'nonet', 'nonou']) {
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    if (m === 'oui' || m === 'non') { if (b) continue; }
    const d = T.dessinTransistors(m, a, b);
    const ar = aretesDuTexteSvg(d.svg);
    const err = juger(ar);
    vrai(`transistors ${m} A=${a} B=${b} : boucles fermées par la pile`, err.length === 0, err.join(' | '));
    const pile = ar.some((e) => e.source);
    vrai(`transistors ${m} A=${a} B=${b} : la pile est jaune quand un courant passe`, pile === (d.courant !== 'aucun'));
    const led = ar.some((e) => /^led/.test(e.nom));
    vrai(`transistors ${m} A=${a} B=${b} : le courant traverse la LED seulement si elle brille`, led === (m === 'oui' ? !!a : d.S === 1));
    const ce = ar.filter((e) => /^transistor/.test(e.nom) && e.a[0] === e.b[0]).length; // collecteur → émetteur (trait vertical)
    const attendus = { oui: a, non: a, nonet: a && b ? 2 : 0, nonou: a + b }[m];
    vrai(`transistors ${m} A=${a} B=${b} : le gros courant traverse ${attendus} transistor(s)`, ce === attendus, `${ce}`);
    const cmd = ar.filter((e) => /^interrupteur/.test(e.nom)).length;
    const cmdAttendus = { oui: a, non: a, nonet: b + (a && b ? 1 : 0), nonou: a + b }[m];
    vrai(`transistors ${m} A=${a} B=${b} : le petit courant passe par ${cmdAttendus} interrupteur(s)`, cmd === cmdAttendus, `${cmd}`);
    vrai(`transistors ${m} A=${a} B=${b} : une résistance devant chaque base`, (d.svg.match(/data-composant="resistance"/g) || []).length === (m === 'oui' || m === 'non' ? 2 : 3));
    vrai(`transistors ${m} A=${a} B=${b} : pas de « + » ni de « − » au bout des rails, à gauche`, !/<text x="2\d" [^>]*class="signe"/.test(d.svg));
  }
}

// ---------- 3. le bac à sable ----------
const { calculerCircuit, aretesCourant } = await imp('rayons/robots/circuits/bac.js');
const { PLANS } = await imp('rayons/robots/circuits/plans.js');
let ENIGMES = [], CIBLE = [];
try { ({ ENIGMES, CIBLE } = await imp('rayons/robots/livres/lire-schema.js')); } catch (e) { vrai('lire-schema.js s\'importe sans navigateur', false, e.message); }
const PAS = 90;
function jugerBac(pieces) {
  const ps = pieces.map((p, i) => ({ ...p, id: `p${i}` }));
  let r;
  for (let tour = 0; tour < 10; tour++) { const c = calculerCircuit(ps); r = c.r; if (!c.grillees.length) break; }
  const ar = aretesCourant(ps, r.I).map((s) => ({ a: s.de.map((v) => v * PAS), b: s.vers.map((v) => v * PAS), source: s.source, nom: `${ps.find((p) => p.id === s.id).type} ${s.id}` }));
  return { err: juger(ar), n: ar.length };
}
/** Toutes les positions des interrupteurs et des inverseurs */
function* positions(pieces) {
  const k = pieces.map((p, i) => (['interrupteur', 'poussoir', 'inverseur'].includes(p.type) ? i : -1)).filter((i) => i >= 0);
  for (let m = 0; m < 2 ** k.length; m++) {
    yield pieces.map((p, i) => {
      const j = k.indexOf(i);
      if (j < 0) return p;
      const bit = (m >> j) & 1;
      return p.type === 'inverseur' ? { ...p, ferme: bit ? 'bas' : 'haut' } : { ...p, ferme: !!bit };
    });
  }
}
const circuits = { ...Object.fromEntries(Object.entries(PLANS).map(([k, v]) => [`plan ${k}`, v])), ...Object.fromEntries(ENIGMES.map((e) => [`énigme ${e.nom}`, e.circuit])), 'la cible de « Lire un schéma »': CIBLE,
  'le fil à côté de la lampe (court-circuit)': [...PLANS.simple, { type: 'fil', de: [2, 0], vers: [2, 1] }, { type: 'fil', de: [2, 1], vers: [3, 1] }] };
for (const [nom, c] of Object.entries(circuits)) {
  let n = 0;
  for (const ps of positions(c)) {
    const { err } = jugerBac(ps);
    vrai(`bac, ${nom} (${n++}) : boucles fermées par la pile`, err.length === 0, err.join(' | '));
  }
}
// des circuits au hasard sur une grille 4 × 3 : chaque trait reçoit (ou pas) une pièce
let graine = 12345;
const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const TYPES = ['fil', 'fil', 'fil', 'pile', 'lampe', 'resistance', 'led', 'interrupteur', 'moteur', 'diode', 'buzzer'];
let tires = 0, avecCourant = 0;
for (let essai = 0; essai < 400; essai++) {
  const pieces = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    for (const [di, dj] of [[1, 0], [0, 1]]) {
      if (i + di > 3 || j + dj > 2 || hasard() < 0.35) continue;
      const type = TYPES[Math.floor(hasard() * TYPES.length)];
      const sens = hasard() < 0.5;
      const p = { type, de: sens ? [i, j] : [i + di, j + dj], vers: sens ? [i + di, j + dj] : [i, j] };
      if (type === 'pile') p.pile = ['aa', 'plate', 'neuf'][Math.floor(hasard() * 3)];
      if (type === 'resistance') p.R = [10, 220, 1000][Math.floor(hasard() * 3)];
      if (type === 'led') p.couleur = 'rouge';
      if (type === 'interrupteur') p.ferme = hasard() < 0.5;
      pieces.push(p);
    }
  }
  if (!pieces.some((p) => p.type === 'pile')) continue;
  tires++;
  const { err, n } = jugerBac(pieces);
  if (n) avecCourant++;
  vrai(`bac, circuit au hasard n° ${essai} : boucles fermées par la pile`, err.length === 0, `${err.join(' | ')}\n   ${JSON.stringify(pieces)}`);
}
vrai('bac : assez de circuits au hasard où le courant passe', avecCourant > 50, `${avecCourant} sur ${tires}`);

console.log(`${ok} vérifications réussies, ${ko} ratées`);
process.exit(ko ? 1 : 0);
