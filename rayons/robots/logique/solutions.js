// SPDX-License-Identifier: LGPL-3.0-or-later
// Les montages de référence de chaque niveau. Ils servent :
//   - aux tests (chaque niveau est faisable, la bibliothèque se construit niveau après niveau) ;
//   - au MODE LIBRE : « tout débloquer » donne ces boîtes « de l'usine », SCELLÉES 🔒 (on ne peut pas les ouvrir :
//     ce serait donner la solution). Choix C-L5 dans rayons/robots/QUESTIONS.md.
// Les livres ne les montrent jamais.
import { niveau as trouverNiveau, piecesFixes } from './niveaux.js';
import { definirBoite } from './moteur.js';
import { LIGNES, LIGNES_SOURIS } from './emulateur.js';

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

const k4 = [0, 1, 2, 3], k8 = [0, 1, 2, 3, 4, 5, 6, 7];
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
  // ---------- le calcul (vague 2) ----------
  'demi-add': () => monter('demi-add', { x: ['boite', 'OU-X'], e: 'et' }, ['e-A>x.A', 'e-B>x.B', 'e-A>e.A', 'e-B>e.B', 'x.S>s-S', 'e>s-Rs']),
  'add-complet': () => monter('add-complet', { h1: ['boite', 'DEMI-ADD'], h2: ['boite', 'DEMI-ADD'], o: 'ou' },
    ['e-A>h1.A', 'e-B>h1.B', 'h1.S>h2.A', 'e-Re>h2.B', 'h2.S>s-S', 'h1.Rs>o.A', 'h2.Rs>o.B', 'o>s-Rs']),
  add4: () => monter('add4', { sa: ['separer', 4], sb: ['separer', 4], a0: ['boite', 'ADD-1'], a1: ['boite', 'ADD-1'], a2: ['boite', 'ADD-1'], a3: ['boite', 'ADD-1'], r: ['regrouper', 4] },
    ['e-A>sa.A', 'e-B>sb.A', 'e-Re>a0.Re', ...[0, 1, 2, 3].flatMap((i) => [`sa.${i}>a${i}.A`, `sb.${i}>a${i}.B`, `a${i}.S>r.${i}`, i < 3 ? `a${i}.Rs>a${i + 1}.Re` : 'a3.Rs>s-Rs']), 'r>s-S']),
  add8: () => monter('add8', { sa: ['separer', 8], sb: ['separer', 8], al: ['regrouper', 4], ah: ['regrouper', 4], bl: ['regrouper', 4], bh: ['regrouper', 4],
    lo: ['boite', 'ADD-4'], hi: ['boite', 'ADD-4'], sl: ['separer', 4], sh: ['separer', 4], r: ['regrouper', 8] },
  ['e-A>sa.A', 'e-B>sb.A', ...[0, 1, 2, 3].flatMap((i) => [`sa.${i}>al.${i}`, `sa.${i + 4}>ah.${i}`, `sb.${i}>bl.${i}`, `sb.${i + 4}>bh.${i}`, `sl.${i}>r.${i}`, `sh.${i}>r.${i + 4}`]),
    'al>lo.A', 'bl>lo.B', 'ah>hi.A', 'bh>hi.B', 'e-Re>lo.Re', 'lo.Rs>hi.Re', 'hi.Rs>s-Rs', 'lo.S>sl.A', 'hi.S>sh.A', 'r>s-S']),
  non8: () => monter('non8', { sa: ['separer', 8], ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`n${i}`, 'non'])), r: ['regrouper', 8] },
    ['e-A>sa.A', ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [`sa.${i}>n${i}.A`, `n${i}>r.${i}`]), 'r>s-S']),
  sous8: () => monter('sous8', { n: ['boite', 'NON-8'], add: ['boite', 'ADD-8'], un: 'non' },
    ['e-B>n.A', 'e-A>add.A', 'n.S>add.B', 'un>add.Re', 'add.S>s-S', 'add.Rs>s-Rs']),
  zero8: () => monter('zero8', { sa: ['separer', 8], o0: 'ou', o1: 'ou', o2: 'ou', o3: 'ou', o4: 'ou', o5: 'ou', o6: 'ou', n: 'non' },
    ['e-A>sa.A', ...[0, 1, 2, 3].flatMap((i) => [`sa.${2 * i}>o${i}.A`, `sa.${2 * i + 1}>o${i}.B`]), 'o0>o4.A', 'o1>o4.B', 'o2>o5.A', 'o3>o5.B', 'o4>o6.A', 'o5>o6.B', 'o6>n.A', 'n>s-Z']),
  comparer: () => monter('comparer', { s: ['boite', 'SOUS-8'], z: ['boite', 'ZÉRO'], n: 'non' },
    ['e-A>s.A', 'e-B>s.B', 's.S>z.A', 'z.Z>s-EG', 's.Rs>n.A', 'n>s-PP']),
  et8: () => bitABit('et8', 'et'),
  ou8: () => bitABit('ou8', 'ou'),
  decalage: () => monter('decalage', { sa: ['separer', 8], g: ['regrouper', 8], d: ['regrouper', 8] },
    ['e-A>sa.A', ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [`sa.${i}>g.${i + 1}`, `sa.${i + 1}>d.${i}`]), 'g>s-G', 'd>s-D']),
  mux8: () => monter('mux8', { sa: ['separer', 8], sb: ['separer', 8], al: ['regrouper', 4], ah: ['regrouper', 4], bl: ['regrouper', 4], bh: ['regrouper', 4],
    lo: ['boite', 'AIGUILLEUR-4'], hi: ['boite', 'AIGUILLEUR-4'], sl: ['separer', 4], sh: ['separer', 4], r: ['regrouper', 8] },
  ['e-A>sa.A', 'e-B>sb.A', ...[0, 1, 2, 3].flatMap((i) => [`sa.${i}>al.${i}`, `sa.${i + 4}>ah.${i}`, `sb.${i}>bl.${i}`, `sb.${i + 4}>bh.${i}`, `sl.${i}>r.${i}`, `sh.${i}>r.${i + 4}`]),
    'al>lo.A', 'bl>lo.B', 'ah>hi.A', 'bh>hi.B', 'e-C>lo.C', 'e-C>hi.C', 'lo.S>sl.A', 'hi.S>sh.A', 'r>s-S']),
  selecteur: () => monter('selecteur', { so: ['separer', 2], m1: ['boite', 'AIGUILLEUR-8'], m2: ['boite', 'AIGUILLEUR-8'], m3: ['boite', 'AIGUILLEUR-8'] },
    ['e-OP>so.A', 'e-A>m1.A', 'e-B>m1.B', 'so.0>m1.C', 'e-C>m2.A', 'e-D>m2.B', 'so.0>m2.C', 'm1.S>m3.A', 'm2.S>m3.B', 'so.1>m3.C', 'm3.S>s-S']),
  ual: () => monter('ual', { add: ['boite', 'ADD-8'], sub: ['boite', 'SOUS-8'], et: ['boite', 'ET-8'], ou: ['boite', 'OU-8'], sel: ['boite', 'SÉLECTEUR'], z: ['boite', 'ZÉRO'],
    so: ['separer', 2], mr: ['boite', 'AIGUILLEUR'], n1: 'non', k: 'et' },
  ['e-A>add.A', 'e-B>add.B', 'e-A>sub.A', 'e-B>sub.B', 'e-A>et.A', 'e-B>et.B', 'e-A>ou.A', 'e-B>ou.B',
    'add.S>sel.A', 'sub.S>sel.B', 'et.S>sel.C', 'ou.S>sel.D', 'e-OP>sel.OP', 'sel.S>s-S', 'sel.S>z.A', 'z.Z>s-Z',
    'e-OP>so.A', 'add.Rs>mr.A', 'sub.Rs>mr.B', 'so.0>mr.C', 'so.1>n1.A', 'mr.S>k.A', 'n1>k.B', 'k>s-Rs']),
  acu: () => monter('acu', { reg: ['boite', 'REGISTRE-8'], u: ['boite', 'UAL'], m: ['boite', 'AIGUILLEUR-8'], z: ['boite', 'ZÉRO'] },
    ['reg.Q>u.A', 'e-N>u.B', 'e-OP>u.OP', 'u.S>m.A', 'e-N>m.B', 'e-P>m.C', 'm.S>reg.D', 'e-E>reg.C', 'reg.Q>s-ACC', 'reg.Q>z.A', 'z.Z>s-Z']),
  // ---------- le bus et la mémoire vive (vague 3) ----------
  robinet: () => monter('robinet', { r: ['regrouper', 8], et: ['boite', 'ET-8'] }, [...k8.map((i) => `e-P>r.${i}`), 'e-D>et.A', 'r>et.B', 'et.S>s-S']),
  bus: () => monter('bus', { ra: ['boite', 'ROBINET-8'], rb: ['boite', 'ROBINET-8'], rc: ['boite', 'ROBINET-8'], o1: ['boite', 'OU-8'], o2: ['boite', 'OU-8'],
    g1: 'et', g2: 'et', g3: 'et', u1: 'ou', u2: 'ou' },
  ['e-A>ra.D', 'e-PA>ra.P', 'e-B>rb.D', 'e-PB>rb.P', 'e-C>rc.D', 'e-PC>rc.P', 'ra.S>o1.A', 'rb.S>o1.B', 'o1.S>o2.A', 'rc.S>o2.B', 'o2.S>s-BUS',
    'e-PA>g1.A', 'e-PB>g1.B', 'e-PA>g2.A', 'e-PC>g2.B', 'e-PB>g3.A', 'e-PC>g3.B', 'g1>u1.A', 'g2>u1.B', 'u1>u2.A', 'g3>u2.B', 'u2>s-CONFLIT']),
  case: () => monter('case', { reg: ['boite', 'REGISTRE-8'], rob: ['boite', 'ROBINET-8'] }, ['e-D>reg.D', 'e-E>reg.C', 'reg.Q>rob.D', 'e-L>rob.P', 'rob.S>s-S']),
  ram4: () => monter('ram4', { so: ['separer', 2], dec: ['boite', 'DÉCODEUR'], ...Object.fromEntries(k4.map((i) => [`w${i}`, 'et'])), ...Object.fromEntries(k4.map((i) => [`c${i}`, ['boite', 'CASE']])),
    o1: ['boite', 'OU-8'], o2: ['boite', 'OU-8'], o3: ['boite', 'OU-8'] },
  ['e-AD>so.A', 'so.1>dec.X', 'so.0>dec.Y', ...k4.flatMap((i) => [`dec.S${i}>w${i}.A`, `e-E>w${i}.B`, `w${i}>c${i}.E`, `e-D>c${i}.D`, `dec.S${i}>c${i}.L`]),
    'c0.S>o1.A', 'c1.S>o1.B', 'c2.S>o2.A', 'c3.S>o2.B', 'o1.S>o3.A', 'o2.S>o3.B', 'o3.S>s-S']),
  ram: () => ramDe('ram', 4, 'RAM-4'),
  ram64: () => ramDe('ram64', 6, 'RAM-16'),
  ram256: () => ramDe('ram256', 8, 'RAM-64'),
  // ---------- suivre un programme (vague 3) ----------
  cp: () => monter('cp', { reg: ['boite', 'REGISTRE-4'], add: ['boite', 'ADD-4'], un: 'non', m1: ['boite', 'AIGUILLEUR-4'], m2: ['boite', 'AIGUILLEUR-4'], o1: 'ou', o2: 'ou' },
    ['reg.Q>add.A', 'un>add.Re', 'add.S>m1.A', 'e-N>m1.B', 'e-S>m1.C', 'm1.S>m2.A', 'e-R>m2.C', 'm2.S>reg.D', 'e-A>o1.A', 'e-S>o1.B', 'o1>o2.A', 'e-R>o2.B', 'o2>reg.C', 'reg.Q>s-CP']),
  ri: () => monter('ri', { reg: ['boite', 'REGISTRE-8'], sp: ['separer', 8], hi: ['regrouper', 4], lo: ['regrouper', 4] },
    ['e-I>reg.D', 'e-C>reg.C', 'reg.Q>sp.A', ...k4.flatMap((i) => [`sp.${i}>lo.${i}`, `sp.${i + 4}>hi.${i}`]), 'hi>s-CODE', 'lo>s-ADR']),
  // ---------- l'ordinateur (vague 4) ----------
  // le séquenceur : deux bascules se passent le relais (T0 → T1 → T2), T0 = « ni T1, ni T2, ni ARRÊT » ; une bascule garde ARRÊT
  sequenceur: () => monter('sequenceur', { nr: 'non', b1: ['boite', 'BASCULE-D'], b2: ['boite', 'BASCULE-D'], ba: ['boite', 'BASCULE-D'], g1: 'et', g2: 'et', o: 'ou', g3: 'et', o12: 'ou', t0: 'nonou' },
    ['e-R>nr.A', 't0>g1.A', 'nr>g1.B', 'g1>b1.D', 'b1.Q>g2.A', 'nr>g2.B', 'g2>b2.D', 'ba.Q>o.A', 'e-STOP>o.B', 'o>g3.A', 'nr>g3.B', 'g3>ba.D',
      'b1.Q>o12.A', 'b2.Q>o12.B', 'o12>t0.A', 'ba.Q>t0.B', 't0>s-T0', 'b1.Q>s-T1', 'b2.Q>s-T2', 'ba.Q>s-ARRÊT']),
  // le décodeur d'instructions : une grille 2 × 4 (rangée = les 2 grands fils, colonne = les 2 petits), une porte ET par case
  'decodeur-instr': () => monter('decodeur-instr', { sc: ['separer', 4], lo: ['boite', 'DÉCODEUR'], hi: ['boite', 'DÉCODEUR'], ...Object.fromEntries(k8.map((k) => [`g${k}`, 'et'])) },
    ['e-CODE>sc.A', 'sc.1>lo.X', 'sc.0>lo.Y', 'sc.3>hi.X', 'sc.2>hi.Y', ...k8.flatMap((k) => [`lo.S${k % 4}>g${k}.A`, `hi.S${k >> 2}>g${k}.B`, `g${k}>s-${LIGNES[k]}`])]),
  // l'unité de contrôle : chaque signal de T2 = T2 ET (des lignes du décodeur) ; ceux de T0 = T0
  uc: () => monter('uc', { dc: ['boite', 'DÉCODEUR-CODE'], o1: 'ou', o2: 'ou', a1: 'et', pr: 'ou', o3: 'ou', a2: 'et', a3: 'et', o4: 'ou', a4: 'et', rg: ['regrouper', 2], a5: 'et', a6: 'et', a7: 'et' },
    ['e-CODE>dc.CODE', 'dc.CHARGER>o1.A', 'dc.ADD>o1.B', 'o1>o2.A', 'dc.SOUS>o2.B', 'e-T2>a1.A', 'o2>a1.B', 'a1>s-EA', 'e-T0>pr.A', 'a1>pr.B', 'pr>s-PR',
      'dc.RANGER>o3.A', 'dc.AFF>o3.B', 'e-T2>a2.A', 'o3>a2.B', 'a2>s-PA', 'e-T0>s-EI', 'e-T0>s-AV',
      'dc.SAUTZ>a3.A', 'e-Z>a3.B', 'dc.SAUT>o4.A', 'a3>o4.B', 'e-T2>a4.A', 'o4>a4.B', 'a4>s-SA', 'dc.CHARGER>s-P', 'dc.SOUS>rg.0', 'rg>s-OP',
      'e-T2>a5.A', 'dc.RANGER>a5.B', 'a5>s-ER', 'e-T2>a6.A', 'dc.AFF>a6.B', 'a6>s-EE', 'e-T2>a7.A', 'dc.STOP>a7.B', 'a7>s-STOP']),
  // le processeur : tout autour du bus
  processeur: () => monter('processeur', { seq: ['boite', 'SÉQUENCEUR'], uc: ['boite', 'UC'], cp: ['boite', 'CP'], ad: ['boite', 'AIGUILLEUR-4'], ram: ['boite', 'RAM-16'],
    bus: ['boite', 'BUS'], ri: ['boite', 'RI'], acu: ['boite', 'ACU'], ecr: ['boite', 'REGISTRE-8'] }, FILS_PROCESSEUR),
  // ---------- le processeur labyrinthe (étape A) ----------
  // le décodeur de la souris : codes 10xx → les 2 petits fils dans un DÉCODEUR, ET « fil 8 ET NON fil 4 »
  'decodeur-souris': () => monter('decodeur-souris', { sc: ['separer', 4], dec: ['boite', 'DÉCODEUR'], n4: 'non', en: 'et', ...Object.fromEntries(k4.map((k) => [`g${k}`, 'et'])) },
    ['e-CODE>sc.A', 'sc.1>dec.X', 'sc.0>dec.Y', 'sc.2>n4.A', 'sc.3>en.A', 'n4>en.B', ...k4.flatMap((k) => [`dec.S${k}>g${k}.A`, `en>g${k}.B`, `g${k}>s-${LIGNES_SOURIS[k]}`])]),
  // l'UC de la souris : l'UC d'avant, deux signaux modifiés (EA, P) et quatre nouveaux
  'uc-souris': () => monter('uc-souris', { uc: ['boite', 'UC'], ds: ['boite', 'DÉCODEUR-SOURIS'], a1: 'et', o1: 'ou', o2: 'ou', a2: 'et', a3: 'et', a4: 'et' },
    ['e-CODE>uc.CODE', 'e-Z>uc.Z', 'e-T0>uc.T0', 'e-T2>uc.T2', 'e-CODE>ds.CODE',
      ...['PR', 'PA', 'EI', 'AV', 'SA', 'OP', 'ER', 'EE', 'STOP'].map((x) => `uc.${x}>s-${x}`),
      'e-T2>a1.A', 'ds.REGARDER>a1.B', 'uc.EA>o1.A', 'a1>o1.B', 'o1>s-EA', 'a1>s-PL', 'uc.P>o2.A', 'ds.REGARDER>o2.B', 'o2>s-P',
      'e-T2>a2.A', 'ds.AVANCER>a2.B', 'a2>s-MAV', 'e-T2>a3.A', 'ds.GAUCHE>a3.B', 'a3>s-MTG', 'e-T2>a4.A', 'ds.DROITE>a4.B', 'a4>s-MTD']),
  // le processeur labyrinthe : le processeur, l'UC-SOURIS, et le périphérique sur la 3e place du bus
  'processeur-souris': () => monter('processeur-souris', { seq: ['boite', 'SÉQUENCEUR'], uc: ['boite', 'UC-SOURIS'], cp: ['boite', 'CP'], ad: ['boite', 'AIGUILLEUR-4'], ram: ['boite', 'RAM-16'],
    bus: ['boite', 'BUS'], ri: ['boite', 'RI'], acu: ['boite', 'ACU'], ecr: ['boite', 'REGISTRE-8'], lab: ['boite', 'LABYRINTHE'] },
  [...FILS_PROCESSEUR, 'lab.S>bus.C', 'uc.PL>bus.PC', 'ri.ADR>lab.Q', 'uc.MAV>lab.AV', 'uc.MTG>lab.TG', 'uc.MTD>lab.TD']),
};
export const SOLUTIONS = S;
/** Les fils du processeur (le labyrinthe les reprend tous) */
const FILS_PROCESSEUR = ['e-R>seq.R', 'e-R>cp.R', 'uc.STOP>seq.STOP', 'seq.T0>uc.T0', 'seq.T2>uc.T2', 'seq.ARRÊT>s-ARRÊT', 'ri.CODE>uc.CODE', 'acu.Z>uc.Z',
  'cp.CP>ad.B', 'ri.ADR>ad.A', 'seq.T0>ad.C', 'ad.S>ram.AD', 'ri.ADR>cp.N', 'uc.AV>cp.A', 'uc.SA>cp.S',
  'ram.S>bus.A', 'uc.PR>bus.PA', 'acu.ACC>bus.B', 'uc.PA>bus.PB', 'bus.BUS>ri.I', 'uc.EI>ri.C',
  'bus.BUS>acu.N', 'uc.OP>acu.OP', 'uc.P>acu.P', 'uc.EA>acu.E', 'bus.BUS>ram.D', 'uc.ER>ram.E', 'bus.BUS>ecr.D', 'uc.EE>ecr.C', 'ecr.Q>s-ÉCRAN', 'uc.EE>s-AFF'];

/**
 * Le périphérique « labyrinthe 5 × 5 » : une boîte d'usine scellée, comme un afficheur qu'on achète. Dedans, pas de
 * portes : un petit modèle (logique/souris.js, choix C-L62). Ses broches : AV, TG, TD, Q (4 fils) → S (8 fils).
 */
export function boiteLabyrinthe() {
  const pieces = [['AV', 1], ['TG', 1], ['TD', 1], ['Q', 4]].map(([nom, largeur], k) => ({ id: `e-${nom}`, type: 'interrupteur', nom, largeur, x: 20, y: 40 + k * 90, fixe: true }));
  pieces.push({ id: 's-S', type: 'lampe', nom: 'S', largeur: 8, x: 300, y: 40, fixe: true });
  return definirBoite('LABYRINTHE', { pieces, fils: [] }, { icone: '🐭', scellee: true, peripherique: true, modele: { type: 'labyrinthe' } });
}

/**
 * Une RAM de 2^ad cases faite de 4 mémoires de 2^(ad−2) : les petits fils de AD vont à toutes ; les 2 grands
 * choisissent laquelle écrit (décodeur + ET avec E) et laquelle on lit (sélecteur à 4 voies).
 */
function ramDe(id, ad, sous) {
  const p = ad - 2;
  return monter(id, { sa: ['separer', ad], lo: ['regrouper', p], hi: ['regrouper', 2], dec: ['boite', 'DÉCODEUR'],
    ...Object.fromEntries(k4.map((i) => [`w${i}`, 'et'])), ...Object.fromEntries(k4.map((i) => [`m${i}`, ['boite', sous]])), sel: ['boite', 'SÉLECTEUR'] },
  ['e-AD>sa.A', ...Array.from({ length: p }, (_, i) => `sa.${i}>lo.${i}`), `sa.${p}>hi.0`, `sa.${p + 1}>hi.1`, `sa.${p + 1}>dec.X`, `sa.${p}>dec.Y`,
    ...k4.flatMap((i) => [`dec.S${i}>w${i}.A`, `e-E>w${i}.B`, `lo>m${i}.AD`, `e-D>m${i}.D`, `w${i}>m${i}.E`]),
    'm0.S>sel.A', 'm1.S>sel.B', 'm2.S>sel.C', 'm3.S>sel.D', 'hi>sel.OP', 'sel.S>s-S']);
}

/** ET-8 et OU-8 : 8 portes, une par rang de fil */
function bitABit(id, porte) {
  const k8 = [0, 1, 2, 3, 4, 5, 6, 7];
  return monter(id, { sa: ['separer', 8], sb: ['separer', 8], ...Object.fromEntries(k8.map((i) => [`g${i}`, porte])), r: ['regrouper', 8] },
    ['e-A>sa.A', 'e-B>sb.A', ...k8.flatMap((i) => [`sa.${i}>g${i}.A`, `sb.${i}>g${i}.B`, `g${i}>r.${i}`]), 'r>s-S']);
}

/** La boîte d'usine (scellée) d'un niveau, construite avec les boîtes d'usine des niveaux d'avant */
export function boiteUsine(idNiveau) {
  const n = trouverNiveau(idNiveau);
  if (!n.donne || !n.donne.boite || !S[idNiveau]) return null;
  return definirBoite(n.donne.boite, S[idNiveau](), { icone: n.donne.icone, scellee: true, niveau: idNiveau, ...(n.donne.modele ? { modele: n.donne.modele } : {}) });
}
