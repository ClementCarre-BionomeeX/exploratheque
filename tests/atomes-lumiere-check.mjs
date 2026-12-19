// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les faits sourcés du livre « La lumière et les couleurs » (rayon Atomes) :
// chaque citation est dans son fichier source, chaque valeur dans sa citation, les tableaux (bandes de couleurs,
// LED, flammes) sont recopiés juste, et les calculs du livre (énergie d'un photon, bleu du ciel, mélanges) sont justes.
// usage : node tests/atomes-lumiere-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AT = path.join(RACINE, 'rayons/atomes');
const LU = path.join(AT, 'lumiere');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, ADRESSES, BANDES, bandeDe, LEDS, FLAMMES, ATOMES_LED, atomesDe, adresse } = await imp('rayons/atomes/lumiere/faits.js');
const C = await imp('rayons/atomes/lumiere/calculs.js');
const ELEMENTS = JSON.parse(readFileSync(path.join(AT, 'donnees/elements.json'), 'utf8'));
const PUBCHEM = JSON.parse(readFileSync(path.join(AT, 'donnees/brut/pubchem-elements-extraits.json'), 'utf8'));
const parZ = (z) => ELEMENTS[z - 1];

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const proche = (nom, a, b, tol = 0.005) => { n++; if (!(Math.abs(a - b) <= tol)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const egal = (nom, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) erreurs.push(`${nom} : obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les sources ----------
const cache = new Map();
function texteSource(src) {
  if (!cache.has(src)) {
    const t = src.startsWith('pubchem:') ? (PUBCHEM[src.slice(8)].History || []).flatMap((b) => b.textes).join(' ')
      : readFileSync(path.join(LU, 'donnees/brut', src), 'utf8');
    cache.set(src, norm(t));
  }
  return cache.get(src);
}
const brut = readdirSync(path.join(LU, 'donnees/brut'));
egal('chaque fichier brut a son adresse (et rien de plus)', brut.length, Object.keys(ADRESSES).length - 1);
for (const f of brut) {
  const l = readFileSync(path.join(LU, 'donnees/brut', f), 'utf8').split('\n');
  vrai(`brut ${f} : en-tête (source, adresse, licence)`, /^Source : /.test(l[0]) && /^https:\/\//.test(l[1]) && /^Licence : /.test(l[2]));
  vrai(`brut ${f} : adresse dans ADRESSES`, ADRESSES[f] === l[1].trim());
  vrai(`brut ${f} : révision Wikipédia`, /oldid=\d+/.test(l[1]) && /CC BY-SA/.test(l[2]));
}

// ---------- 2. Les faits : citation dans la source, valeurs dans la citation ----------
const MOTS = { 6: /\bsix\b/, 7: /\bseventh\b/, 17: /17th/ };
for (const [cle, f] of Object.entries(F)) {
  vrai(`fait ${cle} : citation dans ${f.src}`, texteSource(f.src).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse connue`, !!adresse(f));
  const nombres = (f.cite.replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x) || (MOTS[x] && MOTS[x].test(f.cite)));
}

// ---------- 3. Les tableaux ----------
// Bandes de couleurs : chaque ligne « {{legend|…'''couleur'''…}} | nm | THz | eV »
const spectre = readFileSync(path.join(LU, 'donnees/brut/wikipedia-en-modele-spectral-colors-simple-table-tableau.txt'), 'utf8')
  .replace(/<!--[\s\S]*?-->/g, ''); // la ligne « indigo » est en commentaire dans le tableau : on l'enlève
const lignes = [...spectre.matchAll(/'''\[*(?:[^\]|']+\|)?([a-z]+)\]*'''[^\n]*\n\|(\d+)–(\d+)\n\|(\d+)–(\d+)\n\|([\d.]+)–([\d.]+)/g)]
  .map((m) => ({ nom: m[1], nm: [+m[2], +m[3]], ev: [+m[6], +m[7]] }));
egal('bandes : 7 lignes dans le tableau', lignes.length, 7);
egal('bandes : 7 dans le livre', BANDES.length, 7);
BANDES.forEach((b, i) => {
  const l = lignes[i] || {};
  egal(`bande ${b.id} : nom anglais`, l.nom, b.anglais);
  egal(`bande ${b.id} : nanomètres`, l.nm, b.nm);
  egal(`bande ${b.id} : électronvolts`, l.ev, b.ev);
  if (i) egal(`bande ${b.id} : touche la précédente`, b.nm[0], BANDES[i - 1].nm[1]);
});
egal('bandes : du violet (380) au rouge (750), comme « visible »', [BANDES[0].nm[0], BANDES[6].nm[1]], F.visible.v);
egal('bandeDe(530) = vert', bandeDe(530).id, 'vert');
egal('bandeDe(300) = rien (ultraviolet)', bandeDe(300), null);
egal('bandeDe(750) = rouge', bandeDe(750).id, 'rouge');

// LED : chaque ligne du tableau
const led = readFileSync(path.join(LU, 'donnees/brut/wikipedia-en-light-emitting-diode-tableau.txt'), 'utf8');
const blocs = led.split('\n|-\n').slice(1);
for (const L of LEDS) {
  const b = blocs.find((x) => new RegExp(`^\\|\\[\\[(?:[^\\]|]+\\|)?${L.anglais}\\]\\]$`, 'm').test(x));
  vrai(`LED ${L.id} : ligne dans le tableau`, !!b);
  if (!b) continue;
  const ligneNm = b.split('\n').find((x) => /λ/.test(x) && !/''V''/.test(x));
  const ligneV = b.split('\n').find((x) => /''V''/.test(x)).replace(/<ref[\s\S]*?<\/ref>/g, '');
  const nb = (t) => (t.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  const nmT = nb(ligneNm.replace(/\[\[[^\]|]*\|/g, '')), vT = nb(ligneV.replace(/\[\[[^\]|]*\|/g, ''));
  egal(`LED ${L.id} : nanomètres`, L.nm.filter((x) => x !== null), nmT);
  egal(`LED ${L.id} : tension`, L.v.filter((x) => x !== null), vT);
  if (L.nm[0] === null) vrai(`LED ${L.id} : « λ < »`, /λ''\s*</.test(ligneNm));
  if (L.nm[1] === null) vrai(`LED ${L.id} : « λ > »`, /λ''\]\]\s*>/.test(ligneNm) || /λ''\s*>/.test(ligneNm));
  for (const m of L.materiaux) vrai(`LED ${L.id} : matériau ${m}`, b.includes(`(${m})`));
  for (const m of L.materiaux) for (const a of atomesDe(m)) {
    vrai(`LED ${L.id} : atome ${a} connu`, !!ATOMES_LED[a]);
    if (ATOMES_LED[a]) egal(`LED ${L.id} : ${a} = numéro ${ATOMES_LED[a][1]}`, parZ(ATOMES_LED[a][1]).symbole, a);
    if (ATOMES_LED[a]) egal(`LED ${L.id} : ${a} = ${ATOMES_LED[a][0]}`, parZ(ATOMES_LED[a][1]).nom, ATOMES_LED[a][0]);
  }
}
// plus la LED est bleue, plus il faut de tension (au bas de chaque plage, du rouge au violet, sauf le vert qui commence bas)
const visibles = LEDS.filter((l) => !l.invisible);
vrai('LED : rouge < orange < jaune en tension', visibles[0].v[0] < visibles[1].v[0] && visibles[1].v[0] < visibles[2].v[0]);
vrai('LED : bleu et violet demandent plus que le rouge', visibles[4].v[1] > visibles[0].v[1] && visibles[5].v[1] > visibles[0].v[1]);

// Flammes
const flammes = readFileSync(path.join(LU, 'donnees/brut/wikipedia-en-flame-test-tableau.txt'), 'utf8').split('\n|-\n');
for (const fl of FLAMMES) {
  const sym = fl.sym === 'Cu' ? 'Cu\\(I\\)' : fl.sym;
  const b = flammes.find((x) => new RegExp(`^\\|${sym}\\n`).test(x));
  vrai(`flamme ${fl.sym} : ligne dans le tableau`, !!b);
  if (b) vrai(`flamme ${fl.sym} : « ${fl.anglais} »`, b.includes(fl.anglais));
  egal(`flamme ${fl.sym} : numéro atomique`, parZ(fl.z).symbole, fl.sym);
}
egal('hélium : découvert en 1868 (tableau du rayon) grâce à la lumière du Soleil', parZ(2).decouverte, 1868);

// ---------- 4. Les calculs ----------
proche('h·c = 1239,84 eV·nm', C.HC_EV_NM, 1239.84, 0.01);
for (const b of BANDES) {
  proche(`énergie au bord bleu de la bande ${b.id} = tableau`, C.energieEV(b.nm[0]), b.ev[1], 0.01);
  proche(`énergie au bord rouge de la bande ${b.id} = tableau`, C.energieEV(b.nm[1]), b.ev[0], 0.01);
  const e = C.energieEV(C.milieu(b));
  vrai(`énergie au milieu de la bande ${b.id} dans la plage du tableau`, e >= b.ev[0] - 0.005 && e <= b.ev[1] + 0.005);
}
vrai('un photon violet a environ deux fois l\'énergie d\'un photon rouge (380 contre 750 nm)', Math.abs(C.energieEV(380) / C.energieEV(750) - 750 / 380) < 1e-9 && C.energieEV(380) / C.energieEV(750) > 1.9);
proche('diffusion : le rouge à 700 nm vaut 1', C.diffusion(700), 1, 1e-9);
proche('diffusion : bleu à 450 nm ≈ 5,9 fois le rouge (700/450)⁴', C.diffusion(450), (700 / 450) ** 4, 1e-9);
vrai('diffusion : bleu à 450 nm entre 5,8 et 5,9', C.diffusion(450) > 5.8 && C.diffusion(450) < 5.9);
vrai('diffusion : décroît du violet au rouge', BANDES.every((b, i) => i === 0 || C.diffusion(C.milieu(b)) < C.diffusion(C.milieu(BANDES[i - 1]))));
// couleurs d'écran : hors du visible, rien
egal('rgbDe(300) = rien', C.rgbDe(300), null);
egal('rgbDe(800) = rien', C.rgbDe(800), null);
vrai('rgbDe(650) est rouge', (([r, g, b]) => r > 200 && g < 60 && b < 60)(C.rgbDe(650)));
vrai('rgbDe(530) est vert', (([r, g, b]) => g > 200 && r < 160 && b < 60)(C.rgbDe(530)));
vrai('rgbDe(460) est bleu', (([r, g, b]) => b > 200 && r < 60)(C.rgbDe(460)));
// la lampe et les objets
const { LAMPES: L, OBJETS: O, sousLampe, nomCouleur } = C;
egal('fraise sous lampe blanche = rouge', nomCouleur(sousLampe(L.blanche.rgb, O.fraise.renvoie)), 'rouge');
egal('fraise sous lampe bleue = noire (« red paint … blue light … black »)', nomCouleur(sousLampe(L.bleue.rgb, O.fraise.renvoie)), 'noir');
egal('feuille sous lampe blanche = verte (chlorophylle)', nomCouleur(sousLampe(L.blanche.rgb, O.feuille.renvoie)), 'vert');
egal('feuille sous lampe rouge = noire (la chlorophylle garde le rouge)', nomCouleur(sousLampe(L.rouge.rgb, O.feuille.renvoie)), 'noir');
egal('citron sous lampe rouge = rouge', nomCouleur(sousLampe(L.rouge.rgb, O.citron.renvoie)), 'rouge');
egal('neige sous lampe verte = verte', nomCouleur(sousLampe(L.verte.rgb, O.neige.renvoie)), 'vert');
// mélanges
egal('lumières rouge + vert = jaune (« yellow is red+green »)', nomCouleur(C.ajouterLumieres([1, 0, 0], [0, 1, 0])), 'jaune');
egal('lumières vert + bleu = cyan', nomCouleur(C.ajouterLumieres([0, 1, 0], [0, 0, 1])), 'cyan (bleu-vert)');
egal('lumières bleu + rouge = magenta', nomCouleur(C.ajouterLumieres([0, 0, 1], [1, 0, 0])), 'magenta (rose-violet)');
egal('lumières rouge + vert + bleu = blanc', nomCouleur(C.ajouterLumieres([1, 0, 0], [0, 1, 0], [0, 0, 1])), 'blanc');
const P = C.PEINTURES;
egal('peintures cyan + jaune = vert', nomCouleur(C.melangerPeintures(P.cyan.renvoie, P.jaune.renvoie)), 'vert');
egal('peintures magenta + jaune = rouge', nomCouleur(C.melangerPeintures(P.magenta.renvoie, P.jaune.renvoie)), 'rouge');
egal('peintures cyan + magenta = bleu', nomCouleur(C.melangerPeintures(P.cyan.renvoie, P.magenta.renvoie)), 'bleu');
egal('peintures cyan + magenta + jaune = noir (« zero intensity: black »)', nomCouleur(C.melangerPeintures(P.cyan.renvoie, P.magenta.renvoie, P.jaune.renvoie)), 'noir');
// silicium
vrai('silicium : la lumière visible libère des électrons', [380, 550, 750].every((x) => C.libereSilicium(x, F.silicium.v)));
vrai('silicium : l\'infrarouge lointain (1 500 nm) non', !C.libereSilicium(1500, F.silicium.v));

// ---------- 5. Le livre n'utilise que des faits connus ----------
const livre = readFileSync(path.join(AT, 'livres/lumiere-couleurs.js'), 'utf8');
for (const m of livre.matchAll(/src\('([a-zA-Z0-9]+)'/g)) vrai(`livre : src('${m[1]}') existe`, m[1] in F);
for (const m of livre.matchAll(/F\.([a-zA-Z0-9]+)\./g)) vrai(`livre : F.${m[1]} existe`, m[1] in F);
const utilises = new Set([...livre.matchAll(/src\('([a-zA-Z0-9]+)'/g), ...livre.matchAll(/F\.([a-zA-Z0-9]+)\./g)].map((m) => m[1]));
for (const cle of Object.keys(F)) vrai(`fait ${cle} : utilisé dans le livre`, utilises.has(cle));

if (erreurs.length) { console.log(erreurs.join('\n')); console.log(`${n} vérifications, ${erreurs.length} erreur(s)`); process.exit(1); }
console.log(`${n} vérifications, aucune erreur`);
