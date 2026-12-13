// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Programmes de dés de l'atelier à blocs (sans page : marche dans node)
// =====================================================================
//
// Les blocs de l'atelier (atelier-blockly.js) sont lus en un PROGRAMME :
// un simple objet, que ce fichier sait
//   - calculer EXACTEMENT avec le moteur des.js (tous les cas, fractions) ;
//   - lancer au hasard (pour la simulation) ;
//   - lire en français, et écrire en une petite ligne (« 3D6 : petit + grand − moyen »).
//
// Depuis le 09/12, le résultat n'est plus une expression emboîtée (blocs ronds dans des trous ronds,
// trop durs à manipuler au doigt) mais une PILE DE LIGNES, lue comme une recette :
//   « je prends le plus petit dé », « j'ajoute le plus grand dé », « j'enlève le dé du milieu ».
// Une valeur, « ce que j'ai », passe de ligne en ligne (elle vaut 0 au départ) ; à la fin, c'est le résultat.
//
// ---------------------------------------------------------------------
//  Programme
// ---------------------------------------------------------------------
//   { des: [{ n: 3, faces: 6 }, { n: 1, faces: 20 }],      groupes de dés, dans l'ordre
//     relances: [ { t: 'chaque', op: '=', v: 1, fois: 1 },  relancer chaque dé qui fait 1
//                 { t: 'tout', c: <test>, fois: 2 } ],      tout relancer si <test> (« ce que j'ai » = le résultat)
//     etapes: [ <ligne>, … ] }
//
//  Lignes (chacune peut porter id = l'identifiant du bloc) :
//   { t: 'calc', verbe, quoi: <source> }
//        verbe : 'prendre' | 'ajouter' | 'enlever' | 'multiplier' | 'max' | 'min' | 'ecart'
//   { t: 'garder', k, sens: 'grands'|'petits' }    je garde les k plus grands dés (les lignes suivantes
//                                                   ne voient plus que ces dés, dans leur ordre de lancer)
//   { t: 'si', c: <test>, alors: [<ligne>…], sinon: [<ligne>…] }
//
//  Sources (ce qu'on prend, ajoute…) :  { f, p }
//   f : 'somme' | 'grand' | 'petit' | 'milieu' | 'numero' (p = n° dans l'ordre de lancer)
//       | 'rang' (p = n° des dés rangés du plus petit au plus grand) | 'compter' (p = la face comptée)
//       | 'doubles' | 'nombre' (p = le nombre) | 'acc' (ce que j'ai)
//  Tests :  { t: 'motif', m: 'double'|'pareils'|'differents' }   { t: 'cmp', a: <source>, op: '='|'≠'|'<'|'≤'|'>'|'≥', v }
//           { t: 'et' | 'ou', a: <test>, b: <test> }   deux questions : « et » = les deux vraies, « ou » = au moins une
//           (dans les blocs, une seule ligne de plus sous la question, avec le menu « et / ou » : pas d'emboîtement)
//
// ---------------------------------------------------------------------
//  Fonctions
// ---------------------------------------------------------------------
//   preparer(prog) → { des, regle, calculer() → Resultat (des.js), tirer(hasard), source(), relances, calcul(v) }
//                    lance ErreurProgramme (message gentil, .id du bloc fautif) si quelque chose cloche
//   lire(prog) → phrases françaises     ligne(prog) → '3D6 : petit + grand − moyen'
//   recetteVersProgramme(recette)       une recette de classiques.js en programme
//   duel(resA, resB) → { a, egal, b }   chances exactes que A batte B, égalité, B batte A
//   utiliseNombre(prog)                 le résultat utilise-t-il un nombre tapé (« le nombre 6 ») ?
//
//  Relances : une vraie règle pourrait relancer sans fin. Ici on relance AU PLUS
//  « fois » fois (de 1 à MAX_RELANCES) ; au bout, on garde le dernier lancer.
//  Le calcul exact suit exactement cette règle (chances avec un dénominateur
//  « faces puissance (relances + 1) »).
// =====================================================================
import { calculer, cases, faces, nomDes, nombreDeCas, Resultat, LIMITE_CAS, REGLES } from './des.js';

export const MAX_RELANCES = 3;
export const FACES_POSSIBLES = [2, 3, 4, 6, 8, 9, 10, 12, 18, 20, 100];

// Les menus des blocs (texte du bloc, valeur) : partagés avec atelier-blockly.js
export const VERBES = [
  ['je prends', 'prendre'], ['j\'ajoute', 'ajouter'], ['j\'enlève', 'enlever'], ['je multiplie par', 'multiplier'],
  ['je garde le plus grand entre ce que j\'ai et', 'max'], ['je garde le plus petit entre ce que j\'ai et', 'min'],
  ['je prends l\'écart entre ce que j\'ai et', 'ecart'],
];
export const SOURCES = [
  ['la somme des dés', 'somme'], ['le plus grand dé', 'grand'], ['le plus petit dé', 'petit'], ['le dé du milieu', 'milieu'],
  ['le dé n°', 'numero'], ['le dé rangé n°', 'rang'], ['le nombre de', 'compter'], ['le nombre de doubles', 'doubles'],
  ['le nombre', 'nombre'],
];
/** Sources qui ont besoin d'un nombre après elles */
export const AVEC_NOMBRE = new Set(['numero', 'rang', 'compter', 'nombre']);
export const MOTIFS = [['il y a un double', 'double'], ['tous les dés sont pareils', 'pareils'], ['tous les dés sont différents', 'differents']];
export const COMPARAISONS = ['=', '≠', '<', '≤', '>', '≥'];
/** Le menu qui relie deux questions d'un « si » ('aucun' : une seule question) */
export const LIENS = [['＋ et / ou', 'aucun'], ['et', 'et'], ['ou', 'ou']];
export const DEUX_QUESTIONS = new Set(['et', 'ou']);

export class ErreurProgramme extends Error {
  constructor(message, id) { super(message); this.id = id; }
}

/** La liste des dés d'un programme : [6, 6, 6, 20] */
export function desDe(prog) { return (prog.des || []).flatMap((g) => Array(Math.max(0, g.n | 0)).fill(g.faces)); }

// ---------- Compilation : lignes → fonction ----------
// L'état qui passe de ligne en ligne : s = { g: les dés regardés (valeurs), a: ce que j'ai }
const croissant = (x, y) => x - y;

function compilerSource(q, n, id, permisAcc) {
  if (!q) throw new ErreurProgramme('Choisis ce que tu prends dans le menu.', id);
  const p = Number(q.p) || 0;
  const besoinDes = !['nombre', 'acc'].includes(q.f);
  if (besoinDes && n === 0) throw new ErreurProgramme('Il ne reste aucun dé à regarder.', id);
  switch (q.f) {
    case 'nombre': return () => p;
    case 'acc':
      if (!permisAcc) throw new ErreurProgramme('Ici, « ce que j\'ai » n\'a pas de sens.', id);
      return (s) => s.a;
    case 'somme': return (s) => { let t = 0; for (const x of s.g) t += x; return t; };
    case 'grand': return (s) => { let m = -Infinity; for (const x of s.g) if (x > m) m = x; return m; };
    case 'petit': return (s) => { let m = Infinity; for (const x of s.g) if (x < m) m = x; return m; };
    case 'milieu': { const m = Math.floor((n - 1) / 2); return (s) => s.g.slice().sort(croissant)[m]; }
    case 'numero': case 'rang': {
      if (p < 1 || p > n) throw new ErreurProgramme(`Le dé n°${p} n'existe pas : il n'y a que ${n} dé${n > 1 ? 's' : ''}.`, id);
      return q.f === 'numero' ? (s) => s.g[p - 1] : (s) => s.g.slice().sort(croissant)[p - 1];
    }
    case 'compter': return (s) => { let k = 0; for (const x of s.g) if (x === p) k++; return k; };
    case 'doubles': return (s) => nbDoubles(s.g);
    default: throw new ErreurProgramme('Choisis ce que tu prends dans le menu.', id);
  }
}
function nbDoubles(g) {
  const vus = new Map();
  for (const x of g) vus.set(x, (vus.get(x) || 0) + 1);
  let d = 0; for (const c of vus.values()) d += Math.floor(c / 2);
  return d;
}

const COMPARER = {
  '=': (x, y) => x === y, '≠': (x, y) => x !== y, '<': (x, y) => x < y,
  '≤': (x, y) => x <= y, '>': (x, y) => x > y, '≥': (x, y) => x >= y,
};
function compilerTest(c, n, id) {
  if (!c) throw new ErreurProgramme('Choisis une question dans le menu du « si ».', id);
  if (DEUX_QUESTIONS.has(c.t)) {
    const a = compilerTest(c.a, n, id); const b = compilerTest(c.b, n, id);
    return c.t === 'et' ? (s) => a(s) && b(s) : (s) => a(s) || b(s);
  }
  if (c.t === 'motif') {
    if (c.m === 'pareils') return (s) => s.g.every((x) => x === s.g[0]);
    if (c.m === 'differents') return (s) => new Set(s.g).size === s.g.length;
    return (s) => new Set(s.g).size < s.g.length;
  }
  const a = compilerSource(c.a, n, id, true);
  const v = Number(c.v) || 0;
  const op = COMPARER[c.op] || COMPARER['='];
  return (s) => op(a(s), v);
}

const VERBE_F = {
  prendre: (a, x) => x, ajouter: (a, x) => a + x, enlever: (a, x) => a - x, multiplier: (a, x) => a * x,
  max: (a, x) => Math.max(a, x), min: (a, x) => Math.min(a, x), ecart: (a, x) => Math.abs(a - x),
};

/** Compile une pile de lignes ; n = nombre de dés regardés au départ. → { f(s), n } (n à la fin) */
function compilerEtapes(liste, n) {
  const fs = [];
  for (const e of liste || []) {
    if (!e) continue;
    if (e.t === 'calc') {
      const x = compilerSource(e.quoi, n, e.id, true);
      const v = VERBE_F[e.verbe] || VERBE_F.prendre;
      fs.push((s) => { s.a = v(s.a, x(s)); });
    } else if (e.t === 'garder') {
      const k = e.k | 0;
      if (k < 1) throw new ErreurProgramme('Garde au moins un dé.', e.id);
      if (k > n) throw new ErreurProgramme(`Tu veux garder ${k} dés, mais il n'y en a que ${n}.`, e.id);
      const desc = e.sens !== 'petits';
      fs.push((s) => {
        const g = s.g;
        const idx = g.map((x, i) => i).sort(desc ? (i, j) => g[j] - g[i] || i - j : (i, j) => g[i] - g[j] || i - j).slice(0, k).sort(croissant);
        s.g = idx.map((i) => g[i]);
      });
      n = k;
    } else if (e.t === 'si') {
      const t = compilerTest(e.c, n, e.id);
      const A = compilerEtapes(e.alors, n), B = compilerEtapes(e.sinon, n);
      fs.push((s) => (t(s) ? A.f(s) : B.f(s)));
      n = Math.min(A.n, B.n);
    } else throw new ErreurProgramme('Ce bloc ne va pas dans « Résultat ».', e.id);
  }
  return { f: (s) => { for (const f of fs) f(s); }, n };
}

// Reconnaît les règles du moteur qui savent « plier » (calcul sans écrire tous les cas, ex. 10D10)
function regleConnue(etapes, n) {
  const calc = (e, f) => e && e.t === 'calc' && e.verbe === 'prendre' && e.quoi && e.quoi.f === f;
  if (etapes.length === 1) return calc(etapes[0], 'somme') ? 'somme' : calc(etapes[0], 'grand') ? 'plusGrand' : calc(etapes[0], 'petit') ? 'plusPetit' : null;
  if (etapes.length === 2 && n > 1 && etapes[0].t === 'garder' && etapes[0].sens !== 'petits' && (etapes[0].k | 0) === n - 1 && calc(etapes[1], 'somme')) return 'sommeSansPlusPetit';
  return null;
}

const pgcdB = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };

/** Prépare un programme : vérifie, compile, et donne de quoi calculer et lancer. */
export function preparer(prog) {
  if (!prog) throw new ErreurProgramme('Il n\'y a pas de bloc « On lance ».');
  const des = desDe(prog);
  if (!des.length) throw new ErreurProgramme('Ajoute au moins un dé dans « On lance ».', prog.id);
  if (des.length > 20) throw new ErreurProgramme('C\'est beaucoup de dés ! L\'atelier s\'arrête à 20 dés.', prog.id);
  const n = des.length;
  const etapes = prog.etapes || [];
  if (!etapes.length) throw new ErreurProgramme('Il manque une ligne sous « Résultat » (par exemple « je prends la somme des dés »).', prog.id);
  const pile = compilerEtapes(etapes, n);
  const calcul = (v) => { const s = { g: v, a: 0 }; pile.f(s); return s.a; };
  const relances = prog.relances || [];
  const chaque = relances.filter((r) => r.t === 'chaque');
  const tout = relances.filter((r) => r.t === 'tout');
  if (chaque.length > 1) throw new ErreurProgramme('Garde un seul bloc « je relance chaque dé ».', chaque[1].id);
  if (tout.length > 1) throw new ErreurProgramme('Garde un seul bloc « je relance tout si ».', tout[1].id);
  const rc = chaque[0] ? { ...chaque[0], fois: borne(chaque[0].fois) } : null;
  const rt = tout[0] ? { ...tout[0], fois: borne(tout[0].fois) } : null;
  const testChaque = rc ? (rc.op === '≤' ? (x) => x <= rc.v : rc.op === '≥' ? (x) => x >= rc.v : (x) => x === Number(rc.v)) : null;
  const testT = rt ? compilerTest(rt.c, n, rt.id) : null;
  const testTout = testT ? (v, r) => testT({ g: v, a: r }) : null;

  const nom = ligne(prog);
  const connue = !rc && !rt ? regleConnue(etapes, n) : null;
  const regle = connue ? { ...REGLES[connue], nom } : { nom, calcul };

  function calculerExact() {
    const nbCas = nombreDeCas(des);
    if (!rc && !rt) {
      if (nbCas > LIMITE_CAS && !connue) throw trop(nbCas);
      return calculer(des, regle);
    }
    if (nbCas > LIMITE_CAS) throw trop(nbCas);
    // Chaque dé : poids de chaque face après les relances « chaque dé » (dénominateur F^(fois+1))
    const poids = des.map((d) => {
      const f = faces(d);
      if (!rc) return { w: new Map(f.map((x) => [x, 1n])), tot: BigInt(f.length) };
      const F = BigInt(f.length), k = rc.fois;
      const s = BigInt(f.filter(testChaque).length);
      let garde = 0n; for (let j = 0; j <= k; j++) garde += s ** BigInt(j) * F ** BigInt(k - j);
      return { w: new Map(f.map((x) => [x, testChaque(x) ? s ** BigInt(k) : garde])), tot: F ** BigInt(k + 1) };
    });
    let T = poids.reduce((p, x) => p * x.tot, 1n);
    // Tous les cas (générateur du moteur), pondérés ; on retient aussi « ce cas déclenche-t-il tout relancer ? »
    const garde = new Map(); const relance = new Map();
    const petit = T <= BigInt(Number.MAX_SAFE_INTEGER);
    const wN = petit ? poids.map((p) => new Map([...p.w].map(([x, w]) => [x, Number(w)]))) : null;
    for (const v of cases(des)) {
      let w;
      if (petit) { w = 1; for (let i = 0; i < n; i++) w *= wN[i].get(v[i]); w = BigInt(w); }
      else { w = 1n; for (let i = 0; i < n; i++) w *= poids[i].w.get(v[i]); }
      const r = calcul(v);
      const m = testTout && testTout(v, r) ? relance : garde;
      m.set(r, (m.get(r) || 0n) + w);
    }
    let comptes = new Map();
    if (!rt) comptes = garde;
    else {
      // P(v) = Σ_{j<k} (R/T)^j · garde(v)/T + (R/T)^k · (garde + relance)(v)/T, multiplié par T^(k+1)
      const k = rt.fois;
      let R = 0n; for (const w of relance.values()) R += w;
      let facteur = 0n; for (let j = 0; j < k; j++) facteur += R ** BigInt(j) * T ** BigInt(k - j);
      for (const v of new Set([...garde.keys(), ...relance.keys()])) {
        const g = garde.get(v) || 0n, r = relance.get(v) || 0n;
        const c = g * facteur + R ** BigInt(k) * (g + r);
        if (c) comptes.set(v, c);
      }
      T = T ** BigInt(k + 1);
    }
    // Simplifie et repasse en nombres ordinaires
    let g = T; for (const c of comptes.values()) g = pgcdB(g, c);
    T /= g;
    if (T > BigInt(Number.MAX_SAFE_INTEGER)) throw new ErreurProgramme('Avec autant de relances, les fractions deviennent trop grandes pour être écrites exactement. Essaie moins de relances ou moins de dés.', (rt || rc).id);
    const cn = new Map([...comptes].map(([v, c]) => [v, Number(c / g)]));
    return new Resultat(des, regle, Number(T), cn);
  }

  function lancerUn(d, hasard) {
    const f = faces(d);
    let x = f[Math.floor(hasard() * f.length)];
    if (rc) for (let j = 0; j < rc.fois && testChaque(x); j++) x = f[Math.floor(hasard() * f.length)];
    return x;
  }
  function tirer(hasard = Math.random) {
    let valeurs, valeur;
    for (let j = 0; ; j++) {
      valeurs = des.map((d) => lancerUn(d, hasard));
      valeur = calcul(valeurs);
      if (!rt || j >= rt.fois || !testTout(valeurs, valeur)) break;
    }
    return { valeurs, valeur };
  }

  return {
    des, regle, relances: { chaque: rc, tout: rt }, calcul,
    relanceTout: rt ? (v) => testTout(v, calcul(v)) : null,
    calculer: calculerExact, tirer,
    source(res, options = {}) { return res.source({ tirer, ...options }); },
  };
}

function borne(f) { return Math.max(1, Math.min(MAX_RELANCES, Number(f) | 0 || 1)); }
function trop(nbCas) {
  return new ErreurProgramme(`Ta règle demande d'écrire ${nbCas.toLocaleString('fr-FR')} cas un par un : c'est trop pour l'atelier (il s'arrête à ${LIMITE_CAS.toLocaleString('fr-FR')} cas). Essaie avec moins de dés ou des dés plus petits.`);
}

// ---------- Lire en français ----------
const nomGroupe = (g) => `${g.n} dé${g.n > 1 ? 's' : ''} à ${g.faces} faces`;
const nieme = (k) => (k === 1 ? '1er' : `${k}e`);

/** acc = comment dire « ce que j'ai » (« le résultat » dans une relance) */
function lireSource(q, acc = 'ce que j\'ai') {
  if (!q) return '…';
  const p = Number(q.p) || 0;
  switch (q.f) {
    case 'somme': return 'la somme des dés';
    case 'grand': return 'le plus grand dé';
    case 'petit': return 'le plus petit dé';
    case 'milieu': return 'le dé du milieu';
    case 'numero': return `le dé n°${p}`;
    case 'rang': return p === 1 ? 'le 1er dé rangé (le plus petit)' : `le ${nieme(p)} dé rangé du plus petit au plus grand`;
    case 'compter': return `le nombre de ${p}`;
    case 'doubles': return 'le nombre de doubles';
    case 'nombre': return String(p);
    case 'acc': return acc;
    default: return '…';
  }
}
function lireTest(c, acc) {
  if (!c) return '…';
  if (DEUX_QUESTIONS.has(c.t)) {
    return `${lireTest(c.a, acc)} ${c.t === 'et' ? 'et' : 'ou'} ${lireTest(c.b, acc)}`;
  }
  if (c.t === 'motif') return { pareils: 'tous les dés sont pareils', differents: 'tous les dés sont différents' }[c.m] || 'il y a un double';
  const mot = { '=': 'vaut', '≠': 'ne vaut pas', '<': 'est plus petit que', '≤': 'vaut au plus', '>': 'est plus grand que', '≥': 'vaut au moins' }[c.op] || 'vaut';
  return `${lireSource(c.a, acc)} ${mot} ${c.v}`;
}
const si = (t) => (t.startsWith('il') ? `s'${t}` : `si ${t}`);

function lireEtape(e) {
  if (e.t === 'calc') {
    const x = lireSource(e.quoi);
    const v = Object.fromEntries(VERBES.map(([texte, val]) => [val, texte]))[e.verbe] || 'je prends';
    return `${v} ${x}`;
  }
  if (e.t === 'garder') {
    const k = e.k | 0;
    const quoi = e.sens === 'petits' ? (k > 1 ? 'plus petits' : 'plus petit') : (k > 1 ? 'plus grands' : 'plus grand');
    return `je garde ${k > 1 ? `les ${k} ${quoi} dés` : `le ${quoi} dé`}`;
  }
  if (e.t === 'si') {
    const bloc = (l) => { const t = lireEtapes(l); return l.length > 1 ? `(${t})` : t; };
    const alors = (e.alors || []).length ? bloc(e.alors) : 'je ne change rien';
    const sinon = (e.sinon || []).length ? `, sinon ${bloc(e.sinon)}` : '';
    return `${si(lireTest(e.c))}, alors ${alors}${sinon}`;
  }
  return '…';
}
function lireEtapes(l) { return (l || []).filter(Boolean).map(lireEtape).join(', puis '); }
const fois = (k) => `${k} fois`;

/** Le programme en phrases françaises (tableau de phrases) */
export function lire(prog) {
  if (!prog) return ['Il n\'y a pas encore de bloc « On lance ».'];
  const g = prog.des || [];
  const phrases = [];
  phrases.push(g.length ? `On lance ${g.map(nomGroupe).join(' et ')}.` : 'On ne lance encore aucun dé.');
  for (const r of prog.relances || []) {
    if (r.t === 'chaque') {
      const quoi = r.op === '≥' ? `au moins ${r.v}` : r.op === '≤' ? `au plus ${r.v}` : r.v;
      phrases.push(`Chaque dé qui fait ${quoi} est relancé, ${fois(borne(r.fois))} au plus : après, on garde ce qui sort.`);
    } else if (r.t === 'tout') {
      const t = lireTest(r.c, 'le résultat');
      phrases.push(`${t.startsWith('il') ? 'S\'' : 'Si '}${t}, on relance tout, ${fois(borne(r.fois))} au plus : au bout, on garde le dernier lancer, même s'il ne plaît pas.`);
    }
  }
  const e = (prog.etapes || []).filter(Boolean);
  if (!e.length) phrases.push('Résultat : … (il manque une ligne).');
  else {
    const depart = e[0].t === 'calc' && e[0].verbe === 'prendre' ? '' : ' (au départ, j\'ai 0)';
    phrases.push(`Résultat${depart} : ${lireEtapes(e)}.`);
    phrases.push('Ce que j\'ai à la fin, c\'est le résultat.');
  }
  return phrases;
}

// ---------- La petite ligne ----------
function ligneSource(q, acc = 'j\'ai') {
  if (!q) return '?';
  const p = Number(q.p) || 0;
  return {
    somme: 'somme', grand: 'grand', petit: 'petit', milieu: 'moyen', numero: `dé${p}`, rang: `rangé${p}`,
    compter: `combien(${p})`, doubles: 'doubles', nombre: String(p), acc,
  }[q.f] || '?';
}
function ligneTest(c, acc) {
  if (!c) return '?';
  if (DEUX_QUESTIONS.has(c.t)) return `${ligneTest(c.a, acc)} ${c.t} ${ligneTest(c.b, acc)}`;
  if (c.t === 'motif') return { double: 'double', pareils: 'pareils', differents: 'différents' }[c.m] || '?';
  return `${ligneSource(c.a, acc)} ${c.op} ${c.v}`;
}
const SIGNE = { ajouter: '+', enlever: '−', multiplier: '×', max: 'max', min: 'min', ecart: 'écart' };
function ligneEtapes(l) {
  let s = '';
  for (const e of (l || []).filter(Boolean)) {
    let t;
    if (e.t === 'calc') t = e.verbe === 'prendre' || !SIGNE[e.verbe] ? ligneSource(e.quoi) : `${SIGNE[e.verbe]} ${ligneSource(e.quoi)}`;
    else if (e.t === 'garder') t = `garde ${e.k} ${e.sens === 'petits' ? 'petits' : 'grands'}`;
    else if (e.t === 'si') t = `si ${ligneTest(e.c)} alors [${ligneEtapes(e.alors)}]${(e.sinon || []).length ? ` sinon [${ligneEtapes(e.sinon)}]` : ''}`;
    else continue;
    // les calculs « + − × … » continuent la même phrase ; « je prends », « garde », « si » commencent une nouvelle étape
    const suite = e.t === 'calc' && e.verbe !== 'prendre';
    s += !s ? t : suite ? ` ${t}` : ` ; ${t}`;
  }
  return s;
}

/** '3D6 : petit + grand − moyen' (+ ' ; relance chaque 1 (1× max)') */
export function ligne(prog) {
  if (!prog) return '';
  const des = desDe(prog);
  let s = `${des.length ? nomDes(des) : '0 dé'} : ${ligneEtapes(prog.etapes) || '?'}`;
  for (const r of prog.relances || []) {
    if (r.t === 'chaque') s += ` ; relance chaque ${r.op === '=' ? '' : r.op}${r.v} (${borne(r.fois)}× max)`;
    else if (r.t === 'tout') s += ` ; relance tout si ${ligneTest(r.c, 'résultat')} (${borne(r.fois)}× max)`;
  }
  return s;
}

// ---------- Petits constructeurs (pour les livres et les tests) ----------
export const source = (f, p) => (p === undefined ? { f } : { f, p });
export const calc = (verbe, f, p) => ({ t: 'calc', verbe, quoi: source(f, p) });
export const prends = (f, p) => calc('prendre', f, p);
export const garder = (k, sens = 'grands') => ({ t: 'garder', k, sens });
export const siAlors = (c, alors, sinon = []) => ({ t: 'si', c, alors, sinon });
export const test = (f, p, op, v) => ({ t: 'cmp', a: source(f, p), op, v });
export const motif = (m) => ({ t: 'motif', m });
export const et = (a, b) => ({ t: 'et', a, b });
export const ou = (a, b) => ({ t: 'ou', a, b });

// ---------- Les recettes des classiques en programmes ----------
export function groupesDe(des) {
  const g = [];
  for (const d of des) {
    if (Array.isArray(d)) throw new Error('Les dés spéciaux ne vont pas encore dans l\'atelier');
    const der = g[g.length - 1];
    if (der && der.faces === d) der.n++; else g.push({ n: 1, faces: d });
  }
  return g;
}

export function recetteVersProgramme(recette) {
  const n = recette.des.length;
  const etapes = {
    somme: [prends('somme')],
    plusGrand: [prends('grand')],
    plusPetit: [prends('petit')],
    sommeSansPlusPetit: [garder(n - 1, 'grands'), prends('somme')],
    // dizaines et unités : la face 10 compte pour 0, et 0 0 = 100
    centaine: [
      prends('numero', 1),
      siAlors(test('acc', undefined, '=', 10), [prends('nombre', 0)]),
      calc('multiplier', 'nombre', 10),
      calc('ajouter', 'numero', 2),
      siAlors(test('numero', 2, '=', 10), [calc('enlever', 'nombre', 10)]),
      siAlors(test('acc', undefined, '=', 0), [prends('nombre', 100)]),
    ],
  }[recette.regle];
  if (!etapes) throw new Error(`Règle sans blocs : ${recette.regle}`);
  return { des: groupesDe(recette.des), relances: [], etapes };
}

// ---------- Duel ----------
/** Chances exactes que A fasse plus que B, autant, ou moins (lancers indépendants). Fractions BigInt simplifiées. */
export function duel(resA, resB) {
  let a = 0n, e = 0n, b = 0n;
  for (const [va, ca] of resA.comptes) {
    for (const [vb, cb] of resB.comptes) {
      const w = BigInt(ca) * BigInt(cb);
      if (va > vb) a += w; else if (va < vb) b += w; else e += w;
    }
  }
  const T = BigInt(resA.total) * BigInt(resB.total);
  const f = (x) => { const g = pgcdB(x, T) || 1n; return { n: x / g, d: T / g }; };
  return { a: f(a), egal: f(e), b: f(b) };
}

/** Le résultat utilise-t-il un nombre tapé (« le nombre 6 ») dans un calcul ? (les questions des « si » ne comptent pas) */
export function utiliseNombre(prog) {
  const voir = (l) => (l || []).some((e) => e && ((e.t === 'calc' && e.quoi && e.quoi.f === 'nombre') || (e.t === 'si' && (voir(e.alors) || voir(e.sinon)))));
  return voir(prog && prog.etapes);
}
