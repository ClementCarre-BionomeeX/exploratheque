// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le livre « Vrai ou utile ? » (rayon Faire de la science) : les faits sourcés (citation mot pour mot dans le
// fichier brut, bonne révision), la physique (relativité, GPS, horizon, Terre aplatie) recalculée et comparée aux
// sources, le jeu de tri, et chaque nombre écrit dans les textes.
// usage : node tests/science-vrai-utile-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIER = path.join(RACINE, 'rayons/science/utile');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, V, REVISIONS } = await imp('rayons/science/utile/faits.js');
const FM = (await imp('rayons/science/modeles/faits.js')).F;
const C = await imp('rayons/science/utile/calculs.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const proche = (nom, x, cible, ecartRelatif) => { n++; if (!(Math.abs(x - cible) <= ecartRelatif * Math.abs(cible))) erreurs.push(`${nom} : obtenu ${x}, attendu ${cible} à ${ecartRelatif * 100} % près`); };
const egal = (nom, a, b) => { n++; if (a !== b) erreurs.push(`${nom} : obtenu « ${a} », attendu « ${b} »`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits : citation mot pour mot dans le fichier brut, valeur dans la citation, bonne révision ----------
const brut = (f) => readFileSync(path.join(DOSSIER, 'donnees/brut', f), 'utf8');
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const nombres = (f.cite.replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x));
}
const fichiers = readdirSync(path.join(DOSSIER, 'donnees/brut'));
for (const f of fichiers) {
  vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(brut(f)) && /oldid=\d+/.test(brut(f).split('\n')[1]) && /Licence : CC BY-SA/.test(brut(f)));
  vrai(`brut ${f} : utilisé par un fait`, Object.values(F).some((x) => x.src === f));
  vrai(`brut ${f} : listé dans SOURCES.md`, readFileSync(path.join(DOSSIER, 'donnees/SOURCES.md'), 'utf8').includes(f));
}
vrai('credits.html liste SOURCES.md du livre', readFileSync(path.join(RACINE, 'credits.html'), 'utf8').includes('rayons/science/utile/donnees/SOURCES.md'));

// ---------- 2. La relativité : formules ----------
for (const b of [0.1, 0.5, 0.9, 0.99]) proche(`retard à β = ${b} : 1 − √(1 − β²)`, C.retard(b), 1 - Math.sqrt(1 - b * b), 1e-12);
for (const b of [1e-9, 1e-7, 1e-5]) proche(`petite vitesse β = ${b} : retard ≈ β² ÷ 2`, C.retard(b), (b * b) / 2, 1e-6);
proche('γ à 60 % de la lumière = 1,25', C.gamma(0.6), 1.25, 1e-12);
proche('β retrouvé depuis γ', C.betaDeGamma(C.gamma(0.8)), 0.8, 1e-12);
egal('vitesse de la lumière exacte', V.c, 299792458);
proche('lumière : environ 300 000 km par seconde', V.c / 1000, 300000, 0.001);
proche('lumière : « sept fois et demie le tour de la Terre » en 1 s', V.c / 1000 / FM.terre.v, 7.5, 0.01);
proche('lumière : environ 1,1 milliard de km/h (la source dit « approximately 1 billion »)', C.versKmh(V.c), 1.079e9, 0.001);
// LHC : la source donne γ ≈ 6 930 et β ≈ 0,999999990 (arrondi) ; on part de γ, et β redonne bien 0,99999999
const lhc = C.VITESSES.find((v) => v.id === 'lhc');
proche('protons : β calculé depuis γ = 6 930 ≈ 0,999999990', lhc.beta, F.lhc.v[1], 1e-9);
egal('protons : retard affiché 99,98 %', C.pourcentLisible(C.retard(lhc.beta) * 100), '99,98 %');
// défi des 10 %
const beta10 = Math.sqrt(1 - 0.9 ** 2);
proche('défi : Newton se trompe de 10 % à β = √(1 − 0,9²)', C.retard(beta10), 0.1, 1e-12);
vrai('défi : « presque la moitié de la vitesse de la lumière » (entre 40 et 50 %)', beta10 > 0.4 && beta10 < 0.5);
{ const r = C.retard(C.betaDuCurseur(812)) * 100; vrai(`défi : le curseur à 812 donne entre 9 et 11 % (${r})`, r >= 9 && r <= 11); }
let curseurOk = true; for (let p = 0; p <= 1000; p += 25) if (Math.abs(C.curseurDeBeta(C.betaDuCurseur(p)) - p) > 1e-6) curseurOk = false;
vrai('le curseur des vitesses va et revient (aller-retour exact)', curseurOk);
let monte = true; for (let p = 1; p <= 1000; p++) if (!(C.betaDuCurseur(p) > C.betaDuCurseur(p - 1))) monte = false;
vrai('le curseur des vitesses monte toujours', monte);
vrai('les vitesses de la règle sont rangées de la plus lente à la plus rapide', C.VITESSES.every((v, i) => i === 0 || v.beta > C.VITESSES[i - 1].beta));
vrai('toutes nos machines (sauf les protons) sont sous 0,1 % de la vitesse de la lumière', C.VITESSES.filter((v) => v.id !== 'lhc').every((v) => v.beta < 0.001));

// ---------- 3. Le GPS : notre calcul retrouve les valeurs de la source ----------
proche('GPS : vitesse sur l\'orbite √(GM ÷ r) ≈ 3,87 km/s (la source arrondit à 4 km/s)', C.vitesseOrbite(), 3871, 0.002);
proche('GPS : effet de la vitesse ≈ 7,2 µs par jour (source)', C.gpsEffetVitesse(), F.gpsVitesse.v, 0.01);
proche('GPS : effet de la hauteur ≈ 45,8 µs par jour (source)', C.gpsEffetHauteur(), F.gpsHauteur.v, 0.01);
proche('GPS : en tout ≈ 38,6 µs par jour (source)', C.gpsTotal(), F.gpsTotal.v, 0.01);
proche('GPS : 45,8 − 7,2 = 38,6 (les trois valeurs de la source sont cohérentes)', F.gpsHauteur.v - F.gpsVitesse.v, F.gpsTotal.v, 1e-9);
vrai('GPS : « 38 microsecondes » (autre page) = 38,6 arrondi vers le bas', Math.floor(F.gpsTotal.v) === F.gps38.v);
proche('GPS : 38,6 µs × c ≈ 11,4 km d\'erreur par jour (source : « roughly »)', C.erreurKm(F.gpsTotal.v * 1e-6), F.gpsKm.v, 0.03);
egal('GPS : une semaine sans correction ≈ 80 km', Math.round(7 * F.gpsKm.v), 80);
egal('GPS : vitesse du satellite affichée', C.vitesseLisible(C.versKmh(C.vitesseOrbite())), '14 000 km/h');
egal('GPS : notre calcul affiché (− 7,2 / + 45,7 / + 38,5)', [C.gpsEffetVitesse(), C.gpsEffetHauteur(), C.gpsTotal()].map((x) => x.toFixed(1)).join(' '), '7.2 45.7 38.5');

// ---------- 4. Les trois Terres ----------
proche('WGS 84 : b = a × (1 − f)', V.a * (1 - 1 / F.wgs84a.v[2]), V.b, 1e-9);
proche('les deux rayons diffèrent de 21 km (source)', (V.a - V.b) / 1000, F.rayons21.v, 0.02);
egal('la boule se trompe de 14 km aux pôles', Math.round(C.erreurBoulePoles()), 14);
egal('la boule se trompe de 7 km à l\'équateur', Math.round(C.erreurBouleEquateur()), 7);
proche('horizon : yeux à 10 m → 11,3 km (source : « about 11.3 kilometres »)', C.horizonKm(10), 11.3, 0.005);
proche('horizon : formule de la source d ≈ 3,57 √h', C.horizonKm(10), 3.57 * Math.sqrt(10), 0.002);
vrai('bateau à 20 km, yeux à 10 m : « presque exactement six mètres » cachés', Math.abs(C.cache(20, 10) - 6) < 0.1);
egal('bateau à 15 km depuis la plage : 8,6 m cachés', C.cache(15, 1.6).toFixed(1), '8.6');
const mm20 = C.bosse(20) * 1000;
vrai(`jardin de 20 m : « quelques centièmes de millimètre » (${mm20} mm)`, mm20 > 0.02 && mm20 < 0.05);
vrai('ville de 10 km : la Terre plate se trompe de plus d\'un centimètre', C.bosse(10000) > 0.01);
vrai('jardin : la Terre plate cesse de suffire entre 300 m et 400 m (1 cm)', C.bosse(300) < 0.01 && C.bosse(400) > 0.01);

// ---------- 5. Les nombres « pour enfant » ----------
const voiture = C.VITESSES.find((v) => v.id === 'voiture');
egal('voiture : écart 0,000 000 000 000 73 %', C.pourcentLisible(C.retard(voiture.beta) * 100), '0,000 000 000 000 73 %');
egal('voiture : 0,63 milliardième de seconde par jour', C.dureeLisible(C.retardParJour(voiture.beta)), '0,63 milliardième de seconde');
egal('voiture : 4,4 millions d\'années pour 1 seconde', C.anneesLisibles(C.anneesPourUneSeconde(voiture.beta)), '4,4 millions d\'années');
egal('sonde Parker : 0,064 % de la vitesse de la lumière', C.pourcentLisible(C.VITESSES.find((v) => v.id === 'parker').beta * 100), '0,064 %');
egal('écriture : 5,0 s\'écrit 5', C.deuxChiffres(5), '5');
egal('écriture : 13 936 → 14 000', C.deuxChiffres(13936), '14 000');
egal('écriture : jamais « 100 % » quand ce n\'est pas 100 %', C.pourcentLisible(99.9999), '99,99 %');

// ---------- 6. Le jeu de tri ----------
const MAX = C.TACHES.length * C.POINTS.bon;
egal('tri : 11 tâches, 22 points', MAX, 22);
vrai('tri : chaque bonne réponse est un modèle de sa famille', C.TACHES.every((t) => C.FAMILLES[t.f].some((m) => m.id === t.bon)));
vrai('tri : chaque famille a au moins une tâche par modèle', Object.entries(C.FAMILLES).every(([f, ms]) => ms.every((m) => C.TACHES.some((t) => t.f === f && t.bon === m.id))));
const score = (choisir) => C.TACHES.reduce((s, t) => s + C.POINTS[C.juger(t, choisir(t))], 0);
egal('tri : tout juste = 22', score((t) => t.bon), 22);
vrai('tri : toujours le plus compliqué ne réussit pas (< 18)', score((t) => C.FAMILLES[t.f].at(-1).id) < MAX - 4);
vrai('tri : toujours le plus simple ne réussit pas (< 18)', score((t) => C.FAMILLES[t.f][0].id) < MAX - 4);
egal('tri : trop compliqué = 1 point', C.POINTS[C.juger(C.TACHES[0], 'aplatie')], 1);
egal('tri : trop simple = 0 point', C.POINTS[C.juger(C.TACHES[2], 'boule')], 0);

// ---------- 7. Chaque nombre écrit dans les textes ----------
const L = await imp('rayons/science/livres/vrai-ou-utile.js');
const def = L.default;
let texte = def.titre + ' ' + def.sousTitre;
for (const p of def.pages) texte += ' ' + p.titre + ' ' + (typeof p.texte === 'function' ? p.texte({ lire: (k, d) => d }, {}) : p.texte);
for (const t of C.TACHES) texte += ' ' + t.t + ' ' + t.pourquoi;
const lisible = texte.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/livre\.html\?\S+/g, ' ').replace(/data-def="[^"]*"/g, ' ');
// les valeurs permises : celles des faits (et leurs arrondis) et des calculs, ou expliquées ici
const permis = new Set();
const ajouter = (x) => { if (typeof x === 'number') for (const y of [x, Math.round(x), Math.round(x * 10) / 10, Math.floor(x)]) permis.add(y); };
for (const f of [...Object.values(F), FM.daltonAn, FM.bohr1913, FM.schrodinger, FM.terre]) (f.v === null ? [] : [].concat(f.v)).forEach(ajouter);
const EXPLIQUES = {
  14: 'la boule se trompe de 14 km (calculé, section 4)', 20: 'jardin de 20 m (réglage) / bateau à 20 km (fait horizonBateau)', 2: '2 hydrogènes', 1: '1 oxygène, 1 point, 1 seconde', 0: '0 point',
  4: 'quatre étapes, 4 millions d\'années (calculé, section 5)', 3: '', 10: 'défi des 10 % / ville de 10 km (réglage)', 9: '9 %', 11: '11 % et 11 km (fait gpsKm arrondi)', 22: '', 18: '',
  '0,064': 'sonde Parker (calculé, section 5)', 6: '6 m (fait horizonSix)', 1900: '', 300000: 'lumière (section 2)', 38: 'fait gps38', 130: 'voiture (exemple de tous les jours)',
};
const nombres = lisible.match(/\d[\d   ]*(?:,\d+)?/g) || [];
for (const brutN of nombres) {
  const t = brutN.trim().replace(/[   ]/g, '');
  if (!t) continue;
  const x = Number(t.replace(',', '.'));
  vrai(`texte : le nombre « ${t} » vient d'un fait, d'un calcul ou d'un réglage expliqué`, permis.has(x) || t in EXPLIQUES);
}
// la définition de « relativité » donne aussi un nombre (1905) : fait einstein
vrai('définition de la relativité : 1905 (fait einstein)', F.einstein.v === 1905);
// aucun exemple morbide ou anxiogène (règle de Clément)
vrai('pas d\'exemple morbide ou anxiogène', !/maladie|malade|mort|accident|noyad|cancer|virus|blessé|arme|missile|guerre|bombe/i.test(lisible));
// rien n'est chargé depuis Internet par le livre (les liens « source » s'ouvrent seulement si on les touche)
const code = readFileSync(path.join(RACINE, 'rayons/science/livres/vrai-ou-utile.js'), 'utf8') + readFileSync(path.join(DOSSIER, 'calculs.js'), 'utf8');
vrai('aucun fetch / import vers Internet', !/fetch\(|import\(['"]https?:/.test(code));

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
