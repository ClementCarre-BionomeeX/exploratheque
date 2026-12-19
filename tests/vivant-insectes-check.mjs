// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les faits, la clé, les calculs et chaque nombre écrit dans les livres de la planche Insectes (rayon Vivant).
// usage : node tests/vivant-insectes-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INS = path.join(RACINE, 'rayons/vivant/insectes');
// les modules des livres lisent leurs données avec fetch : on sert les fichiers du disque
globalThis.fetch = async (u) => { const t = readFileSync(fileURLToPath(String(u)), 'utf8'); return { ok: true, json: async () => JSON.parse(t), text: async () => t }; };

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { n++; const ok = typeof b === 'number' ? Math.abs(a - b) <= e : String(a) === String(b); if (!ok) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits : citation présente dans le fichier brut, valeurs présentes dans la citation ----------
const F = JSON.parse(readFileSync(path.join(INS, 'donnees/faits.json'), 'utf8'));
const MOTS = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 14: 'fourteen', 20: 'twenty', 1000000: 'a million' };
const brut = (f) => norm(readFileSync(path.join(INS, 'donnees/brut', f), 'utf8'));
for (const [cle, f] of Object.entries(F)) {
  vrai(`fait ${cle} : citation dans ${f.src}`, brut(f.src).includes(norm(f.cite)));
  const vals = Array.isArray(f.v) ? f.v : f.v === null ? [] : [f.v];
  const c = f.cite.replace(/,(?=\d{3})/g, '');
  for (const x of vals) vrai(`fait ${cle} : ${x} dans la citation`, (c.match(/\d+(?:\.\d+)?/g) || []).some((k) => Number(k) === x) || (MOTS[x] && new RegExp(`\\b${MOTS[x]}\\b`, 'i').test(f.cite)));
  vrai(`fait ${cle} : adresse de la source`, /^https:\/\//.test(f.url || ''));
}

// ---------- 2. La clé de détermination ----------
const C = JSON.parse(readFileSync(path.join(INS, 'donnees/cle.json'), 'utf8'));
for (const [q, d] of Object.entries(C.questions)) vrai(`question ${q} : citation dans ${d.src}`, brut(d.src).includes(norm(d.cite)));
const A = await import(pathToFileURL(path.join(INS, 'arbre.js')));
const grande = A.arbreDuLivre(C);
for (const [id, a] of Object.entries(C.animaux)) {
  const s = A.suivre(grande, a.r);
  vrai(`clé du livre : ${id} arrive à son groupe (${a.groupe})`, s.feuille && s.feuille.groupe === a.groupe);
  vrai(`photo de ${id}`, readdirSync(path.join(INS, 'images')).includes(`${id}.jpg`));
}
// chaque groupe de la clé est une feuille, une seule fois
const feuillesLivre = []; (function f(x) { if (x.groupe) feuillesLivre.push(x.groupe); else { f(x.oui); f(x.non); } })(grande);
egal('clé du livre : une feuille par groupe', feuillesLivre.length, new Set(feuillesLivre).size);
egal('clé du livre : tous les groupes', new Set(feuillesLivre).size, Object.keys(C.groupes).length);
// chaque défi peut être résolu (recherche complète) et une clé vide n'est pas « finie »
function resoluble(anim) {
  if (anim.length <= 1) return true;
  return Object.keys(C.questions).some((q) => { const r = A.couper(C, A.feuille(anim), q); return r.ok && resoluble(r.oui) && resoluble(r.non); });
}
for (const d of C.defis) {
  vrai(`${d.titre} : résoluble`, resoluble(d.animaux));
  vrai(`${d.titre} : pas fini au départ`, !A.finie(A.feuille(d.animaux)));
  // une clé construite au hasard (questions qui coupent) : k − 1 questions, et vérifiée sans problème
  let racine = A.feuille(d.animaux);
  for (let garde = 0; garde < 50 && !A.finie(racine); garde++) {
    const f = A.feuilles(racine).find((x) => x.animaux.length > 1);
    for (const q of Object.keys(C.questions)) { const r = A.couper(C, f, q); if (r.ok && resoluble(r.oui) && resoluble(r.non)) { f.question = q; f.oui = A.feuille(r.oui); f.non = A.feuille(r.non); delete f.animaux; break; } }
  }
  egal(`${d.titre} : k − 1 questions`, A.nbQuestions(racine), d.animaux.length - 1);
  egal(`${d.titre} : clé vérifiée`, A.verifier(C, racine, d.animaux).length, 0);
}
vrai('une question qui ne sépare pas est refusée', !A.couper(C, A.feuille(['hanneton', 'lucane']), 'elytres').ok);
vrai('réponse inconnue refusée', A.couper(C, A.feuille(['lucane', 'hanneton']), 'lamelles').raison === 'inconnu');
egal('profondeur minimale pour 8 bêtes', A.profondeurMin(8), 3);
egal('profondeur minimale pour 6 bêtes', A.profondeurMin(6), 3);
// le défi 2 : « impossible de couper en deux moitiés » (chaque question ne met qu'une famille du côté oui)
{
  const d2 = C.defis[1].animaux;
  for (const q of Object.keys(C.questions)) { const r = A.couper(C, A.feuille(d2), q); if (r.ok) vrai(`défi 2 : ${q} ne met qu'une bête du côté oui`, r.oui.length === 1); }
}
// défi 3 : « 8 bêtes → 7 questions »
egal('défi 3 : 8 bêtes', C.defis[2].animaux.length, 8);

// ---------- 3. Les calculs des livres ----------
const L = async (id) => (await import(pathToFileURL(path.join(RACINE, `rayons/vivant/livres/${id}.js`))));
const v = (k) => F[k].v;
const R = await L('records-insectes');
egal('30 kg × 1141', R.calc.tirer(30), 30 * 1141);
egal('voitures pour 30 kg', Math.round(R.calc.voitures(30)), Math.round(34230 / 1042));
egal('puce : 1,35 m × 110', R.calc.sautLong(1.35), 1.35 * 110);
egal('cicindèle : km/h pour 1,35 m', R.calc.course(1.35), 1.35 * 125 * 3.6, 1e-9);
const M = await L('metamorphose');
egal('coccinelle : larve = 6 × 7 − 4 − 8', M.VIES.coccinelle.stades.larve[0], 30);
{ const p = M.partLarve('hanneton'); vrai('hanneton : « presque toute sa vie » en larve (> 90 %)', p[0] > 0.9 && p[1] > 0.9); }
const Cp = await L('compter-insectes');
egal('tortues : 10 × 15 ÷ 5', Cp.petersen(...v('tortues')), 30);
{
  const petit = Cp.serie(200, 10, 10, 500, 1), grand = Cp.serie(200, 80, 80, 500, 1);
  vrai('500 prairies : les gros filets se resserrent', grand.dans20 > petit.dans20 + 0.3);
  vrai('500 prairies : petits filets, parfois aucun marqué repris', petit.zero > 0);
  vrai('500 prairies : gros filets, médiane proche du vrai', Math.abs(grand.mediane - 200) < 15);
  const e = Cp.experience(50, 50, 10); egal('tout marqué → estimation exacte', e.estimation, 50);
}
// le graphique des 500 prairies et la formule de Chapman
{
  egal('10 × 10 ÷ 3 ≈ 33', Math.round(Cp.petersen(10, 10, 3)), 33);
  egal('réponses possibles avec 10 et 10', Cp.reponsesPossibles(10, 10).map((x) => Math.round(x.estimation)).join(), '100,50,33,25,20');
  egal('80 × 80 ÷ 32', Cp.petersen(80, 80, 32), 200); egal('80 × 80 ÷ 33 ≈ 194', Math.round(Cp.petersen(80, 80, 33)), 194);
  egal('Chapman tortues = 28,3 (source)', Math.round(Cp.chapman(...v('tortues')) * 10) / 10, 28.3);
  egal('Chapman tortues tronqué = fait chapmanTortues', Math.floor(Cp.chapman(...v('tortues'))), v('chapmanTortues'));
  const p10 = Cp.serie(200, 10, 10, 500, 10010), p80 = Cp.serie(200, 80, 80, 500, 80080);
  vrai('10 et 10 : aucune réponse ne peut atteindre 200', Math.max(...p10.est) <= 100);
  egal('10 et 10 : jamais à moins de 20 % (simple)', p10.dans20, 0); egal('10 et 10 : jamais à moins de 20 % (Chapman)', p10.chapman.dans20, 0);
  vrai('10 et 10 : souvent aucun marqué repris', p10.zero > 200);
  vrai('80 et 80 : la plupart à moins de 20 %', p80.dans20 > 0.6 && p80.chapman.dans20 > 0.6);
  egal('tous les « 0 repris » comptés', p10.zero + p10.est.length, 500);
}
egal('un quart : 4 × 400 000', 4 * v('especesColeopteres'), 1600000);
const G = await L('pas-de-geant');
{ const a = G.agrandir(10); egal('× 10 : poids', a.poids, 1000); egal('× 10 : force', a.force, 100); egal('× 10 : charge', a.charge, 10); }
{ const a = G.agrandir(20); egal('× 20 : diffusion', a.diffusion, 400); egal('lucane × 20 en cm', v('lucaneMale') * 20, 150); }
egal('cube × 2 : surface 24 m² (6 faces de 2 × 2)', 6 * 2 * 2, v('cubeDouble')[1]);
egal('cube × 2 : volume 8 m³', 2 ** 3, v('cubeDouble')[2]);
const O = await import(pathToFileURL(path.join(INS, 'optique.js')));
{
  const nEau = 4 / 3;
  // le pic se trouve là où la formule de Wikipédia prévoit un renforcement : 2 n d cosθ = (m − ½) λ
  for (const d of [250, 300, 450, 600]) {
    const p = O.pic((l) => O.reflexion(l, d, nEau, 0));
    const ms = [1, 2, 3, 4].map((m) => (2 * nEau * d) / (m - 0.5)).filter((l) => l >= 380 && l <= 720);
    vrai(`couche ${d} nm : pic ${p} nm sur un renforcement prévu`, ms.some((l) => Math.abs(l - p) <= 1));
  }
  egal('extinction : 2 n d = λ', O.reflexion(2 * nEau * 300, 300, nEau, 0), 0, 1e-9);
  const p0 = O.pic((l) => O.reflexion(l, 330, nEau, 0)), p60 = O.pic((l) => O.reflexion(l, 330, nEau, 60));
  vrai(`vu de biais, la couleur se décale vers le bleu (${p0} → ${p60} nm)`, p60 < p0);
  const largeur = (k) => { let c = 0; for (let l = 380; l <= 720; l++) if (O.reflexion(l, 400, nEau, 0, k) > 0.5) c++; return c; };
  vrai('10 couches : bosse plus étroite qu\'une seule', largeur(10) < largeur(1) / 3);
  vrai('couleur : rouge pur reconnu', (() => { const c = O.couleurSpectre((l) => (l > 620 ? 1 : 0)); return c[0] > c[1] && c[0] > c[2]; })());
}
const B = await L('bousier-etoiles');
{
  const { hasardGraine } = await import(pathToFileURL(path.join(RACINE, 'commun/outils.js')));
  const h = hasardGraine(2013);
  const moy = (c) => { let s = 0; for (let i = 0; i < 40; i++) s += B.rouler(B.CIELS[c], h).rectitude; return s / 40; };
  const et = moy('etoiles'), vo = moy('voie'), nu = moy('nuages');
  vrai(`bousiers : étoiles (${et.toFixed(2)}) bien plus droit que nuages (${nu.toFixed(2)})`, et > nu + 0.3);
  vrai('bousiers : Voie lactée seule ≈ ciel étoilé', Math.abs(et - vo) < 0.1);
}
const Bo = await L('bombardier');
for (const [k, r] of Object.entries(Bo.REACTIONS)) vrai(`réaction ${k} équilibrée`, Bo.equilibree(r.gauche, r.droite));
vrai('réaction bilan : avec 1 eau, pas équilibrée', !Bo.equilibree(Bo.REACTIONS.bilan.gauche, [[1, 'BQ'], [1, 'H2O']]));
egal('coefficients de la source (catalase)', Bo.REACTIONS.catalase.gauche[0][0], v('reactionCatalase')[0]);
egal('coefficients de la source (bilan : 2 H2O)', Bo.REACTIONS.bilan.droite[1][0], v('reactionBilan')[6]);
{ const a = Bo.compter([[1, 'HQ'], [1, 'H2O2']]); egal('bilan : 6 C', a.C, 6); egal('bilan : 8 H', a.H, 8); egal('bilan : 4 O', a.O, 4); }
egal('hydroquinone : formule de la source', Bo.MOLECULES.HQ.atomes.C, v('hydroquinoneFormule')[0]);
egal('durée d\'un tir : 70 ÷ 500', v('bombardierImpulsions') / v('bombardierCadence'), 0.14);

// ---------- 4. Chaque nombre écrit dans les textes ----------
// Autorisés : les valeurs des faits (et leurs dérivées simples), les petits nombres de raisonnement (0 à 12),
// et les nombres listés ci-dessous, chacun avec sa justification.
const EXPLIQUES = {
  'cle-determination': { 14: 'pattes du cloporte (fait pattes14 de cle.json)', 8: '2 × 2 × 2', 2: '', 3: '' },
  'scarabee-loupe': { 2017: 'année de l\'article de Saito (fait saitoTransparent)' },
  metamorphose: Object.fromEntries(M.partLarve('hanneton').map((p) => [Math.round(p * 100), 'part de la vie en larve, calculée par partLarve'])),
  'records-insectes': { 30: 'exemple de calcul choisi', 34230: '30 × 1141', 33: 'voitures pour 30 kg (34230 ÷ 1042)', 20: 'bouton « 20 kg »', 50: 'bouton « 50 kg »', '1,80': 'bouton « adulte de 1,80 m »', '3,6': '1 m/s = 3,6 km/h' },
  'compter-insectes': { 1600000: '4 × 400 000', 500: 'nombre de simulations', 200: 'prairie de la simulation', 80: 'bouton 80', 30: '10 × 3 tortues', 20: '« moins de 20 % »', 1: '',
    100: '10 × 10 ÷ 1', 50: '10 × 10 ÷ 2', 33: '10 × 10 ÷ 3', 25: '10 × 10 ÷ 4', 32: 'exemple 80 × 80 ÷ 32', 194: '80 × 80 ÷ 33', 16: '15 + 1 (Chapman)', '28,3': 'Chapman tortues 11 × 16 ÷ 6 − 1' },
  'pas-de-geant': { 1000: '10 × 10 × 10', 100: '10 × 10', 20: 'curseur × 20', 400: '20 × 20', '1,5': '7,5 cm × 20', 27: '3 × 3 × 3', 9: '3 × 3', 359: 'arrondi de 358,86 (fait carbonifereDates)', 299: 'arrondi de 298,9 (fait carbonifereDates)' },
  'couleurs-insectes': { 250: 'bouton « 250 nm »', 450: 'bouton « 450 nm »', 60: 'bouton « 60° »', 10: 'bouton « 10 couches »' },
  'bousier-etoiles': { 80: 'objectif du jeu (80 %)', 12: 'bousiers simulés par ciel' },
  bombardier: { 1990: 'année de l\'article de Dean (PubMed)', 2015: 'année de l\'article d\'Arndt (PubMed)', '0,14': '70 ÷ 500', 2000: 'bouton ralenti × 2 000', 4: '', 8: '' },
};
const valeursFaits = new Set();
const ajouter = (x) => { if (typeof x !== 'number') return; for (const y of [x, x * 1000, x / 1000, x * 100, x / 100, x * 10, x / 10]) valeursFaits.add(Math.round(y * 1000) / 1000); };
for (const f of Object.values(F)) (Array.isArray(f.v) ? f.v : [f.v]).forEach(ajouter);
for (const q of Object.values(C.questions)) (q.cite.match(/\d+/g) || []).map(Number).forEach(ajouter);
const livreFaux = { lire: (k, d) => d, params: new URLSearchParams() };
const appFausse = {};
for (const id of Object.keys(EXPLIQUES)) {
  const def = (await L(id)).default;
  let texte = '';
  for (const p of def.pages) texte += ' ' + (typeof p.texte === 'function' ? p.texte(livreFaux, appFausse) : p.texte) + ' ' + (p.titre || '');
  texte += ' ' + def.titre + ' ' + (def.sousTitre || '');
  const lisible = texte.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\[[^\]]*\]/g, ' ') // les étiquettes de source [Wikipédia …]
    .replace(/[A-Z][a-z]?\d/g, ' ') // formules chimiques (H2O, C6…)
    .replace(/livre\.html\?\S+/g, ' ');
  const nombres = lisible.match(/\d[\d   ]*(?:,\d+)?/g) || [];
  for (const brutN of nombres) {
    const t = brutN.trim().replace(/[   ]/g, '');
    if (!t) continue;
    const x = Number(t.replace(',', '.'));
    const ok = (Number.isInteger(x) && x <= 12) || valeursFaits.has(Math.round(x * 1000) / 1000) || t in EXPLIQUES[id] || x in EXPLIQUES[id];
    vrai(`${id} : le nombre « ${t} » vient d'un fait ou d'un calcul expliqué`, ok);
  }
}

// ---------- 4 bis. Hypothèse d'abord (règle du 19/12) ----------
// Chaque page convertie place sa boîte « Mon hypothèse » dans le texte, et la réponse écrite n'apparaît qu'après
// (data-quand="hypothese-<id>") : la phrase témoin ne doit pas se trouver avant ce bloc.
const HYPOTHESES = {
  'records-insectes': [[1, 'voitures', 'soit environ'], [2, 'piege', 'ne pourrait pas'], [5, 'saut', 'Montre-moi pour un adulte'], [6, 'course', null]],
  'pas-de-geant': [[1, 'cube3', 'le volume × 27'], [2, 'charge', 'doit porter <b>10 fois plus'], [4, 'etouffe', '<b>400 fois</b>']],
  'couleurs-insectes': [[3, 'biais', 'se décale vers le <b>bleu'], [4, 'empile', 'devient <b>étroite'], [6, 'lunettes', 'paraît <b>sans couleur']],
  metamorphose: [[4, 'larve', '<b>30 jours</b>'], [5, 'part', ' %</b> et']],
  'scarabee-loupe': [[1, 'pronotum', 'Montre-moi le piège'], [4, 'ailes', 'Un scarabée a <b>quatre ailes'], [5, 'origami', 'scarabée les <b>plie']],
  'bousier-etoiles': [[4, 'nuages', 'ils n\'y arrivaient plus'], [5, 'voie', 'roulaient <b>aussi bien'], [6, 'douze', 'ce sont des gribouillis']],
  bombardier: [[3, 'catalase', '4 hydrogènes et 4 oxygènes'], [4, 'eau', 'Il faut <b>2</b>'], [6, 'duree', 'Plus court qu\'un clin']],
  'compter-insectes': [[4, 'filets', 'se <b>resserrent'], [5, 'deux-cents', '<b>aucune</b> de ces réponses'], [6, 'oiseaux', 'Trop grande']],
  'cle-determination': [[5, 'defi1', null], [6, 'defi2', null], [7, 'defi3', null]],
};
for (const [id, liste] of Object.entries(HYPOTHESES)) {
  const def = (await L(id)).default;
  for (const [page, h, temoin] of liste) {
    const p = def.pages[page - 1];
    const t = typeof p.texte === 'function' ? p.texte(livreFaux, appFausse) : p.texte;
    vrai(`${id} p${page} : boîte « Mon hypothèse » ${h} dans le texte`, t.includes(`data-hypothese="${h}"`));
    vrai(`${id} p${page} : hypothèse ${h} placée par l'entrée de la page`, /placerHypothese|pageDefi/.test(String(p.entree)));
    if (!temoin) continue;
    const bloc = t.indexOf(`data-quand="hypothese-${h}"`);
    vrai(`${id} p${page} : réponse écrite cachée jusqu'à l'hypothèse ${h}`, bloc >= 0 && t.indexOf(temoin) > bloc);
  }
}

// ---------- 5. Les espèces déclarées pour les fiches ----------
const E = JSON.parse(readFileSync(path.join(INS, 'donnees/especes-insectes.json'), 'utf8'));
for (const e of E) {
  vrai(`espèce ${e.id} : champs obligatoires`, e.id && e.nomFr && e.nomLatin && e.groupe && 'taille_m' in e && 'profondeur_m' in e && 'poids_kg' in e && Array.isArray(e.faits));
  vrai(`espèce ${e.id} : photo présente`, !e.photo || readdirSync(path.join(INS, 'images')).includes(path.basename(e.photo.fichier)));
  for (const f of e.faits) vrai(`espèce ${e.id} : citation`, brut(path.basename(f.source.brut)).includes(norm(f.source.citation)));
}
const credits = readFileSync(path.join(INS, 'images/CREDITS.md'), 'utf8');
for (const fic of readdirSync(path.join(INS, 'images')).filter((x) => x.endsWith('.jpg'))) vrai(`crédit de ${fic}`, credits.includes(`| ${fic} |`));

console.log(erreurs.length ? erreurs.join('\n') + `\n${erreurs.length} erreur(s) sur ${n} vérifications` : `${n} vérifications, aucune erreur`);
process.exit(erreurs.length ? 1 : 0);
