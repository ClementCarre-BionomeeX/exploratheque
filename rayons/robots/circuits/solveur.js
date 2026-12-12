// SPDX-License-Identifier: LGPL-3.0-or-later
// Le calculateur des circuits du labo : une vraie « analyse nodale modifiée » (la méthode des logiciels
// de simulation électronique), pour des circuits en courant continu.
//
// Ce qu'il fait honnêtement : les résistances, les fils, les piles (avec leur petite résistance interne),
// les interrupteurs, et les lois de Kirchhoff (rien ne se perd à un croisement, les tensions s'additionnent
// sur un tour). Ce qu'il SIMPLIFIE (et les livres le disent) :
//   - une LED ou une diode suit un « modèle à seuil » : sous sa tension de seuil elle ne laisse (presque) rien passer,
//     au-dessus elle se comporte comme une petite pile à l'envers plus une petite résistance ;
//   - une lampe ou un moteur sont des résistances fixes (une vraie lampe change de résistance en chauffant,
//     un vrai moteur qui tourne fabrique une tension qui freine le courant) ;
//   - un condensateur, en courant continu une fois chargé, ne laisse rien passer : il est ignoré.
//
// resoudre(pieces) : pieces = [{ id, type, a, b, c?, … }], a / b / c = noms de points (n'importe quelle chaîne).
//   pile          : a = borne +, b = borne −, E (volts), r (ohms, résistance interne)
//   resistance, lampe, moteur, buzzer, potentiometre, photoresistance, amperemetre, fusible : R (ohms)
//   fil, interrupteur (ferme), poussoir (ferme) : un fil vaut R_FIL
//   inverseur     : a = patte commune, b = sortie du haut, c = sortie du bas ; ferme = 'haut' | 'bas'
//   led, diode    : a = anode (+, patte longue), b = cathode (−) ; seuil (volts), Ron (ohms) ; grillee : ne conduit plus
//   voltmetre, condensateur : ne laissent pas passer le courant
// Renvoie { V: {point: volts}, I: {id: ampères de a vers b (pile : sortant par le +)}, U: {id: V(a) − V(b)},
//           passant: {id: bool} (LED/diode), courtCircuit: [id de pile], diodesStables: bool }.

export const R_FIL = 0.01;          // ohms : un fil n'est pas parfait (et ça évite les calculs impossibles)
export const G_MIN = 1e-9;          // siemens : une fuite minuscule de chaque point vers la « terre » du calcul
export const R_DIODE_BLOQUEE = 1e9; // ohms : une diode bloquée laisse passer presque rien

const CONDUCTEURS = ['resistance', 'lampe', 'moteur', 'buzzer', 'potentiometre', 'photoresistance', 'amperemetre', 'fusible'];

/** Résout A·x = b (élimination de Gauss avec choix du plus grand pivot). A est modifiée. */
export function gauss(A, b) {
  const n = b.length;
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
    if (Math.abs(A[p][k]) < 1e-300) throw new Error('système impossible');
    [A[k], A[p]] = [A[p], A[k]]; [b[k], b[p]] = [b[p], b[k]];
    for (let i = k + 1; i < n; i++) {
      const m = A[i][k] / A[k][k];
      if (!m) continue;
      for (let j = k; j < n; j++) A[i][j] -= m * A[k][j];
      b[i] -= m * b[k];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j];
    x[i] = s / A[i][i];
  }
  return x;
}

/** Un passage de l'analyse nodale modifiée, les diodes étant dans l'état donné (passant[id] = true / false). */
function unPassage(pieces, passant) {
  const points = new Map();
  const pt = (nom) => { if (!points.has(nom)) points.set(nom, points.size); return points.get(nom); };
  const resistances = []; // [i, j, R]
  const sources = [];     // [plus, moins, E] : V(plus) − V(moins) = E
  const branches = new Map(); // id → comment lire son courant
  for (const p of pieces) {
    const a = pt(p.a), b = pt(p.b);
    if (p.type === 'inverseur') pt(p.c);
    if (p.type === 'pile') {
      const interne = pt(`${p.id}#interne`); // − → (source E) → interne → (r) → +
      sources.push([interne, b, p.E]);
      resistances.push([interne, a, Math.max(p.r, 1e-6)]);
      branches.set(p.id, { source: sources.length - 1 });
    } else if (p.type === 'led' || p.type === 'diode') {
      if (passant[p.id] && !p.grillee) {
        const interne = pt(`${p.id}#interne`); // a → (seuil) → interne → (Ron) → b
        sources.push([a, interne, p.seuil]);
        resistances.push([interne, b, p.Ron]);
        branches.set(p.id, { sourceInverse: sources.length - 1 });
      } else {
        resistances.push([a, b, R_DIODE_BLOQUEE]);
        branches.set(p.id, { resistance: resistances.length - 1 });
      }
    } else if (p.type === 'fil' || ((p.type === 'interrupteur' || p.type === 'poussoir') && p.ferme)) {
      resistances.push([a, b, R_FIL]); branches.set(p.id, { resistance: resistances.length - 1 });
    } else if (p.type === 'inverseur') {
      const sortie = p.ferme === 'bas' ? pt(p.c) : b;
      resistances.push([a, sortie, R_FIL]); branches.set(p.id, { resistance: resistances.length - 1 });
    } else if (CONDUCTEURS.includes(p.type) && !(p.grillee)) {
      resistances.push([a, b, p.R]); branches.set(p.id, { resistance: resistances.length - 1 });
    } else branches.set(p.id, { rien: true }); // interrupteur ouvert, voltmètre, condensateur, pièce grillée
  }
  const n = points.size, m = sources.length, N = n + m;
  const A = Array.from({ length: N }, () => new Array(N).fill(0));
  const z = new Array(N).fill(0);
  for (let i = 0; i < n; i++) A[i][i] += G_MIN;
  for (const [i, j, R] of resistances) {
    const g = 1 / R;
    A[i][i] += g; A[j][j] += g; A[i][j] -= g; A[j][i] -= g;
  }
  sources.forEach(([plus, moins, E], k) => {
    const r = n + k; // inconnue : courant qui sort de la source par sa borne + (et entre par le −)
    A[plus][r] -= 1; A[moins][r] += 1; // ligne d'un point : courants qui en sortent = 0 ; la source en apporte au +
    A[r][plus] += 1; A[r][moins] -= 1; z[r] = E;
  });
  const x = gauss(A, z);
  const Vbrut = (nom) => x[points.get(nom)];
  return { points, x, n, resistances, sources, branches, Vbrut };
}

/** Analyse complète : itère sur l'état des diodes jusqu'à ce qu'il ne change plus. */
export function resoudre(pieces, { reference } = {}) {
  const diodes = pieces.filter((p) => p.type === 'led' || p.type === 'diode');
  const passant = Object.fromEntries(diodes.map((d) => [d.id, false]));
  let r, stable = false;
  for (let tour = 0; tour < 40 && !stable; tour++) {
    r = unPassage(pieces, passant);
    stable = true;
    for (const d of diodes) {
      if (d.grillee) continue;
      const Ud = r.Vbrut(d.a) - r.Vbrut(d.b);
      if (!passant[d.id] && Ud > d.seuil + 1e-9) { passant[d.id] = true; stable = false; }
      else if (passant[d.id]) {
        const I = -r.x[r.n + r.branches.get(d.id).sourceInverse];
        if (I < 0) { passant[d.id] = false; stable = false; }
      }
    }
  }
  // la tension de référence (0 V) : la borne − de la première pile, ou le point demandé
  const ref = reference ?? (pieces.find((p) => p.type === 'pile') || {}).b;
  const zero = ref !== undefined && r.points.has(ref) ? r.Vbrut(ref) : 0;
  const V = {};
  for (const [nom, i] of r.points) if (!nom.includes('#')) V[nom] = r.x[i] - zero;
  const I = {}, U = {};
  const courtCircuit = [];
  for (const p of pieces) {
    const br = r.branches.get(p.id);
    U[p.id] = (V[p.a] ?? 0) - (V[p.b] ?? 0);
    if (br.source !== undefined) I[p.id] = r.x[r.n + br.source];
    else if (br.sourceInverse !== undefined) I[p.id] = -r.x[r.n + br.sourceInverse];
    else if (br.resistance !== undefined) {
      const [i, j, R] = r.resistances[br.resistance];
      I[p.id] = (r.x[i] - r.x[j]) / R;
      if (p.type === 'inverseur' && p.ferme === 'bas') U[p.id] = (V[p.a] ?? 0) - (V[p.c] ?? 0);
    } else I[p.id] = 0;
    if (p.type === 'pile' && I[p.id] > p.E / (2 * p.r)) courtCircuit.push(p.id);
  }
  return { V, I, U, passant, courtCircuit, diodesStables: stable };
}

/** Résistances en série et en parallèle (pour vérifier le calculateur à la main) */
export const serie = (...R) => R.reduce((s, x) => s + x, 0);
export const parallele = (...R) => 1 / R.reduce((s, x) => s + 1 / x, 0);
