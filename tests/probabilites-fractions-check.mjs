// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le livre « Fractions et pourcentages » (rayon Probabilités) sans navigateur :
//   1. les faits sourcés (citation dans le fichier brut, valeur dans la citation, bonne révision, SOURCES.md, credits.html) ;
//   2. les calculs : comparer, même dénominateur, « sur 100 », pourcentages et nombres à virgule écrits ;
//   3. les paris : chaque chance recomptée autrement (à la main), et les réponses annoncées dans le texte ;
//   4. les défis : chacun a une solution, les trios sont tous différents dans une manche ;
//   5. les citations des autres livres : la phrase (le nombre) est toujours dans le livre cité ;
//   6. le texte du livre : les nombres écrits en dur sont justes.
// usage : node tests/probabilites-fractions-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOS = path.join(RACINE, 'rayons/probabilites/fractions');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, REVISIONS } = await imp('rayons/probabilites/fractions/faits.js');
const C = await imp('rayons/probabilites/fractions/calculs.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b) => { n++; if (a !== b) erreurs.push(`${nom} : obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits ----------
const brut = (f) => readFileSync(path.join(DOS, 'donnees/brut', f), 'utf8');
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const nombres = (f.cite.match(/\d+/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x));
}
const fichiersBruts = readdirSync(path.join(DOS, 'donnees/brut'));
for (const f of fichiersBruts) vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(brut(f)) && /oldid=\d+/.test(brut(f).split('\n')[1]) && /Licence : CC BY-SA/.test(brut(f)));
for (const f of fichiersBruts) vrai(`brut ${f} : dans REVISIONS`, f in REVISIONS);
const sources = readFileSync(path.join(DOS, 'donnees/SOURCES.md'), 'utf8');
for (const [f, url] of Object.entries(REVISIONS)) vrai(`SOURCES.md cite ${f} et sa révision`, sources.includes(f) && sources.includes(url));
vrai('credits.html liste SOURCES.md', readFileSync(path.join(RACINE, 'credits.html'), 'utf8').includes('rayons/probabilites/fractions/donnees/SOURCES.md'));
// l'exemple égyptien de la frise : 2/5 = 1/3 + 1/15 (la page Wikipédia l'écrit « 25 = 13+115 », fractions aplaties)
vrai('2/5 = 1/3 + 1/15 (calcul)', 2 * 15 === 5 * (5 + 1));
vrai('2/5 = 1/3 + 1/15 dans la source', brut('wikipedia-fr-fraction-egyptienne.txt').includes('25 = 13+115'));

// ---------- 2. Les calculs ----------
egal('1/3 > 1/4', C.comparer({ n: 1, d: 3 }, { n: 1, d: 4 }), 1);
egal('2/12 = 1/6', C.comparer({ n: 2, d: 12 }, { n: 1, d: 6 }), 0);
egal('3/8 < 2/5', C.comparer({ n: 3, d: 8 }, { n: 2, d: 5 }), -1);
egal('2/5 et 3/8 sur 40', JSON.stringify(C.memeBas({ n: 2, d: 5 }, { n: 3, d: 8 })), JSON.stringify([{ n: 16, d: 40 }, { n: 15, d: 40 }]));
egal('1/4 sur 100', C.surCent(1, 4), 25);
egal('13/52 sur 100', C.surCent(13, 52), 25);
egal('1/20 sur 100', C.surCent(1, 20), 5);
egal('1/6 ne tombe pas juste', C.surCent(1, 6), null);
egal('1/3 ne tombe pas juste', C.surCent(1, 3), null);
egal('% de 1/4', C.pourcentTexte(1, 4), '25 %');
egal('% de 1/6', C.pourcentTexte(1, 6), '≈ 16,7 %');
egal('% de 1/3', C.pourcentTexte(1, 3), '≈ 33,3 %');
egal('% de 3/7', C.pourcentTexte(3, 7), '≈ 42,9 %');
egal('% de 35/97', C.pourcentTexte(35, 97, 0), '≈ 36 %');
egal('% de 130/100', C.pourcentTexte(130, 100), '130 %');
egal('virgule de 1/4', C.decimalTexte(1, 4), '0,25');
egal('virgule de 1/10', C.decimalTexte(1, 10), '0,1');
egal('virgule de 1/6', C.decimalTexte(1, 6, 4), '≈ 0,1667');
vrai('6 × 16 = 96 et 6 × 17 = 102 (texte « ne tombe pas juste »)', 6 * 16 === 96 && 6 * 17 === 102);
vrai('36 % de 97 ≈ 35', Math.round(0.36 * 97) === 35);

// ---------- 3. Les paris, recomptés à la main ----------
const A_LA_MAIN = {
  six: [1, 6], cinqSix: [2, 6], pair: [3, 6], pas1: [5, 6], auMoins4: [3, 6], unOuDeux: [2, 6], d4Petit: [2, 4], d8: [3, 8], d12: [1, 12], d20: [6, 20],
  sept: [6, 36], // 1+6, 2+5, 3+4, 4+3, 5+2, 6+1
  coeur: [13, 52], rouge: [26, 52], as: [4, 52], roi: [4, 52], figure: [12, 52], pasPique: [39, 52],
};
for (const [id, p] of Object.entries(C.PARIS_TOUS)) egal(`pari ${id} compté`, [p.n, p.d].join('/'), A_LA_MAIN[id].join('/'));
// les réponses attendues (A, B ou pareil), duel par duel
const ATTENDU = ['a', 'a', '=', 'a', 'a', '=', 'a', 'a', '=', 'a'];
C.PARIS.forEach(([a, b], k) => { const r = C.comparer(a, b); egal(`duel ${k + 1} ${a.id} / ${b.id}`, r > 0 ? 'a' : r < 0 ? 'b' : '=', ATTENDU[k]); });
vrai('au moins 6 duels (défi : 6 bonnes réponses)', C.PARIS.length >= 6);

// ---------- 4. Les défis ----------
for (const f of C.DEFIS_DECOUPE) vrai(`découpe ${f.n}/${f.d} : faisable avec 12 parts au plus`, f.d >= 1 && f.d <= 12 && f.n <= f.d);
for (const f of C.DEFIS_EGALES) vrai(`égales ${f.n}/${f.d} avec ${f.parts} parts : un nombre entier de parts`, (f.n * f.parts) % f.d === 0 && f.parts <= 12);
for (const f of C.DEFIS_GRILLE) vrai(`grille ${f.dit} : un nombre entier de cases`, (100 * f.n) % f.d === 0);
for (const [k, m] of C.ASSOCIER.entries()) {
  const valeurs = m.map((x) => x.n / x.d);
  vrai(`trios manche ${k + 1} : 4 valeurs toutes différentes`, new Set(valeurs).size === m.length);
}

// ---------- 5. Les citations des autres livres ----------
const NOMBRE_CITE = { cartes: '25 %', aumoins: '33,3 %', meilleur: '75 %', science: 'seuls', villes: '30 % de trop' };
for (const c of C.CITATIONS) {
  const fichier = path.join(RACINE, 'rayons', c.livre.split('/')[0], 'livres', `${c.livre.split('/')[1]}.js`);
  const texte = readFileSync(fichier, 'utf8');
  vrai(`citation ${c.id} : « ${NOMBRE_CITE[c.id]} » toujours dans ${c.livre}`, texte.includes(NOMBRE_CITE[c.id]));
  const cat = readFileSync(path.join(RACINE, 'rayons', c.livre.split('/')[0], 'catalogue.js'), 'utf8');
  vrai(`citation ${c.id} : livre ${c.livre} au catalogue`, cat.includes(`id: '${c.livre.split('/')[1]}'`));
}
// le 36 % du livre de science vient du même fait que le nôtre
const faitsScience = JSON.parse(readFileSync(path.join(RACINE, 'rayons/science/histoire/donnees/faits.json'), 'utf8'));
vrai('science : rpp36 = 97 et 36', JSON.stringify(faitsScience.rpp36).includes('97') && JSON.stringify(faitsScience.rpp36).includes('36'));
egal('cartes : 13/52 = 25 %', C.pourcentTexte(13, 52), '25 %');
egal('meilleur de deux : 1 − 1/4 = 3/4 = 75 %', C.pourcentTexte(3, 4), '75 %');

// ---------- 6. Le texte du livre ----------
const livre = readFileSync(path.join(RACINE, 'rayons/probabilites/livres/fractions.js'), 'utf8');
for (const cle of [...livre.matchAll(/source\('([a-zA-Z0-9]+)'/g)].map((m) => m[1])) vrai(`lien source « ${cle} » existe`, cle in F);
for (const cle of Object.keys(F)) vrai(`fait ${cle} utilisé dans le livre`, livre.includes(`source('${cle}'`));
vrai('texte : 2/5 = 16/40 et 3/8 = 15/40', 2 * 8 === 16 && 5 * 8 === 40 && 3 * 5 === 15 && 8 * 5 === 40);
vrai('texte : 1/4 × 25 = 25/100', 4 * 25 === 100);
vrai('texte : 1 ÷ 6 = 0,1666…', (1 / 6).toFixed(4) === '0.1667');
vrai('livre au catalogue, premier du rayon', /planches: \[\s*\{ titre: 'Pour commencer', livres: \[\s*\{ id: 'fractions'/.test(readFileSync(path.join(RACINE, 'rayons/probabilites/catalogue.js'), 'utf8')));
vrai('en-tête SPDX', livre.startsWith('// SPDX-License-Identifier'));

if (erreurs.length) { console.log(erreurs.join('\n')); console.log(`${n} vérifications, ${erreurs.length} erreur(s)`); process.exit(1); }
console.log(`${n} vérifications, aucune erreur`);
