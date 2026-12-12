// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Migration : règles gardées avec l'ANCIEN atelier (blocs ronds emboîtés, avant le 09/12)
// =====================================================================
//   migrerAncienEtat(etat) → programme d'aujourd'hui (lignes empilées), ou null si on ne sait pas
//
// L'ancien atelier gardait l'état Blockly brut : un bloc « prog » avec un trou RESULTAT
// où s'emboîtaient des expressions (n_reduire, n_op, n_si, b_cmp…). On relit ce JSON sans Blockly,
// puis on le réécrit en lignes quand c'est possible :
//   « petit + grand − milieu »  →  je prends le plus petit, j'ajoute le plus grand, j'enlève le milieu
//   « si c alors a sinon b »    →  si c [lignes de a] sinon [lignes de b]
// Ce qui ne se traduit pas simplement (« et / ou », un calcul à droite d'un autre calcul…) renvoie null :
// le livre le dit gentiment et repart d'une règle neuve.
// =====================================================================

// ---------- Ancien JSON → ancienne expression ----------
function bloc(entree) { return entree ? entree.block || entree.shadow || null : null; }
function liste(b) {
  if (!b || b.type === 'l_tous') return { t: 'tous' };
  const f = b.fields || {}, i = b.inputs || {};
  if (b.type === 'l_garder') return { t: 'garder', k: Number(f.K), sens: f.SENS, l: liste(bloc(i.L)) };
  if (b.type === 'l_ranger') return { t: 'ranger', sens: f.SENS, l: liste(bloc(i.L)) };
  return { t: '?' };
}
function expr(b) {
  if (!b) return null;
  const f = b.fields || {}, i = b.inputs || {};
  const e = (n) => expr(bloc(i[n]));
  switch (b.type) {
    case 'nombre': return { t: 'nombre', v: Number(f.V) };
    case 'n_reduire': return { t: 'reduire', f: f.F, l: liste(bloc(i.L)) };
    case 'n_numero': return { t: 'numero', k: Number(f.K), l: liste(bloc(i.L)) };
    case 'n_compter': return { t: 'compter', op: f.OP, v: Number(f.V), l: liste(bloc(i.L)) };
    case 'n_op': return { t: 'op', op: f.OP, a: e('A'), b: e('B') };
    case 'n_ecart': return { t: 'ecart', a: e('A'), b: e('B') };
    case 'n_si': return { t: 'si', c: e('C'), a: e('A'), b: e('B') };
    case 'n_resultat': return { t: 'resultat' };
    case 'b_cmp': return { t: 'cmp', op: f.OP, a: e('A'), b: e('B') };
    case 'b_motif': return { t: 'motif', m: f.M, l: liste(bloc(i.L)) };
    default: return { t: '?' };
  }
}
function pileJSON(entree, f) { const t = []; for (let b = bloc(entree); b; b = b.next && b.next.block) { const x = f(b); if (x) t.push(x); } return t; }

// ---------- Ancienne expression → lignes ----------
class Intraduisible extends Error {}
const non = () => { throw new Intraduisible(); };
const tous = (l) => !l || l.t === 'tous';

/** Une expression qui tient dans le menu d'une ligne (« le plus grand dé », « le dé n°2 », « 6 ») */
function sourceSimple(e, n) {
  if (!e) return null;
  if (e.t === 'nombre') return { f: 'nombre', p: e.v };
  if (e.t === 'resultat') return { f: 'acc' };
  if (e.t === 'reduire' && tous(e.l)) return { f: e.f };
  if (e.t === 'numero' && tous(e.l)) return { f: 'numero', p: e.k };
  if (e.t === 'numero' && e.l.t === 'ranger' && tous(e.l.l)) return { f: 'rang', p: e.l.sens === 'decroissant' ? n + 1 - e.k : e.k };
  if (e.t === 'compter' && (e.op === '=' || !e.op) && tous(e.l)) return { f: 'compter', p: e.v };
  return null;
}
const VERBE = { '+': 'ajouter', '−': 'enlever', '×': 'multiplier' };
const RETOURNE = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '=': '=', '≠': '≠' };

function test(c, n) {
  if (!c) non();
  if (c.t === 'motif' && tous(c.l)) return { t: 'motif', m: c.m };
  if (c.t === 'cmp') {
    const a = sourceSimple(c.a, n), b = sourceSimple(c.b, n);
    if (a && b && b.f === 'nombre') return { t: 'cmp', a, op: c.op, v: b.p };
    if (a && b && a.f === 'nombre') return { t: 'cmp', a: b, op: RETOURNE[c.op] || '=', v: a.p };
  }
  return non();
}

/** → { etapes, groupe } ; groupe = vrai si les lignes ont changé les dés regardés (« je garde… ») */
function lignes(e, n) {
  const s = sourceSimple(e, n);
  if (s && s.f !== 'acc') return { etapes: [{ t: 'calc', verbe: 'prendre', quoi: s }], groupe: false };
  if (!e) non();
  if (e.t === 'reduire' && e.l && e.l.t === 'garder' && tous(e.l.l)) {
    return { etapes: [{ t: 'garder', k: e.l.k, sens: e.l.sens }, { t: 'calc', verbe: 'prendre', quoi: { f: e.f } }], groupe: true };
  }
  if (e.t === 'op' || e.t === 'ecart') {
    const A = lignes(e.a, n);
    const b = sourceSimple(e.b, n);
    if (!b || b.f === 'acc' || (A.groupe && b.f !== 'nombre')) non();
    return { etapes: [...A.etapes, { t: 'calc', verbe: e.t === 'ecart' ? 'ecart' : VERBE[e.op] || 'ajouter', quoi: b }], groupe: A.groupe };
  }
  if (e.t === 'si') {
    const c = test(e.c, n);
    const A = lignes(e.a, n), B = lignes(e.b, n);
    return { etapes: [{ t: 'si', c, alors: A.etapes, sinon: B.etapes }], groupe: A.groupe || B.groupe };
  }
  return non();
}

/** L'état Blockly de l'ancien atelier → programme d'aujourd'hui, ou null */
export function migrerAncienEtat(etat) {
  try {
    const blocs = etat && etat.blocks && etat.blocks.blocks;
    const prog = Array.isArray(blocs) && blocs.find((b) => b && b.type === 'prog');
    if (!prog) return null;
    const i = prog.inputs || {};
    const des = pileJSON(i.DES, (b) => (b.type === 'de' ? { n: Number(b.fields && b.fields.N) || 1, faces: Number(b.fields && b.fields.FACES) || 6 } : null));
    const n = des.reduce((s, g) => s + g.n, 0);
    const relances = pileJSON(i.RELANCES, (b) => {
      const f = b.fields || {};
      if (b.type === 'relance_chaque') return { t: 'chaque', op: f.OP || '=', v: Number(f.V), fois: Number(f.FOIS) || 1 };
      if (b.type === 'relance_tout') return { t: 'tout', c: test(expr(bloc((b.inputs || {}).C)), n), fois: Number(f.FOIS) || 1 };
      return non();
    });
    const r = expr(bloc(i.RESULTAT));
    const etapes = r ? lignes(r, n).etapes : [];
    return { des, relances, etapes };
  } catch (e) {
    if (e instanceof Intraduisible) return null;
    return null;
  }
}
