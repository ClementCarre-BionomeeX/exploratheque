// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le livre « La forme des dés » (rayon Probabilités) sans navigateur :
//   1. les faits sourcés (citation dans le fichier brut, valeur dans la citation, bonne révision) ;
//   2. les photos (Commons ou maison, ≤ 640 px, créditées) ;
//   3. la géométrie : angles des polygones, les 5 seules façons de faire un coin, le pliage qui se referme,
//      le nombre de faces de chaque forme, S − A + F = 2 pour TOUTES les formes construites, faces toutes pareilles,
//      « face en haut » comme le dit Wikipédia ;
//   4. le moteur de dés : un dé juste à N faces donne chaque face 1/N, pour chaque forme du livre ;
//   5. le texte du livre : chaque lien « source » et chaque photo existent.
// usage : node tests/probas-formes-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOS = path.join(RACINE, 'rayons/probabilites/formes');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, REVISIONS } = await imp('rayons/probabilites/formes/faits.js');
const P = await imp('rayons/probabilites/formes/polyedres.js');
const { calculer } = await imp('rayons/probabilites/moteur/des.js');
const CREDITS = (await imp('rayons/probabilites/formes/images/credits.js')).default;

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { n++; if (Math.abs(a - b) > e) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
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

// ---------- 2. Les photos ----------
const md = readFileSync(path.join(DOS, 'images/CREDITS.md'), 'utf8');
function tailleJpeg(b) { let i = 2; while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } return [0, 0]; }
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`image ${id} : fichier présent`, existsSync(path.join(DOS, 'images', c.fichier)));
  vrai(`image ${id} : page Commons (ou dés de la maison)`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page) || (id === 'des-longs' && c.auteur === 'Dés imprimés en 3D à la maison'));
  vrai(`image ${id} : licence et auteur`, c.licence && c.auteur && c.auteur !== 'inconnu');
  vrai(`image ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const [l, h] = tailleJpeg(readFileSync(path.join(DOS, 'images', c.fichier)));
  vrai(`image ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}

// ---------- 3. Géométrie ----------
// angles des polygones réguliers (le texte dit 60°, 90°, 108°, 120°)
egal('angle du triangle', P.angleInterieur(3), F.triangles.v[0]);
egal('angle du carré', P.angleInterieur(4), F.carres.v);
egal('angle du pentagone', P.angleInterieur(5), F.pentagones.v);
egal('angle de l\'hexagone', P.angleInterieur(6), F.hexagones.v[0]);
for (let p = 7; p <= 30; p++) vrai(`polygone à ${p} côtés : angle ≥ 120°`, P.angleInterieur(p) >= 120);
// les seules façons : au moins 3 faces, somme < 360°
const facons = [];
for (let p = 3; p <= 30; p++) for (let k = 3; k <= 12; k++) if (k * P.angleInterieur(p) < 360 - 1e-9) facons.push(`${p},${k}`);
vrai(`exactement 5 façons de faire un coin (${facons.join(' ')})`, facons.length === 5 && facons.join(' ') === '3,3 3,4 3,5 4,3 5,3');
vrai('triangles : 3, 4 ou 5 à un coin (Wikipédia)', facons.filter((f) => f.startsWith('3,')).map((f) => +f.split(',')[1]).join() === F.triangles.v.slice(1).join());
const { SOLIDE_DU_COIN } = P;
vrai('le livre nomme un solide pour chaque façon, et seulement elles', Object.keys(SOLIDE_DU_COIN).sort().join(' ') === facons.join(' '));
for (const [p, k] of [[3, 6], [4, 4], [6, 3]]) vrai(`${k} × ${P.angleInterieur(p)}° = 360° : à plat`, P.sommetPlie(p, k).plat);
vrai('4 pentagones : chevauchent', P.sommetPlie(5, 4).chevauche);
// le pliage se referme : le dernier côté du dernier polygone retombe sur le premier côté du premier
for (const f of facons) {
  const [p, k] = f.split(',').map(Number);
  const s = P.sommetPlie(p, k, 1);
  const premier = s.sommets[s.faces[0][1]], dernier = s.sommets[s.faces[k - 1][p - 1]];
  vrai(`pliage ${k} × ${P.POLYGONES[p]} : se referme`, P.norme(P.sub(premier, dernier)) < 1e-9);
  const a = P.sommetPlie(p, k, 0);
  vrai(`pliage ${f} : à plat, tout est dans le plan`, a.sommets.every((q) => Math.abs(q[2]) < 1e-9));
  // les polygones restent réguliers en pliant (côtés de 1)
  for (const t of [0, 0.5, 1]) {
    const st = P.sommetPlie(p, k, t);
    vrai(`pliage ${f} à t=${t} : côtés de longueur 1`, st.faces.every((fa) => fa.every((i, j) => Math.abs(P.norme(P.sub(st.sommets[fa[(j + 1) % fa.length]], st.sommets[i])) - 1) < 1e-9)));
  }
}

// toutes les formes construites : S − A + F = 2 (Euler) et faces convexes bien rangées
const formes = [];
for (const [id, fab] of Object.entries(P.FORMES)) formes.push([id, fab()]);
for (let k = 3; k <= 12; k++) for (const h of [0.3, 1, 1.3, 2.5]) { formes.push([`bipyramide n=${k} h=${h}`, P.bipyramide(k, h)]); formes.push([`trapezoedre n=${k} h=${h}`, P.trapezoedre(k, h)]); }
formes.push(['trapezoedre cube', P.trapezoedre(3, P.H_CUBE)]);
for (let k = 3; k <= 10; k++) formes.push([`dé long ${k}`, P.deLong(k)]);
for (const [id, f] of formes) {
  const { S, A, F: nF } = P.comptes(f);
  vrai(`${id} : S − A + F = ${S} − ${A} + ${nF} = 2`, S - A + nF === F.euler.v);
  vrai(`${id} : tous les sommets servent`, S === f.sommets.length);
  vrai(`${id} : chaque face est plate et tournée vers l'extérieur`, f.faces.every((fa) => {
    const pts = fa.map((i) => f.sommets[i]); const nr = P.normale(pts); const d = P.dot(nr, pts[0]);
    return pts.every((q) => Math.abs(P.dot(nr, q) - d) < 1e-6) && P.dot(nr, P.sub(P.centre(pts), P.centre(f.sommets))) > 0;
  }));
  const nums = P.numeros(f);
  vrai(`${id} : numéros 1 à ${f.comptent.length}, chacun une fois`, [...nums].sort((a, b) => a - b).every((x, i) => x === i + 1));
}
// nombre de faces de chaque forme
const nf = (f) => f.faces.length;
vrai('les 5 solides de Platon : 4, 6, 8, 12, 20 faces', [P.tetraedre(), P.cube(), P.octaedre(), P.dodecaedre(), P.icosaedre()].map(nf).join() === F.cinqSolides.v.join());
for (const s of [P.tetraedre(), P.cube(), P.octaedre(), P.dodecaedre(), P.icosaedre()]) {
  vrai(`${s.nom} : faces régulières toutes pareilles`, s.faces.every((_, i) => P.faceReguliere(s, i) && P.facesPareilles(s, 0, i)));
  // même nombre de faces à chaque sommet
  const parSommet = s.sommets.map((_, i) => s.faces.filter((fa) => fa.includes(i)).length);
  vrai(`${s.nom} : même nombre de faces à chaque coin (${parSommet[0]})`, parSommet.every((x) => x === parSommet[0]) && parSommet[0] >= 3);
}
for (let k = 3; k <= 12; k++) {
  const b = P.bipyramide(k), t = P.trapezoedre(k);
  vrai(`double pyramide n=${k} : 2n faces, 3n arêtes, n + 2 sommets (Wikipédia)`, nf(b) === 2 * k && P.comptes(b).A === 3 * k && P.comptes(b).S === k + 2);
  vrai(`trapézoèdre n=${k} : 2n faces`, nf(t) === 2 * k);
  vrai(`double pyramide n=${k} : faces toutes pareilles`, b.faces.every((_, i) => P.facesPareilles(b, 0, i)));
  vrai(`trapézoèdre n=${k} : faces toutes pareilles (cerfs-volants)`, t.faces.every((_, i) => P.facesPareilles(t, 0, i)) && t.faces.every((fa) => fa.length === 4));
  // face en haut ? Wikipédia : doubles pyramides multiples de 4, trapézoèdres pairs non multiples de 4
  vrai(`double pyramide ${2 * k} faces : face en haut ⇔ multiple de 4`, (P.enHaut(b, 0) === 'face') === (2 * k % 4 === 0));
  vrai(`trapézoèdre ${2 * k} faces : face en haut ⇔ pair non multiple de 4`, (P.enHaut(t, 0) === 'face') === (2 * k % 4 === 2));
}
vrai('double pyramide n=4, h=1 = octaèdre régulier', P.bipyramide(4, 1).faces.every((_, i) => P.faceReguliere(P.bipyramide(4, 1), i)));
const cubeT = P.trapezoedre(3, P.H_CUBE);
vrai('trapézoèdre n=3 à la bonne hauteur = cube (6 carrés)', cubeT.faces.length === 6 && cubeT.faces.every((_, i) => P.faceReguliere(cubeT, i)) && P.mesuresFace(cubeT, 0).angles.every((a) => Math.abs(a - 90) < 1e-6));
const d30 = P.triacontaedre();
vrai('D30 : 30 faces, 60 arêtes, 32 sommets (Wikipédia)', nf(d30) === F.d30.v && P.comptes(d30).A === F.d30Sommets.v[0] && P.comptes(d30).S === F.d30Sommets.v[1]);
vrai('D30 : 30 losanges pareils', d30.faces.every((fa, i) => fa.length === 4 && P.facesPareilles(d30, 0, i)));
const d30f = P.mesuresFace(d30, 0);
vrai('D30 : losange d\'or (angle aigu ≈ 63,43°)', Math.abs(Math.min(...d30f.angles) - 63.43) < 0.01);
vrai('D10 : 10 faces', nf(P.FORMES.d10()) === F.d10.v);
// toutes ces formes aux faces pareilles ont un nombre pair de faces (Wikipédia : « An isohedron has an even number of faces »)
for (const [id, f] of formes) if (f.famille !== 'long') vrai(`${id} : nombre pair de faces`, nf(f) % 2 === 0);
// dés longs : n faces qui comptent, toutes pareilles ; les autres (pointes) ne sont pas des faces où il peut tenir
for (let k = 3; k <= 10; k++) {
  const f = P.deLong(k);
  vrai(`dé long ${k} : ${k} faces qui comptent, toutes pareilles`, f.comptent.length === k && f.comptent.every((i) => P.facesPareilles(f, f.comptent[0], i)));
  vrai(`dé long ${k} : en haut ${k % 2 ? 'une arête (impair)' : 'une face (pair)'}`, P.enHaut(f, f.comptent[0]) === (k % 2 ? 'arête' : 'face'));
  // les faces des pointes : soit le dé bascule tout de suite (centre de gravité hors de la face),
  // soit (le tout petit bout) c'est un équilibre instable : il suffit de le pencher de quelques degrés pour qu'il tombe,
  // alors qu'il faut le pencher beaucoup plus pour le faire quitter une face rectangulaire.
  const g = P.centre(f.sommets);
  const bascule = (i) => { // angle (degrés) dont il faut pencher le dé posé sur la face i pour qu'il tombe ; 0 si le centre de gravité est hors de la face
    const pts = f.faces[i].map((j) => f.sommets[j]);
    const nr = P.normale(pts);
    const h = P.dot(P.sub(pts[0], g), nr); // hauteur du centre de gravité
    const proj = P.sub(g, P.mul(nr, -h));
    let marge = Infinity;
    for (let j = 0; j < pts.length; j++) {
      const q = pts[j], r = pts[(j + 1) % pts.length];
      const dir = P.unit(P.sub(r, q)), dedans = P.cross(nr, dir); // vers l'intérieur de la face
      marge = Math.min(marge, P.dot(P.sub(proj, q), dedans));
    }
    return marge <= 1e-9 ? 0 : Math.atan2(marge, h) * 180 / Math.PI;
  };
  const cote = bascule(f.comptent[0]);
  egal(`dé long ${k} : pencher de 180°/${k} pour quitter un rectangle`, cote, 180 / k, 1e-6);
  for (const i of f.faces.map((_, j) => j).filter((j) => !f.comptent.includes(j))) {
    const b = bascule(i);
    vrai(`dé long ${k} : face de pointe ${i} : il tombe (${b.toFixed(1)}° contre ${cote.toFixed(1)}° sur un rectangle)`, b < 8 && b < cote / 3);
  }
  vrai(`dé long ${k} : numéros comme le fichier d'impression`, P.valeursLong(k).slice().sort((a, b) => a - b).every((x, i) => x === i + 1) && (k % 2 || P.valeursLong(k).every((v, i, t) => v + t[(i + k / 2) % k] === k + 1)));
}
// numéros d'un D6 : faces opposées font 7
const c6 = P.cube(), num6 = P.numeros(c6);
vrai('D6 : deux faces opposées font 7', c6.faces.every((fa, i) => {
  const nr = P.normale(fa.map((j) => c6.sommets[j]));
  const o = c6.faces.findIndex((fb) => P.dot(P.normale(fb.map((j) => c6.sommets[j])), nr) < -0.999);
  return num6[i] + num6[o] === 7;
}));

// ---------- 4. Moteur de dés : un dé juste à N faces → 1/N pour chaque face ----------
const tailles = new Set(formes.map(([, f]) => f.comptent.length));
for (const N of [...tailles].sort((a, b) => a - b)) {
  const r = calculer([N]);
  vrai(`D${N} juste : ${N} résultats, chacun 1/${N}`, r.valeurs.length === N && r.valeurs.every((v) => r.chance(v).n === 1 && r.chance(v).d === N));
}

// ---------- 5. Le texte du livre ----------
const livre = readFileSync(path.join(RACINE, 'rayons/probabilites/livres/forme-des.js'), 'utf8');
for (const [, cle] of livre.matchAll(/source\('([a-zA-Z0-9]+)'/g)) vrai(`livre : source('${cle}') existe`, cle in F);
for (const [, id] of livre.matchAll(/photo\('([a-z0-9-]+)'/g)) vrai(`livre : photo('${id}') créditée`, id in CREDITS);
vrai('livre : écrit 60°, 90°, 108°, 120°', ['60°', '90°', '108°', '120°'].every((x) => livre.includes(`<b>${x}</b>`)));
const cat = readFileSync(path.join(RACINE, 'rayons/probabilites/catalogue.js'), 'utf8');
vrai('catalogue : le livre forme-des est sur une planche, publié', /id: 'forme-des'/.test(cat) && !/id: 'forme-des'[^}]*bientot/.test(cat));

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
