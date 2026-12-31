// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les faits sourcés, les photos, les calculs et les nombres écrits dans les livres des planches
// « Faire bouger » et « À fabriquer » (rayon Les robots).
// usage : node tests/robots-moteurs-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PL = path.join(RACINE, 'rayons/robots/moteurs');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, V, REVISIONS } = await imp('rayons/robots/moteurs/faits.js');
const C = await imp('rayons/robots/moteurs/calculs.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { n++; if (Math.abs(a - b) > e) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits : citation dans le fichier brut, valeur dans la citation, bonne révision ----------
const brut = (f) => readFileSync(path.join(PL, 'donnees/brut', f), 'utf8');
const MOTS = { 4: 'four', 9: 'nine' };
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const c = f.cite.replace(/(\d),(\d{3})/g, '$1$2');
  const nombres = (c.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x) || (MOTS[x] && new RegExp(`\\b${MOTS[x]}\\b`).test(c)));
}
for (const f of readdirSync(path.join(PL, 'donnees/brut'))) {
  vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(brut(f)) && /oldid=\d+/.test(brut(f).split('\n')[1]) && /Licence : CC BY-SA/.test(brut(f)));
  vrai(`brut ${f} : dans SOURCES.md`, readFileSync(path.join(PL, 'donnees/SOURCES.md'), 'utf8').includes(f));
}

// ---------- 2. Les photos : Commons, ≤ 640 px, créditées, utilisées ----------
const CREDITS = (await imp('rayons/robots/moteurs/images/credits.js')).default;
const md = readFileSync(path.join(PL, 'images/CREDITS.md'), 'utf8');
const livres = readdirSync(path.join(RACINE, 'rayons/robots/livres')).filter((f) => /^(electroaimant|piezo-cristal|piezo-inverse|piezo-moteurs|moteur|vitesse-sens|actionneurs|engrenages|securite|fabriquer-led|fabriquer-electroaimant|moteur-simple|aller-plus-loin)\.js$/.test(f));
const sourcesLivres = livres.map((f) => readFileSync(path.join(RACINE, 'rayons/robots/livres', f), 'utf8')).join('\n');
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`image ${id} : fichier présent`, existsSync(path.join(PL, 'images', c.fichier)));
  vrai(`image ${id} : page Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page));
  vrai(`image ${id} : licence et auteur`, c.licence && c.auteur);
  vrai(`image ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const b = readFileSync(path.join(PL, 'images', c.fichier));
  let i = 2, l = 0, h = 0;
  while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); l = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  vrai(`image ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}
for (const m of sourcesLivres.matchAll(/figure\('([a-z0-9-]+)'/g)) vrai(`photo ${m[1]} utilisée par un livre : elle a un crédit`, m[1] in CREDITS);
for (const m of sourcesLivres.matchAll(/src\('([A-Za-z0-9]+)'/g)) vrai(`lien source ${m[1]} : le fait existe`, m[1] in F);
for (const m of sourcesLivres.matchAll(/F\.([A-Za-z0-9]+)\./g)) vrai(`F.${m[1]} : le fait existe`, m[1] in F);

// ---------- 3. L'électroaimant ----------
egal('Sturgeon : 4 kg ÷ 200 g = 20 fois son poids', F.sturgeonPoids.v[1] * 1000 / F.sturgeonPoids.v[0], 20);
egal('modèle : 20 tours, 1 pile, clou → 1 trombone', C.trombones(20, 1, true), 1);
egal('modèle : 100 tours, 1 pile, clou → 5 trombones', C.trombones(100, 1, true), 5);
egal('modèle : 100 tours, 2 piles, clou → 10 trombones (deux fois plus de courant, deux fois plus)', C.trombones(100, 2, true), 10);
egal('modèle : 100 tours, 1 pile, sans clou → 0 (bien moins)', C.trombones(100, 1, false), 0);
vrai('modèle : le clou fait plus que sans clou', C.trombones(100, 1, true) > C.trombones(100, 1, false));
egal('modèle : plafond à 150 tours, 2 piles', C.trombones(150, 2, true), C.MODELE_TROMBONES.saturation);
egal('modèle : plafond aussi à 200 tours, 2 piles', C.trombones(200, 2, true), C.MODELE_TROMBONES.saturation);
vrai('modèle : la courbe monte puis reste plate', [0, 50, 100].every((t, k, a) => k === 0 || C.trombones(t, 2) > C.trombones(a[k - 1], 2)) && C.trombones(180, 2) === C.trombones(200, 2));

// ---------- 4. Le moteur (rotor jouet) ----------
vrai('rotor sans collecteur : moins d\'un tour en 10 s', Math.abs(C.toursApres(10, false)) < 1);
vrai('rotor avec collecteur : tourne sans fin (plus de 10 tours en 10 s)', C.toursApres(10, true) > 10);
vrai('collecteur : la force pousse toujours dans le même sens', Array.from({ length: 360 }, (_, d) => d * Math.PI / 180).every((a) => C.couple(a, C.courantBobine(a, true)) >= -1e-12));

// ---------- 5. Vitesse et sens ----------
for (const r of [0, 0.25, 0.5, 0.75, 1]) egal(`MLI : moyenne du vrai signal à ${r * 100} % = ${6 * r} V`, C.moyenne(C.signalMLI(6, r)), C.tensionMoyenne(6, r));
const T = C.tableVerite();
egal('pont en H : 16 lignes', T.length, 16);
egal('pont en H : une seule ligne « avant » (S1 + S4)', T.filter((l) => l.resultat === 'avant').length, 1);
vrai('pont en H : « avant » = S1 et S4 fermés', T.find((l) => l.resultat === 'avant').S1 && T.find((l) => l.resultat === 'avant').S4);
egal('pont en H : une seule ligne « arrière » (S2 + S3)', T.filter((l) => l.resultat === 'arriere').length, 1);
egal('pont en H : 7 lignes en court-circuit (S1+S2 ou S3+S4)', T.filter((l) => l.resultat === 'court-circuit').length, 7);
egal('pont en H : 2 lignes « frein »', T.filter((l) => l.resultat === 'frein').length, 2);

// ---------- 6. Actionneurs ----------
egal('servo : 1,5 ms → 45° pour un servo de 90°', C.angleServo(1.5), 45);
egal('servo : 1,0 ms → 0°', C.angleServo(V.servoMin), 0);
egal('servo : 2,0 ms → 90°', C.angleServo(V.servoMax), 90);
egal('servo : 50 Hz = une impulsion toutes les 20 ms', 1000 / F.servo50.v, F.servo20.v);
egal('pas à pas : 360 ÷ 200 = 1,8°', C.anglePas(), 1.8);
egal('pas à pas : 90° = 50 pas', C.pasPour(90), 50);

// ---------- 7. Engrenages ----------
egal('paire 12 → 36 : 3 fois plus lent', C.paire(12, 36).vitesse, 1 / 3);
egal('paire 12 → 36 : 3 fois plus fort', C.paire(12, 36).force, 3);
vrai('train à 3 roues : même sens', C.train([12, 20, 36]).memeSens);
egal('train à 3 roues : la roue du milieu ne change pas la vitesse', C.train([12, 20, 36]).vitesse, 1 / 3);
egal('réducteur 8→40 puis 8→40 : 25 fois plus lent', C.etages([[8, 40], [8, 40]]).vitesse, 1 / 25);

// ---------- 8. LED ----------
egal('LED rouge 2 V, 2 piles (3 V), 10 mA : 100 Ω', C.resistanceLED(2 * V.pile, 2, 10), 100);
vrai('LED : une pile de 1,5 V n\'allume pas une LED rouge (seuil au moins 1,63 V)', C.courantLED(V.pile, V.ledRougeMin, 100) === 0);

// ---------- 9. Les livres : nombres écrits ----------
const textes = {};
for (const f of livres) textes[f] = readFileSync(path.join(RACINE, 'rayons/robots/livres', f), 'utf8');
if (textes['electroaimant.js']) {
  const t = textes['electroaimant.js'];
  vrai('électroaimant : « environ 18 tours » vient du fait', t.includes('${F.sturgeonTours.v} tours'));
  vrai('électroaimant : pas d\'année écrite en dur hors faits', !/\b18[2-3]\d\b/.test(t.replace(/\/\/.*$/gm, '')));
}

if (textes['vitesse-sens.js']) {
  const VS = await imp('rayons/robots/livres/vitesse-sens.js');
  egal('vitesse-sens : batterie de 4 piles = 6 V', 4 * V.pile, 6);
  for (const d of [3, 1.5, 4.5]) vrai(`défi MLI ${d} V : la réponse est un cran du curseur (pas de 5 %)`, Math.abs(((d / 6) * 100) % 5) < 1e-9);
  egal('table de vérité : 2 × 2 × 2 × 2 = 16', 2 ** 4, C.tableVerite().length);
  vrai('vitesse-sens : le livre se charge', VS.default.pages.length >= 8);
}
if (textes['engrenages.js']) {
  const EN = (await imp('rayons/robots/livres/engrenages.js')).default;
  vrai('engrenages : 7 pages', EN.pages.length === 7);
  for (const v of [1 / 3, 2, 1 / 5, 3 / 2, 1 / 6]) vrai(`défi engrenages ${v} : au moins une solution avec les roues de la boîte`, C.solutionsDefi(v).length > 0);
  egal('réducteur : 6000 tpm ÷ 25 = 240 tpm', C.toursSortie(6000, C.etages([[8, 40], [8, 40]]).vitesse), 240);
  egal('6000 tours par minute = 100 tours par seconde', 6000 / 60, 100);
  egal('12 dents qui mènent 24 : la grande fait un demi-tour', C.paire(12, 24).vitesse, 0.5);
  egal('le modèle du moteur à 3 V donne 6000 tpm (même moteur que « Plus vite, moins vite »)', C.vitesseMoteur(3), 6000);
}
if (textes['actionneurs.js']) {
  for (const a of [45, 90, 0, 27]) { const imp = C.impulsionPour(a); vrai(`défi servo ${a}° : l'impulsion ${imp} ms est un cran du curseur (0,1 ms)`, Math.abs(imp * 10 - Math.round(imp * 10)) < 1e-9 && imp >= 1 && imp <= 2); }
  for (const a of [90, 180, 9, 45]) vrai(`défi pas à pas ${a}° : un nombre entier de pas`, Math.abs(a / C.anglePas() - Math.round(a / C.anglePas())) < 1e-9);
  egal('servo : rapport d\'allumage au milieu = 1,5 ÷ 20', C.rapportServo(1.5), 0.075);
}
if (textes['fabriquer-led.js']) {
  const { COULEURS } = await imp('rayons/robots/livres/fabriquer-led.js');
  for (const [c, x] of Object.entries(COULEURS)) vrai(`LED ${c} : tension du modèle ${x.tension} V dans la fourchette sourcée [${x.min}, ${x.max}]`, x.tension >= x.min && x.tension <= x.max);
  egal('défi LED 1 : 2 piles, rouge, 10 mA → 100 Ω', C.resistanceBoite(3, COULEURS.rouge.tension, 10), 100);
  egal('défi LED 2 : 3 piles, bleue, 10 mA → 150 Ω', C.resistanceBoite(4.5, COULEURS.bleue.tension, 10), 150);
  egal('défi LED 3 : 3 piles, rouge, 10 mA → 270 Ω (250 n\'existe pas dans la boîte)', C.resistanceBoite(4.5, COULEURS.rouge.tension, 10), 270);
  egal('LED : 2 piles, 220 Ω → 4,5 mA', C.courantLED(3, 2, 220), 1000 / 220);
  vrai('LED : 1 pile n\'allume pas la LED rouge du modèle', C.courantLED(V.pile, COULEURS.rouge.tension, 100) === 0);
  vrai('LED : 2 piles et 47 Ω, c\'est trop (plus de 20 mA)', C.courantLED(3, 2, 47) > V.ledCourantMax);
}
// ---------- 10. La piézoélectricité (modèles jouets de moteurs/piezo.js) ----------
{
  const P = await imp('rayons/robots/moteurs/piezo.js');
  const m0 = P.maille(0);
  egal('maille au repos : centre des + = centre des − (en x)', m0.plus.x, m0.moins.x, 1e-9);
  egal('maille au repos : centre des + = centre des − (en y)', m0.plus.y, m0.moins.y, 1e-9);
  egal('maille au repos : tension nulle', P.tensionMaille(0), 0);
  vrai('écraser : le centre des + descend sous celui des −', P.maille(0.6).plus.y > P.maille(0.6).moins.y);
  vrai('écraser donne une tension, tirer donne la tension opposée', P.tensionMaille(0.6) > 0 && P.tensionMaille(-0.6) === -P.tensionMaille(0.6));
  egal('Becquerel : 2 dictionnaires → 3 crans', P.tensionPoids(2), 3);
  egal('Becquerel : 6 dictionnaires → 9 crans (3 fois plus)', P.tensionPoids(6), 3 * P.tensionPoids(2));
  egal('montre : 32768 → 1 en 15 bascules', P.diviseurs(F.quartz32768.v).length - 1, 15);
  egal('montre : 2 puissance 15 = 32768', 2 ** 15, F.quartz32768.v);
  egal('montre : au plus 15 s par 30 jours → 182,5 s par an', F.quartzDerive.v[0] * 365 / F.quartzDerive.v[1], 182.5);
  egal('chenille : le cycle de la source fait avancer d\'1 pas', P.chenille(P.CYCLE_AVANT).avance, 1);
  egal('chenille : 5 cycles = 5 pas', P.chenille(P.CYCLE_AVANT, 5).avance, 5);
  vrai('chenille : le cycle ne coince jamais (ni bloqué ni flottant)', P.chenille(P.CYCLE_AVANT, 5).etapes.every((e) => e.quoi !== 'bloque' && e.quoi !== 'flotte'));
  egal('chenille : rôles des pinces échangés → elle recule de 5 pas', P.chenille(['serrerB', 'lacherA', 'allonger', 'serrerA', 'lacherB', 'raccourcir'], 5).avance, -5);
  vrai('chenille : deux pinces serrées → le pousseur est bloqué', P.pasChenille({ ...P.ETAT_CHENILLE(), B: true }, 'allonger').quoi === 'bloque');
  egal('glissement : lent puis vite, 5 fois → 5 pas', P.glissement(Array.from({ length: 5 }, () => ['lent+', 'vite-']).flat()).chariot, 5);
  egal('glissement : lent puis lent, 5 fois → 0 pas', P.glissement(Array.from({ length: 5 }, () => ['lent+', 'lent-']).flat()).chariot, 0);
  egal('glissement : vite puis lent, 5 fois → recule de 5 pas', P.glissement(Array.from({ length: 5 }, () => ['vite+', 'lent-']).flat()).chariot, -5);
  vrai('ultrasons : 40 kHz est au-dessus de 32768 Hz (déjà inaudible)', F.ultrasonsKHz.v[0] * 1000 > F.quartz32768.v);
}

// aucune année ni nombre de l'histoire écrit en dur dans un livre : ils viennent des faits (commentaires exclus)
for (const [f, t] of Object.entries(textes)) {
  const sansCommentaires = t.replace(/^\s*\/\/.*$/gm, '');
  for (const m of sansCommentaires.matchAll(/(?:\ben |\bvers |\bdepuis |\bdès |\(|\bl'an )(1[6-9]\d\d|20[0-2]\d)\b/g)) vrai(`${f} : l'année ${m[1]} est écrite en dur (elle doit venir de faits.js)`, false);
}
console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? erreurs.length + ' erreur(s)' : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
