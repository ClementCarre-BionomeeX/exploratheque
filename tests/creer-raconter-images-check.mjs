// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le livre « Raconter en images » sans navigateur :
//  1. chaque fait tracé jusqu'à sa source (citation mot pour mot dans le wikitexte de la révision citée) ;
//  2. les histoires (5 moments clés qui suivent le schéma narratif, détails, plans conseillés) et les petits jeux ;
//  3. la mise en page (cases dans la feuille A4, sans se chevaucher, dans l'ordre de lecture, grande case plus haute),
//     le dessin d'une case (gros plan > plan moyen > plan large ; textes dans la case) ;
//  4. le document envoyé à l'atelier : valide selon rayons/creer/bd/format.js, et intact après encodage #bd=….
// usage : node tests/creer-raconter-images-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMG = path.join(RACINE, 'rayons/creer/images');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
globalThis.localStorage = { _: {}, getItem(k) { return this._[k] ?? null; }, setItem(k, v) { this._[k] = String(v); }, removeItem(k) { delete this._[k]; } };

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b) => { n++; if (String(a) !== String(b)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Faits ----------
const { FAITS, SOURCES } = await imp('rayons/creer/images/faits.js');
const brut = {};
for (const [cle, s] of Object.entries(SOURCES)) {
  const page = JSON.parse(readFileSync(path.join(IMG, 'donnees/brut', s.fichier), 'utf8')).query.pages[0];
  brut[cle] = norm(page.revisions[0].slots.main.content);
  egal(`source ${cle} : révision citée`, page.revisions[0].revid, new URL(s.url).searchParams.get('oldid'));
}
for (const [cle, f] of Object.entries(FAITS)) {
  vrai(`fait ${cle} : source connue`, SOURCES[f.src]);
  vrai(`fait ${cle} : citation dans ${SOURCES[f.src]?.fichier}`, brut[f.src]?.includes(norm(f.cite)));
}
// ce que le livre affirme correspond bien aux citations
vrai('plan général : « situe l\'action »', /situe l’action/.test(FAITS.planGeneral.cite));
vrai('plan moyen : « en entier »', /en entier/.test(FAITS.planMoyen.cite));
vrai('gros plan : « émotions »', /émotions/.test(FAITS.grosPlan.cite));
vrai('lecture : coin supérieur gauche → inférieur droit', /coin supérieur gauche/.test(FAITS.caseLecture.cite) && /coin inférieur droit/.test(FAITS.caseLecture.cite));
vrai('gouttière : passage du temps', /passage du temps/.test(FAITS.gouttiereTemps.cite));
vrai('récitatif : ni le dessin ni les dialogues', /ni par le \[\[dessin\]\] ni par les \[\[dialogue\]\]s/.test(FAITS.recitatifDef.cite));
vrai('transitions : les quatre passages du livre sont dans la liste de McCloud', ['De moment à moment', "D'action à action", 'De sujet à sujet', 'De scène à scène'].every((t) => brut.case.includes(t)));
const sourcesMd = readFileSync(path.join(IMG, 'donnees/SOURCES.md'), 'utf8');
for (const s of Object.values(SOURCES)) {
  vrai(`SOURCES.md cite ${s.fichier}`, sourcesMd.includes(s.fichier));
  vrai(`SOURCES.md donne la révision de ${s.fichier}`, sourcesMd.includes(new URL(s.url).searchParams.get('oldid')));
}
for (const f of readdirSync(path.join(IMG, 'donnees/brut'))) vrai(`brut/${f} est une source déclarée`, Object.values(SOURCES).some((s) => s.fichier === f));
vrai('credits.html liste les sources du livre', readFileSync(path.join(RACINE, 'credits.html'), 'utf8').includes('rayons/creer/images/donnees/SOURCES.md'));

// le livre : en-têtes, faits cités existants, jamais imposé, catalogue
const src = readFileSync(path.join(RACINE, 'rayons/creer/livres/raconter-images.js'), 'utf8');
for (const m of src.matchAll(/sourceHTML\(([^)]*)\)/g)) for (const c of m[1].match(/'([A-Za-z]+)'/g) || []) vrai(`livre : le fait ${c} existe`, FAITS[c.slice(1, -1)]);
for (const f of ['rayons/creer/livres/raconter-images.js', 'rayons/creer/images/histoires.js', 'rayons/creer/images/faits.js', 'tests/creer-raconter-images.cjs']) vrai(`${f} : en-tête SPDX`, readFileSync(path.join(RACINE, f), 'utf8').startsWith('// SPDX-License-Identifier: LGPL-3.0-or-later'));
vrai('livre : « jamais obligé » rappelé', (src.match(/JAMAIS_OBLIGE/g) || []).length >= 3);
vrai('livre : aucun envoi réseau', !/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(src));
const cat = (await imp('rayons/creer/catalogue.js')).default;
const planche = cat.planches.find((p) => p.livres.some((l) => l.id === 'raconter-images'));
egal('catalogue : planche 🎨, entre bd-lire et atelier-bd', planche && planche.livres.map((l) => l.id).join(), 'bd-lire,raconter-images,atelier-bd');
vrai('catalogue : publié (pas « bientôt »)', !planche.livres.find((l) => l.id === 'raconter-images').bientot);

// ---------- 2. Histoires et jeux ----------
const H = await imp('rayons/creer/images/histoires.js');
const F = await imp('rayons/creer/bd/format.js');
const { AUTOCOLLANTS } = await imp('rayons/creer/bd/autocollants.js');
const { DECORS } = await imp('rayons/creer/bd/decors.js');
for (const h of H.HISTOIRES) {
  const cles = h.phrases.filter((p) => p.role === 'cle');
  egal(`${h.id} : les moments clés suivent le schéma narratif`, cles.map((p) => p.etape).join(), 'si,ep,pe,er,sf');
  vrai(`${h.id} : au moins deux détails`, h.phrases.filter((p) => p.role === 'detail').length >= 2);
  vrai(`${h.id} : ids uniques`, new Set(h.phrases.map((p) => p.id)).size === h.phrases.length);
  egal(`${h.id} : choisir les moments clés réussit`, H.verifierChoix(h.id, cles.map((p) => p.id)).ok, true);
  const detail = h.phrases.find((p) => p.role === 'detail');
  egal(`${h.id} : un détail en plus est signalé`, H.verifierChoix(h.id, [...cles.map((p) => p.id), detail.id]).details.length, 1);
  egal(`${h.id} : un moment clé oublié est signalé`, H.verifierChoix(h.id, cles.slice(1).map((p) => p.id)).manquent[0].id, cles[0].id);
  for (const p of h.phrases) {
    const m = p.moment;
    vrai(`${p.id} : décor connu`, DECORS[m.decor]);
    vrai(`${p.id} : plan conseillé connu`, H.PLAN[m.plan]);
    vrai(`${p.id} : pourquoi ce plan`, m.pourquoi && m.pourquoi.length > 10);
    vrai(`${p.id} : une explication`, p.dit && p.dit.length > 10);
    for (const o of m.objets) vrai(`${p.id} : autocollant ${o.nom} connu`, AUTOCOLLANTS[o.nom]);
    for (const a of m.acteurs) vrai(`${p.id} : acteur connu ${a.qui}`, ['lou', 'tom'].includes(a.qui) && H.EXPRESSIONS.some(([v]) => v === a.expression));
    for (const t of m.textes) vrai(`${p.id} : texte de type connu ${t.type}`, H.TYPES_TEXTE.some((x) => x.id === t.type) && t.texte);
  }
  // le plan large conseillé au début : c'est ce que dit le livre
  vrai(`${h.id} : pas de gros plan pour le tout premier moment`, cles[0].moment.plan !== 'gros');
}
const L = await imp('rayons/creer/livres/raconter-images.js');
for (const q of L.UNE_CASE) { egal(`une case : « ${q.q} » dessine autant de cases que la réponse`, q.montre.length, q.bon); vrai(`une case : phrases connues ${q.montre}`, q.montre.every((id) => H.phrase(id))); vrai(`une case : « puis/et » ↔ deux cases (${q.q})`, (q.bon === 2) === /puis|, et /.test(q.q)); }
for (const t of L.TEXTES) {
  vrai(`textes : case connue ${t.cas}`, H.phrase(t.cas));
  vrai(`textes : réponse connue ${t.bon}`, ['recitatif', 'bulle', 'onomatopee', 'rien'].includes(t.bon));
  // ce que la case de l'histoire contient vraiment (sauf « rien » : un texte qui répète le dessin)
  if (t.bon !== 'rien') vrai(`textes : « ${t.texte} » est bien un ${t.bon} de l'histoire`, H.phrase(t.cas).moment.textes.some((x) => x.texte === t.texte && (t.bon === 'bulle' ? ['parole', 'cri', 'pensee', 'chuchote'].includes(x.type) : x.type === t.bon)));
}
vrai('textes : au moins deux « rien » (montrer plutôt que dire)', L.TEXTES.filter((t) => t.bon === 'rien').length >= 2);
egal('gouttières : un exemple par passage', L.GOUTTIERES.map((g) => g.bon).sort().join(), L.PASSAGES.map((p) => p.id).sort().join());
for (const p of L.PASSAGES) vrai(`gouttières : ${p.id} a son fait`, FAITS[p.fait]);
for (const g of L.GOUTTIERES) egal(`gouttières : deux cases (${g.bon})`, g.cases().length, 2);
const gs = Object.fromEntries(L.GOUTTIERES.map((g) => [g.bon, g.cases()]));
vrai('gouttière « scène » : le décor change', gs.scene[0].decor !== gs.scene[1].decor);
vrai('gouttière « sujet » : même décor, autre personnage', gs.sujet[0].decor === gs.sujet[1].decor && gs.sujet[0].acteurs[0].qui !== gs.sujet[1].acteurs[0].qui);
vrai('gouttière « moment » : même décor, même personnage', gs.moment[0].decor === gs.moment[1].decor && gs.moment[0].acteurs[0].qui === gs.moment[1].acteurs[0].qui);
egal('ordre : les moments clés du chat dans l\'ordre de l\'histoire', L.ORDRE_IDS.join(), H.moments('chat').map((p) => p.id).join());

// ---------- 3. Mise en page et dessin ----------
const A4 = F.A4.portrait;
const chevauche = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
for (let k = 1; k <= H.MAX_CASES; k++) {
  for (let g = -1; g < k; g++) {
    const cs = H.miseEnPage(k, g);
    const nom = `mise en page ${k} cases, grande ${g}`;
    vrai(`${nom} : dans la feuille`, cs.every((c) => c.x >= F.MARGE - 0.1 && c.y >= F.MARGE - 0.1 && c.x + c.w <= A4.l - F.MARGE + 0.2 && c.y + c.h <= A4.h - F.MARGE + 0.2));
    vrai(`${nom} : sans chevauchement`, cs.every((a, i) => cs.every((b, j) => i === j || !chevauche(a, b))));
    // ordre de lecture : de haut en bas, puis de gauche à droite
    const lu = cs.map((c, i) => ({ c, i })).sort((a, b) => (Math.abs(a.c.y - b.c.y) < 1 ? a.c.x - b.c.x : a.c.y - b.c.y)).map((x) => x.i);
    egal(`${nom} : ordre de lecture`, lu.join(), cs.map((_, i) => i).join());
    if (g >= 0) vrai(`${nom} : la grande case est la plus grande`, cs.every((c, i) => i === g || c.w * c.h < cs[g].w * cs[g].h));
    vrai(`${nom} : la feuille est remplie (dernière case près du bas)`, Math.abs(Math.max(...cs.map((c) => c.y + c.h)) - (A4.h - F.MARGE)) < 0.5);
  }
}
const c0 = { id: 'c1', x: 10, y: 10, w: 120, h: 90 };
const lou = H.caseDepuisPhrase(H.phrase('b5'));
const hauteur = (plan) => H.elementsCase(lou, c0, { plan }).find((e) => e.type === 'personnage').h;
vrai('dessin : gros plan > plan moyen > plan large', hauteur('gros') > hauteur('moyen') && hauteur('moyen') > hauteur('large'));
vrai('dessin : en plan moyen le personnage tient en entier dans la case', (() => { const p = H.elementsCase(lou, c0, { plan: 'moyen' }).find((e) => e.type === 'personnage'); return p.y >= c0.y - 0.5 && p.y + p.h <= c0.y + c0.h + 3; })());
vrai('dessin : le gros plan garde le visage dans la case', (() => { const p = H.elementsCase(lou, c0, { plan: 'gros' }).find((e) => e.type === 'personnage'); const vy = p.y + p.h * 50 / 170, vx = p.x + p.w / 2; return vy > c0.y && vy < c0.y + c0.h && vx > c0.x && vx < c0.x + c0.w; })());
for (const h of H.HISTOIRES) for (const p of h.phrases) for (const plan of ['large', 'moyen', 'gros']) {
  const els = H.elementsCase(H.caseDepuisPhrase(p), c0, { plan });
  for (const e of els.filter((x) => ['bulle', 'recitatif', 'onomatopee'].includes(x.type))) vrai(`${p.id} ${plan} : ${e.type} dans la case`, e.x >= c0.x - 0.1 && e.y >= c0.y - 0.1 && e.x + e.w <= c0.x + c0.w + 0.1 && e.y + e.h <= c0.y + c0.h + 0.1);
  for (const e of els.filter((x) => x.type === 'bulle' && x.queue)) vrai(`${p.id} ${plan} : la pointe de la bulle sort par le bas`, e.queue.y > e.y + e.h);
  vrai(`${p.id} ${plan} : tout est découpé dans sa case`, els.filter((x) => ['fond', 'personnage', 'autocollant'].includes(x.type)).every((x) => x.case === 'c1'));
}

// ---------- 4. Le document pour l'atelier ----------
const docs = [];
for (const h of H.HISTOIRES) {
  const ids = h.phrases.map((p) => p.id);
  for (let k = 1; k <= H.MAX_CASES; k++) docs.push([`${h.id} ${k} premières phrases`, H.decoupageHistoire(h.id, ids.slice(0, k), { plan: 'conseil' })]);
  const d = H.decoupageHistoire(h.id); d.cases[3].grande = true; docs.push([`${h.id} moments clés + grande case`, d]);
}
const mienne = { histoire: 'mienne', titre: 'Ma « BD » <à moi> & co', cases: [H.caseVide('Une phrase'), H.mettreQui(H.caseVide(), 'deux'), H.mettreQui(H.caseVide(), 'personne')] };
mienne.cases[0].textes = [{ type: 'onomatopee', texte: 'BOUM' }, { type: 'pensee', texte: 'Hmm…', qui: 0 }];
mienne.cases[1].plan = 'gros';
docs.push(['mon histoire', mienne]);
const plan = H.decoupageDepuisPlan([{ id: 'si', texte: 'Il était une fois.' }, { id: 'ep', texte: '' }, { id: 'pe', texte: 'Alors.' }, { id: 'pe2', texte: 'Puis.' }, { id: 'er', texte: 'Heureusement.' }, { id: 'sf', texte: 'Finalement.' }],
  { titre: 'Mon plan', heros: { nom: 'Plume', tete: 'rond', peau: '#f6c69c' } });
egal('plan d\'histoire : une case par étape écrite', plan.cases.length, 5);
egal('plan d\'histoire : étapes (pe2 compte comme péripétie)', plan.cases.map((c) => c.etape).join(), 'si,pe,pe,er,sf');
docs.push(['plan d\'histoire avec héros', plan]);
for (const [nom, dec] of docs) {
  const doc = H.bdDuDecoupage(dec);
  egal(`${nom} : document BD valide`, F.validerDocument(doc).join(' ; '), '');
  egal(`${nom} : une case par moment`, doc.pages[0].cases.length, Math.min(dec.cases.length, H.MAX_CASES));
  const normal = F.normaliserDocument(doc);
  egal(`${nom} : rien de perdu en normalisant`, normal.pages[0].elements.length, doc.pages[0].elements.length);
  const retour = await F.decoderDoc(await F.encoderDoc(doc));
  egal(`${nom} : intact après #bd=`, JSON.stringify(retour.pages[0].elements.map((e) => [e.type, e.texte || e.decor || e.persoId || e.nom])), JSON.stringify(normal.pages[0].elements.map((e) => [e.type, e.texte || e.decor || e.persoId || e.nom])));
  vrai(`${nom} : adresse vers l'atelier`, (await F.adresseDocument(doc)).startsWith('livre.html?l=creer/atelier-bd#bd='));
}
egal('plan d\'histoire : le héros est dans le document', H.bdDuDecoupage(plan).personnages.map((p) => p.id).join(), 'lou,tom,heros');
vrai('plan d\'histoire : les cases montrent le héros', H.bdDuDecoupage(plan).pages[0].elements.filter((e) => e.type === 'personnage').every((e) => e.persoId === 'heros'));
egal('mon histoire : le titre passe tel quel', (await F.decoderDoc(await F.encoderDoc(H.bdDuDecoupage(mienne)))).titre, 'Ma « BD » <à moi> & co');

console.log(erreurs.length ? `${erreurs.join('\n')}\n${n} vérifications, ${erreurs.length} erreur(s)` : `${n} vérifications, aucune erreur`);
process.exit(erreurs.length ? 1 : 0);
