// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie la planche « L'électricité » (rayon Les robots) sans navigateur :
//   1. chaque fait sourcé (citation dans son fichier brut, valeur dans la citation, bonne révision) ;
//   2. les photos (Commons, 640 px au plus, créditées) ;
//   3. le calculateur de circuits contre des calculs faits à la main (série, parallèle, LED, court-circuit, Kirchhoff…) ;
//   4. les réglages du modèle (dans les fourchettes sourcées) ;
//   5. chaque nombre écrit dans les textes des six livres : sourcé, calculé, ou expliqué ici.
// usage : node tests/robots-circuits-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PL = path.join(RACINE, 'rayons/robots/circuits');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, REVISIONS } = await imp('rayons/robots/circuits/faits.js');
const S = await imp('rayons/robots/circuits/solveur.js');
const P = await imp('rayons/robots/circuits/pieces.js');
const { PLANS } = await imp('rayons/robots/circuits/plans.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-6) => { n++; if (!(Math.abs(a - b) <= e)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/[\s⁠]+/g, ' ').trim();

// ---------- 1. Les faits ----------
const brut = (f) => readFileSync(path.join(PL, 'donnees/brut', f), 'utf8');
const nombresDe = (t) => (t.replace(/(\d),(\d{3})\b/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?/g) || []).map(Number);
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const nb = nombresDe(f.cite);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nb.includes(x) || nb.includes(+x.toFixed(1)));
}
for (const f of readdirSync(path.join(PL, 'donnees/brut'))) {
  const t = brut(f);
  vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(t) && /oldid=\d+/.test(t.split('\n')[1]) && /Licence : CC BY-SA/.test(t));
}
vrai('SOURCES.md cite chaque fichier brut', readdirSync(path.join(PL, 'donnees/brut')).every((f) => readFileSync(path.join(PL, 'donnees/SOURCES.md'), 'utf8').includes(f)));

// ---------- 2. Les photos ----------
const CREDITS = (await imp('rayons/robots/circuits/images/credits.js')).default;
const md = readFileSync(path.join(PL, 'images/CREDITS.md'), 'utf8');
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`photo ${id} : fichier présent`, existsSync(path.join(PL, 'images', c.fichier)));
  vrai(`photo ${id} : page Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page));
  vrai(`photo ${id} : licence et auteur`, c.licence && c.auteur);
  vrai(`photo ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const b = readFileSync(path.join(PL, 'images', c.fichier));
  let i = 2, l = 0, h = 0;
  while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); l = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  vrai(`photo ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}

// ---------- 3. Le calculateur contre la main ----------
const pile = (id, a, b, E, r = 0.5) => ({ id, type: 'pile', a, b, E, r });
const R = (id, a, b, v) => ({ id, type: 'resistance', a, b, R: v });
{ // série : 9 V, r = 1 Ω, 100 Ω + 200 Ω → I = 9 / 301
  const r = S.resoudre([pile('p', 'A', 'B', 9, 1), R('r1', 'A', 'C', 100), R('r2', 'C', 'B', 200)]);
  egal('série : courant = E ÷ (r + R1 + R2)', r.I.r1, 9 / 301, 1e-9);
  egal('série : même courant dans les deux résistances', r.I.r1, r.I.r2, 1e-9);
  egal('série : tension sur R2 = R2 × I', r.U.r2, 200 * 9 / 301, 1e-7);
  egal('série : les tensions s\'ajoutent (U1 + U2 = tension aux bornes de la pile)', r.U.r1 + r.U.r2, r.U.p, 1e-7);
}
{ // parallèle : 100 Ω // 300 Ω = 75 Ω
  const r = S.resoudre([pile('p', 'A', 'B', 6, 0.25), R('r1', 'A', 'B', 100), R('r2', 'A', 'B', 300)]);
  egal('parallèle : 100 Ω // 300 Ω = 75 Ω', S.parallele(100, 300), 75, 1e-12);
  egal('parallèle : courant de la pile = E ÷ (r + 75)', r.I.p, 6 / 75.25, 1e-7);
  egal('parallèle : les courants s\'ajoutent', r.I.r1 + r.I.r2, r.I.p, 1e-7);
  egal('parallèle : même tension sur les deux', r.U.r1, r.U.r2, 1e-9);
}
{ // LED rouge + 470 Ω sur 9 V : I = (9 − 1,8) ÷ (470 + Ron + r)
  const r = S.resoudre([pile('p', 'A', 'B', P.PILES.neuf.E, P.PILES.neuf.r), R('r', 'A', 'C', 470), { id: 'd', type: 'led', a: 'C', b: 'B', seuil: P.SEUILS_LED.rouge, Ron: P.LED.Ron }]);
  egal('LED + 470 Ω : courant à la main', r.I.d, (9 - 1.8) / (470 + P.LED.Ron + P.PILES.neuf.r), 1e-7);
  vrai('LED + 470 Ω : passante', r.passant.d);
  const inv = S.resoudre([pile('p', 'A', 'B', 9, 1.5), R('r', 'A', 'C', 470), { id: 'd', type: 'led', a: 'B', b: 'C', seuil: 1.8, Ron: 10 }]);
  vrai('LED à l\'envers : bloquée, courant quasi nul', !inv.passant.d && Math.abs(inv.I.r) < 1e-6);
  const seule = S.resoudre([pile('p', 'A', 'B', 9, 1.5), { id: 'd', type: 'led', a: 'A', b: 'B', seuil: 1.8, Ron: 10 }]);
  vrai('LED seule sur 9 V : plus que la limite du jeu (elle grille)', P.reaction({ type: 'led' }, seule.U.d, seule.I.d).grille);
  const basse = S.resoudre([pile('p', 'A', 'B', 1.5, 0.2), R('r', 'A', 'C', 10), { id: 'd', type: 'led', a: 'C', b: 'B', seuil: P.SEUILS_LED.bleue, Ron: 10 }]);
  vrai('LED bleue sur une pile ronde : reste éteinte (sous le seuil)', !basse.passant.d);
}
{ // court-circuit : un fil sur une pile ronde
  const r = S.resoudre([pile('p', 'A', 'B', 1.5, 0.2), { id: 'f', type: 'fil', a: 'A', b: 'B' }]);
  egal('court-circuit : I = E ÷ (r + fil)', r.I.p, 1.5 / (0.2 + S.R_FIL), 1e-6);
  vrai('court-circuit : détecté', r.courtCircuit.includes('p'));
  const normal = S.resoudre([pile('p', 'A', 'B', 4.5, 0.6), { id: 'l', type: 'lampe', a: 'A', b: 'B', R: 15 }]);
  vrai('lampe normale : pas de court-circuit', normal.courtCircuit.length === 0);
}
{ // deux piles à la file : les tensions s'ajoutent (à vide)
  const r = S.resoudre([pile('p1', 'A', 'M', 1.5, 0.2), pile('p2', 'M', 'B', 1.5, 0.2), { id: 'v', type: 'voltmetre', a: 'A', b: 'B' }], { reference: 'B' });
  egal('deux piles rondes à la file : 3 V à vide', r.V.A - r.V.B, 3, 1e-6);
}
{ // Kirchhoff sur des réseaux au hasard : rien ne se perd à chaque point, Ohm dans chaque résistance
  let s = 7; const a = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let pires = 0;
  for (let k = 0; k < 60; k++) {
    const pts = ['A', 'B', 'C', 'D', 'E', 'F'];
    const pieces = [pile('p', 'A', 'B', 1 + 8 * a(), 0.1 + a())];
    for (let j = 0; j < 9; j++) { const x = pts[Math.floor(a() * 6)], y = pts[Math.floor(a() * 6)]; if (x !== y) pieces.push(R(`r${j}`, x, y, 10 + 1000 * a())); }
    const r = S.resoudre(pieces);
    const somme = {};
    for (const p of pieces) { somme[p.a] = (somme[p.a] || 0) + (p.type === 'pile' ? -r.I[p.id] : r.I[p.id]); somme[p.b] = (somme[p.b] || 0) - (p.type === 'pile' ? -r.I[p.id] : r.I[p.id]); }
    for (const v of Object.values(somme)) pires = Math.max(pires, Math.abs(v));
    for (const p of pieces) if (p.type === 'resistance') egal(`réseau ${k} : loi d'Ohm dans ${p.id}`, r.I[p.id] * p.R, r.U[p.id], 1e-6);
  }
  vrai(`Kirchhoff : rien ne se perd à un point (pire écart ${pires.toExponential(1)} A)`, pires < 1e-6);
}
{ // les plans du rayon : ce que disent les livres
  const bac = (plan) => {
    const lignes = plan.map((p, k) => (p.type === 'inverseur'
      ? { id: `x${k}`, type: 'inverseur', a: `${p.en}`, b: `${p.axe === 'v' ? [p.en[0], p.en[1] - 1] : [p.en[0] - 1, p.en[1]]}`, c: `${p.axe === 'v' ? [p.en[0], p.en[1] + 1] : [p.en[0] + 1, p.en[1]]}`, ferme: p.ferme }
      : P.versSolveur({ ...p, id: `x${k}` }, `${p.de}`, `${p.vers}`)));
    const r = S.resoudre(lignes);
    return plan.map((p, k) => ({ ...p, ...P.reaction(p, r.U[`x${k}`], r.I[`x${k}`]), I: r.I[`x${k}`], cc: r.courtCircuit.length > 0 }));
  };
  const lampes = (plan) => bac(plan).filter((p) => p.type === 'lampe');
  vrai('plan « presque » : la lampe est éteinte (un fil manque)', lampes(PLANS.presque).every((l) => l.allume < 0.01));
  vrai('plan « simple » : la lampe brille presque à fond', lampes(PLANS.simple)[0].allume > 0.9);
  vrai('plan « interrupteur » ouvert : éteinte', lampes(PLANS.interrupteur)[0].allume < 0.01);
  const se = lampes(PLANS.serie), pa = lampes(PLANS.parallele);
  vrai('série : chaque lampe brille bien moins qu\'une seule (à peu près un quart, car la moitié de la tension)', se.every((l) => l.allume > 0.2 && l.allume < 0.3));
  vrai(`parallèle : chaque lampe brille presque autant qu'une seule (${pa.map((l) => l.allume.toFixed(2))})`, pa.every((l) => l.allume > 0.8));
  vrai('va-et-vient : lames de côtés différents → éteinte', lampes(PLANS.vaEtVient)[0].allume < 0.01);
  vrai('va-et-vient : lames du même côté → allumée', lampes(PLANS.vaEtVient.map((p) => (p.type === 'inverseur' ? { ...p, ferme: 'haut' } : p)))[0].allume > 0.9);
  const led = bac(PLANS.led).find((p) => p.type === 'led');
  vrai('plan LED + 470 Ω : allumée, environ 15 mA, pas grillée', led.allume > 0.5 && led.I > 0.014 && led.I < 0.016 && !led.grille);
  vrai('plan LED seule sur 9 V : grille', bac(PLANS.ledSeule).find((p) => p.type === 'led').grille);
  const LS = await imp('rayons/robots/livres/lire-schema.js');
  const allume = (plan) => bac(plan).some((p) => (p.type === 'lampe' || p.type === 'led') && p.allume > 0.05);
  const att = { A: true, B: false, C: false, D: false, E: true, F: false };
  for (const E of LS.ENIGMES) vrai(`énigme ${E.nom} : ${att[E.nom] ? 'allumée' : 'éteinte'}`, allume(E.circuit) === att[E.nom]);
  vrai('énigme C : c\'est bien un court-circuit', bac(LS.ENIGMES[2].circuit)[0].cc);
  vrai('le circuit à reconstruire allume sa LED sans la griller', bac(LS.CIBLE).some((p) => p.type === 'led' && p.allume > 0.5 && !p.grille));
}

// ---------- 4. Les réglages du modèle ----------
egal('pile ronde = fait (1,5 V)', P.PILES.aa.E, F.pileAA.v);
egal('pile plate = fait (4,5 V)', P.PILES.plate.E, F.pilePlate.v);
egal('pile carrée = fait (9 V)', P.PILES.neuf.E, F.pile9V.v);
egal('pile plate = 3 éléments de 1,5 V', P.PILES.plate.E / P.PILES.aa.E, 3);
egal('pile carrée = 6 éléments de 1,5 V', P.PILES.neuf.E / P.PILES.aa.E, 6);
egal('courant habituel d\'une LED = 20 mA (fait)', P.LED.Inormal * 1000, F.ledCourant.v);
const dans = (nom, x, [a, b]) => vrai(`${nom} : ${x} dans la fourchette sourcée [${a}, ${b}]`, x >= a && x <= b);
dans('seuil LED rouge', P.SEUILS_LED.rouge, F.ledRouge.v);
dans('seuil LED rouge (2e source)', P.SEUILS_LED.rouge, [F.ledVf.v[0], F.ledVf.v[1]]);
dans('seuil LED orange', P.SEUILS_LED.orange, F.ledOrange.v);
dans('seuil LED jaune', P.SEUILS_LED.jaune, F.ledJaune.v);
dans('seuil LED verte', P.SEUILS_LED.verte, [F.ledVerte.v, F.ledVerteMax.v]);
dans('seuil LED bleue', P.SEUILS_LED.bleue, F.ledBleue.v);
vrai('seuils de plus en plus hauts du rouge vers le bleu (fait ledCouleurVf)', P.SEUILS_LED.rouge < P.SEUILS_LED.orange && P.SEUILS_LED.orange < P.SEUILS_LED.jaune && P.SEUILS_LED.jaune < P.SEUILS_LED.verte && P.SEUILS_LED.verte < P.SEUILS_LED.bleue);
{ // le code des couleurs : nos noms dans l'ordre des chiffres sourcés
  const C = await imp('rayons/robots/livres/composants.js');
  const anglais = { rouge: 'red', orange: 'orange', jaune: 'yellow', vert: 'green', bleu: 'blue', violet: 'violet', noir: 'Black', marron: 'brown', blanc: 'white', gris: 'grey' };
  for (const [k, nom] of C.NOMS_COULEURS.entries()) vrai(`code des couleurs : ${nom} = ${k}`, F.codeCouleurs.cite.includes(`${anglais[nom]} (${k})`));
  for (const v of P.VALEURS_R) egal(`anneaux de ${v} Ω relus`, C.valeurAnneaux(C.anneaux(v)), v);
  egal('exemple du code (rouge, violet, vert) = 2 700 000 Ω', C.valeurAnneaux([2, 7, 5]), F.codeExemple.v[3]);
  egal('exemple LED : (9 − 1,8) ÷ 0,02 = 360 Ω', C.EXEMPLE_LED.R, 360, 1e-9);
  egal('exemple LED : dans la boîte, 470 Ω', C.EXEMPLE_LED.boite, 470);
  vrai('quiz : rouge, rouge, marron = 220 Ω', C.QUIZ[3].r[0] === `${C.valeurAnneaux([2, 2, 1])} Ω`);
}
{
  const E = await imp('rayons/robots/livres/electricite.js');
  egal('la prise pousse « plus de 153 fois » une pile ronde', E.CALCULS.fois230, Math.floor(230 / 1.5));
  vrai('la prise : 230 V vient du fait secteur230', F.secteur230.v[1] === 230);
  const T = await imp('rayons/robots/livres/tension-courant.js');
  egal('défi : 6 piles rondes et 1 kΩ ≈ 9 mA', T.REPONSE_DEFI, 9);
  egal('loi d\'Ohm : 1 pile, 220 Ω (avec la petite résistance de la pile)', T.courantOhm(1, 220), 1.5 / 220.2, 1e-9);
  let droit = true; for (const nP of [2, 3, 4, 6]) if (Math.abs(T.courantOhm(nP, 220) / T.courantOhm(1, 220) / nP - 1) > 0.01) droit = false;
  vrai('loi d\'Ohm : 2, 3, 4, 6 fois plus de piles → 2, 3, 4, 6 fois plus de courant (à 1 % près)', droit);
}

// ---------- 5. Chaque nombre écrit dans les textes ----------
const VALEURS = new Set();
for (const f of Object.values(F)) for (const x of f.v === null ? [] : [].concat(f.v)) { VALEURS.add(+x); VALEURS.add(+(x * 1000).toFixed(6)); VALEURS.add(+(x / 1000).toFixed(9)); }
const EXPLIQUES = {
  tous: { 13: 'nombre de fiches (compté par le test plus bas)' },
  electricite: { 153: 'calculé : 230 ÷ 1,5', 8: 'nombre d\'objets du testeur' },
  circuit: {},
  'tension-courant': { 220: 'résistance de la boîte', 470: 'résistance de la boîte', 1000: 'résistance de la boîte (1 kΩ)', '0.009': '9 ÷ 1 000 (calculé)', 9: '6 × 1,5 V (calculé) et 9 mA', 6: '' },
  composants: { 470: 'résistance de la boîte (calculée : juste au-dessus de 360)', 4700: 'exemple jaune-violet-rouge (calculé)', 360: 'calculé : (9 − 1,8) ÷ 0,02', 1.8: 'seuil du modèle pour la LED rouge (dans la fourchette sourcée)', 50: 'règle du jeu : la LED grille au-delà de 50 mA (dit comme tel)', 100: 'réglage du modèle de la photorésistance (100 kΩ, dit comme tel)', 0.02: '20 mA en ampères', 8: 'nombre de questions du quiz', 5: 'médaille à 5 bonnes réponses ; 5 % sourcé', 4: '', 7: '' },
  'lire-schema': { 470: 'résistance du circuit à construire', 100: 'réglage du modèle de la photorésistance (dit comme tel)', 10: 'réglage du modèle du moteur (dit comme tel)', 8: 'médaille à 8 bonnes réponses' },
  'labo-circuits': { 470: 'résistance calculée pour une LED sur 9 V', 9: 'nombre de défis' },
};
const mockLivre = { reussites: () => ({}), lire: (k, d) => d };
for (const id of ['electricite', 'circuit', 'tension-courant', 'composants', 'lire-schema', 'labo-circuits']) {
  const def = (await imp(`rayons/robots/livres/${id}.js`)).default;
  vrai(`${id} : a des pages`, def.pages.length >= 3);
  for (const [k, pg] of def.pages.entries()) {
    const html = typeof pg.texte === 'function' ? pg.texte(mockLivre, {}) : pg.texte;
    const texte = html.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\[source\]|\[nommée\]/g, '');
    const sans = texte.replace(/(\d) (\d{3})\b/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2');
    for (const m of sans.match(/\d+(?:\.\d+)?/g) || []) {
      const x = +m;
      const ok = x <= 3 || VALEURS.has(x) || (id in EXPLIQUES && m in EXPLIQUES[id]) || String(x) in (EXPLIQUES[id] || {}) || m in EXPLIQUES.tous;
      vrai(`${id} page ${k + 1} : le nombre ${m} est sourcé, calculé ou expliqué`, ok);
    }
  }
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
