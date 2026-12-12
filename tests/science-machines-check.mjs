// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie « L'atelier des machines mystères » (rayon Faire de la science, planche La méthode) :
// chaque règle de la bibliothèque (exemple qui dit OUI, idées qui marchent avec l'exemple mais qu'un test peut tuer,
// pas deux règles pareilles), la répartition par monde et niveau, la liste de mots, le générateur (pas de règle bête,
// pas de règle qui dit pareil qu'un de ses morceaux), les codes de partage, la machine du jour, le score.
// usage : node tests/science-machines-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };

const B = await imp('rayons/science/methode/briques.js');
const A = await imp('rayons/science/methode/atelier-regles.js');
const M = await imp('rayons/science/methode/machines.js');
const { MOTS } = await imp('rayons/science/methode/mots.js');

// ---------- 1. La bibliothèque ----------
const BIB = A.BIBLIOTHEQUE;
vrai(`au moins 60 règles (${BIB.length})`, BIB.length >= 60);
vrai('identifiants uniques', new Set(BIB.map((e) => e.id)).size === BIB.length);
const repartition = {};
for (const m of B.ORDRE_MONDES) {
  repartition[m] = [1, 2, 3, 4].map((k) => BIB.filter((e) => e.m === m && e.niv === k).length);
  for (let k = 0; k < 4; k++) vrai(`${m} : au moins 2 règles au niveau ${k + 1}`, repartition[m][k] >= 2);
}
vrai('des règles « vicieuses mais justes »', BIB.filter((e) => e.vicieuse).length >= 8);
vrai('des règles avec ET, OU, SAUF', ['et', 'ou', 'sauf'].every((c) => BIB.some((e) => e.r.includes(` ${c} `))));

const fs = {}; // id → fonction
for (const e of BIB) {
  let niv;
  try { niv = A.machineDeBibliotheque(e); } catch (err) { erreurs.push(`${e.id} : ${err.message}`); continue; }
  const f = niv.f; fs[e.id] = f;
  const etages = B.essaisDe(e.m);
  vrai(`${e.id} : l'exemple est un essai valable`, B.MONDES[e.m].valable(e.ex));
  vrai(`${e.id} : l'exemple dit OUI`, f(e.ex));
  vrai(`${e.id} : la machine dit aussi NON quelque part`, !!B.desaccord(etages, f, () => true));
  vrai(`${e.id} : 5 autres idées`, e.autres.length >= 4 && e.autres.length <= 6);
  vrai(`${e.id} : toutes les idées marchent avec l'exemple`, M.ideesVivantes(niv, []).length === niv.idees.length);
  for (const id of niv.idees) {
    if (id === niv.regle) continue;
    const ex = M.contreExemple(niv, id, []);
    vrai(`${e.id} / « ${niv.regles[id].texte} » : un test peut la tuer`, ex && niv.regles[id].f(ex.t) !== f(ex.t) && ex.machine === f(ex.t));
  }
  // deux idées de la liste ne disent jamais exactement pareil (sinon on ne pourrait pas prouver)
  for (let i = 0; i < niv.idees.length; i++) for (let j = i + 1; j < niv.idees.length; j++) {
    vrai(`${e.id} : « ${niv.regles[niv.idees[i]].texte} » et « ${niv.regles[niv.idees[j]].texte} » diffèrent`,
      !!B.desaccord(etages, niv.regles[niv.idees[i]].f, niv.regles[niv.idees[j]].f));
  }
  // la règle réécrite avec les briques est reconnue
  vrai(`${e.id} : la règle écrite en briques est acceptée`, M.contreExemple(niv, B.compiler(B.lire(e.m, e.r)), []) === null);
  // les mots montrés sont des mots de la liste
  if (e.m === 'mots') vrai(`${e.id} : l'exemple « ${e.ex} » est dans la liste de mots`, MOTS.includes(e.ex));
  // le français des règles
  for (const id of niv.idees) {
    const t = niv.regles[id].texte;
    vrai(`${e.id} : « ${t} » sans faute de liaison`, !/ à le | de le | que [aeiouy]| à les |  /i.test(t) && /^[A-ZÀ-Ý(]/.test(t));
  }
}
// pas deux règles pareilles dans un même monde
for (const m of B.ORDRE_MONDES) {
  const L = BIB.filter((e) => e.m === m && fs[e.id]);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    vrai(`${L[i].id} et ${L[j].id} : deux règles différentes`, !!B.desaccord(B.essaisDe(m), fs[L[i].id], fs[L[j].id]));
  }
}

// ---------- 2. La liste de mots ----------
const INTERDITS = ['mort', 'tuer', 'sang', 'caca', 'pipi', 'merde', 'con', 'cul', 'bete', 'idiot', 'nul', 'guerre', 'arme', 'fusil', 'peur', 'monstre', 'malade'];
vrai(`au moins 200 mots (${MOTS.length})`, MOTS.length >= 200);
vrai('pas de doublon dans les mots', new Set(MOTS).size === MOTS.length);
for (const w of MOTS) {
  vrai(`mot « ${w} » : des lettres seulement`, B.MOT_VALABLE.test(w));
  vrai(`mot « ${w} » : pas un mot interdit`, !INTERDITS.includes(B.normaliserMot(w)));
}
vrai('les mots ont toutes les lettres utiles (palindromes, ordre alphabétique…)', ['radar', 'kayak', 'bijou', 'chou'].every((w) => MOTS.includes(w)));

// ---------- 3. Le générateur ----------
let inventees = 0;
for (const m of B.ORDRE_MONDES) for (let k = 1; k <= 4; k++) for (let g = 1; g <= 6; g++) {
  const x = B.inventerMachine(m, k, g * 7919 + k);
  vrai(`générateur ${m} niveau ${k} graine ${g} : une machine`, !!x);
  if (!x) continue;
  inventees++;
  const f = B.compiler(x.regle);
  const tous = B.essaisDe(m);
  const part = B.partDeOui(f, B.echantillon(m));
  vrai(`générateur ${m}/${k}/${g} : ni toujours OUI ni toujours NON (${part.toFixed(3)})`, part >= 0.02 && part <= 0.98);
  vrai(`générateur ${m}/${k}/${g} : l'exemple dit OUI`, f(x.exemple) && B.MONDES[m].valable(x.exemple));
  if (m === 'mots') vrai(`générateur mots/${k}/${g} : l'exemple est un vrai mot`, MOTS.includes(x.exemple));
  vrai(`générateur ${m}/${k}/${g} : au plus ${k < 3 ? 2 : 3} lignes`, x.regle.l.length <= (k < 3 ? 2 : 3) && (k > 1 || x.regle.l.length === 1));
  for (const l of x.regle.l) if (x.regle.l.length > 1) vrai(`générateur ${m}/${k}/${g} : chaque ligne compte`, !!B.desaccord([B.echantillon(m)], f, B.compiler({ m, l: [l], c: [] })));
  for (const i of x.idees) {
    const gI = B.compiler(i);
    vrai(`générateur ${m}/${k}/${g} : l'idée « ${B.texteRegle(i)} » marche avec l'exemple`, gI(x.exemple));
    vrai(`générateur ${m}/${k}/${g} : l'idée « ${B.texteRegle(i)} » peut être tuée`, !!B.desaccord(tous, f, gI));
  }
  vrai(`générateur ${m}/${k}/${g} : même graine, même machine`, JSON.stringify(B.inventerMachine(m, k, g * 7919 + k)) === JSON.stringify(x));
}
vrai(`120 machines inventées (${inventees})`, inventees === 120);

// ---------- 4. Codes de partage ----------
for (const e of BIB) {
  const regle = B.lire(e.m, e.r);
  const code = B.coder({ regle, exemple: e.ex, nom: 'La machine de papa' });
  const d = B.decoder(code);
  vrai(`code ${e.id} : se relit`, d && JSON.stringify(d.regle) === JSON.stringify(regle) && JSON.stringify(d.exemple) === JSON.stringify(e.ex) && d.nom === 'La machine de papa');
  vrai(`code ${e.id} : court et sans caractère spécial (${code.length})`, code.length <= 80 && /^[A-Za-z0-9_-]+$/.test(code));
  vrai(`code ${e.id} : la règle ne se lit pas en clair`, !code.includes(e.id) && !/monte|pair/.test(code));
}
vrai('code abîmé refusé', B.decoder('nimportequoi') === null && B.decoder('') === null);
vrai('code avec un exemple qui ne va pas refusé', B.decoder(B.coder({ regle: B.lire('des', 'chaque pair'), exemple: [7, 8, 9] })) === null);

// ---------- 5. Machine du jour, score ----------
const j1 = A.machineDuJour('2026-12-11'), j1b = A.machineDuJour('2026-12-11'), j2 = A.machineDuJour('2026-12-12');
vrai('machine du jour : la même toute la journée', j1.texte === j1b.texte && JSON.stringify(j1.exemple) === JSON.stringify(j1b.exemple));
vrai('machine du jour : change le lendemain', j1.texte !== j2.texte || j1.monde !== j2.monde);
for (let d = 1; d <= 31; d++) { const x = A.machineDuJour(`2027-01-${String(d).padStart(2, '0')}`); vrai(`machine du jour 2027-01-${d}`, !!x && x.f(x.exemple)); }
vrai('score : 3 tests dont 2 NON, prouvée = 100 − 24 + 10 + 30', A.scoreDefi({ tests: 3, chercheNon: 2, prouvee: true }) === 116);
vrai('score : jamais négatif', A.scoreDefi({ tests: 40, chercheNon: 0, prouvee: false }) === 0);

// ---------- 6. Les briques : chaque sujet a des propriétés, chaque ligne possible se compile et s'écrit ----------
for (const m of B.ORDRE_MONDES) {
  const W = B.MONDES[m];
  W.sujets.forEach((s, si) => {
    const props = B.propsPour(m, si);
    vrai(`${m} / ${s.t || s.id} : des propriétés`, props.length > 0);
    for (const { p, i: pi } of props) for (let vi = 0; vi < (p.val ? p.val.length : 1); vi++) for (const neg of [0, 1]) {
      const regle = { m, l: [[si, neg, pi, vi]], c: [] };
      const t = B.texteRegle(regle);
      const f = B.compiler(regle);
      if (!/ à le | de le |undefined|null/.test(t) && typeof f(W.auHasard(Math.random)) === 'boolean') continue;
      vrai(`${m} : « ${t} »`, false);
    }
  });
}

// répartition (pour le rapport)
console.log('Règles par monde et niveau (🌱 🌿 🌶️ 🔥) :');
for (const m of B.ORDRE_MONDES) console.log(`  ${m.padEnd(8)} ${repartition[m].join(' / ')}  = ${repartition[m].reduce((a, b) => a + b)}`);
if (erreurs.length) { console.log(erreurs.slice(0, 80).join('\n')); console.log(`${n} vérifications, ${erreurs.length} erreur(s)`); process.exit(1); }
console.log(`${n} vérifications, aucune erreur`);
