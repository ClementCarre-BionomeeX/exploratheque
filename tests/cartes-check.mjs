// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie tous les nombres annoncés dans les livres du rayon « cartes ».
// usage : node tests/cartes-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { PAQUET, CONDITIONS as C, compter, factorielle, chanceAnniversaire, tirer, ecartEnMots } from '../rayons/cartes/jeu.js';
import { simplifier, pourcent, hasardGraine } from '../commun/outils.js';

let n = 0; const erreurs = [];
function egal(nom, obtenu, attendu) {
  n++;
  const ok = typeof attendu === 'number' && typeof obtenu === 'number' ? Math.abs(obtenu - attendu) < 1e-12 : String(obtenu) === String(attendu);
  if (!ok) erreurs.push(`${nom} : obtenu ${obtenu}, attendu ${attendu}`);
}
function vrai(nom, cond) { n++; if (!cond) erreurs.push(`${nom} : faux`); }
const frac = (a, b) => { const s = simplifier(a, b); return `${s.n}/${s.d}`; };
const nb = (t) => compter(t);
const et = (...ts) => (c) => ts.every((t) => t(c));
const ou = (...ts) => (c) => ts.some((t) => t(c));
const pc = (p, d = 1) => pourcent(p, d).replace(/\s/g, ' ');

// ---------- Le paquet ----------
egal('52 cartes', PAQUET.length, 52);
egal('ids uniques', new Set(PAQUET.map((c) => c.id)).size, 52);
egal('13 par famille', nb(C.coeur.test), 13);
egal('12 figures', nb(C.figure.test), 12);
egal('4 rois', nb(C.roi.test), 4);
egal('nom de carte', PAQUET.find((c) => c.id === 'D♥').nom, 'la dame de cœur');
egal('nom de l\'as', PAQUET.find((c) => c.id === 'A♠').nom, 'l\'as de pique');

// ---------- Livre 1 : compter ----------
egal('cœur 13/52', frac(13, 52), '1/4');
egal('cœur 25 %', pc(13 / 52), '25 %');
egal('roi 1/13', frac(4, 52), '1/13');
egal('rouge 1/2', frac(nb(C.rouge.test), 52), '1/2');
egal('figure 3/13', frac(12, 52), '3/13');
egal('figure ≈ 23,1 %', pc(12 / 52), '23,1 %');
egal('figure ≈ 23,08 %', pc(12 / 52, 2), '23,08 %');
egal('défi noire < 5', nb((c) => !c.rouge && c.v < 5), 8);
egal('défi noire < 5 simplifié', frac(8, 52), '2/13');
for (const [a, b] of [[1, 4], [1, 2], [1, 13], [3, 4], [1, 26], [5, 13]]) vrai(`cible ${a}/${b} atteignable avec 52 cartes`, (52 * a) % b === 0);
egal('3/4 → 39 cartes', 52 * 3 / 4, 39);

// ---------- Livre 2 : et, ou, sauf ----------
egal('cœur ET figure', nb(et(C.coeur.test, C.figure.test)), 3);
egal('cœur ET figure 5,8 %', pc(3 / 52), '5,8 %');
egal('cœur OU figure', nb(ou(C.coeur.test, C.figure.test)), 22);
egal('13 + 12 − 3', 13 + 12 - 3, 22);
egal('22/52 = 11/26', frac(22, 52), '11/26');
egal('22/52 ≈ 42,3 %', pc(22 / 52), '42,3 %');
egal('22/52 ≈ 42,31 %', pc(22 / 52, 2), '42,31 %');
egal('25/52 ≈ 48,1 %', pc(25 / 52), '48,1 %');
egal('25/52 ≈ 48,08 %', pc(25 / 52, 2), '48,08 %');
egal('figures rouges', nb(et(C.rouge.test, C.figure.test)), 6);
egal('rouge OU figure', nb(ou(C.rouge.test, C.figure.test)), 32);
egal('32/52 = 8/13', frac(32, 52), '8/13');
egal('32/52 ≈ 61,5 %', pc(32 / 52), '61,5 %');
egal('cœur OU pique', nb(ou(C.coeur.test, C.pique.test)), 26);
egal('cœur ET pique', nb(et(C.coeur.test, C.pique.test)), 0);
egal('roi OU dame', nb(ou(C.roi.test, C.dame.test)), 8);
egal('pas cœur', nb((c) => !C.coeur.test(c)), 39);
egal('39/52 = 3/4', frac(39, 52), '3/4');
egal('pas as', nb((c) => !c.as), 48);
egal('48/52 = 12/13', frac(48, 52), '12/13');
egal('quiz as OU pique', nb(ou(C.as.test, C.pique.test)), 16);
egal('quiz rouge ET roi', nb(et(C.rouge.test, C.roi.test)), 2);
egal('quiz noire OU figure', nb(ou(C.noire.test, C.figure.test)), 32);
egal('quiz figures noires', nb(et(C.noire.test, C.figure.test)), 6);
egal('quiz SAUF figure', nb((c) => !c.figure), 40);
egal('quiz cœur OU rouge', nb(ou(C.coeur.test, C.rouge.test)), 26);

// ---------- Livre 3 : je sais déjà ----------
const sachant = (t, cond) => { const reste = PAQUET.filter(cond); return frac(compter(t, reste), reste.length); };
egal('roi sachant figure', sachant(C.roi.test, C.figure.test), '1/3');
egal('cœur sachant figure', sachant(C.coeur.test, C.figure.test), '1/4');
egal('cœur sachant rouge', sachant(C.coeur.test, C.rouge.test), '1/2');
egal('roi sachant cœur', sachant(C.roi.test, C.coeur.test), '1/13');
egal('pique sachant cœur', sachant(C.pique.test, C.coeur.test), '0/1');
egal('rouge sachant cœur', sachant(C.rouge.test, C.coeur.test), '1/1');
egal('as sachant noire', sachant(C.as.test, C.noire.test), '1/13');
egal('dame sachant rouge et figure', sachant(C.dame.test, et(C.rouge.test, C.figure.test)), '1/3');
egal('as sachant figure', sachant(C.as.test, C.figure.test), '0/1');
egal('tirages jetés : 40 sur 52 = 10/13', frac(52 - 12, 52), '10/13');
egal('roi sachant figure ≈ 33,33 %', pc(1 / 3, 2), '33,33 %');

// ---------- Livre 4 : deux cartes ----------
egal('2 as sans remise', frac(4 * 3, 52 * 51), '1/221');
egal('52 × 51', 52 * 51, 2652);
egal('1/221 ≈ 0,45 %', pc(1 / 221, 2), '0,45 %');
egal('2 as avec remise', frac(4 * 4, 52 * 52), '1/169');
egal('52 × 52', 52 * 52, 2704);
egal('1/169 ≈ 0,59 %', pc(1 / 169, 2), '0,59 %');
egal('2e as après un as', frac(3, 51), '1/17');
egal('3/51 ≈ 5,9 %', pc(3 / 51), '5,9 %');
egal('feuilles : 4×48', 4 * 48, 192);
egal('feuilles : 48×47', 48 * 47, 2256);
egal('somme des feuilles', 12 + 192 + 192 + 2256, 2652);
egal('exactement un as', frac(384, 2652), '32/221');
egal('exactement un as ≈ 14,5 %', pc(384 / 2652), '14,5 %');
egal('deux cœurs sans remise', frac(13 * 12, 2652), '1/17');
egal('13 × 12', 13 * 12, 156);
egal('deux rouges sans remise', frac(26 * 25, 2652), '25/102');
egal('deux rouges ≈ 24,5 %', pc(650 / 2652), '24,5 %');
vrai('deux rouges < 25 %', 650 / 2652 < 0.25);
egal('192/2652 simplifié (affiché dans l\'arbre)', frac(192, 2652), '16/221');
egal('2256/2652 simplifié', frac(2256, 2652), '188/221');
// énumération complète des tirages ordonnés
{
  let deuxAs = 0, total = 0;
  for (let i = 0; i < 52; i++) for (let j = 0; j < 52; j++) if (i !== j) { total++; if (PAQUET[i].as && PAQUET[j].as) deuxAs++; }
  egal('énumération : paires ordonnées', total, 2652);
  egal('énumération : paires d\'as', deuxAs, 12);
}

// ---------- Livre 5 : combien de façons ----------
const F = (k) => factorielle(k);
egal('3 !', F(3), 6n); egal('4 !', F(4), 24n); egal('5 !', F(5), 120n); egal('6 !', F(6), 720n);
egal('6 × 120', 6 * 120, 720);
egal('10 !', F(10), 3628800n);
egal('13 !', F(13), 6227020800n);
egal('14 !', F(14), 87178291200n);
egal('52 !', F(52), 80658175170943878571660636856403766975289505440883277824000000000000n);
egal('52 ! a 68 chiffres', F(52).toString().length, 68);
egal('52 ! commence par 8', F(52).toString()[0], '8');
const premierAuDessus = (v) => { let k = 1; while (F(k) <= v) k++; return k; };
egal('dépasse 29 220 jours dès', premierAuDessus(29220n), 8);
egal('80 ans ≈ 29 220 jours', Math.round(80 * 365.25), 29220);
egal('dépasse 8 milliards dès', premierAuDessus(8000000000n), 14);
egal('dépasse les secondes depuis le Big Bang dès', premierAuDessus(435000000000000000n), 20);
egal('dépasse les grains de sable dès', premierAuDessus(7500000000000000000n), 21);
egal('dépasse les atomes de la Terre dès', premierAuDessus(133n * 10n ** 48n), 42);
const secondesUnivers = 13.8e9 * 365.25 * 86400;
vrai('secondes depuis le Big Bang ≈ 435 millions de milliards', secondesUnivers > 4.3e17 && secondesUnivers < 4.4e17);
const rapportAtomes = Number(F(52)) / 1.33e50;
vrai('52 ! / atomes ≈ 600 millions de milliards', rapportAtomes > 5.5e17 && rapportAtomes < 6.5e17);
const melanges = 8e9 * secondesUnivers;
vrai('mélanges de tous depuis le Big Bang ≈ 3 suivi de 27 zéros', melanges > 3e27 && melanges < 4e27);
vrai('52 ! dépasse ces mélanges de plus d\'un milliard⁴ de fois', Number(F(52)) / melanges > 1e36);
egal('paires non ordonnées', 52 * 51 / 2, 1326);
egal('paires d\'as', 4 * 3 / 2, 6);
egal('6/1326', frac(6, 1326), '1/221');
egal('1/6 ≈ 16,67 %', pc(1 / 6, 2), '16,67 %');
egal('1/24 ≈ 4,17 %', pc(1 / 24, 2), '4,17 %');

// ---------- Livre 6 : jeu juste ----------
const bilanJeu = (recu) => PAQUET.reduce((t, c) => t + recu(c), 0) - 52;
egal('cœur → 3 : reçu', 13 * 3, 39);
egal('cœur → 3 : bilan', bilanJeu((c) => (C.coeur.test(c) ? 3 : 0)), -13);
egal('cœur → 3 : par partie', frac(13, 52), '1/4');
egal('cœur → 4 : bilan', bilanJeu((c) => (C.coeur.test(c) ? 4 : 0)), 0);
egal('as 10 / figure 2 : bilan', bilanJeu((c) => (c.as ? 10 : c.figure ? 2 : 0)), 12);
egal('as 10 / figure 2 : 40 + 24', 40 + 24, 64);
egal('as 10 / figure 2 : par partie', frac(12, 52), '3/13');
egal('forain as → 12 : bilan', bilanJeu((c) => (c.as ? 12 : 0)), -4);
egal('forain : par partie', frac(4, 52), '1/13');
egal('forain : ≈ −0,077', (-4 / 52).toFixed(3), '-0.077');
egal('as → 13 : bilan', bilanJeu((c) => (c.as ? 13 : 0)), 0);
egal('juste : 4 cartes × 13', 4 * 13, 52);
egal('juste : 26 cartes × 2', 26 * 2, 52);
egal('juste : 1 carte × 52', 1 * 52, 52);

// ---------- Livre 7 : pièges ----------
{
  const cartes = [['r', 'r'], ['r', 'b'], ['b', 'b']];
  let rougesDessus = 0, rougeDessous = 0;
  for (const c of cartes) for (let f = 0; f < 2; f++) if (c[f] === 'r') { rougesDessus++; if (c[1 - f] === 'r') rougeDessous++; }
  egal('faces rouges', rougesDessus, 3);
  egal('rouge dessous sachant rouge dessus', frac(rougeDessous, rougesDessus), '2/3');
  egal('2/3 ≈ 66,7 %', pc(2 / 3), '66,7 %');
}
for (const k of [3, 10]) {
  let garder = 0, changer = 0, total = 0;
  for (let lot = 0; lot < k; lot++) for (let choix = 0; choix < k; choix++) { total++; if (choix === lot) garder++; else changer++; }
  egal(`gros lot ${k} cartes : garder`, frac(garder, total), `1/${k}`);
  egal(`gros lot ${k} cartes : changer`, frac(changer, total), `${k - 1}/${k}`);
}
egal('anniversaires 23 ≈ 50,7 %', pc(chanceAnniversaire(23)), '50,7 %');
egal('tous différents (23) ≈ 49,3 %', pc(1 - chanceAnniversaire(23)), '49,3 %');
egal('dernier facteur 343/365', 365 - 22, 343);
const premierN = (seuil) => { let k = 1; while (chanceAnniversaire(k) < seuil) k++; return k; };
egal('50 % dès', premierN(0.5), 23);
egal('99 % dès', premierN(0.99), 57);
egal('paires de 23 personnes', 23 * 22 / 2, 253);
egal('23 × 22', 23 * 22, 506);
egal('pari « environ 6 % » (23/365)', pc(23 / 365, 0), '6 %');

// ---------- Les simulations visent juste (hasard reproductible) ----------
{
  const alea = hasardGraine(2026);
  const N = 400000;
  let sans = 0, avec = 0, doublons = 0;
  for (let i = 0; i < N; i++) {
    const a = tirer(2, false, PAQUET, alea); if (a[0].as && a[1].as) sans++; if (a[0] === a[1]) doublons++;
    const b = tirer(2, true, PAQUET, alea); if (b[0].as && b[1].as) avec++;
  }
  egal('sans remise : jamais deux fois la même carte', doublons, 0);
  vrai('simulation sans remise ≈ 1/221', Math.abs(sans / N - 1 / 221) < 0.0006);
  vrai('simulation avec remise ≈ 1/169', Math.abs(avec / N - 1 / 169) < 0.0006);
}
egal('écart : très loin', ecartEnMots(0.42, 25 / 52, 10000).mot, 'très loin');
egal('écart : presque collé', ecartEnMots(0.252, 0.25, 10000).mot, 'presque collé');
egal('écart : proche', ecartEnMots(0.265, 0.25, 100).mot, 'proche');
egal('écart : évènement rare à 0 réussite', ecartEnMots(0, 1 / 221, 10).mot, 'très loin');

console.log(erreurs.length ? `${erreurs.length} erreur(s) sur ${n} vérifications :\n${erreurs.join('\n')}` : `${n} vérifications, aucune erreur`);
process.exit(erreurs.length ? 1 : 0);
