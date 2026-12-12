// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le format des BD (rayons/creer/bd/format.js) sans navigateur :
// modèles de cases dans la feuille, validation / normalisation, dessin SVG bien formé,
// aller-retour encoder/décoder, exemples de rayons/creer/histoire/exemples/*.json valides s'il y en a.
// usage : node tests/creer-bd-check.mjs
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as F from '../rayons/creer/bd/format.js';
import { DECORS } from '../rayons/creer/bd/decors.js';
import { AUTOCOLLANTS } from '../rayons/creer/bd/autocollants.js';
import { CHOIX_PERSO, svgPersonnage } from '../rayons/creer/bd/personnage.js';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const erreurs = [];
const verifier = (ok, msg) => { if (!ok) erreurs.push(msg); };

// 1. Les modèles de cases tiennent dans la feuille, sans se chevaucher
for (const o of ['portrait', 'paysage']) {
  for (const m of Object.keys(F.MODELES)) {
    const cases = F.casesModele(m, o);
    const { l, h } = F.A4[o];
    verifier(cases.length > 0, `modèle ${m} ${o} vide`);
    for (const c of cases) verifier(c.x >= F.MARGE - 0.1 && c.y >= F.MARGE - 0.1 && c.x + c.w <= l - F.MARGE + 0.2 && c.y + c.h <= h - F.MARGE + 0.2, `modèle ${m} ${o} : case ${c.id} hors marges`);
    for (let i = 0; i < cases.length; i++) for (let j = i + 1; j < cases.length; j++) {
      const a = cases[i], b = cases[j];
      verifier(a.x + a.w <= b.x + 0.2 || b.x + b.w <= a.x + 0.2 || a.y + a.h <= b.y + 0.2 || b.y + b.h <= a.y + 0.2, `modèle ${m} ${o} : ${a.id} et ${b.id} se chevauchent`);
    }
  }
}

// 2. Un document complet avec tous les types d'éléments
const doc = F.nouveauDocument({ titre: 'Essai', auteur: 'Moi', modele: 4 });
doc.personnages.push({ id: 'p1', nom: 'Lila', cheveux: 'couettes', expression: 'joyeux' });
const pg = doc.pages[0];
pg.elements.push(
  { id: 'f1', type: 'fond', decor: 'foret', case: 'c1' },
  { id: 'f2', type: 'fond', decor: 'couleur', couleur: '#ffeecc', case: 'c2' },
  { id: 'p', type: 'personnage', persoId: 'p1', x: 20, y: 40, w: 40, h: 64, case: 'c1', expression: 'surpris' },
  { id: 'p2', type: 'personnage', perso: { cheveux: 'herisses', oreilles: 'chat' }, x: 60, y: 40, w: 30, h: 50, miroir: true },
  { id: 'b1', type: 'bulle', forme: 'parole', texte: 'Bonjour ! <script>', x: 20, y: 14, w: 50, h: 22, queue: { x: 40, y: 50 } },
  { id: 'b2', type: 'bulle', forme: 'pensee', texte: 'Hmm…', x: 120, y: 14, w: 40, h: 20, queue: { x: 140, y: 50 } },
  { id: 'b3', type: 'bulle', forme: 'cri', texte: 'AU SECOURS', x: 20, y: 160, w: 50, h: 24, queue: { x: 40, y: 200 } },
  { id: 'b4', type: 'bulle', forme: 'chuchote', texte: 'psst', x: 120, y: 160, w: 40, h: 20, queue: null },
  { id: 'r1', type: 'recitatif', texte: 'Pendant ce temps…', x: 12, y: 12, w: 60, h: 10 },
  { id: 'o1', type: 'onomatopee', texte: 'BOUM', style: 'boum', x: 120, y: 60, w: 40, h: 26, rot: -10 },
  { id: 't1', type: 'trait', outil: 'crayon', couleur: '#2f86c4', epaisseur: 1, points: [[20, 200], [40, 220], [60, 210]] },
  { id: 't2', type: 'trait', outil: 'gomme', epaisseur: 4, points: [[30, 205], [50, 215]] },
  { id: 'i1', type: 'image', src: 'data:image/png;base64,iVBORw0KGgo=', x: 110, y: 160, w: 40, h: 30, case: 'c4' },
  { id: 'a1', type: 'autocollant', nom: 'etoile', x: 150, y: 100, w: 20, h: 20 },
  { id: 'g1', type: 'badge', licence: 'CC BY-SA', auteur: 'Moi', x: 150, y: 270, w: 48, h: 14 },
);
verifier(F.validerDocument(doc).length === 0, `document d'essai invalide : ${F.validerDocument(doc).join(' ; ')}`);
const n = F.normaliserDocument(doc);
verifier(F.validerDocument(n).length === 0, `document normalisé invalide : ${F.validerDocument(n).join(' ; ')}`);
verifier(JSON.stringify(F.normaliserDocument(n)) === JSON.stringify(n), 'normaliser n\'est pas stable (normaliser deux fois change le document)');
verifier(n.pages[0].elements.length === pg.elements.length, 'la normalisation a perdu des éléments');

// 3. Le SVG : bien formé (balises équilibrées), texte échappé, tous les éléments présents
const svg = F.svgPage(n, { prefixe: 't' });
verifier(!svg.includes('<script'), 'texte non échappé dans le SVG');
for (const e of pg.elements) verifier(svg.includes(`data-id="${e.id}"`), `élément ${e.id} absent du SVG`);
const pile = [];
for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
  if (m[3]) continue;
  if (m[1]) { const o = pile.pop(); if (o !== m[2]) { erreurs.push(`SVG mal formé : </${m[2]}> ferme <${o}>`); break; } } else pile.push(m[2]);
}
verifier(pile.length === 0, `SVG mal formé : ${pile.join(',')} non fermés`);
verifier(!/NaN|undefined/.test(svg), 'NaN ou undefined dans le SVG');
// Un attribut écrit deux fois dans une balise : le navigateur l'accepte en HTML, mais l'export PNG (SVG en XML strict) échoue
const attributsDoubles = (s) => { const pb = []; for (const m of s.matchAll(/<[a-zA-Z]+((?:\s+[\w:-]+=(?:"[^"]*"|'[^']*'))*)\s*\/?>/g)) { const noms = [...m[1].matchAll(/\s([\w:-]+)=/g)].map((x) => x[1]); const d = noms.find((n, i) => noms.indexOf(n) !== i); if (d) pb.push(`${d} dans ${m[0].slice(0, 60)}`); } return pb; };
verifier(attributsDoubles(svg).length === 0, `attribut en double : ${attributsDoubles(svg).slice(0, 3).join(' ; ')}`);

// 4. Documents abîmés : la validation les signale, la normalisation les répare
const abime = { format: 'x', pages: [{ orientation: 'rond', cases: [{ id: 'c1', x: 0, y: 0, w: 900, h: 10 }], elements: [{ type: 'licorne' }, { type: 'bulle', id: 'b', x: 1, y: 1, w: 5, h: 5, forme: 'carree' }, { type: 'fond', id: 'f', decor: 'lune', case: 'c9' }] }] };
verifier(F.validerDocument(abime).length >= 5, 'la validation ne voit pas les défauts');
const repare = F.normaliserDocument(abime);
verifier(F.validerDocument(repare).length === 0, `normalisation incomplète : ${F.validerDocument(repare).join(' ; ')}`);
verifier(F.validerDocument(F.normaliserDocument(null)).length === 0, 'normaliser(null) invalide');

// 5. Aller-retour par l'adresse (#bd=…)
const code = await F.encoderDoc(n);
verifier(code[0] === 'z', 'encoderDoc ne compresse pas (CompressionStream absent ?)');
const retour = await F.decoderDoc(code);
verifier(JSON.stringify(retour) === JSON.stringify(n), 'encoder puis décoder ne redonne pas le même document');
verifier(/^livre\.html\?l=creer\/atelier-bd#bd=z/.test(await F.adresseDocument(n)), 'adresseDocument');
verifier(F.adresseExemple('chat-1') === 'livre.html?l=creer/atelier-bd&exemple=chat-1', 'adresseExemple');

// 6. Tous les décors, autocollants et variantes de personnage se dessinent
for (const id of Object.keys(DECORS)) verifier(!/NaN|undefined/.test(DECORS[id].dessin()), `décor ${id}`);
for (const id of Object.keys(AUTOCOLLANTS)) verifier(!/NaN|undefined/.test(AUTOCOLLANTS[id].dessin), `autocollant ${id}`);
for (const [cle, choix] of Object.entries(CHOIX_PERSO)) for (const c of choix) { const s = svgPersonnage({ [cle]: c.id }); verifier(!/NaN|undefined/.test(s) && !attributsDoubles(s).length, `personnage ${cle}=${c.id}`); }
for (const id of Object.keys(DECORS)) verifier(!attributsDoubles(DECORS[id].dessin()).length, `décor ${id} : attribut en double`);
for (const id of Object.keys(AUTOCOLLANTS)) verifier(!attributsDoubles(AUTOCOLLANTS[id].dessin).length, `autocollant ${id} : attribut en double`);

// 7. Les exemples des livres « Raconter une histoire » (s'ils sont là) suivent le format
const dossier = path.join(racine, 'rayons/creer/histoire/exemples');
let nEx = 0;
if (existsSync(dossier)) for (const fich of readdirSync(dossier).filter((x) => x.endsWith('.json'))) {
  nEx++;
  const pbs = F.validerDocument(JSON.parse(readFileSync(path.join(dossier, fich), 'utf8')));
  verifier(pbs.length === 0, `exemple ${fich} : ${pbs.join(' ; ')}`);
}

console.log(`${Object.keys(F.MODELES).length} modèles × 2 orientations, ${Object.keys(DECORS).length} décors, ${Object.keys(AUTOCOLLANTS).length} autocollants, ${nEx} exemple(s) d'histoire`);
console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
process.exit(erreurs.length ? 1 : 0);
