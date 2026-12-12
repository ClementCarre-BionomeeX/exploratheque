// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Moteur de dés du rayon Probabilités — calcul EXACT (aucun hasard ici)
// =====================================================================
//
// Idée : on écrit TOUS les cas possibles (chaque face de chaque dé),
// on applique une « règle » à chaque cas, et on compte. Les résultats
// sont des nombres entiers de cas : la chance d'une valeur est donc une
// fraction exacte  compte / total.
//
// Ce fichier n'utilise pas la page (pas de DOM) : il marche aussi dans node
// (tests/probas-check.mjs) et pourra être nourri par l'atelier à blocs.
//
// ---------------------------------------------------------------------
//  1. LES DÉS
// ---------------------------------------------------------------------
//   Un dé s'écrit :
//     - par son nombre de faces : 6  → faces 1, 2, 3, 4, 5, 6   (« D6 »)
//     - ou par la liste de ses faces : [2, 2, 4, 4, 9, 9]  (dé spécial)
//   faces(de)  → tableau des valeurs écrites sur les faces
//   nomDe(de)  → 'D6', 'D20' ou 'dé spécial'
//   nomDes(des) → '3D6', 'D4 + D6', …
//
// ---------------------------------------------------------------------
//  2. LES RÈGLES  (ce qu'on fait des dés lancés)
// ---------------------------------------------------------------------
//   Une règle peut être :
//     a) une fonction (valeurs) → nombre
//          ex. (v) => v[0] + v[1]
//     b) le nom d'une règle connue (voir REGLES plus bas) :
//          'somme', 'plusGrand', 'plusPetit', 'sommeSansPlusPetit',
//          'centaine' (dé des dizaines + dé des unités), 'duel' (1 si le
//          premier dé gagne, -1 si le second gagne, 0 si égalité)
//     c) un objet { nom, calcul: fonction, pli?: { depart, pas(acc, valeur), fin?(acc) } }
//        Le « pli » est facultatif : il permet de calculer sans écrire tous
//        les cas quand il y en a trop (ex. 10 dés à 10 faces = 10 milliards
//        de cas). On avance dé par dé en ne gardant que l'état « acc ».
//
// ---------------------------------------------------------------------
//  3. LE CALCUL
// ---------------------------------------------------------------------
//   calculer(des, regle) → Resultat
//   calculerRecette(recette) → Resultat      recette = { des, regle, … }
//
//   Resultat :
//     .des, .regle          ce qu'on a calculé
//     .total                nombre de cas (produit des nombres de faces)
//     .valeurs              valeurs possibles, triées
//     .comptes              Map valeur → nombre de cas
//     .compte(v)            nombre de cas qui donnent v
//     .chance(v)            fraction simplifiée {n, d}
//     .chanceSi(test)       fraction des cas dont la valeur vérifie test(v)
//     .auMoins(s), .auPlus(s)   fractions « au moins s », « au plus s »
//     .proba(v)             nombre à virgule (pour les dessins)
//     .moyenne()            fraction exacte {n, d} de la moyenne
//     .plusFrequentes()     valeurs qui ont le plus de cas
//     .tirer(hasard?)       un lancer au hasard → { valeurs: [...], valeur }
//     .source(options)      objet prêt pour le widget de simulation
//
//   cases(des)            générateur de tous les cas (tableaux de valeurs)
//   attente(de, gagnantes) → loi du « nombre de lancers pour réussir »
//       (lancer le même dé jusqu'à tomber sur une face gagnante)
//
// ---------------------------------------------------------------------
//  4. LES RECETTES (voir classiques.js)
// ---------------------------------------------------------------------
//   Une recette est un objet simple, sans fonction obligatoire, que
//   l'atelier à blocs pourra lire ou fabriquer :
//     { id: '3d6', nom: '3D6', des: [6, 6, 6], regle: 'somme', texte: '…' }
// =====================================================================

/** Nombre maximal de cas écrits un par un (au-delà, il faut un « pli ») */
export const LIMITE_CAS = 3_000_000;

// ---------- Dés ----------
export function faces(de) {
  if (Array.isArray(de)) return de.slice();
  const n = Number(de);
  if (!Number.isInteger(n) || n < 1) throw new Error(`Dé inconnu : ${de}`);
  return Array.from({ length: n }, (_, i) => i + 1);
}
export function nbFaces(de) { return Array.isArray(de) ? de.length : Number(de); }
export function nomDe(de) { return Array.isArray(de) ? 'dé spécial' : `D${de}`; }
/** '3D6', 'D4 + D6', '2D10' */
export function nomDes(des) {
  const groupes = [];
  for (const d of des) {
    const nom = nomDe(d);
    const g = groupes.find((x) => x.nom === nom && !Array.isArray(d));
    if (g) g.n++; else groupes.push({ nom, n: 1 });
  }
  return groupes.map((g) => (g.n > 1 ? `${g.n}${g.nom}` : g.nom)).join(' + ');
}

// ---------- Fractions ----------
function pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
export function fraction(n, d) { const g = pgcd(n, d) || 1; return { n: n / g, d: d / g }; }

// ---------- Règles connues ----------
const somme = (v) => v.reduce((a, b) => a + b, 0);
export const REGLES = {
  somme: { nom: 'la somme', calcul: somme, pli: { depart: 0, pas: (a, x) => a + x } },
  plusGrand: { nom: 'le plus grand', calcul: (v) => Math.max(...v), pli: { depart: -Infinity, pas: (a, x) => Math.max(a, x) } },
  plusPetit: { nom: 'le plus petit', calcul: (v) => Math.min(...v), pli: { depart: Infinity, pas: (a, x) => Math.min(a, x) } },
  sommeSansPlusPetit: {
    nom: 'la somme sans le plus petit',
    calcul: (v) => somme(v) - Math.min(...v),
    pli: { depart: [0, Infinity], pas: (a, x) => [a[0] + x, Math.min(a[1], x)], fin: (a) => a[0] - a[1] },
  },
  // Dé des dizaines (1er) et dé des unités (2e), deux D10 dont la face 10 compte pour 0 ; 00 = 100.
  centaine: { nom: 'dizaines et unités', calcul: (v) => ((v[0] % 10) * 10 + (v[1] % 10)) || 100 },
  duel: { nom: 'le duel', calcul: (v) => Math.sign(v[0] - v[1]) },
};

/** Transforme n'importe quelle forme de règle en { nom, calcul, pli? } */
export function regleDe(regle) {
  if (typeof regle === 'string') {
    if (!REGLES[regle]) throw new Error(`Règle inconnue : ${regle}`);
    return REGLES[regle];
  }
  if (typeof regle === 'function') return { nom: regle.nom || 'règle', calcul: regle };
  if (regle && typeof regle.calcul === 'function') return regle;
  throw new Error('Règle illisible');
}

// ---------- Tous les cas ----------
/** Génère tous les cas : chaque cas est un tableau de valeurs (un par dé). */
export function* cases(des) {
  const f = des.map(faces);
  const idx = new Array(f.length).fill(0);
  const v = f.map((x) => x[0]);
  if (!f.length) { yield []; return; }
  while (true) {
    yield v.slice();
    let i = f.length - 1;
    while (i >= 0) {
      idx[i]++;
      if (idx[i] < f[i].length) { v[i] = f[i][idx[i]]; break; }
      idx[i] = 0; v[i] = f[i][0]; i--;
    }
    if (i < 0) return;
  }
}

export function nombreDeCas(des) { return des.reduce((p, d) => p * nbFaces(d), 1); }

// ---------- Le calcul ----------
export function calculer(des, regle = 'somme') {
  const r = regleDe(regle);
  const total = nombreDeCas(des);
  if (!Number.isSafeInteger(total)) throw new Error('Trop de cas pour compter exactement');
  const comptes = new Map();
  const ajouter = (v, n) => comptes.set(v, (comptes.get(v) || 0) + n);
  if (total <= LIMITE_CAS) {
    for (const c of cases(des)) ajouter(r.calcul(c), 1);
  } else if (r.pli) {
    // On avance dé par dé : « états » = valeur partielle → nombre de façons d'y arriver.
    let etats = new Map([[JSON.stringify(r.pli.depart), { acc: r.pli.depart, n: 1 }]]);
    for (const de of des) {
      const suivants = new Map();
      for (const { acc, n } of etats.values()) {
        for (const x of faces(de)) {
          const a = r.pli.pas(acc, x);
          const k = JSON.stringify(a);
          const e = suivants.get(k);
          if (e) e.n += n; else suivants.set(k, { acc: a, n });
        }
      }
      etats = suivants;
    }
    for (const { acc, n } of etats.values()) ajouter(r.pli.fin ? r.pli.fin(acc) : acc, n);
  } else {
    throw new Error(`Trop de cas (${total}) pour les écrire un par un, et la règle n'a pas de « pli ».`);
  }
  return new Resultat(des, r, total, comptes);
}

export function calculerRecette(recette) {
  const res = calculer(recette.des, recette.regle);
  res.recette = recette;
  return res;
}

export class Resultat {
  constructor(des, regle, total, comptes) {
    this.des = des;
    this.regle = regle;
    this.total = total;
    this.valeurs = [...comptes.keys()].sort((a, b) => a - b);
    this.comptes = new Map(this.valeurs.map((v) => [v, comptes.get(v)]));
  }
  compte(v) { return this.comptes.get(v) || 0; }
  chance(v) { return fraction(this.compte(v), this.total); }
  proba(v) { return this.compte(v) / this.total; }
  compteSi(test) { let n = 0; for (const [v, c] of this.comptes) if (test(v)) n += c; return n; }
  chanceSi(test) { return fraction(this.compteSi(test), this.total); }
  auMoins(s) { return this.chanceSi((v) => v >= s); }
  auPlus(s) { return this.chanceSi((v) => v <= s); }
  moyenne() { let s = 0; for (const [v, c] of this.comptes) s += v * c; return fraction(s, this.total); }
  plusFrequentes() {
    const m = Math.max(...this.comptes.values());
    return this.valeurs.filter((v) => this.comptes.get(v) === m);
  }
  tirer(hasard = Math.random) {
    const valeurs = this.des.map((d) => { const f = faces(d); return f[Math.floor(hasard() * f.length)]; });
    return { valeurs, valeur: this.regle.calcul(valeurs) };
  }
  /** Pour le widget de simulation */
  source(options = {}) {
    return {
      valeurs: this.valeurs,
      proba: (v) => this.proba(v),
      chance: (v) => this.chance(v),
      tirer: (h) => this.tirer(h),
      des: this.des,
      ...options,
    };
  }
}

// ---------- Attendre une face gagnante ----------
/**
 * On lance le même dé jusqu'à tomber sur une face « gagnante ».
 * gagnantes : nombre de faces gagnantes (1 par défaut : par exemple le 6 du D6).
 * Les faces gagnantes sont les dernières de la liste (les plus grandes pour un dé ordinaire).
 * Renvoie :
 *   .chanceAuLancer(k)   fraction exacte {n, d} (BigInt) de réussir pile au k-ième lancer
 *   .chanceAvant(k)      fraction exacte (BigInt) d'avoir réussi au plus tard au k-ième lancer
 *   .proba(k)            nombre à virgule
 *   .moyenne             fraction {n, d} : nombre moyen de lancers
 *   .tirer(hasard)       une partie → { valeurs: [lancers…], valeur: nombre de lancers }
 */
export function attente(de, gagnantes = 1) {
  const n = BigInt(nbFaces(de));
  const g = BigInt(gagnantes);
  const f = faces(de);
  const seuil = f.length - gagnantes; // les faces gagnantes sont les plus grandes
  const bgcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const simp = (a, b) => { const k = bgcd(a, b) || 1n; return { n: a / k, d: b / k }; };
  return {
    de, gagnantes,
    faceGagnante: (x) => f.indexOf(x) >= seuil,
    chanceAuLancer(k) { const K = BigInt(k); return simp((n - g) ** (K - 1n) * g, n ** K); },
    chanceAvant(k) { const K = BigInt(k); return simp(n ** K - (n - g) ** K, n ** K); },
    proba(k) { const q = gagnantes / Number(n); return Math.pow(1 - q, k - 1) * q; },
    moyenne: fraction(Number(n), gagnantes),
    tirer(hasard = Math.random) {
      const valeurs = [];
      while (valeurs.length < 100000) {
        const i = Math.floor(hasard() * f.length);
        valeurs.push(f[i]);
        if (i >= seuil) break;
      }
      return { valeurs, valeur: valeurs.length };
    },
  };
}

/** Moyenne d'une fraction en nombre à virgule */
export const enNombre = (f) => Number(f.n) / Number(f.d);
