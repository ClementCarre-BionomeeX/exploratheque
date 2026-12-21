// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le livre « Le Système international : les unités du monde » (science/unites-si), sans navigateur :
//   1. chaque fait : sa phrase est dans le fichier brut, sa valeur dans la phrase, son adresse = la révision téléchargée ;
//   2. les images : de Commons, au plus 640 px, créditées ;
//   3. les calculs : préfixes, conversions, unités dérivées, analyse des formules, réponses des hypothèses ;
//   4. chaque nombre écrit dans le livre qui vient d'un fait ou d'un calcul (texte des pages, rappels, réponses).
// usage : node tests/science-unites-si-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const U = path.join(RACINE, 'rayons/science/unites');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, REVISIONS } = await imp('rayons/science/unites/faits.js');
const C = await imp('rayons/science/unites/calculs.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { n++; if (!(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)))) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits ----------
const brut = (f) => readFileSync(path.join(U, 'donnees/brut', f), 'utf8');
/** Les façons dont un nombre peut être écrit dans une source : 1609.344, 1,609.344, 1 609.344, 6.626 070 15 */
function formes(x) {
  const s = String(x);
  const [ent, dec = ''] = s.split('.');
  const groupe = (t, sep) => t.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const decG = dec.replace(/(\d{3})(?=\d)/g, '$1 ');
  const f = new Set([s, groupe(ent, ',') + (dec ? `.${dec}` : ''), groupe(ent, ' ') + (dec ? `.${dec}` : ''), groupe(ent, ' ') + (dec ? `.${decG}` : '')]);
  return [...f];
}
const contientNombre = (texte, x) => formes(x).some((t) => new RegExp(`(^|[^\\d.,])${t.replace(/[.]/g, '\\.')}(?![\\d]|[.,]\\d)`).test(texte));
for (const [cle, f] of Object.entries(F)) {
  const texte = norm(brut(f.src));
  vrai(`fait ${cle} : citation dans ${f.src}`, texte.includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = source du fichier`, brut(f.src).split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, contientNombre(f.cite, x));
  if (f.puissance !== undefined) vrai(`fait ${cle} : puissance ${f.puissance} dans la citation`, f.cite.includes(`10${f.puissance < 0 ? '−' : ''}${Math.abs(f.puissance)}`));
}
for (const f of readdirSync(path.join(U, 'donnees/brut'))) {
  const t = brut(f);
  vrai(`brut ${f} : en-tête source + adresse + licence`, /^Source : (Wikipédia .*révision \d+|BIPM)/.test(t) && /^https:\/\/(\w+\.wikipedia\.org\/w\/index\.php\?oldid=\d+|www\.bipm\.org\/)/.test(t.split('\n')[1]) && /Licence : CC BY/.test(t));
}

// ---------- 2. Les images : Commons, ≤ 640 px, créditées ----------
const CREDITS = (await imp('rayons/science/unites/images/credits.js')).default;
const md = readFileSync(path.join(U, 'images/CREDITS.md'), 'utf8');
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`image ${id} : fichier présent`, existsSync(path.join(U, 'images', c.fichier)));
  vrai(`image ${id} : page Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page));
  vrai(`image ${id} : licence et auteur lisibles`, c.licence && c.auteur && !/Unknown/.test(c.auteur));
  vrai(`image ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const b = readFileSync(path.join(U, 'images', c.fichier));
  let i = 2, l = 0, h = 0;
  while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); l = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  vrai(`image ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}

// ---------- 3. Les calculs ----------
// les préfixes : nom et symbole comme dans la table 7 de la Brochure du SI ; puissances
const lignesBipm = brut('bipm-brochure-si-9-en.txt').split('\n');
const debutTable = lignesBipm.findIndex((x) => x.startsWith('Table 7. SI prefixes'));
const table = lignesBipm.slice(debutTable, debutTable + 110).map((x) => x.trim());
for (const x of C.PREFIXES.filter((y) => y.p !== 0)) {
  const k = table.indexOf(C.NOMS_BIPM[x.nom]);
  vrai(`préfixe ${x.nom} : dans la table du BIPM avec le symbole ${x.symbole}`, k >= 0 && table[k + 1] === x.symbole);
  vrai(`préfixe ${x.nom} : son contraire ${-x.p} existe`, C.PREFIXES.some((y) => y.p === -x.p));
}
vrai('préfixes : 24 (sans compter « rien »)', C.PREFIXES.filter((y) => y.p !== 0).length === 24);
vrai('préfixes : de péta à quetta, les puissances 15 à 30 de 3 en 3 (Wikipédia : « 5th through 10th powers of 10³ »)', ['péta', 'exa', 'zetta', 'yotta', 'ronna', 'quetta'].every((nom, k) => C.prefixe(nom).p === 15 + 3 * k) && norm(brut('wikipedia-en-metric-prefix.txt')).includes('referring to the 5th through 10th powers of 103'));
vrai('préfixes : kilo = mille (Wikipédia)', C.prefixe('kilo').p === 3 && norm(brut('wikipedia-en-metric-prefix.txt')).includes('one kilogram is equal to one thousand grams'));
vrai('nouveaux de 2022 : ronna, quetta, ronto, quecto', C.NOUVEAUX.every((x) => F.prefixes2022.cite.includes(x)));
egal('1 km = 1 000 000 mm', C.facteur('k', 'm'), 1e6);
egal('1 Gm = 1 000 000 km', C.facteur('G', 'k'), 1e6);
// les conversions
const conv = Object.fromEntries(C.CONVERSIONS.map((c) => [c.id, c.reponse]));
egal('conversion 1 km → mm', conv['km-mm'], 1e6); egal('conversion 2,5 kg → g', conv['kg-g'], 2500); egal('conversion 0,1 mm → µm', conv['mm-um'], 100, 1e-12);
egal('conversion 1 h → s', conv['h-s'], 3600); egal('conversion 0,3 Gm → km', conv['Gm-km'], 300000, 1e-12);
egal('« environ 0,3 Gm » : la lumière en 1 s', F.lumiere.v / 1e9, 0.3, 0.001);
// les 7 unités de base et leurs constantes
vrai('7 unités de base, symboles du SI', C.BASE.map((b) => b.symbole).join(' ') === 's m kg A K mol cd' && C.BASE.every((b) => F.septUnites.cite.includes(`${b.symbole},`) || F.septUnites.cite.includes(`symbol: ${b.symbole},`)));
const ecrit = (f) => `${String(f.v).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1 ')}`.replace('.', ',');
vrai('valeur affichée : césium', C.CONSTANTES.cesium.valeur === `${ecrit(F.cesium)} Hz`);
vrai('valeur affichée : lumière', C.CONSTANTES.lumiere.valeur === `${ecrit(F.lumiere)} m/s`);
const groupeDec = (x) => String(x).replace(/^(\d)\.(\d+)$/, (m, a, b) => `${a},${b.replace(/(\d{3})(?=\d)/g, '$1 ')}`);
for (const [k, exp] of [['planck', '⁻³⁴'], ['charge', '⁻¹⁹'], ['boltzmann', '⁻²³'], ['avogadro', '²³']]) vrai(`valeur affichée : ${k}`, C.CONSTANTES[k].valeur.startsWith(`${groupeDec(F[k].v)} × 10${exp}`));
vrai('valeur affichée : efficacité 683', C.CONSTANTES.efficacite.valeur.startsWith(`${F.efficacite.v[1]} `));
vrai('le kilogramme a besoin du mètre et de la seconde (h en J s = kg m² s⁻¹)', C.CONSTANTES.planck.besoin.join() === 's,m' && norm(brut('bipm-brochure-si-9-en.txt')).includes('This definition implies the exact relation h = 6.626 070 15 × 10−34 kg m2 s−1'));
vrai('le mètre a besoin de la seconde', C.CONSTANTES.lumiere.besoin.join() === 's');
// les unités dérivées : comme la table 4 de la Brochure du SI (« kg m s−2 »…)
const t4 = norm(brut('bipm-brochure-si-9-en.txt'));
const bipmDim = (d) => ['kg', 'm', 's', 'A'].filter((k) => d[k]).map((k) => `${k}${d[k] === 1 ? '' : String(d[k]).replace('-', '−')}`).join(' ');
for (const [nom, d] of Object.entries(C.DERIVEES)) {
  const ordre = ['m', 'kg', 's', 'A'];
  const bip = nom === 'hertz' ? 's−1' : ordre.filter((k) => d.dim[k]).map((k) => `${k}${d.dim[k] === 1 ? '' : String(d.dim[k]).replace('-', '−')}`).join(' ');
  vrai(`unité dérivée ${nom} = ${bip} dans la Brochure du SI`, t4.includes(bip.replace(/^m (kg)/, '$1 m')) || t4.includes(bip) || t4.includes(bipmDim(d.dim)));
}
vrai('newton = kg·m/s² (Wikipédia)', C.ecrireDim(C.DERIVEES.newton.dim) === 'kg·m/s²' && F.newton.cite.includes('kg⋅m/s2'));
vrai('joule = kg·m²/s²', C.ecrireDim(C.DERIVEES.joule.dim) === 'kg·m²/s²');
vrai('watt = kg·m²/s³ (Wikipédia)', C.ecrireDim(C.DERIVEES.watt.dim) === 'kg·m²/s³' && F.watt.cite.includes('kg⋅m2⋅s−3'));
vrai('watt = joule ÷ seconde', C.memeDim(C.divise(C.DERIVEES.joule.dim, C.DIMS.s), C.DERIVEES.watt.dim));
vrai('joule = newton × mètre', C.memeDim(C.fois(C.DERIVEES.newton.dim, C.DIMS.m), C.DERIVEES.joule.dim));
vrai('pascal = newton ÷ m²', C.memeDim(C.divise(C.DERIVEES.newton.dim, C.DIMS['m²']), C.DERIVEES.pascal.dim));
vrai('volt = watt ÷ ampère', C.memeDim(C.divise(C.DERIVEES.watt.dim, C.DIMS.A), C.DERIVEES.volt.dim));
vrai('ohm = volt ÷ ampère', C.memeDim(C.divise(C.DERIVEES.volt.dim, C.DIMS.A), C.DERIVEES.ohm.dim));
// les formules : lesquelles donnent des mètres
const metres = Object.fromEntries(C.FORMULES.map((f) => [f.id, C.donneDesMetres(f)]));
vrai('formules : v × t et ½ g t² donnent des mètres, les autres non', metres.vt && metres.gt2 && !metres['v-sur-t'] && !metres.gt && !metres.pendule && !metres.aire);
vrai('formule du pendule : des secondes', C.memeDim(C.FORMULES.find((f) => f.id === 'pendule').dim, C.DIMS.s));
// la règle des tailles : chaque objet dans sa fourchette sourcée, et sur la règle
const T = Object.fromEntries(C.TAILLES.map((t) => [t.id, t.m]));
egal('atome = 100 pm', T.atome, 1e-10, 1e-12);
vrai('globule 7 µm dans 6,2–8,2 µm', T.globule >= F.globule.v[0] * 1e-6 && T.globule <= F.globule.v[1] * 1e-6);
vrai('cheveu 0,1 mm dans 0,017–0,18 mm', T.cheveu >= F.cheveu.v[0] * 1e-3 && T.cheveu <= F.cheveu.v[1] * 1e-3);
vrai('sable 1 mm dans 0,0625–2 mm', T.sable >= F.sable.v[0] * 1e-3 && T.sable <= F.sable.v[1] * 1e-3);
vrai('toutes les tailles sur la règle (1 pm à 1 Gm)', C.TAILLES.every((t) => Math.log10(t.m) >= -12 && Math.log10(t.m) <= 9));
vrai('marche du cheveu = 1 mm… à 10 près', ['1 mm', '1 µm'].includes(C.marcheDe(T.cheveu).t));
// les anciennes unités
const anc = Object.fromEntries(C.ANCIENNES.map((a) => [a.id, a.si]));
egal('pouce = 0,0254 m', anc.pouce, 0.0254); egal('mile = 1 609,344 m', anc.mile, 1609.344); egal('livre = 0,45359237 kg', anc.livre, 0.45359237);
egal('nœud = 1 852 m/h en m/s', anc.noeud, 1852 / 3600); egal('cheval-vapeur ≈ 735,5 W', anc.cv, 735.5); egal('calorie = 4,184 J', anc.cal, 4.184);
egal('kWh = 3 600 000 J (= 1 000 W × 3 600 s)', anc.kwh, 1000 * 3600); egal('année-lumière en m', anc.al, 9460730472580800, 1e-12);
// les réponses des hypothèses
egal('livres : 10 × (465,5 − 399,6) = 659 g', C.R.livres, 659);
egal('pôle → équateur = 10 000 km, et × 4 ≈ tour de la Terre', C.R.quart * 4, F.tourTerre.v);
egal('jour = 86 400 s (source)', C.R.jour, F.jour.v);
egal('Grand K : 1 kg ÷ 50 µg = 20 millions', C.R.grandK, 2e7);
egal('lumière : 299 792,458 km en 1 s', C.R.lumiereKm, 299792.458);
vrai('« sept fois et demie le tour de la Terre »', Math.abs(C.R.lumiereKm / F.tourTerre.v - 7.5) < 0.1);
egal('Terre ≈ 6 Rg (source)', C.R.terreRonna, F.terreRonna.v);
egal('20 °C = 293,15 K', C.R.kelvin20, 293.15, 1e-12);
egal('10 pouces = 25,4 cm', C.R.ecran10, 25.4, 1e-12);
egal('Mars : 10 × 4,45 = 44,5 N·s', 10 * C.R.mco, 44.5, 1e-12);
egal('Mars : 44,5 − 10 = 34,5 d\'écart', 10 * C.R.mco - 10, 34.5, 1e-12);
egal('« 144 ans jour pour jour » : 2019 − 1875', 2019 - F.convention.v[1], F.redef2019.v[2]);
egal('une mole écrite en entier', Number('602214076000000000000000'), F.moleNombre.v * 10 ** F.moleNombre.puissance, 1e-12);

// ---------- 4. Les nombres écrits dans le livre ----------
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem: () => {} };
const L = (await imp('rayons/science/livres/unites-si.js')).default;
const faux = { lire: (cle, d) => d, params: new URLSearchParams() };
const textes = L.pages.map((p) => (typeof p.texte === 'function' ? p.texte(faux) : p.texte).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
const tout = textes.join(' ');
const dans = (nom, k, t) => vrai(`page ${k + 1} : « ${t} » (${nom})`, textes[k].includes(t));
dans('lieue', 0, '3,268 km'); dans('lieue', 0, '5,849 km'); dans('livres', 0, `${C.nombreFr(C.R.livres)} g`); dans('livres', 0, '10 × 465,5 = 4 655 g'); dans('livres', 0, '10 × 399,6 = 3 996 g');
egal('4 655 − 3 996 = 659', 4655 - 3996, C.R.livres);
dans('quart', 1, '10 000 kilomètres'); dans('tour', 1, '40 000 km'); dans('Delambre', 1, 'six années'); dans('1799', 1, '1799');
dans('convention', 2, '20 mai 1875'); dans('convention', 2, '17 pays'); dans('copies', 2, '29 copies'); dans('SI', 2, 'En 1960');
dans('jour', 3, `${C.nombreFr(C.R.jour)} secondes`);
dans('grandK', 5, 'trois clés'); dans('grandK', 5, '50 microgrammes'); dans('grandK', 5, '20 millions'); dans('grandK', 5, '1 000 000 000 ÷ 50');
dans('2019', 6, '20 mai 2019, 144 ans');
dans('césium', 7, '9 192 631 770 vibrations'); dans('lumière', 7, '1/299 792 458'); dans('lumière', 7, '299 792 458 m/s'); dans('1967', 7, 'Depuis 1967');
dans('ronna', 11, '6 ronnagrammes'); dans('Jupiter', 11, '2 quettagrammes');
dans('kelvin', 13, '293,15 K');
dans('écran', 16, '25,4 cm'); dans('pouce', 16, '25,4 mm');
dans('Mars', 17, '44,5 newtons'); dans('Mars', 17, 'facteur 4,45'); dans('Mars', 17, '23 septembre');
vrai('aucun « undefined » ni « NaN » dans les textes', !/undefined|NaN/.test(tout));
const ressentir = Object.values((await imp('rayons/science/unites/applis.js')).RESSENTIR).join(' ').replace(/<[^>]*>/g, ' ');
for (const t of ['86 400 secondes', '1 kilogramme', '0,020 A', '273,15 kelvins', '602 214 076 000 000 000 000 000', '12 grammes', '1 candela', '40 millions de mètres']) vrai(`objet de tous les jours : « ${t} »`, ressentir.includes(t));
egal('40 000 km = 40 millions de mètres', F.tourTerre.v * 1000, 4e7);
egal('20 mA = 0,020 A', F.ledCourant.v / 1000, 0.02);

console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
for (const e of erreurs) console.log('✗', e);
process.exit(erreurs.length ? 1 : 0);
