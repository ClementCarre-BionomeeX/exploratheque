// SPDX-License-Identifier: LGPL-3.0-or-later
// Les défis du livre « Programmer avec des blocs » : une grille (ou une façon d'en tirer au hasard), un juge,
// et une solution (le « Montre-moi »). Module pur : tests/robots-programmer-blocs-check.mjs les rejoue tous.
//
// Les défis « au hasard » (si, tant que, si… sinon, la boîte) changent de grille à chaque essai : un programme qui
// réussit sur la grille montrée est aussi essayé sur toutes les grilles de « essais() ». Ainsi une simple suite
// d'ordres apprise par cœur ne suffit pas : il faut vraiment une boucle ou un choix.
import { hasardGraine } from '../../../commun/outils.js';
import { DEPART } from './blocs.js';
import { grille, toutDeSuite, compter, estMur, voisine, PAS_SENS, tourne } from './bac.js';

// ---------- Écrire un programme (format de sauvegarde Blockly) ----------
let numero = 0;
/** Un bloc : b('b_tourner', { SENS: 'droite' }, { FAIRE: [...] }) */
export function b(type, fields, inputs) {
  const x = { type, id: `ex${++numero}` };
  if (fields) x.fields = fields;
  if (inputs) {
    x.inputs = {};
    for (const [k, l] of Object.entries(inputs)) if (l.length) x.inputs[k] = { block: chainer(l) };
  }
  return x;
}
function chainer(l) {
  const c = l.map((x) => ({ ...x }));
  for (let i = c.length - 2; i >= 0; i--) c[i].next = { block: c[i + 1] };
  return c[0];
}
/** Le programme complet : 🏁 puis ces blocs */
export function prog(...blocs) {
  const d = { type: DEPART, id: `ex${++numero}`, x: 20, y: 20 };
  if (blocs.length) d.next = { block: chainer(blocs) };
  return { blocks: { languageVersion: 0, blocks: [d] } };
}
export const VIDE = prog();
const avancer = () => b('b_avancer');
const droite = () => b('b_tourner', { SENS: 'droite' });
const gauche = () => b('b_tourner', { SENS: 'gauche' });
const ramasser = () => b('b_ramasser');
const repeter = (n, ...l) => b('b_repeter', { N: String(n) }, { FAIRE: l });
const si = (sujet, cond, alors, sinon) => (sinon ? b('b_si_sinon', { SUJET: sujet, COND: cond }, { ALORS: alors, SINON: sinon }) : b('b_si', { SUJET: sujet, COND: cond }, { ALORS: alors }));
const tantQue = (sujet, cond, ...l) => b('b_tant_que', { SUJET: sujet, COND: cond }, { FAIRE: l });
const ajouter = (n = 1) => b('b_ajouter', { N: String(n) });

// ---------- Les grilles tirées au hasard ----------
/** Un couloir tout droit de n cases après le robot (la grille fait toujours 10 cases de large) */
export const LARGEUR_COULOIR = 10;
export function couloir(n, { etoile = true } = {}) {
  return grille(['>' + '.'.repeat(n - 1) + (etoile ? '*' : '.') + '#'.repeat(LARGEUR_COULOIR - 1 - n)]);
}
/** Un couloir de 7 cases avec des étoiles semées au hasard (au moins une) */
export const LONGUEUR_SEMEES = 7;
export function semees(graine) {
  const h = hasardGraine(graine);
  let c;
  do c = Array.from({ length: LONGUEUR_SEMEES }, () => (h() < 0.5 ? '*' : '.')); while (!c.includes('*'));
  return grille(['>' + c.join('')]);
}
/**
 * Un couloir qui ne tourne qu'à droite, dans une grille 7 × 7 : le robot part en haut à gauche, vers l'est.
 * Deux morceaux du couloir ne se touchent jamais (sinon « devant » pourrait voir un autre bout du couloir).
 */
export const COTE_TOURNANT = 7;
export function tournant(graine) {
  const h = hasardGraine(graine);
  for (let essai = 0; essai < 500; essai++) {
    const chemin = [[0, 0]];
    let sens = 'est';
    const morceaux = 3 + Math.floor(h() * 4);
    let ok = true;
    for (let m = 0; m < morceaux && ok; m++) {
      const n = 2 + Math.floor(h() * 5);
      for (let k = 0; k < n; k++) {
        const [x, y] = chemin[chemin.length - 1];
        const [dx, dy] = PAS_SENS[sens];
        const p = [x + dx, y + dy];
        if (p[0] < 0 || p[1] < 0 || p[0] >= COTE_TOURNANT || p[1] >= COTE_TOURNANT) { ok = false; break; }
        chemin.push(p);
      }
      sens = tourne(sens, 1);
    }
    if (!ok || !sansContact(chemin)) continue;
    const l = Array.from({ length: COTE_TOURNANT }, () => Array(COTE_TOURNANT).fill('#'));
    for (const [x, y] of chemin) l[y][x] = '.';
    l[0][0] = '>';
    const [fx, fy] = chemin[chemin.length - 1];
    l[fy][fx] = '*';
    return grille(l.map((r) => r.join('')));
  }
  return grille(['>..*']);
}
/** Deux cases du chemin qui se touchent sont forcément l'une après l'autre */
function sansContact(chemin) {
  const ou = new Map(chemin.map(([x, y], i) => [`${x},${y}`, i]));
  if (ou.size !== chemin.length) return false;
  for (let i = 0; i < chemin.length; i++) {
    const [x, y] = chemin[i];
    for (const [dx, dy] of Object.values(PAS_SENS)) {
      const j = ou.get(`${x + dx},${y + dy}`);
      if (j !== undefined && Math.abs(i - j) !== 1) return false;
    }
  }
  return true;
}

// ---------- Les juges ----------
const toutRamasse = (e) => e.etoiles.size === 0;
function jugerEtoiles(e) {
  if (e.erreur) return { ok: false, texte: e.erreur.texte };
  if (!toutRamasse(e)) return { ok: false, texte: `Il reste ${e.etoiles.size} étoile${e.etoiles.size > 1 ? 's' : ''} à ramasser.` };
  return { ok: true, texte: `Toutes les étoiles sont ramassées, en ${e.pas} pas.` };
}

/** Les défis, dans l'ordre des pages */
export const DEFIS = [
  {
    id: 'sequence', icone: '📜', titre: 'Va chercher l\'étoile',
    consigne: 'Écris les ordres, dans l\'ordre, pour amener le robot sur l\'étoile et la ramasser.',
    familles: ['debut', 'bouger', 'etoile'],
    grille: () => grille(['>...#', '###.#', '#*..#']),
    juger: jugerEtoiles,
    solution: () => prog(avancer(), avancer(), avancer(), droite(), avancer(), avancer(), droite(), avancer(), avancer(), ramasser()),
  },
  {
    id: 'repeter', icone: '🔁', titre: 'Le tour du carré',
    consigne: 'Ramasse les 4 étoiles des coins… avec 7 blocs au plus (sans compter 🏁).',
    familles: ['debut', 'bouger', 'etoile', 'repeter'],
    maxBlocs: 7,
    grille: () => grille(['@..*', '.##.', '.##.', '*..*']),
    juger: jugerEtoiles,
    solution: () => prog(repeter(4, repeter(3, avancer()), ramasser(), droite())),
  },
  {
    id: 'si', icone: '❓', titre: 'Les étoiles semées',
    consigne: 'Des étoiles sont semées au hasard dans le couloir. Ramasse-les toutes, sans jamais ramasser du vide.',
    familles: ['debut', 'bouger', 'etoile', 'repeter', 'si'],
    hasard: true,
    grille: (graine) => semees(graine),
    essais: () => Array.from({ length: 40 }, (_, k) => semees(1000 + k)),
    juger: jugerEtoiles,
    solution: () => prog(repeter(LONGUEUR_SEMEES, avancer(), si('ici', 'etoile', [ramasser()]))),
  },
  {
    id: 'tantQue', icone: '⏳', titre: 'Le couloir sans fin connue',
    consigne: 'L\'étoile est tout au bout du couloir, mais le couloir change de longueur à chaque fois !',
    familles: ['debut', 'bouger', 'etoile', 'repeter', 'si', 'tantQue'],
    hasard: true,
    grille: (graine) => couloir(2 + Math.floor(hasardGraine(graine)() * 8)),
    essais: () => Array.from({ length: 8 }, (_, k) => couloir(2 + k)),
    juger: jugerEtoiles,
    solution: () => prog(tantQue('devant', 'passage', avancer()), ramasser()),
  },
  {
    id: 'siSinon', icone: '↪️', titre: 'Le couloir qui tourne',
    consigne: 'Suis le couloir jusqu\'à l\'étoile. Il ne tourne qu\'à droite… mais jamais au même endroit.',
    familles: ['debut', 'bouger', 'etoile', 'repeter', 'si', 'tantQue'],
    hasard: true,
    grille: (graine) => tournant(graine),
    essais: () => Array.from({ length: 30 }, (_, k) => tournant(2000 + k)),
    juger: jugerEtoiles,
    solution: () => prog(tantQue('ici', 'pas-etoile', si('devant', 'passage', [avancer()], [droite()])), ramasser()),
  },
  {
    id: 'boite', icone: '📦', titre: 'Compte tes pas',
    consigne: 'Va jusqu\'au mur, et compte tes pas dans la boîte 📦 : à la fin, la boîte doit dire combien de cases le robot a avancé.',
    familles: ['debut', 'bouger', 'repeter', 'si', 'tantQue', 'boite'],
    hasard: true,
    grille: (graine) => couloir(2 + Math.floor(hasardGraine(graine)() * 8), { etoile: false }),
    essais: () => Array.from({ length: 8 }, (_, k) => couloir(2 + k, { etoile: false })),
    juger(e) {
      if (e.erreur) return { ok: false, texte: e.erreur.texte };
      const [x, y] = voisine(e, 'devant');
      if (!estMur(e.g, x, y)) return { ok: false, texte: 'Le robot ne s\'est pas arrêté contre le mur.' };
      if (e.boite !== e.avances) return { ok: false, texte: `Le robot a avancé de ${e.avances} case${e.avances > 1 ? 's' : ''}, mais la boîte dit ${e.boite}.` };
      return { ok: true, texte: `Le robot a avancé de ${e.avances} cases, et la boîte dit bien ${e.boite}.` };
    },
    solution: () => prog(tantQue('devant', 'passage', avancer(), ajouter(1))),
  },
  {
    id: 'libre', icone: '🌟', titre: 'Le bac à sable', libre: true,
    consigne: 'Pas de défi : tous les blocs, une grande grille, et tes idées.',
    familles: ['debut', 'bouger', 'etoile', 'repeter', 'si', 'tantQue', 'boite'],
    grille: () => grille(['>...#....', '.##.#.##.', '.#..*..#.', '.#.####*.', '*.......#']),
    juger(e) {
      if (e.erreur) return { ok: false, texte: e.erreur.texte };
      return { ok: true, texte: `Programme fini : ${e.ramassees} étoile${e.ramassees > 1 ? 's' : ''} ramassée${e.ramassees > 1 ? 's' : ''}, la boîte dit ${e.boite}.` };
    },
    solution: () => prog(repeter(3, avancer()), droite(), repeter(2, avancer()), gauche(), avancer(), ramasser()),
  },
];
export const defi = (id) => DEFIS.find((d) => d.id === id);

/**
 * Le verdict complet : le juge sur la grille montrée, la règle du nombre de blocs, puis (défis au hasard)
 * toutes les grilles d'essai. → { ok, texte, autre? (la grille où ça ne marche pas) }
 */
export function verdict(d, e, programme) {
  const v = d.juger(e);
  if (!v.ok || d.libre) return v;
  if (d.maxBlocs) {
    const n = compter(programme);
    if (n > d.maxBlocs) return { ok: false, texte: `Ça marche… mais avec ${n} blocs. Le défi : ${d.maxBlocs} blocs au plus. Le bloc « répéter » peut t'aider.` };
  }
  if (d.essais) {
    const l = d.essais();
    for (const g of l) {
      const r = d.juger(toutDeSuite(programme, g));
      if (!r.ok) return { ok: false, texte: `Sur cette grille-ci, ça marche. Mais j'ai essayé ton programme sur ${l.length} autres grilles, et sur celle que je te montre maintenant, ça ne marche pas : ${r.texte}`, autre: g };
    }
    return { ok: true, texte: `${v.texte} Et ton programme marche aussi sur les ${l.length} autres grilles que j'ai essayées !` };
  }
  return v;
}
