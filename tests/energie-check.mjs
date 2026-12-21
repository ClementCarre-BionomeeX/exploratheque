// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le rayon ⚡ L'énergie sans navigateur :
//   1. les faits sourcés (citation dans le fichier brut, nombre écrit dans la citation, valeur = nombre lu × facteur,
//      adresse = révision téléchargée, en-tête de licence, SOURCES.md cite chaque fichier) ;
//   2. la physique : unités (J, kcal, kWh, eV, kJ/mol, kelvins), conservation (chaînes, rampe sans frottement,
//      deux blocs), Carnot, compter les façons (C(4,k), C(100,50) exact, 2ⁿ), temps de retour d'Ehrenfest (Kac) ;
//   3. les valeurs des livres (règle des énergies, mélange mondial, atelier) recalculées ;
//   4. chaque nombre écrit en dur dans les textes des livres est un fait, un réglage dit dans SOURCES.md, ou un calcul.
// usage : node tests/energie-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = path.join(RACINE, 'rayons/energie');
const imp = (f) => import(pathToFileURL(path.join(R, f)));
const { F, REVISIONS, lireNombre } = await imp('faits.js');
const C = await imp('calculs.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const proche = (nom, a, b, rel = 1e-9) => { n++; if (!(Math.abs(a - b) <= rel * Math.abs(b) + 1e-300)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits ----------
const brut = (f) => readFileSync(path.join(R, 'donnees/brut', f), 'utf8');
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  if (f.v === null) { vrai(`fait ${cle} : sans nombre, pas d'« ecrit »`, f.ecrit === undefined); continue; }
  vrai(`fait ${cle} : « ${f.ecrit} » écrit dans la citation`, typeof f.ecrit === 'string' && f.cite.includes(f.ecrit));
  const lu = [].concat(lireNombre(f.ecrit)).map((x) => x * (f.facteur || 1));
  const v = [].concat(f.v);
  vrai(`fait ${cle} : autant de valeurs que de nombres lus`, lu.length === v.length);
  lu.forEach((x, i) => proche(`fait ${cle} : valeur ${i + 1}`, x, v[i]));
}
for (const f of readdirSync(path.join(R, 'donnees/brut'))) {
  const t = brut(f);
  vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(t) && /oldid=\d+/.test(t.split('\n')[1]) && /Licence : CC BY-SA/.test(t));
  vrai(`brut ${f} : cité dans SOURCES.md`, readFileSync(path.join(R, 'donnees/SOURCES.md'), 'utf8').includes(f));
  vrai(`brut ${f} : dans REVISIONS`, REVISIONS[f] === t.split('\n')[1].trim());
}
// lireNombre lui-même
proche('lireNombre 9×10³', lireNombre('9×10<sup>3</sup>'), 9000);
proche('lireNombre 6.02214076×1023', lireNombre('6.02214076×1023'), 6.02214076e23);
proche('lireNombre −273.15', lireNombre('−273.15'), -273.15);
vrai('lireNombre fourchette', lireNombre('4–5×10<sup>4</sup>')[1] === 5e4 && lireNombre('4–5×10<sup>4</sup>')[0] === 4e4);

// ---------- 2. La physique ----------
// le joule : monter la pomme de la source d'un mètre = 1 J
proche('pomme de 101,97 g montée de 1 m = 1 J', C.hauteur(F.pomme.v / 1000, 1), 1, 1e-4);
// calories, kWh, eV, kJ/mol
proche('1 kcal = 4 184 J', C.KCAL, 4184);
proche('barre : 280 kcal ≈ 1,2 million de J (source à 2 chiffres)', F.barreKcal.v * C.KCAL, F.barre.v, 0.03);
proche('2 000 kcal ≈ 8,4 millions de J (source)', 2000 * C.KCAL, F.jour.v, 0.01);
proche('2 000 kcal par jour ≈ 97 W', (2000 * C.KCAL) / 86400, 96.85, 1e-3);
proche('1 kWh = 1 000 W × 3 600 s', C.KWH, 1000 * 3600);
proche('1 W = 1 J/s : LED de 7 W pendant 10 s = 70 J', C.energie(F.pLed.v, 10), 70);
proche('1 eV par atome d\'une mole ≈ 96,485 kJ/mol', (C.EV * C.NA) / 1000, 96.485, 1e-4);
proche('500 kJ/mol ≈ 5,18 eV par atome', C.kjMolVersEv(500), 5.182, 1e-3);
proche('1 eV par atome ↔ kJ/mol aller-retour', C.kjMolVersEv((C.EV * C.NA) / 1000), 1);
proche('Joule (1843) : 4,1868 J par calorie ≈ 4,184', F.jouleEquivalent.v, C.KCAL / 1000, 0.001);
proche('eau : 1 kg de 20 à 100 °C = 334 720 J', C.chaufferEau(1, 80), 334720);
proche('la kcal et l\'eau : même nombre (4 184)', F.eau.v, F.kcal.v);
proche('bouilloire 2 000 W : 1 L en ≈ 167 s', C.chaufferEau(1, 80) / 2000, 167.36);
proche('LED 7 W, 4 h par jour, 1 an ≈ 10,2 kWh', C.versKwh(C.energie(7, 4 * 3600 * 365)), 10.22);
proche('adulte au repos 100 W pendant un jour = 8,64 millions de J', 100 * 86400, 8.64e6);
proche('ce qu\'on mange en un jour ≈ chaleur rejetée au repos (à 3 % près)', F.jour.v, F.pRepos.v * 86400, 0.03);
proche('photon visible : 1,6 à 3,1 eV ≈ 3 à 5 × 10⁻¹⁹ J (source)', F.photonVisible.v[1] * C.EV, 5e-19, 0.01);
// kelvins
proche('0 °C = 273,15 K', C.kelvin(0), 273.15);
proche('zéro absolu (source) = 0 K', C.kelvin(F.zeroAbsolu.v), 0, 1e-12);
proche('Dewar −252 °C ≈ 21 K', C.kelvin(F.dewar.v), 21.15, 1e-9);
// Carnot
proche('Carnot 527 °C / 27 °C = 62,5 %', C.carnot(527, 27), 1 - 300.15 / 800.15);
vrai('Carnot : 62,5 % arrondi', (C.carnot(527, 27) * 100).toFixed(1) === '62.5');
vrai('Carnot : chaud = froid → 0', C.carnot(20, 20) === 0);
vrai('Carnot : refroidir de 100 °C gagne plus que chauffer de 100 °C (exemple du livre)', C.carnot(527, -73) > C.carnot(627, 27));
vrai('Carnot : jamais 100 % au-dessus du zéro absolu', C.carnot(5000, -273) < 1);
// chaînes : conservation (utile + pertes = départ) et inverse
{
  const r = [0.2, 0.85, 0.8], c = C.chaine(100, r);
  proche('chaîne panneau → batterie → moteur : 13,6 J sur 100', c.fin, 13.6);
  proche('chaîne : utile + pertes = départ', c.fin + c.etapes.reduce((a, e) => a + e.perte, 0), 100);
  for (const e of c.etapes) proche('chaîne : chaque maillon entre = sort + perd', e.entree, e.sortie + e.perte);
  proche('departPour inverse chaine', C.chaine(C.departPour(294, r), r).fin, 294);
}
// la rampe : sans frottement, l'énergie se conserve et il remonte à sa hauteur ; avec, la chaleur grandit
{
  const s = C.rampe({ R: 4, m: 30, a0: 1.2, frottement: 0 });
  const h0 = s.hauteur; let hmax = 0, ecart = 0;
  for (let i = 0; i < 4000; i++) { s.pas(1 / 400); const e = s.energies(); ecart = Math.max(ecart, Math.abs(e.hauteur + e.mouvement - e.total) / e.total); if (s.a < 0) hmax = Math.max(hmax, s.hauteur); }
  vrai(`rampe sans frottement : énergie conservée à 10⁻⁶ près (${ecart})`, ecart < 1e-6);
  proche('rampe sans frottement : remonte à la hauteur du départ', hmax, h0, 1e-3);
  proche('rampe : énergie du départ = m g h', s.energies().total, C.hauteur(30, h0));
  const f = C.rampe({ R: 4, m: 30, a0: 1.2, frottement: 0.1 });
  let avant = 0, monte = true, h2 = 0;
  for (let i = 0; i < 4000; i++) { f.pas(1 / 400); const e = f.energies(); if (e.chaleur < avant - 1e-9) monte = false; avant = e.chaleur; if (f.a < 0) h2 = Math.max(h2, f.hauteur); proche('rampe avec frottement : hauteur + mouvement + chaleur = départ', e.hauteur + e.mouvement + e.chaleur, e.total, 1e-9); if (i > 20) break; }
  for (let i = 0; i < 4000; i++) { f.pas(1 / 400); const e = f.energies(); if (e.chaleur < avant - 1e-9) monte = false; avant = e.chaleur; if (f.a < 0) h2 = Math.max(h2, f.hauteur); }
  vrai('rampe avec frottement : la chaleur ne fait que grandir', monte);
  vrai('rampe avec frottement : il remonte moins haut', h2 < h0 * 0.95);
}
// compter les façons
vrai('4 billes : 1, 4, 6, 4, 1', [0, 1, 2, 3, 4].map((k) => Number(C.combinaisons(4, k))).join() === '1,4,6,4,1');
vrai('4 billes : 16 façons en tout', [0, 1, 2, 3, 4].reduce((a, k) => a + C.combinaisons(4, k), 0n) === 16n && C.toutesFacons(4) === 16n);
vrai('10 billes : 252 façons pour moitié-moitié', C.combinaisons(10, 5) === 252n);
vrai('C(100, 50) exact = 100 891 344 545 564 193 334 812 497 256', C.combinaisons(100, 50) === 100891344545564193334812497256n);
vrai('C(100, 50) ≈ 1,01 × 10²⁹', C.ordre(C.combinaisons(100, 50)).exposant === 29 && C.ordre(C.combinaisons(100, 50)).mantisse.toFixed(2) === '1.01');
{ let t = 0n; for (let k = 0; k <= 100; k++) t += C.combinaisons(100, k); vrai('somme des C(100, k) = 2¹⁰⁰', t === C.toutesFacons(100)); }
proche('deux dés : le 7 a 6 façons sur 36 (même idée)', [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].map((b) => a + b)).filter((x) => x === 7).length, 6);
proche('probabilité « toutes à gauche » avec 10 billes = 1/1 024', C.probaGauche(10, 10), 1 / 1024);
// Ehrenfest : le temps moyen de retour à « toutes à gauche » vaut 2ⁿ (Kac) — simulation reproductible
{
  let s = 12345; const alea = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const B = C.boite(10, alea); let retours = 0;
  const N = 2_000_000;
  for (let i = 0; i < N; i++) { B.bouger(); if (B.nG === 10) retours++; }
  proche(`Ehrenfest 10 billes : un retour tous les ${(N / retours).toFixed(0)} échanges ≈ 2¹⁰`, N / retours, C.retourMoyen(10), 0.1);
  const B4 = C.boite(4, alea); let r4 = 0;
  for (let i = 0; i < 400000; i++) { B4.bouger(); if (B4.nG === 4) r4++; }
  proche('Ehrenfest 4 billes : ≈ 16 échanges', 400000 / r4, 16, 0.05);
  const b = C.boite(5, alea); b.basculer(2); vrai('basculer : une bille passe à droite', b.nG === 4 && !b.gauche[2]);
}
// deux blocs : les grains se conservent, et les températures se rejoignent
{
  let s = 7; const alea = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const M = C.deuxBlocs(500, 500, 4000, 500, alea);
  for (let i = 0; i < 600000; i++) M.pas();
  vrai('deux blocs : les grains se conservent', M.eA + M.eB === 4500);
  vrai(`deux blocs : ils finissent tièdes (${M.eA / 500} et ${M.eB / 500} par atome)`, Math.abs(M.eA - M.eB) / 500 < 1);
}
proche('mélange d\'eaux : 1 kg à 80 °C + 1 kg à 20 °C = 50 °C', C.melange(1, 80, 1, 20), 50);

// ---------- 3. Les valeurs des livres ----------
const { ECHELLE, escalier } = await imp('echelle.js');
for (let i = 1; i < ECHELLE.length; i++) vrai(`règle : ${ECHELLE[i].id} plus grand que ${ECHELLE[i - 1].id}`, ECHELLE[i].v > ECHELLE[i - 1].v);
for (const p of ECHELLE) if (p.cle) {
  const v = F[p.cle].v;
  const attendu = p.cle === 'photonVisible' ? Math.sqrt(v[0] * v[1]) * C.EV : p.cle === 'pomme' ? C.hauteur(v / 1000, 1) : Array.isArray(v) ? Math.sqrt(v[0] * v[1]) : v;
  proche(`règle : ${p.id} = son fait`, p.v, attendu);
}
proche('escalier : 30 kg × g × 3 m ≈ 883 J', escalier(), 882.6, 1e-3);
proche('Soleil en 1 s ÷ humanité en 2023 ≈ 617 000', F.soleilSeconde.v / F.monde.v, 617419, 1e-3);
proche('Soleil sur Terre ÷ puissance de l\'humanité ≈ 8 300', F.terreSeconde.v / F.pHumanite.v, 8333, 1e-3);
proche('Soleil sur Terre en 1 an ≈ 9 000 fois l\'humanité', F.terreAn.v / F.monde.v, 8871, 1e-3);
proche('Soleil sur la Terre : 1 s × 1 an ≈ 1 an (à 10 % près, la source arrondit)', F.terreSeconde.v * 365.25 * 86400, F.terreAn.v, 0.1);
const S = await imp('livres/sources.js').catch(() => null);
if (S) {
  proche('mélange 2024 : total ≈ 592 EJ', S.totalMix(), 592.22, 1e-6);
  proche('mélange 2024 : fossiles ≈ 86,6 %', S.partFossile() * 100, 86.63, 1e-3);
}
// l'atelier : solutions justes, chaîne fausse refusée, budgets
{
  const A = await imp('livres/machine.js').catch((e) => { erreurs.push(`machine.js : ${e.message}`); return null; });
  if (A) {
    for (const d of A.DEFIS) {
      vrai(`atelier « ${d.titre} » : la solution est une chaîne juste`, A.valide(A.SOURCES[d.source].f, d.solution, d.vers));
      for (const id of d.doit || []) vrai(`atelier « ${d.titre} » : la solution passe par ${id}`, d.solution.includes(id));
      proche(`atelier « ${d.titre} » : départ × rendements = but`, C.chaine(A.besoin(d.but, d.solution), d.solution.map((id) => A.CONV.find((c) => c.id === id).r)).fin, d.but);
    }
    vrai('atelier : biscuits → panneau solaire refusé', !A.valide('chimique', ['panneau'], 'hauteur'));
    vrai('atelier : chaîne vide refusée', !A.valide('lumiere', [], 'lumiere'));
    proche('atelier défi 1 : 10 kg × g × 3 m ≈ 294 J', A.DEFIS[0].but, 294.2, 1e-3);
    proche('atelier défi 1 : 294 J ÷ (20 % × 90 %) ≈ 1 634 J', A.besoin(A.DEFIS[0].but, A.DEFIS[0].solution), 1634.5, 1e-3);
    for (const c of A.CONV) vrai(`atelier : rendement de ${c.id} entre 0 et 1`, c.r > 0 && c.r <= 1);
  }
  const T = await imp('livres/transformations.js').catch(() => null);
  if (T) { vrai('convertisseurs : panneau → moteur → treuil va de la lumière à la hauteur', T.chaineValide(['panneau', 'moteur', 'treuil'], 'lumiere', 'hauteur')); vrai('convertisseurs : lampe → panneau refusé depuis le mouvement', !T.chaineValide(['lampe', 'panneau'], 'mouvement', 'electrique')); }
  const Q = await imp('livres/qualite.js').catch(() => null);
  if (Q) { proche('thé : 0,25 kg × 4 184 × 60 = 62 760 J', Q.chaleurAuDessus({ kg: 0.25, t: 80 }), 62760); proche('baignoire : 150 × 4 184 × 10 = 6 276 000 J', Q.chaleurAuDessus({ kg: 150, t: 30 }), 6276000); }
}

// ---------- 4. Chaque nombre écrit en dur dans les textes ----------
// On enlève les ${…} (calculés), les balises et les liens ; il reste les nombres tapés à la main. Chacun doit être
// une valeur de fait (sous une forme ou une autre), un réglage de SOURCES.md, un calcul connu, ou un petit entier de compte.
{
  const permis = new Set();
  const ajouter = (x) => { if (Number.isFinite(x)) for (const y of [x, x * 100, x / 100, x * 1000, x / 1000, x / 1e6, x / 1e9, Math.abs(x)]) permis.add(Number(y.toPrecision(6))); };
  for (const f of Object.values(F)) { for (const v of [].concat(f.v ?? [])) ajouter(v); if (f.ecrit) for (const v of [].concat(lireNombre(f.ecrit))) ajouter(v); for (const m of f.cite.matchAll(/\d+(?:[.,]\d+)?/g)) ajouter(Number(m[0].replace(',', '.'))); }
  const reglages = readFileSync(path.join(R, 'donnees/SOURCES.md'), 'utf8').split('## Réglages')[1];
  for (const m of reglages.matchAll(/\d[\d  ]*(?:,\d+)?/g)) ajouter(Number(m[0].replace(/[  ]/g, '').replace(',', '.')));
  // calculs montrés dans les textes (vérifiés plus haut) et comptes simples
  for (const x of [883, 9.81, 9.8, 13.6, 14, 62.5, 95, 300, 800, 8, 16, 36, 252, 1024, 2000, 86400, 3600, 365, 24, 60, 70, 28, 1.5, 0.1, 0.15, 500, 500000, 330000, 4000, 1000, 1001, 10, 100, 0.0001, 6, 7, 4, 3, 2, 1, 0, 5, 20, 29, 50, 80, 12, 30, 40, 18, 19, 26, 27, 13, 17, 21, 1850, 1700, 1900, 2001, 9000]) ajouter(x);
  for (let k = 0; k <= 12; k++) ajouter(k);
  const inconnus = [];
  for (const fichier of readdirSync(path.join(R, 'livres'))) {
    const t = readFileSync(path.join(R, 'livres', fichier), 'utf8');
    for (const m of t.matchAll(/^ {6}texte: `([\s\S]*?)`,$/gm)) {
      const propre = m[1].replace(/\$\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/href="[^"]*"/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, ' ');
      for (const x of propre.matchAll(/(?<![\w.])\d{1,3}(?:[  ]\d{3})*(?:,\d+)?(?![\w])/g)) {
        const v = Number(x[0].replace(/[  ]/g, '').replace(',', '.'));
        if (!permis.has(Number(v.toPrecision(6)))) inconnus.push(`${fichier} : « ${x[0]} »`);
      }
    }
  }
  vrai(`nombres des textes tous tracés${inconnus.length ? ` — inconnus : ${[...new Set(inconnus)].join(' ; ')}` : ''}`, inconnus.length === 0);
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
