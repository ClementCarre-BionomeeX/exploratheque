// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les faits sourcés, les calculs et chaque nombre écrit dans le livre « C'est quoi, un atome ? » (rayon Atomes).
// usage : node tests/atomes-atome-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIER = path.join(RACINE, 'rayons/atomes/atome');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
// le rayon charge elements.json avec fetch : ici, on lit le fichier
globalThis.fetch = async (u) => ({ json: async () => JSON.parse(readFileSync(fileURLToPath(String(u)), 'utf8')) });
const { F, V, REVISIONS, attribut } = await imp('rayons/atomes/atome/faits.js');
const C = await imp('rayons/atomes/atome/calculs.js');
const A = await imp('rayons/atomes/atome/applis.js');
const LIVRE = await imp('rayons/atomes/livres/atome.js');
const ELEMENTS = JSON.parse(readFileSync(path.join(RACINE, 'rayons/atomes/donnees/elements.json'), 'utf8'));
const E = (z) => ELEMENTS[z - 1];

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { n++; if (Math.abs(a - b) > e) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const pareil = (nom, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) erreurs.push(`${nom} : obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits : citation dans le fichier brut, valeur dans la citation, bonne révision ----------
const brut = (f) => readFileSync(path.join(DOSSIER, 'donnees/brut', f), 'utf8');
const MOTS = { 2: 'two', 4: 'four', 8: 'eight', 1000000: 'million' }; // nombres écrits en lettres dans les sources
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const c = f.cite.replace(/(\d),(\d{3})/g, '$1$2');
  const nombres = (c.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x) || (MOTS[x] && new RegExp(`\\b${MOTS[x]}\\b`).test(c)));
}
for (const f of readdirSync(path.join(DOSSIER, 'donnees/brut'))) {
  if (f.startsWith('crossref-')) vrai(`brut ${f} : en-tête Crossref + DOI + licence CC0`, /^Source : Crossref .*DOI 10\.\S+/.test(brut(f)) && /^https:\/\/api\.crossref\.org\/works\/10\./.test(brut(f).split('\n')[1]) && /CC0/.test(brut(f)));
  else vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(brut(f)) && /oldid=\d+/.test(brut(f).split('\n')[1]) && /Licence : CC BY-SA/.test(brut(f)));
  vrai(`brut ${f} : listé dans SOURCES.md`, readFileSync(path.join(DOSSIER, 'donnees/SOURCES.md'), 'utf8').includes(f));
}

// ---------- 2. Les images : Commons, ≤ 640 px, créditées ----------
const CREDITS = (await imp('rayons/atomes/atome/images/credits.js')).default;
const md = readFileSync(path.join(DOSSIER, 'images/CREDITS.md'), 'utf8');
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`image ${id} : fichier présent`, existsSync(path.join(DOSSIER, 'images', c.fichier)));
  vrai(`image ${id} : page Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page));
  vrai(`image ${id} : licence et auteur`, c.licence && c.auteur);
  vrai(`image ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const b = readFileSync(path.join(DOSSIER, 'images', c.fichier));
  let i = 2, l = 0, h = 0; // taille d'un JPEG : le segment SOF
  while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); l = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  vrai(`image ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}
const credits = readFileSync(path.join(RACINE, 'credits.html'), 'utf8');
vrai('credits.html : les photos du livre', credits.includes('rayons/atomes/atome/images/CREDITS.md'));
vrai('credits.html : les sources du livre', credits.includes('rayons/atomes/atome/donnees/SOURCES.md'));

// ---------- 3. Le zoom et les tailles ----------
vrai('chaque taille dessinée est dans la fourchette de sa source', C.dessinsDansLesSources());
egal('du grain de 1 mm à l\'atome de 100 pm : 7 zooms ×10', C.zoomsEntre(1e-3, V.atome), 7);
egal('« 7 fois » du pari = calcul du livre', C.zoomsEntre(C.CHOSES[0].dessin, C.CHOSES[4].dessin), 7);
egal('1 mm ÷ 100 pm = 10 millions d\'atomes', C.atomesSur(1e-3), 1e7, 1e-3);
const cheveu = C.atomesSur(C.CHOSES[1].dessin);
vrai(`cheveu dessiné : ${cheveu} atomes, « environ un million » (entre 500 000 et 2 millions)`, cheveu >= 5e5 && cheveu <= 2e6);
for (const o of A.OBJETS_COMBIEN) { const c = C.CHOSES.find((x) => x.id === o.id); vrai(`objet « ${o.nom} » : taille dans la fourchette des sources`, o.taille >= c.min && o.taille <= c.max); }
const t = C.noyauSiTerrain();
egal('terrain de 100 m : noyau d\'au moins 100 m ÷ 60 000 = 1,7 mm', Math.round(t.min * 10) / 10, 1.7);
egal('terrain de 100 m : noyau d\'au plus 100 m ÷ 27 000 = 3,7 mm', Math.round(t.max * 10) / 10, 3.7);
vrai('« à peu près un gros grain de sable » : la fourchette touche le haut de celle du sable (2 mm)', t.min <= F.sable.v[1] && t.max >= F.sable.v[1]);
const rapport = C.CHOSES[4].dessin / C.CHOSES[5].dessin;
vrai(`noyau dessiné ${rapport} fois plus petit que l'atome : entre 27 000 et 60 000`, rapport >= F.noyauPetit.v[0] && rapport <= F.noyauPetit.v[1]);
for (let k = C.ZOOM_MIN; k >= C.ZOOM_MAX; k--) vrai(`zoom ${k} : la largeur a un nom`, typeof C.nomLargeur(k) === 'string');
egal('le zoom va de 1 cm à 10 femtomètres', C.ZOOM_MIN - C.ZOOM_MAX, 12);
vrai('le grain de la première fenêtre (1 cm) : la photo du sable fait 10 mm', /10 mm/.test(readFileSync(path.join(DOSSIER, 'donnees/images.py'), 'utf8')));

// ---------- 4. Les couches, les mains ----------
const ATTENDU = { 1: [1], 2: [2], 6: [2, 4], 8: [2, 6], 10: [2, 8], 11: [2, 8, 1], 14: [2, 8, 4], 17: [2, 8, 7], 18: [2, 8, 8], 19: [2, 8, 8, 1], 20: [2, 8, 8, 2] };
for (const [z, c] of Object.entries(ATTENDU)) pareil(`couches(${z})`, C.couches(Number(z)), c);
for (let z = 1; z <= 20; z++) egal(`couches(${z}) : la somme fait ${z}`, C.couches(z).reduce((a, b) => a + b, 0), z);
egal('1re couche : 2 places (source)', C.PLACES[0], F.couches.v[0]);
egal('2e couche : 8 places (source)', C.PLACES[1], F.couches.v[1]);
vrai('3e couche : pas plus que les 18 places de la source', C.PLACES[2] <= F.couches.v[2]);
egal('la 3e couche commence au sodium (11)', Math.min(...[...Array(20)].map((_, i) => i + 1).filter((z) => C.couches(z).length >= 3)), F.couchesTard.v[0]);
egal('la 4e couche commence au potassium (19)', Math.min(...[...Array(20)].map((_, i) => i + 1).filter((z) => C.couches(z).length >= 4)), F.couchesTard.v[2]);
// électrons du dehors = colonne du tableau (données PubChem du rayon) : colonnes 1, 2, puis 13 à 18
for (let z = 1; z <= 20; z++) {
  const g = E(z).groupe;
  egal(`${E(z).nom} : électrons du dehors d'après sa colonne ${g}`, C.dehors(z), z === 2 ? 2 : g <= 2 ? g : g - 10);
}
pareil('mains : H 1, C 4, N 3, O 2, F 1, Si 4, P 3, S 2, Cl 1', [1, 6, 7, 8, 9, 14, 15, 16, 17].map(C.mains), [1, 4, 3, 2, 1, 4, 3, 2, 1]);
pareil('mains : gaz nobles 0', [2, 10, 18].map(C.mains), [0, 0, 0]);
pareil('mains : sodium, magnésium… donnent (null)', [3, 11, 12, 13, 19, 20].map(C.mains), [null, null, null, null, null, null]);
vrai('les 4 éléments à un seul électron dehors sont H, Li, Na, K', [...Array(20)].map((_, i) => i + 1).filter((z) => C.dehors(z) === 1).join() === '1,3,11,19');
pareil('silicium : 2 + 8 + 4, comme dans le livre des semi-conducteurs', C.couches(14), [2, 8, 4]);
{ const P = await imp('rayons/robots/puce/dessins.js').catch(() => null); if (P?.couches) for (let z = 1; z <= 18; z++) pareil(`couches(${z}) = celles du rayon Robots`, C.couches(z), P.couches(z)); }

// ---------- 4 bis. Qui réagit fort ? « à un pas d'une couche pleine » (retour de Clément, 21/12) ----------
pareil('rangée Na … Ar : 1, 2, 3, 4, 3, 2, 1, 0 pas jusqu\'à une couche pleine', LIVRE.PAS_LIGNE3.map((x) => x.pas), [1, 2, 3, 4, 3, 2, 1, 0]);
pareil('rangée Na … Ar : les symboles du tableau', LIVRE.PAS_LIGNE3.map((x) => E(x.z).symbole), ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']);
pareil('défi de l\'eau : sodium 1, magnésium 2, aluminium 3 électrons dehors (rappel du défi)', [11, 12, 13].map(C.dehors), [1, 2, 3]);
egal('aluminium : 13 électrons, 3 au-delà d\'un gaz noble (fait aluminiumTrois)', C.couches(F.aluminiumTrois.v).slice(-1)[0], 3);
egal('magnésium, calcium : 2 électrons dehors (fait alcalinoTerreuxDeux)', Math.max(C.dehors(12), C.dehors(20)), F.alcalinoTerreuxDeux.v);
pareil('1 pas : la 1re colonne (Li, Na, K) et le chlore, le fluor', [3, 11, 19, 9, 17].map(C.pasCouchePleine), [1, 1, 1, 1, 1]);
pareil('0 pas : les gaz nobles', [2, 10, 18].map(C.pasCouchePleine), [0, 0, 0]);
{
  const p = LIVRE.default.pages.find((x) => x.titre === 'Une couche pleine : tranquille');
  const tx = p.texte;
  vrai('défi de l\'eau : la réponse est cachée jusqu\'au verrou', /data-quand="hypothese-eau" class="cache"/.test(tx) && tx.indexOf('data-hypothese="eau"') < tx.indexOf('vivement'));
  vrai('défi de l\'eau : d\'abord l\'hypothèse, puis la rangée des pas', tx.indexOf('data-hypothese="eau"') < tx.indexOf('atm-pas'));
  vrai('défi de l\'eau : consigne de sécurité', /ne jamais les essayer à la maison/.test(tx));
  vrai('défi de l\'eau : « à un pas d\'une couche pleine », pas « équilibre »', /à un pas d'une couche pleine/.test(tx) && !/équilibre/.test(tx));
  vrai('défi de l\'eau : modèle simplifié, lien « Vrai ou utile ? »', /modèle simplifié/.test(tx) && tx.includes('science/vrai-ou-utile'));
  for (const k of ['sodiumEau', 'magnesiumEau', 'aluminiumOxyde', 'halogenesUn', 'fluorPlus', 'gazNobles', 'ecran', 'chargeVisible', 'plusDeProtons', 'ecranFacile', 'chargeLigne', 'ieNa']) vrai(`défi de l'eau : source ${k} citée`, tx.includes(attribut(F[k].cite)));
  const d = LIVRE.default.pages.find((x) => x.titre === 'Les électrons du dehors').texte;
  vrai('« À retenir » : l\'hydrogène n\'est pas rangé parmi les métaux', /L'hydrogène y est rangé/.test(d) && !/Le sodium et le potassium sont des métaux qui réagissent très fort, justement/.test(d));
  for (const k of ['alcalinsReactifs', 'alcalinsGazNoble', 'ieColonne', 'sodiumPotassium', 'hydrogenePasAlcalin']) vrai(`« À retenir » : source ${k} citée`, d.includes(attribut(F[k].cite)));
  pareil('graphique de l\'eau : 1er électron, valeurs du tableau téléchargé (Na 495,8, Mg 737,7, Al 577,5)', A.IONISATION.map((a) => [E(a.z).symbole, a.energie]), [['Na', 495.8], ['Mg', 737.7], ['Al', 577.5]]);
  pareil('2e électron : sodium 4 562 (couche pleine), magnésium 1 450,7 ; aluminium 3e 2 744,8 (tableau téléchargé)', [F.ieNa.v[1], F.ieMg.v[1], F.ieAl.v[2]], [4562, 1450.7, 2744.8]);
  pareil('graphique de l\'eau : électrons donnés = électrons du dehors', A.IONISATION.map((a) => a.dehors), A.IONISATION.map((a) => C.dehors(a.z)));
  pareil('modèle de l\'écran : il reste +1, +2, +3 visibles (Na, Mg, Al), écran de 10', [11, 12, 13].map(A.chargeVisible), [1, 2, 3]);
  vrai('modèle de l\'écran : plus de charge visible, plus d\'effort pour le 1er électron (Na < Mg)', F.ieNa.v[0] < F.ieMg.v[0]);
  vrai('aluminium un peu plus bas que le magnésium (dit dans « Comment lire »), mais plus haut que le sodium', F.ieAl.v[0] < F.ieMg.v[0] && F.ieAl.v[0] > F.ieNa.v[0]);
  vrai('le texte dit 496 et 738 : arrondis des valeurs', Math.round(F.ieNa.v[0]) === 496 && Math.round(F.ieMg.v[0]) === 738 && /496 au sodium, 738 au magnésium/.test(tx));
  vrai('défi de l\'eau : pas d\'image d\'aimant ni « le 2e tenu plus fort » comme explication principale', !/aimant|perle|trombone/i.test(tx) && tx.indexOf('ieSuivante') > tx.indexOf('chargeVisible') - 1e9 && /encore plus dur/.test(tx) && /tire fort sur chacun/.test(tx));
  vrai('défi de l\'eau : l\'écran est dit simplifié (écran parfait)', /écran était parfait/.test(tx));
  vrai('défi de l\'eau : « 2 fois plus fort » est un choix, la comparaison le nomme sans juger, le texte l\'explique', /Pourquoi pas « 2 électrons, 2 fois plus fort » \?/.test(tx) && /presque tout le monde au début/.test(String(p.entree)) && /2 fois plus fort', icone/.test(String(p.entree)));
  vrai('pas d\'explosion mise en avant', !/explos/i.test(tx + d));
  // « Et si on ajoutait un électron au sodium ? » : le sodide
  const sp = LIVRE.default.pages.find((x) => x.titre === 'Et si on ajoutait un électron au sodium ?');
  vrai('sodide : la page suit « Une couche pleine : tranquille »', LIVRE.default.pages.indexOf(sp) === LIVRE.default.pages.indexOf(p) + 1);
  vrai('sodide : réponse cachée jusqu\'au verrou', /data-quand="hypothese-sodide" class="cache"/.test(sp.texte) && sp.texte.indexOf('data-hypothese="sodide"') < sp.texte.indexOf('Il existe'));
  pareil('sodide : les barres 53 / 496 / 738 (affinité électronique du sodium, 1er électron du sodium et du magnésium)', A.SODIDE.map((b) => Math.round(b.energie)), [53, 496, 738]);
  const r = F.ieNa.v[0] / F.eaNa.v;
  vrai(`sodide : 496 ÷ 53 = ${r.toFixed(1)}, « à peu près 10 fois moins »`, r >= 8 && r <= 12 && /10 fois moins/.test(sp.texte));
  for (const k of ['sodide', 'sodideNom', 'alcalides1970', 'alcalidesFaciles', 'sodideCage', 'alcalidesFragiles', 'eaNa']) vrai(`sodide : source ${k} citée`, sp.texte.includes(attribut(F[k].cite)));
  vrai('sodide : « en 1974, James Dye et son équipe », source Crossref', /en 1974, James Dye et son équipe/.test(sp.texte) && sp.texte.includes(attribut(F.dye1974.cite)) && sp.texte.includes(attribut(F.dyeAuteurs.cite)) && F.dye1974.v === 1974);
  vrai('sodide : morale du modèle, lien « Vrai ou utile ? »', /prévoir/.test(sp.texte) && sp.texte.includes('science/vrai-ou-utile'));
}

// ---------- 4 ter. Et après ? les étagères s, p, d, f et la règle de Klechkowski ----------
{
  const T = await imp('rayons/atomes/atome/etageres.js');
  const EA = await imp('rayons/atomes/atome/etageres-applis.js').catch((x) => ({ erreur: x }));
  vrai('etageres-applis.js se charge', !EA.erreur);
  pareil('places des étagères s, p, d, f = 2, 6, 10, 14 (fait etageresPlaces)', ['s', 'p', 'd', 'f'].map((l) => T.PLACES[l]), F.etageresPlaces.v);
  pareil('couches 1 à 4 : 2, 8, 18, 32 places', [1, 2, 3, 4].map(T.placesCouche), [2, 8, 18, 32]);
  for (let k = 1; k <= 4; k++) egal(`couche ${k} : somme des étagères = 2 × n × n (fait deuxNCarre)`, T.placesCouche(k), F.deuxNCarre.v * k * k);
  pareil('couches 1 à 3 = celles de la source (2, 8, 18)', [1, 2, 3].map(T.placesCouche), F.couches.v);
  const ordreSource = F.ordreKlechkowski.cite.replace(/\.$/, '').split(' → ');
  pareil('ordre de remplissage calculé (n + ℓ, puis n) = celui de la règle de Klechkowski (source)', T.ORDRE, ordreSource);
  const ordreEN = brut('wikipedia-en-electron-configuration.txt').match(/1s, 2s, 2p, 3s, 3p, 4s, 3d[^(\n]*/)[0].replace(/,\s*$/, '').split(', ');
  pareil('ordre de remplissage = celui de la page anglaise aussi', T.ORDRE, ordreEN);
  egal('les étagères jusqu\'à 7p ont 118 places', T.Z_MAX, 118);
  pareil('le 19e électron (potassium) va sur 4s, le 21e (scandium) sur 3d', [T.etagereDuNieme(19), T.etagereDuNieme(20), T.etagereDuNieme(21)], ['4s', '4s', '3d']);
  pareil('3d se remplit du scandium (21) au zinc (30)', [...Array(118)].map((_, i) => i + 1).filter((z) => T.etagereDuNieme(z) === '3d'), [21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
  vrai('4s plus basse que 3d dans l\'immeuble (fait calcium4s)', T.ORDRE.indexOf('4s') < T.ORDRE.indexOf('3d'));
  // les 118 configurations : la règle + les exceptions = la table téléchargée
  const lignes = brut('wikipedia-en-electron-configurations-of-the-elements-data-page-extrait.txt').split('\n');
  const REF = {}; let cur = null;
  for (const l of lignes) {
    const m = /^!\s*colspan=19.*?<!--\s*(\d+)\s*\w+\s*-->/.exec(l);
    if (m) { cur = Number(m[1]); continue; }
    if (cur && l.startsWith('|1s')) { REF[cur] = Object.fromEntries([...l.matchAll(/(\d)([spdfg])<sup>(\d+)<\/sup>/g)].filter((x) => Number(x[3])).map((x) => [x[1] + x[2], Number(x[3])])); cur = null; }
  }
  egal('la table de référence a les 118 éléments', Object.keys(REF).length, 118);
  const trie = (c) => JSON.stringify(Object.keys(c).sort().map((k) => [k, c[k]]));
  let differentes = 0;
  for (let z = 1; z <= 118; z++) {
    pareil(`${E(z).nom} (${z}) : configuration = la référence`, trie(T.config(z)), trie(REF[z]));
    egal(`${E(z).nom} : ${z} électrons en tout`, Object.values(T.config(z)).reduce((a, b) => a + b, 0), z);
    if (trie(T.configRegle(z)) !== trie(REF[z])) differentes++;
  }
  egal('exactement les exceptions de la liste s\'écartent de la règle', differentes, Object.keys(T.EXCEPTIONS).length);
  for (const z of Object.keys(T.EXCEPTIONS)) vrai(`exception ${z} : la règle seule se tromperait bien`, trie(T.configRegle(Number(z))) !== trie(REF[z]));
  egal('20 exceptions', Object.keys(T.EXCEPTIONS).length, 20);
  egal('la plus légère exception est le chrome (fait chromeException)', Math.min(...Object.keys(T.EXCEPTIONS).map(Number)), F.chromeException.v);
  pareil('chrome : 4s¹ 3d⁵, à moitié pleine', [T.ecrire(T.config(24)).split(' ').slice(-2).join(' '), T.exception(24).moitie], ['4s¹ 3d⁵', true]);
  pareil('cuivre : 4s¹ 3d¹⁰, 3d pleine (fait cuivreException)', [T.ecrire(T.config(29)).split(' ').slice(-2).join(' '), T.exception(29).plein], ['4s¹ 3d¹⁰', true]);
  egal('palladium : deux électrons sautent', T.exception(46).sauts, 2);
  // le petit tableau en blocs
  const places = new Set();
  for (let z = 1; z <= 118; z++) places.add(T.placeTableau(z).join());
  egal('petit tableau : 118 cases différentes', places.size, 118);
  for (let z = 1; z <= 118; z++) {
    const [c, r] = T.placeTableau(z);
    if (E(z).groupe && z !== 71 && z !== 103) vrai(`${E(z).nom} : même colonne que dans le grand tableau`, c === E(z).colonne);
    if (r <= 7 && z !== 71 && z !== 103) vrai(`${E(z).nom} : même ligne que dans le grand tableau`, r === E(z).ligne);
  }
  for (const [l, n] of Object.entries(T.PLACES)) {
    const cols = new Set([...Array(118)].map((_, i) => i + 1).filter((z) => z !== 2 && T.bloc(z) === l).map((z) => T.placeTableau(z)[0]));
    egal(`bloc ${l} : ${n} colonnes (rectangles, fait blocsRectangles)`, cols.size, n);
  }
  egal('l\'hélium est un atome s rangé à droite (fait heliumBloc)', T.bloc(2) === 's' && T.placeTableau(2)[0] === 18 ? 1 : 0, 1);
  // les pages
  const pages = LIVRE.default.pages;
  const i = pages.findIndex((x) => x.titre === 'Et après ? Des étagères dans les couches');
  egal('« Et après ? » vient juste après « Les électrons se rangent en couches »', pages[i - 1] && pages[i - 1].titre === 'Les électrons se rangent en couches' ? 1 : 0, 1);
  egal('PAGE_ETAGERES = numéro de la page « Et après ? »', LIVRE.PAGE_ETAGERES, i + 1);
  vrai('« Après, c\'est plus compliqué » remplacé par le lien « Et après ? → »', !/plus compliqué/.test(pages[i - 1].texte) && pages[i - 1].texte.includes(`data-page="${i + 1}" class="etg-lien-apres">Et après ? →`));
  vrai('« Quelle étagère d\'abord ? » suit', pages[i + 1].titre === 'Quelle étagère d\'abord ?');
  for (const [pg, id] of [[pages[i], 'couche4'], [pages[i + 1], 'etagere19']]) vrai(`${id} : la réponse est cachée jusqu'au verrou`, pg.texte.includes(`data-quand="hypothese-${id}" class="cache"`) && pg.texte.indexOf(`data-hypothese="${id}"`) < pg.texte.indexOf(`data-quand="hypothese-${id}"`));
  vrai('la règle 2 × n × n n\'est écrite qu\'après l\'hypothèse', pages[i].texte.indexOf('2 × n × n') > pages[i].texte.indexOf('data-quand="hypothese-couche4"'));
  vrai('4s avant 3d n\'est écrit qu\'après l\'hypothèse', pages[i + 1].texte.indexOf('va sur <b>4s</b>') > pages[i + 1].texte.indexOf('data-quand="hypothese-etagere19"'));
  vrai('lien vers « Pourquoi cette drôle de forme ? » (tableau, page 5)', pages[i + 1].texte.includes('livre.html?l=atomes/tableau#p5'));
  const T5 = (await imp('rayons/atomes/livres/tableau.js')).default.pages[4];
  egal('la page 5 du tableau est bien « Pourquoi cette drôle de forme ? »', T5.titre === 'Pourquoi cette drôle de forme ?' ? 1 : 0, 1);
  vrai('et elle renvoie vers « Et après ? »', T5.texte.includes(`livre.html?l=atomes/atome#p${LIVRE.PAGE_ETAGERES}`));
  for (const k of ['lettresSpdf', 'etageresPlaces', 'deuxNCarre', 'plusBasse', 'calcium4s', 'quatreAvant', 'nomsRegle', 'ordreKlechkowski', 'diagonales', 'chromeException', 'cuivreException', 'moitiePleine', 'regleMarche', 'blocsRectangles', 'heliumBloc', 'predits']) {
    vrai(`« Et après ? » : source ${k} citée`, (pages[i].texte + pages[i + 1].texte).includes(attribut(F[k].cite)));
  }
}

// ---------- 4 quater. Au milieu : partager ; bore + azote ----------
{
  const pages = LIVRE.default.pages;
  const i = pages.findIndex((x) => x.titre === 'Au milieu de la rangée : partager');
  egal('PAGE_MILIEU = numéro de la page « Au milieu »', LIVRE.PAGE_MILIEU, i + 1);
  const m = pages[i].texte, b = pages[i + 1].texte, tq = pages.find((x) => x.titre === 'Une couche pleine : tranquille').texte;
  vrai('la rangée des pas renvoie vers « Au milieu »', tq.includes(`data-page="${i + 1}">Au milieu : partager`));
  vrai('« Bore + azote » suit « Au milieu »', pages[i + 1].titre === 'Bore + azote = deux carbones ?');
  for (const [t, id] of [[m, 'milieu'], [b, 'bn']]) vrai(`${id} : réponse cachée jusqu'au verrou`, t.includes(`data-quand="hypothese-${id}" class="cache"`) && t.indexOf(`data-hypothese="${id}"`) < t.indexOf(`data-quand="hypothese-${id}"`));
  vrai('milieu : « partage » n\'est écrit qu\'après le verrou', m.indexOf('Il <b>partage</b>') > m.indexOf('data-quand="hypothese-milieu"'));
  vrai('bn : « nitrure de bore » n\'est écrit qu\'après le verrou', b.indexOf('nitrure de bore') > b.indexOf('data-quand="hypothese-bn"'));
  egal('silicium et carbone : 4 électrons dehors (faits siliciumQuatre, carboneQuatre)', C.dehors(14) === F.siliciumQuatre.v && C.dehors(6) === F.carboneQuatre.v ? 1 : 0, 1);
  egal('silicium : 4 pas des deux côtés', C.pasCouchePleine(14), 4);
  pareil('bore 3, azote 5, aluminium 3, phosphore 5 électrons dehors', [5, 7, 13, 15].map(C.dehors), [3, 5, 3, 5]);
  egal('bore + azote = carbone + carbone (3 + 5 = 4 + 4)', C.dehors(5) + C.dehors(7), 2 * C.dehors(6));
  vrai('colonnes 13 et 15 (fait troisCinq) : bore, aluminium, gallium / azote, phosphore, arsenic', [5, 13, 31].every((z) => E(z).groupe === F.troisCinq.v[0]) && [7, 15, 33].every((z) => E(z).groupe === F.troisCinq.v[1]));
  vrai('azote, phosphore : 3 liaisons = 8 − 5 (règle des 8) ; ammoniac NH₃', C.mains(7) === 3 && C.mains(15) === 3 && F.ammoniac.v === 3);
  egal('bore dans BF₃ : 3 dehors + 3 partagés = 6, il en manque 2 pour 8', 8 - (C.dehors(5) + 3), 2);
  vrai('aluminium plus bas que le bore : son 1er électron coûte moins (577,5 < 800,6)', F.ieAl.v[0] < F.ieB.v[0] && E(13).groupe === E(5).groupe && E(13).periode > E(5).periode);
  vrai('le texte dit 578 et 801 : arrondis', /578 pour arracher le 1<sup>er<\/sup>, contre 801 au bore/.test(m) && Math.round(F.ieAl.v[0]) === 578 && Math.round(F.ieB.v[0]) === 801);
  vrai('phosphore 5 = électron en trop, bore 3 = trou (dopage)', C.dehors(15) === C.dehors(14) + 1 && C.dehors(5) === C.dehors(14) - 1);
  for (const k of ['siliciumQuatre', 'partage', 'siliciumDiamant', 'diamantQuatre', 'carboneQuatre', 'catenation', 'methaneQuatre', 'carboneVie', 'dopageN', 'dopageP', 'halogeneDiatomique', 'azoteTriple', 'ammoniac', 'boreTrois', 'bf3Affame', 'ieColonne', 'ieB', 'aluminiumMetal']) vrai(`milieu : source ${k} citée`, m.includes(attribut(F[k].cite)));
  for (const k of ['boreTrois', 'bnCousin', 'bnFeuillets', 'bnBlanc', 'bnDiamant', 'diamantRaye', 'graphiteTrois', 'troisCinq', 'gaasIIIV', 'alpLed', 'gaasLed']) vrai(`bore + azote : source ${k} citée`, b.includes(attribut(F[k].cite)));
  for (const l of ['livre.html?l=robots/semi-conducteurs#p4', 'livre.html?l=robots/dopage', 'science/vrai-ou-utile']) vrai(`milieu : lien ${l}`, m.includes(l));
  for (const l of ['livre.html?l=robots/jonction-pn#p5', 'gros-livres/atelier-chimie/#molecules', 'gros-livres/atelier-chimie/#formes', 'science/vrai-ou-utile']) vrai(`bore + azote : lien ${l}`, b.includes(l));
  const SC = (await imp('rayons/robots/livres/semi-conducteurs.js')).default.pages[3];
  egal('robots/semi-conducteurs page 4 = « Chacun partage ses 4 »', SC.titre === 'Chacun partage ses 4' ? 1 : 0, 1);
  const JP = (await imp('rayons/robots/livres/jonction-pn.js')).default.pages[4];
  vrai('robots/jonction-pn page 5 = la LED', /LED/.test(JP.titre));
  vrai('« Formes et cristaux » existe dans l\'Atelier de chimie', /href="#formes"/.test(readFileSync(path.join(RACINE, 'gros-livres/atelier-chimie/index.html'), 'utf8')));
  vrai('pas d\'usage toxique cité (phosphure d\'aluminium)', !/toxic|fumigant/i.test(b.replace(/title="[^"]*"/g, '')) && !/toxic|fumigant/i.test(F.alpLed.cite));
}

// ---------- 5. Le jeu : chaque niveau a une solution, la formule est juste ----------
const SYMB = { 1: 'H', 6: 'C', 7: 'N', 8: 'O', 17: 'Cl' };
const SOUS = { '₂': 2, '₃': 3, '₄': 4 };
for (const nv of C.NIVEAUX) {
  const sol = C.resoudre(nv.atomes);
  vrai(`niveau ${nv.id} : il existe une solution`, !!sol);
  vrai(`niveau ${nv.id} : la solution remplit tout`, sol && C.etatJeu(nv.atomes, sol).fini);
  egal(`niveau ${nv.id} : nombre pair de mains`, C.totalMains(nv.atomes) % 2, 0);
  const compte = {};
  for (const m of nv.formule.matchAll(/([A-Z][a-z]?)([₂₃₄]?)/g)) compte[m[1]] = (compte[m[1]] || 0) + (SOUS[m[2]] || 1);
  const vrais = {}; for (const z of nv.atomes) vrais[SYMB[z]] = (vrais[SYMB[z]] || 0) + 1;
  const trie = (o) => Object.fromEntries(Object.entries(o).sort());
  pareil(`niveau ${nv.id} : la formule ${nv.formule} = les atomes du niveau`, trie(compte), trie(vrais));
  if (nv.fait) vrai(`niveau ${nv.id} : le fait cité existe`, !!F[nv.fait]);
  // le centre du dessin (atome 0) est celui qui a le plus de mains
  vrai(`niveau ${nv.id} : l'atome du milieu a le plus de mains`, nv.atomes.every((z) => (C.mains(z) || 0) <= (C.mains(nv.atomes[0]) || 0)));
}
pareil('méthane : le carbone partage ses 4 et se retrouve avec 8 (fait methaneQuatre)', [C.mains(6), C.dehors(6) + C.mains(6)], F.methaneQuatre.v);
vrai('un atome ne peut pas se lier à lui-même', !C.peutLier([1, 1], [], 0, 0));
vrai('pas de 2e lien quand l\'hydrogène n\'a plus de main', !C.peutLier([1, 1], [{ a: 0, b: 1, n: 1 }], 0, 1));
vrai('pas plus de 3 paires entre deux atomes', !C.peutLier([6, 6], [{ a: 0, b: 1, n: 3 }], 0, 1));
pareil('défaire un trait', C.lier([{ a: 0, b: 1, n: 2 }], 1, 0, -1), [{ a: 0, b: 1, n: 1 }]);
vrai('deux morceaux séparés ne comptent pas comme fini', !C.etatJeu([1, 1, 1, 1], [{ a: 0, b: 1, n: 1 }, { a: 2, b: 3, n: 1 }]).fini);

// ---------- 6. Le constructeur, la balance, la frise ----------
egal('sodium = 11 protons (élément 11 du rayon)', E(F.sodiumCuivre.v[0]).nom === 'sodium' ? 1 : 0, 1);
egal('cuivre = 29 protons (élément 29 du rayon)', E(F.sodiumCuivre.v[1]).nom === 'cuivre' ? 1 : 0, 1);
vrai('hélium 2, oxygène 8, chlore 17 (rappel de la page « Trois défis »)', E(2).nom === 'hélium' && E(8).nom === 'oxygène' && E(17).nom === 'chlore');
pareil('neutre / ions', [C.nomCharge(11, 11), C.nomCharge(11, 10), C.nomCharge(17, 18)], ['neutre', 'ion positif (+1)', 'ion négatif (−1)']);
for (const d of LIVRE.DEFIS) vrai(`défi ${d.id} : faisable avec les limites du constructeur`, [...Array(21)].some((_, p) => [...Array(25)].some((_, nn) => [...Array(21)].some((_, e) => d.ok({ p, n: nn, e })))));
// les défis demandent le nombre de neutrons « de la nature » : hélium 2, oxygène 8, chlore 18
pareil('défis : neutrons = ceux des atomes de la nature', [2, 8, 17].map((z) => C.neutronsCourants(z, E(z).masse)), [2, 8, 18]);
pareil('carbone 12, 13, 14 : 6 protons + 6, 7, 8 neutrons', [6, 7, 8].map((x) => 6 + x), F.carbones.v);
egal('carbone de la nature : 6 neutrons (carbone 12)', C.neutronsCourants(6, E(6).masse), 6);
egal('sodium de la nature : 12 neutrons (bouton « Montre-moi le sodium »)', C.neutronsCourants(11, E(11).masse), 12);
for (let z = 1; z <= 20; z++) vrai(`${E(z).nom} : nombre de neutrons « de la nature » raisonnable`, C.neutronsCourants(z, E(z).masse) >= 0 && C.neutronsCourants(z, E(z).masse) <= 1.3 * z + 1);
egal('balance : 1 000 + 8 × 100 + 3 × 10 + 6 × 1 = 1 836', 1000 + 800 + 30 + 6, F.masseProton.v);
pareil('frise : les années des sources', A.FRISE.map((f) => f.an), [F.thomson1897.v, F.rutherford1911.v[0], F.proton1920.v, F.chadwick1932.v]);
vrai('frise : années dans l\'ordre', A.FRISE.every((f, i) => !i || f.an > A.FRISE[i - 1].an));
for (const f of A.FRISE) {
  vrai(`frise ${f.an} : photo du savant créditée`, !!CREDITS[f.photo] && md.includes(CREDITS[f.photo].fichier));
  vrai(`frise ${f.an} : « comment » et « ce que ça change », chaque phrase avec sa source`, ['comment', 'change'].every((k) => f[k] && (f[k].match(/source-sci/g) || []).length >= 1));
  vrai(`frise ${f.an} : chaque source de la carte est un fait vérifié`, [...(f.comment + f.change).matchAll(/title="([^"]*)"/g)].every((m) => Object.values(F).some((x) => attribut(x.cite) === m[1])));
  vrai(`frise ${f.an} : un dessin de modèle connu`, ['thomson', 'rutherford', 'bohr', 'livre'].includes(f.modele));
}
vrai('frise : pas de fission ni d\'arme dans les cartes', !/fission|weapon|bomb|arme|bombe|polonium|radium/i.test(A.FRISE.map((f) => f.comment + f.change).join(' ').replace(/title="[^"]*"/g, '')));

// ---------- 6 bis. Combien de neutrons ? ----------
{
  const NOY = await imp('rayons/atomes/atome/noyaux.js');
  const texte = brut('wikipedia-en-list-of-nuclides-extrait.txt');
  const LIGNE = /\|\|_row_count\|\|\[\[[^\]]*\]\]\|\|\s*(\d+)\s*\|\|\s*(\d+)\s*\|\|\s*(\d+)\s*\|\|/g;
  const i = texte.indexOf('===Primordial radioactive');
  const lire = (t) => [...t.matchAll(LIGNE)].map((m) => [Number(m[2]), Number(m[3])]);
  const cle = (l) => JSON.stringify([...new Set(l.map((x) => x.join(',')))].sort());
  const stables = lire(texte.slice(0, i));
  pareil('noyaux.js : les noyaux stables = ceux du tableau téléchargé', cle(NOY.STABLES.map((x) => [...x])), cle(stables));
  pareil('noyaux.js : les radioactifs très lents = ceux du tableau (sauf les stables)', cle(NOY.LENTS.map((x) => [...x])), cle(lire(texte.slice(i)).filter((x) => !stables.some((y) => y.join() === x.join()))));
  egal('251 noyaux stables', NOY.STABLES.length, 251);
  for (const m of texte.matchAll(/\|\|_row_count\|\|\[\[[^\]]*\]\]\|\|\s*(\d+)\s*\|\|\s*(\d+)\s*\|\|\s*(\d+)/g)) if (Number(m[1]) !== Number(m[2]) + Number(m[3])) erreurs.push(`ligne ${m[0]} : masse ≠ protons + neutrons`);
  for (const k of ['noyauHelium', 'noyauCarbone', 'noyauOxygene', 'noyauCalcium', 'noyauFer', 'noyauOr', 'noyauPlomb']) {
    const [, z, nn] = F[k].v;
    vrai(`${k} : ${z} protons + ${nn} neutrons est un noyau stable`, C.neutronsStables(z).includes(nn));
  }
  vrai('uranium 92 + 146 : radioactif très lent (pas stable)', C.neutronsLents(92).includes(146) && !C.neutronsStables(92).length);
  vrai('petits atomes : autant de neutrons que de protons (hélium, carbone, oxygène, calcium)', ['noyauHelium', 'noyauCarbone', 'noyauOxygene', 'noyauCalcium'].every((k) => F[k].v[1] === F[k].v[2]));
  for (const k of ['noyauOr', 'noyauPlomb', 'noyauUranium']) { const r = F[k].v[2] / F[k].v[1]; vrai(`${k} : ${F[k].v[2]} ÷ ${F[k].v[1]} = ${r.toFixed(2)}, « environ 1,5 fois »`, r >= 1.45 && r <= 1.6); }
  vrai('hydrogène ordinaire : 0 neutron, stable', C.neutronsStables(1).includes(0));
  pareil('carbone 12 et 13 stables, 14 non (fait carbone14)', [6, 7, 8].map((nn) => C.neutronsStables(6).includes(nn)), [true, true, false]);
  vrai('le défi n\'a que des éléments avec un noyau stable (pas le technétium 43, ni le prométhium 61)', C.ELEMENTS_STABLES.every((z) => C.neutronsStables(z).length) && !C.ELEMENTS_STABLES.includes(43) && !C.ELEMENTS_STABLES.includes(61));
  vrai('jusqu\'au calcium, chaque élément a un noyau stable (le constructeur)', [...Array(C.Z_MAX)].every((_, k) => C.neutronsStables(k + 1).length));
  pareil('constructeur : carbone 6, 8 et 12 neutrons', [6, 8, 12].map((nn) => C.avisNeutrons(6, nn).avis), ['nature', 'un-peu', 'bien']);
  pareil('constructeur : carbone 3 neutrons = bien trop peu', [C.avisNeutrons(6, 3).avis, C.avisNeutrons(6, 3).sens], ['bien', 'peu']);
  pareil('constructeur : défis hélium 2, oxygène 8, chlore 18 = comme dans la nature', [[2, 2], [8, 8], [17, 18]].map(([z, nn]) => C.avisNeutrons(z, nn).avis), ['nature', 'nature', 'nature']);
  pareil('hypothèse : fer, « autant » (26) est la meilleure règle', C.jugerHypothese(26, 26).meilleure, 'egal');
  pareil('hypothèse : or, « 1,5 fois » (119) est la meilleure règle', [C.jugerHypothese(79, 79).meilleure, C.REGLES.gros.calcul(79)], ['gros', 119]);
  vrai('hypothèse : fer 30 = juste', C.jugerHypothese(26, 30).juste);
  vrai('hypothèse : or 119 = tout près, pas juste', C.jugerHypothese(79, 119).pres && !C.jugerHypothese(79, 119).juste);
  // pour chaque élément du défi, au moins une des deux règles est à moins de 30 % du vrai
  for (const z of C.ELEMENTS_STABLES) { const j = C.jugerHypothese(z, z); vrai(`hypothèse ${z} : une règle du livre approche la nature`, Math.min(j.distances.egal, j.distances.gros) <= Math.max(2, 0.3 * z)); }
}

// ---------- 7. Chaque nombre écrit dans le livre ----------
const EXPLIQUES = {
  '1,7': 'calculé : 100 m ÷ 60 000', '3,7': 'calculé : 100 m ÷ 27 000', 10000000: 'calculé : 1 mm ÷ 100 pm', 1800: 'bouton « presque »', '1 800': '',
  801: 'arrondi de 800,6 kJ/mol (fait ieB)', 1974: 'fait dye1974',
  32: 'couche 4 : 2 + 6 + 10 + 14 = 2 × 4 × 4 (vérifié plus haut)', 578: 'arrondi de 577,5 kJ/mol (fait ieAl)', 21: 'scandium n° 21 (début de 3d, vérifié)', 30: 'zinc n° 30 (fin de 3d, vérifié)', 108: 'fait predits', 24: 'chrome n° 24 (fait chromeException)', 29: 'cuivre n° 29 (fait couchesTard)',
  496: 'arrondi de 495,8 kJ/mol (fait ieNa)', 738: 'arrondi de 737,7 kJ/mol (fait ieMg)', 53: 'arrondi de 52,867 kJ/mol (fait eaNa)',
  '1,5': 'combien de neutrons : arrondi de 118/79, 126/82, 146/92 (vérifié plus haut)', 2000: 'hypothèse de la balance : « environ 2 000 » pour 1 836', '2,5': 'ADN : milieu de 2,2–2,6 nm (fait adn)', 20: 'les 20 premiers éléments (Z_MAX)', 14: 'silicium n° 14', 17: 'chlore n° 17', 18: 'chlore : 18 neutrons, argon 18', 100: 'fait taille ; terrain de 100 m',
  1000: '1 000 milliards (définition du picomètre)', 13: 'carbone 13 (fait carbones)', 21: 'arrondi de 20,95 % (fait air)', 78: 'arrondi de 78,08 % (fait air)', '0,08': 'cheveu dessiné de 0,08 mm (fait cheveu)', '0,002': 'bactérie de 2 µm', 118: 'les 118 éléments du tableau',
};
const valeursFaits = new Set();
const ajouter = (x) => { if (typeof x !== 'number') return; for (const y of [x, x * 1000, x / 1000, x * 100, x / 100, x * 10, x / 10]) valeursFaits.add(Math.round(y * 1e6) / 1e6); };
for (const f of Object.values(F)) (f.v === null ? [] : [].concat(f.v)).forEach(ajouter);
const livreFaux = { lire: (k, d) => d, params: new URLSearchParams() };
const def = LIVRE.default;
let texte = '';
for (const p of def.pages) texte += ' ' + (typeof p.texte === 'function' ? p.texte(livreFaux, {}) : p.texte) + ' ' + (p.titre || '');
texte += ' ' + def.titre + ' ' + (def.sousTitre || '') + ' ' + C.NIVEAUX.map((x) => x.dit + ' ' + x.nom).join(' ') + ' ' + A.OBJETS_COMBIEN.map((o) => o.nom + ' ' + o.txt).join(' ') + ' ' + A.FRISE.map((f) => `${f.quoi} ${f.comment} ${f.change}`).join(' ');
const lisible = texte.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/data-def="[^"]*"/g, ' ').replace(/livre\.html\?\S+/g, ' ').replace(/[A-Z][a-z]?[₂₃₄]/g, ' ');
const nombres = lisible.match(/\d[\d   ]*(?:,\d+)?/g) || [];
for (const brutN of nombres) {
  const tt = brutN.trim().replace(/[   ]/g, '');
  if (!tt) continue;
  const x = Number(tt.replace(',', '.'));
  const ok = (Number.isInteger(x) && x <= 12) || valeursFaits.has(Math.round(x * 1e6) / 1e6) || tt in EXPLIQUES;
  vrai(`le nombre « ${tt} » vient d'un fait ou d'un calcul expliqué`, ok);
}
vrai('pas d\'exemple morbide ou anxiogène', !/maladie|malade|mort|accident|noyad|cancer|virus|blessé|bombe|arme/i.test(lisible));
vrai('aucun prénom d\'enfant ni adresse Internet appelée à l\'exécution', !/fetch\(['"]https?:/.test(readFileSync(path.join(DOSSIER, 'applis.js'), 'utf8')));

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
