// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les planches « 👁️ Sentir » et « 🤖 Le cerveau du robot » (rayon Les robots) sans navigateur :
//   1. les faits sourcés (citation dans le fichier brut, valeur dans la citation, bonne révision) ;
//   2. les photos (Commons, ≤ 640 px, créditées) ;
//   3. le simulateur contre des calculs à la main (conduite différentielle, capteurs, encodeurs, écho) ;
//   4. les programmes exemples de l'atelier réussissent leur mission, un programme vide échoue ;
//   5. le bras (cinématique directe et inverse), la tablette, les roues ;
//   6. chaque nombre écrit dans les textes vient d'un fait, d'un calcul ou d'un réglage dit.
// usage : node tests/robots-cerveau-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PL = path.join(RACINE, 'rayons/robots/cerveau');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, REVISIONS } = await imp('rayons/robots/cerveau/faits.js');
const R = await imp('rayons/robots/cerveau/robot.js');
const C = await imp('rayons/robots/cerveau/cerveaux.js');
const { MISSIONS, programme } = await imp('rayons/robots/cerveau/missions.js');
const I = await imp('rayons/robots/cerveau/interprete.js');
const B = await imp('rayons/robots/cerveau/bras.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const entre = (nom, x, a, b) => { n++; if (!(x >= a && x <= b)) erreurs.push(`${nom} : ${x} hors de [${a}, ${b}]`); };
const egal = (nom, a, b, e = 1e-9) => { n++; if (!(Math.abs(a - b) <= e)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits ----------
const brut = (f) => readFileSync(path.join(PL, 'donnees/brut', f), 'utf8');
const MOTS = { 4: ['four', '4'], 6: ['six'] };
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const c = f.cite.replace(/(\d),(\d{3})/g, '$1$2');
  const nombres = (c.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x) || (MOTS[x] || []).some((m) => new RegExp(`\\b${m}\\b`).test(c)));
}
for (const f of readdirSync(path.join(PL, 'donnees/brut'))) vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(brut(f)) && /oldid=\d+/.test(brut(f).split('\n')[1]) && /Licence : CC BY-SA/.test(brut(f)));
vrai('SOURCES.md cite chaque fichier brut', readdirSync(path.join(PL, 'donnees/brut')).every((f) => readFileSync(path.join(PL, 'donnees/SOURCES.md'), 'utf8').includes(f)));

// ---------- 2. Les photos ----------
const CREDITS = (await imp('rayons/robots/cerveau/images/credits.js')).default;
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

// ---------- 3. Le simulateur ----------
const vide = R.creerMonde({ largeur: 1000, hauteur: 1000 });
{ const p = R.deplacer({ x: 0, y: 0, cap: 0 }, 20, 20, 2); egal('tout droit : 20 cm/s pendant 2 s = 40 cm', p.x, 40); egal('tout droit : pas d\'écart', p.y, 0); }
{ const p = R.deplacer({ x: 0, y: 0, cap: 0 }, -10, 10, (Math.PI * R.ECART / 2) / 10); egal('sur place : roues ±10, demi-tour en π·6/10 s', Math.abs(p.cap), Math.PI, 1e-9); egal('sur place : le centre ne bouge pas', Math.hypot(p.x, p.y), 0, 1e-9); }
{ // arc : vg = 10, vd = 20 → R = 6·30/10 = 18 cm, ω = 10/12 rad/s ; un quart de tour en (π/2)/ω
  const t = (Math.PI / 2) / (10 / R.ECART), p = R.deplacer({ x: 0, y: 0, cap: 0 }, 10, 20, t);
  egal('arc : rayon 18 cm → après un quart de tour, x = 18', p.x, 18, 1e-9); egal('arc : y = 18', p.y, 18, 1e-9); egal('arc : cap = 90°', p.cap, Math.PI / 2, 1e-9);
}
{ // le pas à pas (DT) suit la formule exacte
  const r = R.creerRobot({ x: 100, y: 100, cap: 0 }); R.moteurs(r, 10, 20);
  for (let k = 0; k < 150; k++) R.pas(r, vide);
  const p = R.deplacer({ x: 100, y: 100, cap: 0 }, 10, 20, 150 * R.DT);
  egal('pas à pas = formule exacte (3 s)', Math.hypot(r.x - p.x, r.y - p.y), 0, 1e-6);
}
{ const r = R.creerRobot({ x: 100, y: 100, cap: 0 }); R.moteurs(r, 20, 20); for (let k = 0; k < 100; k++) R.pas(r, vide);
  egal('encodeur : 40 cm avec une roue de 6 cm et 20 crans → 42 crans', R.encodeurs(r).gauche, Math.trunc(40 / (6 * Math.PI) * 20)); }
{ const m = R.creerMonde({ largeur: 200, hauteur: 100, murs: [[150, 10, 150, 90]] }); const r = R.creerRobot({ x: 50, y: 50, cap: 0 });
  R.moteurs(r, 30, 30); for (let k = 0; k < 400; k++) R.pas(r, m);
  egal('mur : le robot s\'arrête au contact (150 − 8 cm)', r.x, 150 - R.RAYON, 0.7); vrai('mur : pare-chocs touché', r.choc !== null);
  const u = R.ultrason(R.creerRobot({ x: 50, y: 50, cap: 0 }), m, { bruite: false });
  egal('ultrason : mur à 150 − 50 − 8 = 92 cm du nez', u.distance, 92, 1e-9);
  egal('ultrason : écho en 2 × 92 ÷ 34 300 s', u.temps, (2 * 92) / 34300, 1e-12);
  egal('vitesse du son du simulateur = fait « son » (343 m/s)', R.SON, F.son.v[1] * 100);
}
{ const m = R.creerMonde({ largeur: 200, hauteur: 100, murs: [[150, 10, 150, 90]] }); const mes = []; const r = R.creerRobot({ x: 50, y: 50, cap: 0 }, 9);
  for (let k = 0; k < 400; k++) mes.push(R.ultrason(r, m).distance);
  const moy = mes.reduce((a, b) => a + b, 0) / mes.length;
  entre('ultrason bruité : la moyenne de 400 mesures est la vraie distance', moy, 91.9, 92.1);
  vrai('ultrason bruité : les mesures ne sont pas toutes pareilles', new Set(mes).size > 10);
}
{ const m = R.creerMonde({ largeur: 200, hauteur: 100, rubans: [[[0, 50], [200, 50]]] });
  const sur = R.ligne(R.creerRobot({ x: 50, y: 50, cap: 0 }), m), gauche = R.ligne(R.creerRobot({ x: 50, y: 48, cap: 0 }), m);
  vrai('ligne : à cheval sur le ruban, les deux capteurs voient blanc', sur.gauche === 'blanc' && sur.droite === 'blanc');
  vrai('ligne : décalé de 2 cm à droite, le capteur gauche voit noir', gauche.gauche === 'noir' && gauche.droite === 'blanc');
}
{ const m = R.creerMonde({ largeur: 200, hauteur: 100, lumieres: [{ x: 100, y: 90 }] }); const l = R.lumieres(R.creerRobot({ x: 100, y: 30, cap: 0 }), m);
  vrai('lumière à gauche du robot : l\'œil gauche voit plus', l.gauche > l.droite); }
// suiveur de ligne : les réglages du livre
{ const j = C.essaiPiste({ vitesse: 25, virage: 1 }, 40); vrai('piste : vitesse 25, virage moyen → un tour sans sortir', j.tours >= 1 && !j.perdu); }
{ const j = C.essaiPiste({ vitesse: 15, virage: 0.5 }, 40); vrai('piste : virage doux → sort de la ligne', j.perdu); }
{ const j = C.essaiPiste({ vitesse: 15, virage: 2 }, 40); vrai('piste : virage très fort → tremble (moins d\'un tour)', j.tours < 0.5 && !j.perdu); }
{ const m = R.creerMonde(C.PISTE), r = R.creerRobot({ x: 100, y: 18, cap: 0, periode: C.PERIODE_LIGNE }); R.vivre(r, m, C.cerveauUnCapteur({ vitesse: 16 }), 60);
  const j = C.jugerPiste(r, m); vrai('un seul capteur : suit le bord sans se perdre', !j.perdu && j.tours > 0.5); }
// véhicules de Braitenberg
{ const m = R.creerMonde({ largeur: 200, hauteur: 140, lumieres: [{ x: 140, y: 95 }] });
  const plusPres = (type) => { const r = R.creerRobot({ x: 40, y: 45, cap: 0.25 }); R.vivre(r, m, R.cerveauVehicule(type, { reflexe: true }), 25); return Math.min(...r.trace.map(([x, y]) => Math.hypot(x - 140, y - 95))); };
  vrai('Peureux : ne s\'approche jamais à moins de 60 cm', plusPres('peur') > 60);
  vrai('Fonceur : va jusqu\'à la lampe', plusPres('agression') < 20);
  vrai('Amoureux : s\'approche de la lampe', plusPres('amour') < 30);
}
// le livre « Les sens des robots »
const LC = await imp('rayons/robots/livres/capteurs.js');
egal('capteurs : 40 crans = 2 tours × π × 6 cm ≈ 37,7 cm', Math.round(LC.CALCULS.pari * 10) / 10, 37.7);
egal('capteurs : 1 m ≈ 106 crans', LC.CALCULS.metre, 106);
// le livre « Voir avec des échos »
const LU = await imp('rayons/robots/livres/ultrason.js');
for (const d of LU.EXERCICES) egal(`écho : distance retrouvée depuis le temps (${d} cm)`, LU.distanceEcho(LU.allerRetour(d)), d, 1e-9);
egal('écho : 100 cm → 5,831 ms', Math.round(LU.allerRetour(100) * 1e6) / 1e3, 5.831);
{ const m = R.creerMonde({ largeur: 220, hauteur: 100, murs: [[200, 10, 200, 90]] }), r = R.creerRobot({ x: 20, y: 50, cap: 0, periode: 0.1 });
  R.vivre(r, m, LU.cerveauArret(), 10); entre('freiner : s\'arrête un peu avant 20 cm (entre 17 et 20)', 200 - r.x - R.RAYON, 17, 20); vrai('freiner : sans toucher', r.cogne === 0); }
// le livre « Sentir, décider, agir »
const LS = await imp('rayons/robots/livres/sentir-decider-agir.js');
{ let T = LS.PIECE.depart; for (let c = 0; c < 60 / LS.CYCLE_THERMO; c++) { const on = T < LS.PIECE.consigne; for (let k = 0; k < LS.CYCLE_THERMO; k++) T = LS.minute(T, on); }
  entre('thermostat : après une heure, près de 20 °C', T, 19, 21.5); }

// ---------- 4. L'atelier : chaque programme exemple réussit, un programme vide échoue ----------
for (const m of MISSIONS) {
  const ex = I.preparer(m.exemple(), R.creerMonde(m.monde), m.depart, { dureeMax: m.duree });
  let v = null; while (!v) { ex.pas(); v = m.juger(ex); if (!v && ex.fini) v = m.juger(ex) || { ok: false }; }
  vrai(`atelier, mission ${m.id} : le programme exemple réussit (${v.texte})`, v.ok);
  const ex2 = I.preparer(programme(), R.creerMonde(m.monde), m.depart, { dureeMax: m.duree });
  let v2 = null; while (!v2) { ex2.pas(); v2 = m.juger(ex2); if (!v2 && ex2.fini) v2 = m.juger(ex2) || { ok: false }; }
  vrai(`atelier, mission ${m.id} : un programme vide ne réussit pas`, !v2.ok);
}
{ const ex = I.preparer(programme({ type: 'r_tourner', fields: { SENS: 'gauche', FACON: 'place' } }, { type: 'r_attendre', fields: { DUREE: '1' } }), vide, { x: 500, y: 500, cap: 0 });
  ex.jusquAuBout(); egal('atelier : tourner sur place + attendre 1 seconde = un quart de tour', ex.robot.cap, Math.PI / 2, 1e-9); }
{ const ex = I.preparer(programme({ type: 'r_avancer', fields: { ALLURE: 'rapide' } }, { type: 'r_attendre', fields: { DUREE: '5' } }), vide, { x: 100, y: 500, cap: 0 });
  ex.jusquAuBout(); egal('atelier : avancer vite 5 secondes = 150 cm (le drapeau)', ex.robot.x - 100, 150, 1e-6); }
{ const ex = I.preparer(programme({ type: 'r_avancer', fields: { ALLURE: 'rapide' } }), vide, { x: 100, y: 500, cap: 0 }); ex.jusquAuBout();
  egal('atelier : sans « attendre », le programme finit tout de suite et le robot ne bouge pas', ex.robot.x, 100); }
{ const ex = I.preparer({ blocks: { blocks: [{ type: 'r_avancer' }] } }, vide, { x: 1, y: 1 }); vrai('atelier : sans « Quand je lance », rien ne s\'exécute', ex.fini && ex.raison === 'sans-depart'); }

// ---------- 5. Bras, tablette, roues ----------
{ const p = B.direct(90, 0).main; egal('bras : épaule 90°, coude 0° → main en (0, 18)', Math.hypot(p[0] - 0, p[1] - 18), 0, 1e-9); }
{ const p = B.direct(0, 90).main; egal('bras : épaule 0°, coude 90° → main en (10, 8)', Math.hypot(p[0] - 10, p[1] - 8), 0, 1e-9); }
{ // (10, 8) : d² = 164 = 10² + 8², donc cos(coude) = 0 → coude ±90° ; coude en haut : épaule = atan2(8,10) + atan2(8,10)
  const sols = B.inverse(10, 8);
  vrai('bras : (10, 8) a deux solutions', Array.isArray(sols.solutions || sols) ? (sols.solutions || sols).length === 2 : !!sols);
  const liste = sols.solutions || sols;
  if (Array.isArray(liste)) for (const s of liste) { const p = B.direct(s.epaule, s.coude).main; egal(`bras : solution épaule ${s.epaule.toFixed(2)}°, coude ${s.coude.toFixed(2)}° revient en (10, 8)`, Math.hypot(p[0] - 10, p[1] - 8), 0, 1e-9); }
  if (Array.isArray(liste)) vrai('bras : une solution épaule 0° / coude 90°, une épaule 77,32° / coude −90°', liste.some((s) => Math.abs(s.epaule) < 1e-6 && Math.abs(s.coude - 90) < 1e-6) && liste.some((s) => Math.abs(s.epaule - 2 * Math.atan2(8, 10) * 180 / Math.PI) < 1e-6 && Math.abs(s.coude + 90) < 1e-6));
}
vrai('bras : (20, 0) est trop loin (20 > 10 + 8)', B.portee(20, 0) === 'loin');
vrai('bras : (1, 0) est trop près (1 < 10 − 8)', B.portee(1, 0) === 'pres');
vrai('bras : la balle tombée en −10,5 va dans le gobelet', B.tombe(-10.5) === 'gobelet');
vrai('bras : la balle tombée en 13 reste sur la table', B.tombe(13) === 'table');
const LT = await imp('rayons/robots/livres/capteurs-tablette.js');
egal('tablette : vitesse au lâcher = 15 × 0,2 = 3 m/s', LT.VOL.v, 3, 1e-12);
egal('tablette : durée du vol = 2 × 3 ÷ 9,81 ≈ 0,61 s', Math.round(LT.VOL.duree * 100) / 100, 0.61);
egal('tablette : seuil d\'équilibre = 9,81 ÷ 0,2', LT.SEUIL_BALANCE, 9.81 / 0.2, 1e-9);
const LR = await imp('rayons/robots/livres/roues-pattes.js');
egal('roues : vg 20, vd 30 → rayon 6 × 50 ÷ 10 = 30 cm (le défi)', LR.rayonCercle(20, 30), LR.CIBLE_CERCLE, 1e-9);
egal('roues : chenilles 160 cm², roues 8 cm² → 20 fois moins appuyé', LR.RAPPORT_PRESSION, 20);

// ---------- 6. Chaque nombre écrit dans les textes ----------
const fx = (x, d = 1) => x.toFixed(d).replace('.', ',');
const EXPLIQUES = {
  capteurs: { 2002: 'fait roomba', 10: 'fait ldrRetard', 20: 'CRANS (réglage) / bouton 20 cm', 6: 'DIAMETRE_ROUE', 40: 'CRANS_PARI', 38: 'bouton du pari (37,7 arrondi)', [fx(LC.CALCULS.tour)]: 'π × 6 calculé', [fx(LC.CALCULS.pari)]: 'calculé', [fx(100 / LC.CALCULS.tour)]: 'calculé', [LC.CALCULS.metre]: 'calculé', 100: '1 m', 98: 'exemple de glissement (« 98 cm »)' },
  'suiveur-ligne': { 90: 'REFLET.blanc (réglage)', 8: 'REFLET.noir (réglage)', 50: 'SEUIL_DEPART (réglage)', 10: 'vitesse 10 / lectures par seconde', 30: 'vitesse 30', 40: 'défi 40 s', 3: '30 × 0,1 calculé', 5: '5 capteurs', 1: '' },
  ultrason: { 11: 'fait chauveSouris', 212: 'fait chauveSouris', 20: 'fait ultrason / son', 500: 'RALENTI (réglage)', 100: 'exemple 100 cm', 200: 'exemple 200 cm', 343: 'fait son', 34300: '343 × 100', [fx(LU.allerRetour(100) * 1000, 3)]: 'calculé', [fx(LU.allerRetour(100), 5)]: 'calculé', 331: 'fait son0', 0: 'fait son0', 1481: 'fait sonEau', 15: 'CONE_US (réglage)', 60: 'BIAIS_MAX_US / exemple 60 cm', 3: '30 ÷ 10 calculé' },
  'sentir-decider-agir': { 1920: 'fait robotMot', 15: 'seuil 15 cm (réglage du livre)' },
  vehicules: { 1984: 'fait braitenberg', 1948: 'fait walter', 1949: 'fait walter', 1: 'véhicule 1', 2: '' },
  'atelier-robot': { 150: 'drapeau à 150 cm (170 − 20)', 30: 'VITESSES.rapide', 5: '150 ÷ 30', 15: 'mission mur 5 à 15 cm', [fx(I.TOUR_PLACE, 1)]: 'TOUR_PLACE calculé', 4: 'répéter 4 fois' },
  'bras-robot': { 10: 'BRAS', 8: 'AVANT_BRAS', 18: '10 + 8', 2: '10 − 8', 1920: 'fait robotMot', 1961: 'fait unimate', 500: 'Unimate 500 (nom du modèle)' },
  'capteurs-tablette': { '9,81': 'fait accelero', 2: 'DUREE_NIVEAU', '0,2': 'LANCER.pousse', 3: 'VOL.v', [fx(LT.VOL.duree, 2)]: 'VOL.duree', 20: 'BALANCE.L × 100', 15: 'LANCER.aPousse', 0: '' },
  'roues-pattes': { 10: 'bouton', 20: 'bouton / RAPPORT_PRESSION', 30: 'bouton / CIBLE_CERCLE', 12: 'ECART', 2: 'SOL.masse', 65: 'fait sojourner', 48: 'fait sojourner', 95: 'fait sojournerJours', 92: 'fait sojournerJours', 1988: 'fait rockerBogie', 2012: 'fait rockerCuriosity', 160: 'SURFACES.chenilles', 8: 'SURFACES.roues', 4: 'DUREE_ESSAI / nbRoues', 6: 'six roues' },
};
const valeursFaits = new Set();
const ajouter = (x) => { if (typeof x !== 'number') return; for (const y of [x, x * 1000, x / 1000, x * 100, x / 100, x * 10, x / 10]) valeursFaits.add(Math.round(y * 1000) / 1000); };
for (const f of Object.values(F)) (f.v === null ? [] : [].concat(f.v)).forEach(ajouter);
const livreFaux = { lire: (k, d) => d, params: new URLSearchParams(), reussites: () => ({}) };
for (const id of Object.keys(EXPLIQUES)) {
  const def = (await imp(`rayons/robots/livres/${id}.js`)).default;
  let texte = '';
  for (const p of def.pages) { try { texte += ' ' + (typeof p.texte === 'function' ? p.texte(livreFaux, {}) : p.texte) + ' ' + (p.titre || ''); } catch (e) { erreurs.push(`${id} : texte illisible (${e.message})`); } }
  texte += ' ' + def.titre + ' ' + (def.sousTitre || '');
  const lisible = texte.replace(/<small class="credit">.*?<\/small>/g, ' ').replace(/<span class="credit">.*?<\/span>/g, ' ').replace(/&#\d+;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\[source\]/g, ' ').replace(/livre\.html\?\S+/g, ' ').replace(/R\.U\.R\./g, ' ');
  const nombres = lisible.match(/\d[\d   ]*(?:,\d+)?/g) || [];
  for (const brutN of nombres) {
    const t = brutN.trim().replace(/[   ]/g, '');
    if (!t) continue;
    const x = Number(t.replace(',', '.'));
    const ok = (Number.isInteger(x) && x <= 12) || valeursFaits.has(Math.round(x * 1000) / 1000) || t in EXPLIQUES[id];
    vrai(`${id} : le nombre « ${t} » vient d'un fait ou d'un calcul expliqué`, ok);
  }
  vrai(`${id} : pas d'exemple morbide ou anxiogène`, !/maladie|malade|\bmort|accident|noyad|cancer|virus|blessé/i.test(lisible));
  vrai(`${id} : jamais la caméra ni le micro de la tablette`, id !== 'capteurs-tablette' || !/getUserMedia|mediaDevices/.test(readFileSync(path.join(RACINE, `rayons/robots/livres/${id}.js`), 'utf8')));
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
