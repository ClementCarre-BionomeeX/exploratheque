// SPDX-License-Identifier: LGPL-3.0-or-later
// Construit l'INVENTAIRE DES RÈGLES sur trois nombres (« univers des règles », plan d'expérience, 19/12) et l'écrit dans
// rayons/science/methode/donnees/univers-nombres.js (données, à recommiter quand briques.js change).
// La grammaire, c'est celle des BLOCS de l'atelier (briques.js, monde « nombres ») : rien n'est écrit à la main ici.
//   1. toutes les lignes simples : sujet × propriété × valeur × (✔ / ✘ ne… pas) ;
//   2. les paires « A ET B » et « A OU B » des lignes les plus simples (le « cœur ») — NON est déjà dans les lignes ;
//   3. les règles de la bibliothèque qui manqueraient encore (aucune normalement).
// Deux règles qui répondent pareil sur l'échantillon fixe (grille [-12,12]³ + 20 000 triplets dans [-99,99]) sont la même
// règle : on garde la plus simple (moins de blocs, puis briques plus faciles). Les règles toujours OUI / toujours NON partent.
// Le site ne refait pas ce calcul (trop lent pour une tablette) : il lit les données (methode/univers.js).
// usage : node tools/univers-regles.mjs   (écrit aussi le résumé dans rayons/science/INVENTAIRE-REGLES.md, section « Chiffres »)
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const B = await imp('rayons/science/methode/briques.js');
const A = await imp('rayons/science/methode/atelier-regles.js');
const MC = await imp('rayons/science/methode/machines.js');
const { hasardGraine } = await imp('commun/outils.js');
const U = await imp('rayons/science/methode/univers.js');

const debut = Date.now();
const M = B.MONDES.nombres;
const MONDE = 'nombres';

// ---------- l'échantillon fixe (pour reconnaître deux règles pareilles) ----------
const S = [];
for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) for (let c = -12; c <= 12; c++) S.push([a, b, c]);
{ const alea = hasardGraine(20261219); for (let i = 0; i < 20000; i++) S.push([0, 0, 0].map(() => Math.floor(alea() * 199) - 99)); }
const MOTS = Math.ceil(S.length / 32);
function signature(f) {
  const s = new Uint32Array(MOTS);
  for (let i = 0; i < S.length; i++) if (f(S[i])) s[i >>> 5] |= 1 << (i & 31);
  return s;
}
const cle = (s) => Buffer.from(s.buffer, s.byteOffset, s.byteLength).toString('base64');
const compte = (s) => { let n = 0; for (const w of s) { let x = w; while (x) { x &= x - 1; n++; } } return n; };
const triviale = (s) => { const n = compte(s); return n === 0 || n === S.length; };

// ---------- 1. les lignes simples ----------
const candidates = [];
M.sujets.forEach((s, si) => {
  for (const { p, i: pi } of B.propsPour(MONDE, si)) {
    const nv = p.val ? p.val.length : 1;
    for (let vi = 0; vi < nv; vi++) for (const neg of [0, 1]) {
      const ligne = [si, neg, pi, vi];
      candidates.push({ ligne, score: U.scoreLigne(ligne) });
    }
  }
});
candidates.sort((x, y) => x.score - y.score);
const vues = new Map(); // signature → index de règle
const lignes = []; const sigsLignes = [];
let triviales = 0, doubles = 0;
for (const c of candidates) {
  const s = signature(B.compiler({ m: MONDE, l: [c.ligne], c: [] }));
  if (triviale(s)) { triviales++; continue; }
  const k = cle(s);
  if (vues.has(k)) { doubles++; continue; }
  vues.set(k, lignes.length);
  lignes.push(c); sigsLignes.push(s);
}
console.log(`lignes simples : ${candidates.length} possibles, ${triviales} toujours OUI/NON, ${doubles} en double → ${lignes.length} règles`);

// ---------- 2. les paires du cœur ----------
const COEUR = lignes.map((l, i) => i).filter((i) => U.dansLeCoeur(lignes[i].ligne));
console.log(`cœur : ${COEUR.length} lignes`);
const paires = []; // { op, i, j, score }
let id = 0; // numéro de la paire dans l'ordre (x < y, puis ET, OU) : la page refait la même énumération
for (let x = 0; x < COEUR.length; x++) for (let y = x + 1; y < COEUR.length; y++) {
  const i = COEUR[x], j = COEUR[y];
  for (const op of [0, 1]) {
    paires.push({ id: id++, op, i, j, score: U.scorePaire(op, lignes[i].score, lignes[j].score) });
  }
}
paires.sort((p, q) => p.score - q.score);
const combos = [];
const tmp = new Uint32Array(MOTS);
for (const p of paires) {
  const a = sigsLignes[p.i], b = sigsLignes[p.j];
  if (p.op === 0) for (let w = 0; w < MOTS; w++) tmp[w] = a[w] & b[w]; else for (let w = 0; w < MOTS; w++) tmp[w] = a[w] | b[w];
  if (triviale(tmp)) continue;
  const k = cle(tmp);
  if (vues.has(k)) continue;
  vues.set(k, lignes.length + combos.length);
  combos.push(p);
}
console.log(`paires : ${paires.length} essayées → ${combos.length} règles nouvelles`);

// ---------- 3. les règles de la bibliothèque (nombres) et du livre « La machine mystère » ----------
const extras = [];
const manquantes = [];
const verifier = (nom, f, texte) => {
  const k = cle(signature(f));
  if (vues.has(k)) return true;
  if (texte) { vues.set(k, lignes.length + combos.length + extras.length); extras.push(texte); return true; }
  manquantes.push(nom); return false;
};
for (const e of A.BIBLIOTHEQUE.filter((x) => x.m === MONDE)) verifier(e.id, B.compiler(B.lire(MONDE, e.r)), e.r);
const classiques = [...new Set(MC.NIVEAUX.filter((n) => n.genre === 'nombres').flatMap((n) => n.idees))];
for (const id of classiques) verifier(`machine-mystère/${id}`, MC.REGLES[id].f, null);
console.log(`bibliothèque : ${extras.length} règles ajoutées à la main (${extras.join(' ; ') || 'aucune'}) ; règles du livre absentes : ${manquantes.join(', ') || 'aucune'}`);

// ---------- l'échantillon de la page (pour comparer vite une idée à une règle) ----------
const R = [];
{ const alea = hasardGraine(1912); for (let i = 0; i < U.TAILLE_R; i++) R.push([0, 0, 0].map(() => (i < 64 ? Math.floor(alea() * 25) - 12 : Math.floor(alea() * 199) - 99))); }
const motsR = U.TAILLE_R / 32;
const sigR = new Uint32Array(lignes.length * motsR);
lignes.forEach((l, k) => { const f = B.compiler({ m: MONDE, l: [l.ligne], c: [] }); R.forEach((t, i) => { if (f(t)) sigR[k * motsR + (i >>> 5)] |= 1 << (i & 31); }); });
// les paires gardées : un bit par paire du cœur (bien plus léger que la liste des paires)
const gardees = new Uint32Array(Math.ceil(paires.length / 32));
for (const p of combos) gardees[p.id >>> 5] |= 1 << (p.id & 31);
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');

const total = lignes.length + combos.length + extras.length;
const donnees = {
  version: 1,
  monde: MONDE,
  total,
  echantillon: R.flat(),
  lignes: lignes.map((l) => l.ligne).flat(),
  scores: lignes.map((l) => l.score),
  coeur: COEUR,
  paires: b64(gardees),
  sigs: b64(sigR),
  extras,
};
const sortie = path.join(RACINE, 'rayons/science/methode/donnees/univers-nombres.js');
fs.mkdirSync(path.dirname(sortie), { recursive: true });
fs.writeFileSync(sortie, `// SPDX-License-Identifier: LGPL-3.0-or-later\n// FICHIER CALCULÉ par tools/univers-regles.mjs (ne pas modifier à la main) : l'inventaire des règles sur trois nombres.\n// ${total} règles : ${lignes.length} lignes simples, ${combos.length} paires (ET / OU), ${extras.length} de la bibliothèque.\nexport default ${JSON.stringify(donnees)};\n`);

// le résumé pour INVENTAIRE-REGLES.md
const familles = {};
for (const l of lignes) { const p = M.props[l.ligne[2]]; const s = M.sujets[l.ligne[0]]; const f = `${s.type === 'tout' ? '📜 ' : ''}${p.t}`; familles[f] = (familles[f] || 0) + 1; }
const md = path.join(RACINE, 'rayons/science/INVENTAIRE-REGLES.md');
const chiffres = `<!-- chiffres -->\n## Chiffres (calculés par tools/univers-regles.mjs)\n\n`
  + `- Lignes simples possibles (sujet × propriété × valeur × ✔/✘) : **${candidates.length}** ; toujours OUI ou toujours NON : ${triviales} ; en double : ${doubles} ; **règles d'une ligne : ${lignes.length}**.\n`
  + `- Cœur (lignes combinées deux à deux) : ${COEUR.length} lignes → ${paires.length} paires ET / OU essayées → **${combos.length} règles nouvelles**.\n`
  + `- Règles de la bibliothèque ajoutées à la main : ${extras.length}. Règles de « La machine mystère » absentes : ${manquantes.length ? manquantes.join(', ') : 'aucune'}.\n`
  + `- **Total de l'inventaire : ${total} règles.** Échantillon de comparaison : ${S.length} triplets. Fichier : ${(fs.statSync(sortie).size / 1024).toFixed(0)} Ko. Calcul : ${((Date.now() - debut) / 1000).toFixed(1)} s.\n\n`
  + `| Propriété (lignes simples gardées) | règles |\n|---|---|\n${Object.entries(familles).sort((a, b) => b[1] - a[1]).map(([f, n]) => `| ${f} | ${n} |`).join('\n')}\n`;
const ancien = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : '# Inventaire des règles\n\n';
fs.writeFileSync(md, (ancien.includes('<!-- chiffres -->') ? ancien.slice(0, ancien.indexOf('<!-- chiffres -->')) : ancien) + chiffres);
console.log(`total ${total} règles, ${(fs.statSync(sortie).size / 1024).toFixed(0)} Ko, ${((Date.now() - debut) / 1000).toFixed(1)} s`);
if (manquantes.length) process.exitCode = 1;
