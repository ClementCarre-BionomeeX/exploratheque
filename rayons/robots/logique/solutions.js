// SPDX-License-Identifier: LGPL-3.0-or-later
// Les montages de référence de chaque niveau. Ils servent :
//   - aux tests (chaque niveau est faisable, la bibliothèque se construit niveau après niveau) ;
//   - au MODE LIBRE : « tout débloquer » donne ces boîtes « de l'usine », SCELLÉES 🔒 (on ne peut pas les ouvrir :
//     ce serait donner la solution). Choix C-L5 dans rayons/robots/QUESTIONS.md.
// Les livres ne les montrent jamais.
import { niveau as trouverNiveau, piecesFixes } from './niveaux.js';
import { definirBoite } from './moteur.js';

/**
 * Petit langage de montage : pieces = { id: 'type' | ['boite', 'NOM'] | ['regrouper', 4] },
 * fils = ['source>cible.broche', …] ; « e-A » = interrupteur A, « s-S » = lampe S, « h » = horloge ;
 * une source sans « .broche » veut dire sa sortie « S ».
 */
export function monter(idNiveau, pieces, fils) {
  const n = trouverNiveau(idNiveau);
  const sch = { pieces: piecesFixes(n), fils: [] };
  let k = 0;
  for (const [id, t] of Object.entries(pieces)) {
    const p = { id, x: 200 + (k % 4) * 130, y: 40 + Math.floor(k / 4) * 110 };
    if (Array.isArray(t)) { p.type = t[0]; if (t[0] === 'boite') p.boite = t[1]; else p.largeur = t[1]; } else p.type = t;
    sch.pieces.push(p); k++;
  }
  for (const f of fils) {
    const [a, b] = f.split('>');
    const [ida, bra = 'S'] = a.split('.');
    const [idb, brb = 'A'] = b.split('.');
    sch.fils.push({ de: [ida, bra], vers: [idb, brb] });
  }
  return sch;
}

const S = {
  'nand-non': () => monter('nand-non', { n: 'nonet' }, ['e-A>n.A', 'e-A>n.B', 'n>s-S']),
  'nand-et': () => monter('nand-et', { a: 'nonet', b: 'nonet' }, ['e-A>a.A', 'e-B>a.B', 'a>b.A', 'a>b.B', 'b>s-S']),
  'nand-ou': () => monter('nand-ou', { na: 'nonet', nb: 'nonet', o: 'nonet' }, ['e-A>na.A', 'e-A>na.B', 'e-B>nb.A', 'e-B>nb.B', 'na>o.A', 'nb>o.B', 'o>s-S']),
  oux: () => monter('oux', { o: 'ou', n: 'nonet', e: 'et' }, ['e-A>o.A', 'e-B>o.B', 'e-A>n.A', 'e-B>n.B', 'o>e.A', 'n>e.B', 'e>s-S']),
  mux: () => monter('mux', { nc: 'non', a: 'et', b: 'et', o: 'ou' }, ['e-C>nc.A', 'e-A>a.A', 'nc>a.B', 'e-B>b.A', 'e-C>b.B', 'a>o.A', 'b>o.B', 'o>s-S']),
  dec: () => monter('dec', { nx: 'non', ny: 'non', a0: 'et', a1: 'et', a2: 'et', a3: 'et' }, [
    'e-X>nx.A', 'e-Y>ny.A', 'nx>a0.A', 'ny>a0.B', 'nx>a1.A', 'e-Y>a1.B', 'e-X>a2.A', 'ny>a2.B', 'e-X>a3.A', 'e-Y>a3.B',
    'a0>s-S0', 'a1>s-S1', 'a2>s-S2', 'a3>s-S3']),
  mux4: () => monter('mux4', { sa: ['separer', 4], sb: ['separer', 4], m0: ['boite', 'AIGUILLEUR'], m1: ['boite', 'AIGUILLEUR'], m2: ['boite', 'AIGUILLEUR'], m3: ['boite', 'AIGUILLEUR'], r: ['regrouper', 4] },
    ['e-A>sa.A', 'e-B>sb.A', ...[0, 1, 2, 3].flatMap((i) => [`sa.${i}>m${i}.A`, `sb.${i}>m${i}.B`, `e-C>m${i}.C`, `m${i}.S>r.${i}`]), 'r>s-S']),
  clignotant: () => monter('clignotant', { n: 'non' }, ['h>n.A', 'n>s-G', 'h>s-D']),
  rs: () => monter('rs', { a: 'nonou', b: 'nonou' }, ['e-E>a.A', 'b>a.B', 'e-M>b.A', 'a>b.B', 'a>s-Q']),
  verrou: () => monter('verrou', { nd: 'non', m: 'et', e: 'et', rs: ['boite', 'RS'] }, ['e-D>m.A', 'e-O>m.B', 'e-D>nd.A', 'nd>e.A', 'e-O>e.B', 'm>rs.M', 'e>rs.E', 'rs.Q>s-Q']),
  'bascule-d': () => monter('bascule-d', { nh: 'non', v1: ['boite', 'VERROU'], v2: ['boite', 'VERROU'] }, ['h>nh.A', 'e-D>v1.D', 'nh>v1.O', 'v1.Q>v2.D', 'h>v2.O', 'v2.Q>s-Q']),
  registre4: () => monter('registre4', { m: ['boite', 'AIGUILLEUR-4'], sm: ['separer', 4], b0: ['boite', 'BASCULE-D'], b1: ['boite', 'BASCULE-D'], b2: ['boite', 'BASCULE-D'], b3: ['boite', 'BASCULE-D'], r: ['regrouper', 4] },
    ['r>m.A', 'e-D>m.B', 'e-C>m.C', 'm>sm.A', ...[0, 1, 2, 3].flatMap((i) => [`sm.${i}>b${i}.D`, `b${i}.Q>r.${i}`]), 'r>s-Q']),
  registre8: () => monter('registre8', { sd: ['separer', 8], bas: ['regrouper', 4], haut: ['regrouper', 4], r1: ['boite', 'REGISTRE-4'], r2: ['boite', 'REGISTRE-4'], s1: ['separer', 4], s2: ['separer', 4], q: ['regrouper', 8] },
    ['e-D>sd.A', ...[0, 1, 2, 3].flatMap((i) => [`sd.${i}>bas.${i}`, `sd.${i + 4}>haut.${i}`, `s1.${i}>q.${i}`, `s2.${i}>q.${i + 4}`]),
      'bas>r1.D', 'haut>r2.D', 'e-C>r1.C', 'e-C>r2.C', 'r1.Q>s1.A', 'r2.Q>s2.A', 'q>s-Q']),
  compteur: () => monter('compteur', {
    b0: ['boite', 'BASCULE-D'], b1: ['boite', 'BASCULE-D'], b2: ['boite', 'BASCULE-D'], b3: ['boite', 'BASCULE-D'],
    n0: 'non', x1: ['boite', 'OU-X'], x2: ['boite', 'OU-X'], x3: ['boite', 'OU-X'], a1: 'et', a2: 'et', r: ['regrouper', 4],
  }, ['b0.Q>n0.A', 'n0>b0.D', 'b1.Q>x1.A', 'b0.Q>x1.B', 'x1.S>b1.D', 'b0.Q>a1.A', 'b1.Q>a1.B', 'b2.Q>x2.A', 'a1>x2.B', 'x2.S>b2.D',
    'a1>a2.A', 'b2.Q>a2.B', 'b3.Q>x3.A', 'a2>x3.B', 'x3.S>b3.D', ...[0, 1, 2, 3].map((i) => `b${i}.Q>r.${i}`), 'r>s-N']),
};
export const SOLUTIONS = S;

/** La boîte d'usine (scellée) d'un niveau, construite avec les boîtes d'usine des niveaux d'avant */
export function boiteUsine(idNiveau) {
  const n = trouverNiveau(idNiveau);
  if (!n.donne || !n.donne.boite || !S[idNiveau]) return null;
  return definirBoite(n.donne.boite, S[idNiveau](), { icone: n.donne.icone, scellee: true, niveau: idNiveau });
}
