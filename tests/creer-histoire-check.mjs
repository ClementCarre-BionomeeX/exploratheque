// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie la planche « Raconter une histoire » : chaque mot savant tracé jusqu'à sa source (citation mot pour mot dans le
// wikitexte de la révision citée), les BD d'exemple (fichiers .json identiques à exemples-source.js, valides selon
// rayons/creer/bd/format.js), le squelette du plan d'histoire, les cartes et les dés.
// usage : node tests/creer-histoire-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HIS = path.join(RACINE, 'rayons/creer/histoire');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
// localStorage factice (commun.js le lit dans des fonctions seulement)
globalThis.localStorage = { _: {}, getItem(k) { return this._[k] ?? null; }, setItem(k, v) { this._[k] = String(v); }, removeItem(k) { delete this._[k]; } };

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b) => { n++; if (String(a) !== String(b)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Faits ----------
const { FAITS, SOURCES } = await imp('rayons/creer/histoire/faits.js');
const brut = {};
for (const [cle, s] of Object.entries(SOURCES)) {
  const j = JSON.parse(readFileSync(path.join(HIS, 'donnees/brut', s.fichier), 'utf8'));
  const page = j.query.pages[0];
  brut[cle] = norm(page.revisions[0].slots.main.content);
  egal(`source ${cle} : révision citée`, page.revisions[0].revid, new URL(s.url).searchParams.get('oldid'));
}
for (const [cle, f] of Object.entries(FAITS)) {
  vrai(`fait ${cle} : source connue`, SOURCES[f.src]);
  vrai(`fait ${cle} : citation dans ${SOURCES[f.src]?.fichier}`, brut[f.src]?.includes(norm(f.cite)));
}
vrai('Greimas : 1966 dans la citation', FAITS.greimas.cite.includes('1966'));
vrai('schéma : 5 éléments dans la citation', FAITS.schemaCinq.cite.includes('5 éléments'));
const sourcesMd = readFileSync(path.join(HIS, 'donnees/SOURCES.md'), 'utf8');
for (const s of Object.values(SOURCES)) {
  vrai(`SOURCES.md cite ${s.fichier}`, sourcesMd.includes(s.fichier));
  vrai(`SOURCES.md donne la révision de ${s.fichier}`, sourcesMd.includes(new URL(s.url).searchParams.get('oldid')));
}
const fichiersBruts = readdirSync(path.join(HIS, 'donnees/brut'));
for (const f of fichiersBruts) vrai(`brut/${f} est une source déclarée`, Object.values(SOURCES).some((s) => s.fichier === f));
// les livres n'utilisent que des faits qui existent
const livres = ['histoire-heros', 'histoire-obstacle', 'histoire-chemin', 'histoire-ameliorer', 'histoire-libre'];
for (const l of livres) {
  const src = readFileSync(path.join(RACINE, 'rayons/creer/livres', `${l}.js`), 'utf8');
  for (const m of src.matchAll(/sourceHTML\(([^)]*)\)/g)) for (const c of m[1].match(/'([A-Za-z]+)'/g) || []) vrai(`${l} : le fait ${c} existe`, FAITS[c.slice(1, -1)]);
  vrai(`${l} : en-tête SPDX`, src.startsWith('// SPDX-License-Identifier: LGPL-3.0-or-later'));
  vrai(`${l} : jamais imposé (« tu peux inventer » ou « pas des règles »)`, /JAMAIS_OBLIGE|pas des règles|pas une règle/.test(src));
}

// ---------- 2. Les BD d'exemple ----------
const F = await imp('rayons/creer/bd/format.js');
const X = await imp('rayons/creer/histoire/exemples-source.js');
const tous = X.tousLesExemples();
egal('nombre d\'exemples (paires × 2)', tous.length, X.PAIRES.length * 2);
vrai('au moins 5 paires', X.PAIRES.length >= 5);
const surDisque = readdirSync(path.join(HIS, 'exemples')).filter((f) => f.endsWith('.json'));
egal('fichiers .json = exemples', surDisque.sort().join(), tous.map((t) => `${t.id}.json`).sort().join());
for (const { id, def } of tous) {
  const fichier = JSON.parse(readFileSync(path.join(HIS, 'exemples', `${id}.json`), 'utf8'));
  egal(`${id} : fichier à jour (node rayons/creer/histoire/fabriquer-exemples.mjs)`, JSON.stringify(fichier), JSON.stringify(X.construireBD(def)));
  const pb = F.validerDocument(fichier);
  vrai(`${id} : valide selon format.js ${pb.join(' ; ')}`, pb.length === 0);
  const norme = F.normaliserDocument(fichier);
  egal(`${id} : la normalisation garde tous les éléments`, norme.pages[0].elements.length, fichier.pages[0].elements.length);
  vrai(`${id} : rendu SVG`, F.svgPage(norme).startsWith('<svg'));
  for (const e of fichier.pages[0].elements) if (e.type !== 'fond') {
    const c = fichier.pages[0].cases.find((k) => k.id === e.case);
    vrai(`${id} : ${e.id} dans sa case`, c && e.x >= c.x - 0.5 && e.x + e.w <= c.x + c.w + 0.5 && e.y >= c.y - 25);
  }
  egal(`${id} : adresse de l'atelier`, F.adresseExemple(id), `livre.html?l=creer/atelier-bd&exemple=${id}`);
}
for (const p of X.PAIRES) vrai(`paire ${p.id} : la version « après » a au moins autant de cases`, X.construireBD(p.bon).pages[0].cases.length >= Math.min(3, X.construireBD(p.mauvais).pages[0].cases.length));

// ---------- 3. Plan d'histoire → BD ----------
const L = await imp('rayons/creer/livres/histoire-libre.js');
const C = await imp('rayons/creer/histoire/commun.js');
const fiche = { ...C.nouvelleFiche(), nom: 'Zéphyr', perso: { ...C.PERSO_DEFAUT, espece: 'chat', accessoire: 'couronne' } };
for (const deux of [false, true]) {
  const plan = { titre: 'Essai', deuxPeripeties: deux, textes: { si: 'Il était une fois Zéphyr.', ep: 'Un jour…', pe: 'Alors…', pe2: 'Puis…', er: 'Tout à coup…', sf: 'Finalement…' } };
  const doc = L.bdDuPlan(plan, fiche);
  const pb = F.validerDocument(doc);
  vrai(`plan (${deux ? 6 : 5} étapes) : BD valide ${pb.join(' ; ')}`, pb.length === 0);
  egal(`plan (${deux ? 6 : 5} étapes) : une case par étape`, doc.pages[0].cases.length, deux ? 6 : 5);
  egal(`plan : récitatifs`, doc.pages[0].elements.filter((e) => e.type === 'recitatif').length, deux ? 6 : 5);
  egal('plan : le héros devient un personnage BD', F.normaliserDocument(doc).personnages[0].oreilles, 'chat');
  egal('plan : la couronne suit', F.normaliserDocument(doc).personnages[0].accessoire, 'couronne');
}
vrai('plan vide : BD valide quand même', F.validerDocument(L.bdDuPlan({}, null)).length === 0);
for (const esp of ['enfant', 'chat', 'robot', 'dragon', 'lapin']) {
  const bd = C.ficheVersPersoBD({ nom: 'x', perso: { ...C.PERSO_DEFAUT, espece: esp } });
  const propre = (await imp('rayons/creer/bd/personnage.js')).normaliserPerso(bd);
  for (const k of Object.keys(bd)) egal(`perso ${esp} : ${k} accepté par la fabrique BD`, propre[k], bd[k]);
}

// ---------- 4. Frise, dés, histoires libres ----------
const Fr = await imp('rayons/creer/histoire/frise.js');
egal('5 étapes', Fr.ETAPES.length, 5);
egal('histoire de Tom : une carte par étape, dans l\'ordre', Fr.HISTOIRE_TOM.map((c) => c.etape).join(), Fr.ETAPES.map((e) => e.id).join());
vrai('situation initiale à l\'imparfait', /_[^_]+_/.test(Fr.HISTOIRE_TOM[0].texte) && !/\*/.test(Fr.HISTOIRE_TOM[0].texte));
vrai('péripéties au passé simple', /\*[^*]+\*/.test(Fr.HISTOIRE_TOM[2].texte));
egal('texte sans marques', Fr.texteCarte('il *grimpa* et _vivait_'), 'il grimpa et vivait');
const D = await imp('rayons/creer/histoire/des.js');
const t0 = D.lancerDes({}, {}, () => 0);
for (const d of D.ORDRE_DES) egal(`dé ${d} : première face`, t0[d], D.FACES[d].faces[0]);
egal('dé gardé', D.lancerDes(t0, { heros: true }, () => 0.99).heros, t0.heros);
vrai('amorce', D.amorce(t0).startsWith('Il était une fois'));
egal('six histoires libres', L.LIBRES.length, 6);

// ---------- 5. Pas de mots morbides dans les textes inventés ----------
const textes = [readFileSync(path.join(HIS, 'exemples-source.js'), 'utf8'), ...livres.map((l) => readFileSync(path.join(RACINE, 'rayons/creer/livres', `${l}.js`), 'utf8'))].join('\n');
for (const m of ['mort', 'noy', 'tué', 'sang', 'malad']) vrai(`pas de « ${m} »`, !new RegExp(`\\b${m}`, 'i').test(textes));

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
