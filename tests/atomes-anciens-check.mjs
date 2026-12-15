// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les faits sourcés du livre « Les matériaux des Anciens » (rayon Atomes) :
// chaque citation est dans son fichier source, chaque valeur dans sa citation, chaque date est d'accord avec
// les données du rayon (rayons/atomes/donnees/elements.json), et les jeux du livre n'utilisent que ces faits.
// usage : node tests/atomes-anciens-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AT = path.join(RACINE, 'rayons/atomes');
const AN = path.join(AT, 'anciens');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, ADRESSES, PAR_ELEMENT, SYNTHETIQUES, METHODES, methodeDe, adresse } = await imp('rayons/atomes/anciens/faits.js');
const D = await imp('rayons/atomes/anciens/donnees-livre.js');
const ELEMENTS = JSON.parse(readFileSync(path.join(AT, 'donnees/elements.json'), 'utf8'));
const PUBCHEM = JSON.parse(readFileSync(path.join(AT, 'donnees/brut/pubchem-elements-extraits.json'), 'utf8'));
const parZ = (z) => ELEMENTS[z - 1];

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b) => { n++; if (a !== b) erreurs.push(`${nom} : obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les sources ----------
const cache = new Map();
function texteSource(src) {
  if (!cache.has(src)) {
    let t;
    if (src.startsWith('pubchem:')) t = (PUBCHEM[src.slice(8)].History || []).flatMap((b) => b.textes).join(' ');
    else if (src.startsWith('atomes:')) t = readFileSync(path.join(AT, 'donnees/brut', src.slice(7)), 'utf8');
    else t = readFileSync(path.join(AN, 'donnees/brut', src), 'utf8');
    cache.set(src, norm(t));
  }
  return cache.get(src);
}
const brut = readdirSync(path.join(AN, 'donnees/brut'));
for (const f of brut) {
  const l = readFileSync(path.join(AN, 'donnees/brut', f), 'utf8').split('\n');
  vrai(`brut ${f} : en-tête (source, adresse, licence)`, /^Source : /.test(l[0]) && /^https:\/\//.test(l[1]) && /^Licence : /.test(l[2]));
  vrai(`brut ${f} : adresse dans ADRESSES`, ADRESSES[f] === l[1].trim());
  if (f.startsWith('wikipedia-')) vrai(`brut ${f} : révision Wikipédia`, /oldid=\d+/.test(l[1]) && /CC BY-SA/.test(l[2]));
}

// ---------- 2. Les faits : citation dans la source, valeurs dans la citation ----------
const MOIS = { 'Jul 2025': 2025 };
for (const [cle, f] of Object.entries(F)) {
  vrai(`fait ${cle} : citation dans ${f.src}`, texteSource(f.src).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse connue`, !!adresse(f));
  const c = f.cite.replace(/(\d)[ ,](\d{3})/g, '$1$2');
  const nombres = (c.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) {
    vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x) || (x === 7 && /\bseven\b/.test(c)) || (x === 17 && /17th/.test(c)) || Object.values(MOIS).includes(x));
  }
}

// ---------- 3. Accord avec les données du rayon (elements.json) ----------
egal('Ørsted : aluminium isolé en 1825 (= tableau)', F.oersted.v[0], parZ(13).decouverte);
egal('Davy : calcium en 1808 (= tableau)', F.davyCalcium.v, parZ(20).decouverte);
egal('Davy : calcium, même année dans PubChem', F.davyChaux.v, parZ(20).decouverte);
egal('Davy : sodium en 1807 (= tableau)', F.davy.v, parZ(11).decouverte);
egal('Davy : potassium en 1807 (= tableau)', F.davy.v, parZ(19).decouverte);
for (const z of [12, 56]) egal(`Davy : ${parZ(z).nom} l'année suivante (1808, = tableau)`, F.davy.v + 1, parZ(z).decouverte);
vrai('Davy : les éléments de 1808 sont bien cités', /calcium, strontium, barium, magnesium, and boron the following year/.test(F.davy.cite));
vrai('noteDecouverte de l\'aluminium parle de l\'alun', /alun/.test(parZ(13).noteDecouverte));
vrai('noteDecouverte du calcium parle de la chaux', /chaux/.test(parZ(20).noteDecouverte));
for (const m of ['gold', 'silver', 'copper', 'tin', 'lead', 'iron', 'mercury']) vrai(`les 7 métaux : ${m}`, F.septMetaux.cite.includes(m));
egal('les 7 métaux du livre', D.METAUX.length, F.septMetaux.v);
for (const m of D.METAUX) {
  egal(`métal ${m.z} : connu depuis l'Antiquité dans le tableau`, parZ(m.z).decouverte, 'Antiquité');
  vrai(`métal ${m.z} : planète citée (${m.planeteAnglais})`, texteSource('wikipedia-en-alchemical-symbol.txt').includes(`${m.anglais}, corresponding with ${m.planeteAnglais}`));
  egal(`métal ${m.z} : façon de l'obtenir = frise`, m.obtenu, methodeDe(m.z));
}

// ---------- 4. La frise : façon dont chaque élément a été trouvé ----------
for (const [z, [m, src, cite]] of Object.entries(PAR_ELEMENT)) {
  vrai(`frise ${z} : façon « ${m} » connue`, m in METHODES);
  vrai(`frise ${z} (${parZ(z).symbole}) : citation dans ${src}`, texteSource(src).includes(norm(cite)));
  const antique = parZ(z).decouverte === 'Antiquité';
  vrai(`frise ${z} : natif/feu ⇔ Antiquité dans le tableau`, antique === (m === 'natif' || m === 'feu'));
  if (src.startsWith('pubchem:')) egal(`frise ${z} : citation prise dans sa propre fiche PubChem`, src, `pubchem:${z}`);
}
vrai('frise : citation des éléments synthétiques', texteSource(SYNTHETIQUES.src).includes(SYNTHETIQUES.cite));
for (const e of ELEMENTS) {
  const m = methodeDe(e.z);
  if (e.decouverte === 'Antiquité') vrai(`frise ${e.symbole} : antique donc natif ou feu`, m === 'natif' || m === 'feu');
  if (m === 'machines') vrai(`frise ${e.symbole} : fabriqué après 1930`, e.decouverte >= 1937);
  if (m === 'electricite') vrai(`frise ${e.symbole} : électricité après la pile de Volta`, e.decouverte >= F.volta.v);
  vrai(`frise ${e.symbole} : une date`, e.decouverte === 'Antiquité' || Number.isInteger(e.decouverte));
}

// ---------- 5. L'échelle de l'oxygène (série de réactivité) ----------
const tableau = texteSource('wikipedia-en-reactivity-series-tableau.txt');
const ordre = [...tableau.matchAll(/\[\[(?:[^\]|]+\|)?([A-Z][a-z]+)\]\]&nbsp;([A-Z][a-z]?)|\[\[(?:[^\]|]+\|)?([A-Z][a-z]+)\]\] ([A-Z][a-z]?)/g)].map((x) => x[2] || x[4]);
let k = -1;
for (const r of D.ECHELLE) {
  const i = ordre.indexOf(parZ(r.z).symbole);
  vrai(`échelle ${parZ(r.z).symbole} : dans le tableau de Wikipédia, dans le bon ordre`, i > k); k = i;
}
const groupe = (sym) => { // façon d'extraire d'après le tableau (rowspan)
  const i = ordre.indexOf(sym);
  if (i <= ordre.indexOf('Al')) return 'electricite';
  if (i >= ordre.indexOf('Sb')) return 'chaleur';
  return ['Zn', 'Mn', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb'].includes(sym) ? 'charbon' : 'autre';
};
for (const r of D.ECHELLE) egal(`échelle ${parZ(r.z).symbole} : façon de l'extraire`, r.outil, groupe(parZ(r.z).symbole));

// ---------- 6. Les jeux ----------
for (const c of D.LAVOISIER) {
  vrai(`Lavoisier « ${c.nom} » : dans la liste de 1789 (${c.anglais})`, F.lavoisierListe.cite.includes(c.anglais));
  if (c.verdict === 'casse') {
    egal(`Lavoisier « ${c.nom} » : cassé la même année que le tableau`, c.annee, parZ(c.z).decouverte);
    egal(`Lavoisier « ${c.nom} » : même outil que la frise`, c.outil, methodeDe(c.z));
  }
  if (c.verdict === 'element') vrai(`Lavoisier « ${c.nom} » : vrai élément`, !!c.z && parZ(c.z).decouverte === 'Antiquité');
}
egal('Lavoisier : deux « pas une matière » (lumière, calorique)', D.LAVOISIER.filter((c) => c.verdict === 'pasMatiere').length, 2);
for (const e of D.EVENEMENTS) {
  const f = F[e.fait];
  vrai(`frise à trier « ${e.texte} » : fait connu`, !!f);
  egal(`frise à trier « ${e.texte} » : année = source`, Math.abs(e.an), [].concat(f.v)[0]);
  vrai(`frise à trier « ${e.texte} » : avant J.-C. si la source dit BC`, (e.an < 0) === /BC/.test(f.cite));
}
for (const c of D.CACHES) {
  vrai(`élément caché « ${c.nom} » : la bonne réponse est proposée`, c.choix.includes(c.z));
  vrai(`élément caché « ${c.nom} » : fait connu`, !!F[c.fait]);
  vrai(`élément caché « ${c.nom} » : nom de l'élément dans la source`, new RegExp(c.mot, 'i').test(F[c.fait].cite));
}
for (const o of D.ARTISAN) {
  vrai(`artisan « ${o.nom} » : fait connu`, !!F[o.fait]);
  if (o.ok === false) vrai(`artisan « ${o.nom} » : impossible car après l'Antiquité`, [].concat(F[o.fait].v)[0] >= 1800);
}

// ---------- 7. L'or des accélérateurs : les nombres affichés ----------
egal('plomb 82 − 3 protons = or 79', parZ(82).z - 3, F.cernTrois.v);
egal('or : numéro 79 dans le tableau', parZ(79).symbole, 'Au');
const rapport = 1 / (F.cernMasse.v * 1e-12);
egal('1 gramme ÷ 29 picogrammes ≈ 34 milliards', Math.round(rapport / 1e9), D.MILLIARDS_PAR_GRAMME);
egal('Marathon : préprint de 2025, la même année que l\'article du CERN', F.marathonDepot.v, F.cernDate.v);

// ---------- 8. Images : Commons, ≤ 640 px, créditées ----------
const CREDITS = (await imp('rayons/atomes/anciens/images/credits.js')).default;
const md = readFileSync(path.join(AN, 'images/CREDITS.md'), 'utf8');
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`image ${id} : fichier présent`, existsSync(path.join(AN, 'images', c.fichier)));
  vrai(`image ${id} : page Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page));
  vrai(`image ${id} : licence et auteur`, !!(c.licence && c.auteur));
  vrai(`image ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const b = readFileSync(path.join(AN, 'images', c.fichier));
  let i = 2, l = 0, h = 0;
  while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); l = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  vrai(`image ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}
const livre = readFileSync(path.join(AT, 'livres/materiaux-anciens.js'), 'utf8');
for (const id of livre.matchAll(/(?:figure\(|image: )'([a-z-]+)'/g)) vrai(`image ${id[1]} utilisée : créditée`, id[1] in CREDITS);
vrai('crédits et sources listés dans credits.html', /rayons\/atomes\/anciens\/images\/CREDITS\.md/.test(readFileSync(path.join(RACINE, 'credits.html'), 'utf8')) && /rayons\/atomes\/anciens\/donnees\/SOURCES\.md/.test(readFileSync(path.join(RACINE, 'credits.html'), 'utf8')));
vrai('pas de prénom ni d\'adresse réseau dans le livre', !/https?:\/\/(?!commons|en\.wiki|fr\.wiki|pubchem|home\.cern|arxiv|www\.kitco)/.test(livre));

console.log(erreurs.length ? erreurs.join('\n') + `\n${n} vérifications, ${erreurs.length} erreur(s)` : `${n} vérifications, aucune erreur`);
process.exit(erreurs.length ? 1 : 0);
