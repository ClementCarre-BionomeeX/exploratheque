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
// ---------------------------------------------------------------------
//  Programme
// ---------------------------------------------------------------------
//   { des: [{ n: 3, faces: 6 }, { n: 1, faces: 20 }],      groupes de dés, dans l'ordre
//     relances: [ { t: 'chaque', op: '=', v: 1, fois: 1 },  relancer chaque dé qui fait 1
//                 { t: 'tout', c: <test>, fois: 2 } ],      tout relancer si <test>
//     resultat: <nombre> }
//
//  Expressions (chaque nœud peut porter id = l'identifiant du bloc) :
//   nombres : { t: 'nombre', v }  { t: 'reduire', f: 'somme'|'grand'|'petit'|'milieu', l }
//             { t: 'numero', k, l }  { t: 'compter', op: '='|'≥'|'≤', v, l }
//             { t: 'op', op: '+'|'−'|'×', a, b }  { t: 'ecart', a, b }  { t: 'si', c, a, b }
//             { t: 'resultat' }   (seulement dans « tout relancer si »)
//   groupes : { t: 'tous' }  { t: 'garder', k, sens: 'grands'|'petits', l }
//             { t: 'ranger', sens: 'croissant'|'decroissant', l }
//   tests   : { t: 'cmp', op: '='|'≠'|'<'|'≤'|'>'|'≥', a, b }
//             { t: 'motif', m: 'double'|'pareils'|'differents', l }  { t: 'logique', op: 'et'|'ou', a, b }
//
// ---------------------------------------------------------------------
//  Fonctions
// ---------------------------------------------------------------------
//   preparer(prog) → { des, regle, calculer() → Resultat (des.js), tirer(hasard), source(), relances }
//                    lance ErreurProgramme (message gentil, .id du bloc fautif) si quelque chose cloche
//   lire(prog) → texte français         ligne(prog) → '3D6 : petit + grand − moyen'
//   recetteVersProgramme(recette)       une recette de classiques.js en programme
//   duel(resA, resB) → { a, egal, b }   chances exactes que A batte B, égalité, B batte A
//   utiliseNombre(prog)                 le programme contient-il un bloc « nombre » ?
//
//  Relances : une vraie règle pourrait relancer sans fin. Ici on relance AU PLUS
//  « fois » fois (de 1 à MAX_RELANCES) ; au bout, on garde le dernier lancer.
//  Le calcul exact suit exactement cette règle (chances avec un dénominateur
//  « faces puissance (relances + 1) »).
// =====================================================================
import { calculer, cases, faces, nomDes, nombreDeCas, Resultat, LIMITE_CAS, REGLES } from './des.js';

export const MAX_RELANCES = 3;
export const FACES_POSSIBLES = [2, 3, 4, 6, 8, 9, 10, 12, 18, 20, 100];

export class ErreurProgramme extends Error {
  constructor(message, id) { super(message); this.id = id; }
}

/** La liste des dés d'un programme : [6, 6, 6, 20] */
export function desDe(prog) { return (prog.des || []).flatMap((g) => Array(Math.max(0, g.n | 0)).fill(g.faces)); }

// ---------- Compilation : expression → fonction ----------
// ctx = { v: valeurs des dés, r: résultat (pour « tout relancer si ») }
function manque(ou, id) { throw new ErreurProgramme(`Il manque un bloc ${ou}.`, id); }

function compilerListe(e, n, ou, parent) {
  if (!e) manque(ou, parent);
  switch (e.t) {
    case 'tous': return { f: (c) => c.v, n };
    case 'garder': {
      const L = compilerListe(e.l, n, 'dans « les plus grands / plus petits »', e.id);
      const k = Math.max(0, Math.min(e.k | 0, L.n));
      const desc = e.sens !== 'petits';
      return { f: (c) => L.f(c).slice().sort(desc ? (x, y) => y - x : (x, y) => x - y).slice(0, k), n: k };
    }
    case 'ranger': {
      const L = compilerListe(e.l, n, 'dans « rangés »', e.id);
      const desc = e.sens === 'decroissant';
      return { f: (c) => L.f(c).slice().sort(desc ? (x, y) => y - x : (x, y) => x - y), n: L.n };
    }
    default: throw new ErreurProgramme('Ici, il faut un groupe de dés (par exemple « tous les dés »).', e.id);
  }
}

function compilerNombre(e, n, ou, parent, permis) {
  if (!e) manque(ou, parent);
  switch (e.t) {
    case 'nombre': { const v = Number(e.v) || 0; return () => v; }
    case 'reduire': {
      const L = compilerListe(e.l, n, 'dans « la somme / le plus grand… »', e.id);
      if (L.n === 0) throw new ErreurProgramme('Ce groupe ne contient aucun dé.', e.id);
      if (e.f === 'somme') return (c) => { let s = 0; for (const x of L.f(c)) s += x; return s; };
      if (e.f === 'grand') return (c) => Math.max(...L.f(c));
      if (e.f === 'petit') return (c) => Math.min(...L.f(c));
      const m = Math.floor((L.n - 1) / 2);
      return (c) => L.f(c).slice().sort((x, y) => x - y)[m];
    }
    case 'numero': {
      const L = compilerListe(e.l, n, 'dans « le dé n° »', e.id);
      const k = e.k | 0;
      if (k < 1 || k > L.n) throw new ErreurProgramme(`Le dé n°${k} n'existe pas : ce groupe n'a que ${L.n} dé${L.n > 1 ? 's' : ''}.`, e.id);
      return (c) => L.f(c)[k - 1];
    }
    case 'compter': {
      const L = compilerListe(e.l, n, 'dans « combien de dés »', e.id);
      const v = Number(e.v);
      const t = e.op === '≥' ? (x) => x >= v : e.op === '≤' ? (x) => x <= v : (x) => x === v;
      return (c) => { let k = 0; for (const x of L.f(c)) if (t(x)) k++; return k; };
    }
    case 'op': {
      const a = compilerNombre(e.a, n, 'à gauche du calcul', e.id, permis);
      const b = compilerNombre(e.b, n, 'à droite du calcul', e.id, permis);
      if (e.op === '−') return (c) => a(c) - b(c);
      if (e.op === '×') return (c) => a(c) * b(c);
      return (c) => a(c) + b(c);
    }
    case 'ecart': {
      const a = compilerNombre(e.a, n, 'dans « l\'écart entre »', e.id, permis);
      const b = compilerNombre(e.b, n, 'dans « l\'écart entre »', e.id, permis);
      return (c) => Math.abs(a(c) - b(c));
    }
    case 'si': {
      const t = compilerTest(e.c, n, 'après « si »', e.id, permis);
      const a = compilerNombre(e.a, n, 'après « alors »', e.id, permis);
      const b = compilerNombre(e.b, n, 'après « sinon »', e.id, permis);
      return (c) => (t(c) ? a(c) : b(c));
    }
    case 'resultat':
      if (!permis) throw new ErreurProgramme('Le bloc « le résultat » ne sert que dans « tout relancer si ».', e.id);
      return (c) => c.r;
    case 'tous': case 'garder': case 'ranger':
      throw new ErreurProgramme('Ici, il faut un nombre : prends par exemple « la somme de » ce groupe.', e.id);
    default: throw new ErreurProgramme('Ici, il faut un nombre, pas une question.', e.id);
  }
}

function compilerTest(e, n, ou, parent, permis) {
  if (!e) manque(ou, parent);
  switch (e.t) {
    case 'cmp': {
      const a = compilerNombre(e.a, n, 'dans la comparaison', e.id, permis);
      const b = compilerNombre(e.b, n, 'dans la comparaison', e.id, permis);
      const op = {
        '=': (x, y) => x === y, '≠': (x, y) => x !== y, '<': (x, y) => x < y,
        '≤': (x, y) => x <= y, '>': (x, y) => x > y, '≥': (x, y) => x >= y,
      }[e.op] || ((x, y) => x === y);
      return (c) => op(a(c), b(c));
    }
    case 'motif': {
      const L = compilerListe(e.l, n, 'dans « double / pareils »', e.id);
      if (e.m === 'pareils') return (c) => { const t = L.f(c); return t.every((x) => x === t[0]); };
      if (e.m === 'differents') return (c) => { const t = L.f(c); return new Set(t).size === t.length; };
      return (c) => { const t = L.f(c); return new Set(t).size < t.length; };
    }
    case 'logique': {
      const a = compilerTest(e.a, n, `avant « ${e.op} »`, e.id, permis);
      const b = compilerTest(e.b, n, `après « ${e.op} »`, e.id, permis);
      return e.op === 'ou' ? (c) => a(c) || b(c) : (c) => a(c) && b(c);
    }
    default: throw new ErreurProgramme('Ici, il faut une question (vrai ou faux), par exemple « … = 6 ».', e.id);
  }
}

// Reconnaît les règles du moteur qui savent « plier » (calcul sans écrire tous les cas, ex. 10D10)
function regleConnue(e, n) {
  if (!e || e.t !== 'reduire') return null;
  if (e.l && e.l.t === 'tous') return { somme: 'somme', grand: 'plusGrand', petit: 'plusPetit' }[e.f] || null;
  if (e.f === 'somme' && e.l && e.l.t === 'garder' && e.l.sens !== 'petits' && (e.l.k | 0) === n - 1 && e.l.l && e.l.l.t === 'tous' && n > 1) return 'sommeSansPlusPetit';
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
  const calcul = compilerNombre(prog.resultat, n, 'après « Résultat »', prog.id, false);
  const relances = prog.relances || [];
  const chaque = relances.filter((r) => r.t === 'chaque');
  const tout = relances.filter((r) => r.t === 'tout');
  if (chaque.length > 1) throw new ErreurProgramme('Garde un seul bloc « relancer chaque dé ».', chaque[1].id);
  if (tout.length > 1) throw new ErreurProgramme('Garde un seul bloc « tout relancer si ».', tout[1].id);
  const rc = chaque[0] ? { ...chaque[0], fois: borne(chaque[0].fois) } : null;
  const rt = tout[0] ? { ...tout[0], fois: borne(tout[0].fois) } : null;
  const testChaque = rc ? (rc.op === '≤' ? (x) => x <= rc.v : rc.op === '≥' ? (x) => x >= rc.v : (x) => x === Number(rc.v)) : null;
  const testTout = rt ? compilerTest(rt.c, n, 'après « tout relancer si »', rt.id, true) : null;

  const nom = ligne(prog);
  const connue = !rc && !rt ? regleConnue(prog.resultat, n) : null;
  const regle = connue ? { ...REGLES[connue], nom } : { nom, calcul: (v) => calcul({ v }) };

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
      const r = calcul({ v });
      const m = testTout && testTout({ v, r }) ? relance : garde;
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
      valeur = calcul({ v: valeurs });
      if (!rt || j >= rt.fois || !testTout({ v: valeurs, r: valeur })) break;
    }
    return { valeurs, valeur };
  }

  return {
    des, regle, relances: { chaque: rc, tout: rt }, calcul: (v) => calcul({ v }),
    relanceTout: rt ? (v) => testTout({ v, r: calcul({ v }) }) : null,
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
const PREC = { '+': 1, '−': 1, '×': 2 };

function lireListe(e) {
  if (!e) return '…';
  if (e.t === 'tous') return 'tous les dés';
  if (e.t === 'garder') {
    const k = e.k | 0;
    const quoi = e.sens === 'petits' ? (k > 1 ? 'plus petits' : 'plus petit') : (k > 1 ? 'plus grands' : 'plus grand');
    return e.l && e.l.t === 'tous' ? `${k > 1 ? `les ${k}` : 'le'} ${quoi} dé${k > 1 ? 's' : ''}` : `${k > 1 ? `les ${k}` : 'le'} ${quoi} de ${lireListe(e.l)}`;
  }
  if (e.t === 'ranger') return `${lireListe(e.l)} rangés du ${e.sens === 'decroissant' ? 'plus grand au plus petit' : 'plus petit au plus grand'}`;
  return '…';
}
function de(l) { const t = lireListe(l); return t.startsWith('les ') ? `des ${t.slice(4)}` : t.startsWith('le ') ? `du ${t.slice(3)}` : `de ${t}`; }

function lireNombre(e) {
  if (!e) return '…';
  switch (e.t) {
    case 'nombre': return String(e.v);
    case 'reduire': {
      const tous = e.l && e.l.t === 'tous';
      if (e.f === 'somme') return tous ? 'la somme des dés' : `la somme ${de(e.l)}`;
      if (e.f === 'grand') return tous ? 'le plus grand dé' : `le plus grand ${de(e.l)}`;
      if (e.f === 'petit') return tous ? 'le plus petit dé' : `le plus petit ${de(e.l)}`;
      return tous ? 'le dé du milieu' : `celui du milieu ${de(e.l)}`;
    }
    case 'numero': return e.l && e.l.t === 'tous' ? `le dé n°${e.k}` : `le ${e.k === 1 ? '1er' : `${e.k}e`} ${de(e.l)}`;
    case 'compter': {
      const quoi = e.op === '≥' ? `au moins ${e.v}` : e.op === '≤' ? `au plus ${e.v}` : String(e.v);
      return e.l && e.l.t === 'tous' ? `le nombre de dés qui font ${quoi}` : `le nombre de dés qui font ${quoi} parmi ${lireListe(e.l)}`;
    }
    case 'op': {
      const mot = { '+': 'plus', '−': 'moins', '×': 'fois' }[e.op] || 'plus';
      const enfant = (x, droite) => {
        const t = lireNombre(x);
        if (x && x.t === 'si') return `(${t})`;
        if (x && x.t === 'op' && (PREC[x.op] < PREC[e.op] || (droite && PREC[x.op] === PREC[e.op] && e.op !== '+'))) return `(${t})`;
        return t;
      };
      return `${enfant(e.a, false)} ${mot} ${enfant(e.b, true)}`;
    }
    case 'ecart': return `l'écart entre ${lireNombre(e.a)} et ${lireNombre(e.b)}`;
    case 'si': return `si ${lireTest(e.c)}, alors ${lireNombre(e.a)}, sinon ${lireNombre(e.b)}`;
    case 'resultat': return 'le résultat';
    default: return '…';
  }
}
function lireTest(e) {
  if (!e) return '…';
  if (e.t === 'cmp') {
    const mot = { '=': 'vaut', '≠': 'ne vaut pas', '<': 'est plus petit que', '≤': 'vaut au plus', '>': 'est plus grand que', '≥': 'vaut au moins' }[e.op] || 'vaut';
    return `${lireNombre(e.a)} ${mot} ${lireNombre(e.b)}`;
  }
  if (e.t === 'motif') {
    const ou = e.l && e.l.t === 'tous' ? '' : ` parmi ${lireListe(e.l)}`;
    if (e.m === 'pareils') return `tous les dés${ou} sont pareils`;
    if (e.m === 'differents') return `tous les dés${ou} sont différents`;
    return `il y a un double${ou} (deux dés pareils)`;
  }
  if (e.t === 'logique') return `${lireTest(e.a)} ${e.op === 'ou' ? 'ou' : 'et'} ${lireTest(e.b)}`;
  return '…';
}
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
      phrases.push(`Si ${lireTest(r.c)}, on relance tout, ${fois(borne(r.fois))} au plus : au bout, on garde le dernier lancer, même s'il ne plaît pas.`);
    }
  }
  phrases.push(`Résultat : ${lireNombre(prog.resultat)}.`);
  return phrases;
}

// ---------- La petite ligne ----------
function ligneListe(e) {
  if (!e) return '?';
  if (e.t === 'tous') return 'dés';
  if (e.t === 'garder') { const s = `${e.k} ${e.sens === 'petits' ? 'petits' : 'grands'}`; return e.l && e.l.t === 'tous' ? s : `${s}(${ligneListe(e.l)})`; }
  if (e.t === 'ranger') return `${e.sens === 'decroissant' ? 'rangés↓' : 'rangés'}(${ligneListe(e.l)})`;
  return '?';
}
function ligneNombre(e) {
  if (!e) return '?';
  switch (e.t) {
    case 'nombre': return String(e.v);
    case 'reduire': { const m = { somme: 'somme', grand: 'grand', petit: 'petit', milieu: 'moyen' }[e.f]; return e.l && e.l.t === 'tous' ? m : `${m}(${ligneListe(e.l)})`; }
    case 'numero': return e.l && e.l.t === 'tous' ? `dé${e.k}` : `${ligneListe(e.l)}[${e.k}]`;
    case 'compter': { const q = `${e.op === '=' ? '' : e.op}${e.v}`; return e.l && e.l.t === 'tous' ? `combien(${q})` : `combien(${q} dans ${ligneListe(e.l)})`; }
    case 'op': {
      const enfant = (x, droite) => {
        const t = ligneNombre(x);
        if (x && x.t === 'si') return `(${t})`;
        if (x && x.t === 'op' && (PREC[x.op] < PREC[e.op] || (droite && PREC[x.op] === PREC[e.op] && e.op !== '+'))) return `(${t})`;
        return t;
      };
      return `${enfant(e.a, false)} ${e.op} ${enfant(e.b, true)}`;
    }
    case 'ecart': return `écart(${ligneNombre(e.a)}, ${ligneNombre(e.b)})`;
    case 'si': return `si ${ligneTest(e.c)} alors ${ligneNombre(e.a)} sinon ${ligneNombre(e.b)}`;
    case 'resultat': return 'résultat';
    default: return '?';
  }
}
function ligneTest(e) {
  if (!e) return '?';
  if (e.t === 'cmp') return `${ligneNombre(e.a)} ${e.op} ${ligneNombre(e.b)}`;
  if (e.t === 'motif') { const m = { double: 'double', pareils: 'pareils', differents: 'différents' }[e.m]; return e.l && e.l.t === 'tous' ? m : `${m}(${ligneListe(e.l)})`; }
  if (e.t === 'logique') return `${ligneTest(e.a)} ${e.op} ${ligneTest(e.b)}`;
  return '?';
}

/** '3D6 : petit + grand − moyen' (+ ' ; relance chaque 1 (1× max)') */
export function ligne(prog) {
  if (!prog) return '';
  const des = desDe(prog);
  let s = `${des.length ? nomDes(des) : '0 dé'} : ${ligneNombre(prog.resultat)}`;
  for (const r of prog.relances || []) {
    if (r.t === 'chaque') s += ` ; relance chaque ${r.op === '=' ? '' : r.op}${r.v} (${borne(r.fois)}× max)`;
    else if (r.t === 'tout') s += ` ; relance tout si ${ligneTest(r.c)} (${borne(r.fois)}× max)`;
  }
  return s;
}

// ---------- Les recettes des classiques en programmes ----------
const tous = () => ({ t: 'tous' });
const deN = (k) => ({ t: 'numero', k, l: tous() });
const nb = (v) => ({ t: 'nombre', v });
const egal = (a, b) => ({ t: 'cmp', op: '=', a, b });
const zeroSiDix = (k) => ({ t: 'si', c: egal(deN(k), nb(10)), a: nb(0), b: deN(k) });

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
  const r = {
    somme: { t: 'reduire', f: 'somme', l: tous() },
    plusGrand: { t: 'reduire', f: 'grand', l: tous() },
    plusPetit: { t: 'reduire', f: 'petit', l: tous() },
    sommeSansPlusPetit: { t: 'reduire', f: 'somme', l: { t: 'garder', k: n - 1, sens: 'grands', l: tous() } },
    // dizaines et unités : la face 10 compte pour 0, et 0 0 = 100
    centaine: {
      t: 'si', c: { t: 'logique', op: 'et', a: egal(deN(1), nb(10)), b: egal(deN(2), nb(10)) }, a: nb(100),
      b: { t: 'op', op: '+', a: { t: 'op', op: '×', a: zeroSiDix(1), b: nb(10) }, b: zeroSiDix(2) },
    },
  }[recette.regle];
  if (!r) throw new Error(`Règle sans blocs : ${recette.regle}`);
  return { des: groupesDe(recette.des), relances: [], resultat: r };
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

/** Le programme contient-il un bloc « nombre » (hors relances) ? */
export function utiliseNombre(prog) {
  const voir = (e) => !!e && typeof e === 'object' && (e.t === 'nombre' || ['a', 'b', 'c', 'l'].some((k) => voir(e[k])));
  return voir(prog && prog.resultat);
}
