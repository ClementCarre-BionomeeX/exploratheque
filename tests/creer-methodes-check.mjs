// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie la planche « Les méthodes des écrivains » (rayon Créer et raconter) : les faits sourcés (citation présente
// dans le fichier brut, bonne révision, nombres dans la citation), les nombres écrits dans les livres, et les petits
// moteurs purs (quiz, fil remonté depuis la fin, lipogramme, flocon, carnet).
// usage : node tests/creer-methodes-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MET = path.join(RACINE, 'rayons/creer/methodes');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b) => { n++; if (String(a) !== String(b)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Faits ----------
const { FAITS, SOURCES } = await imp('rayons/creer/methodes/faits.js');
const brut = {};
for (const [cle, s] of Object.entries(SOURCES)) {
  const contenu = readFileSync(path.join(MET, 'donnees/brut', s.fichier), 'utf8');
  if (s.fichier.endsWith('.json')) {
    const page = JSON.parse(contenu).query.pages[0];
    brut[cle] = norm(page.revisions[0].slots.main.content);
    egal(`source ${cle} : révision citée`, page.revisions[0].revid, s.rev);
    egal(`source ${cle} : révision dans l'adresse`, new URL(s.url).searchParams.get('oldid'), s.rev);
  } else brut[cle] = norm(contenu);
  vrai(`source ${cle} : adresse dans le fichier texte`, s.fichier.endsWith('.json') || contenu.includes(s.url));
}
for (const [cle, f] of Object.entries(FAITS)) {
  vrai(`fait ${cle} : citation dans ${SOURCES[f.src].fichier}`, brut[f.src].includes(norm(f.cite)));
  const vals = f.v === null ? [] : Array.isArray(f.v) ? f.v : [f.v];
  const nombres = (f.cite.match(/\d+/g) || []).map(Number);
  for (const x of vals) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x));
}
const sourcesMd = readFileSync(path.join(MET, 'donnees/SOURCES.md'), 'utf8');
for (const s of Object.values(SOURCES)) vrai(`SOURCES.md cite ${s.fichier}`, sourcesMd.includes(s.fichier));
for (const f of readdirSync(path.join(MET, 'donnees/brut'))) vrai(`fichier brut ${f} utilisé par un fait`, Object.values(SOURCES).some((s) => s.fichier === f));
for (const s of Object.keys(SOURCES)) vrai(`source ${s} citée par au moins un fait`, Object.values(FAITS).some((f) => f.src === s));

// ---------- 2. Chaque nombre « historique » écrit dans un livre vient d'un fait ----------
const LIVRES = readdirSync(path.join(RACINE, 'rayons/creer/livres')).filter((f) => f.startsWith('methode-'));
const nombresFaits = new Set(Object.values(FAITS).flatMap((f) => (f.v === null ? [] : [].concat(f.v))));
for (const f of LIVRES) {
  const t = readFileSync(path.join(RACINE, 'rayons/creer/livres', f), 'utf8');
  for (const m of t.matchAll(/\b(1[5-9]\d\d|20[0-2]\d)\b/g)) vrai(`${f} : l'année ${m[1]} vient d'un fait`, nombresFaits.has(Number(m[1])));
  for (const m of t.matchAll(/source\('([A-Za-z0-9]+)'\)/g)) vrai(`${f} : source('${m[1]}') existe`, m[1] in FAITS || m[1] in SOURCES);
  vrai(`${f} : en-tête SPDX`, t.startsWith('// SPDX-License-Identifier: LGPL-3.0-or-later'));
}

// ---------- 3. Moteurs ----------
const moteur = async (f, test) => { try { await test(await imp(`rayons/creer/methodes/${f}`)); } catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') return; throw e; } };

await moteur('quiz.js', (Q) => {
  vrai('quiz : au moins 6 questions', Q.QUESTIONS.length >= 6);
  for (const q of Q.QUESTIONS) vrai(`quiz « ${q.texte} » : réponses des deux côtés`, q.reponses.some((r) => r.p < 0) && q.reponses.some((r) => r.p > 0));
  const tout = (signe) => Q.QUESTIONS.map((q) => q.reponses.reduce((a, r) => (signe * r.p > signe * a.p ? r : a)).p);
  egal('quiz : tout jardinier → profil jardinier', Q.profil(tout(-1)).id, 'jardinier');
  egal('quiz : tout architecte → profil architecte', Q.profil(tout(1)).id, 'architecte');
  egal('quiz : moitié-moitié → mélange', Q.profil(Q.QUESTIONS.map((q, i) => (i % 2 ? 1 : -1))).id, 'melange');
  vrai('quiz : position entre 0 et 100', [tout(-1), tout(1)].every((r) => { const p = Q.position(r); return p >= 0 && p <= 100; }));
  vrai('quiz : aucun profil ne juge (pas de « mauvais »)', Q.PROFILS.every((p) => !/mauvais|nul|raté/i.test(p.texte)));
});

await moteur('chaine.js', (C) => {
  const fil = C.nouveauFil('Le dragon garde la bibliothèque', ['la clé dorée', 'le dragon']);
  C.ajouterAvant(fil, 'Le dragon se réveille et lit un livre.');
  C.ajouterAvant(fil, 'Lina trouve une clé dorée sous la mousse.');
  egal('fil : lu dans l\'ordre', C.dansLOrdre(fil).map((e) => e.texte)[0], 'Lina trouve une clé dorée sous la mousse.');
  egal('fil : la fin reste à la fin', C.dansLOrdre(fil).at(-1).texte, 'Le dragon garde la bibliothèque');
  egal('fil : rien ne manque', C.manquants(fil).length, 0);
  const f2 = C.nouveauFil('Tom ouvre le coffre avec la clé dorée', ['la clé dorée']);
  egal('fil : la clé jamais plantée est signalée', C.manquants(f2).join(), 'la clé dorée');
  C.ajouterAvant(f2, 'Tom achète une CLE DOREE au marché.');
  egal('fil : accents et majuscules ignorés', C.manquants(f2).length, 0);
  vrai('fil : les exemples sont cohérents', C.EXEMPLES.every((ex) => { const f = C.depuisExemple(ex); return C.manquants(f).length === 0 && f.etapes.length >= 4; }));
});

await moteur('lipogramme.js', (L) => {
  egal('lipogramme : « Le chat » contient un e', L.fautes('Le chat dort', 'e').length, 1);
  egal('lipogramme : é è ê ë comptent pour e', L.fautes('été, fête, Noël, père', 'e').length, 7);
  egal('lipogramme : œ contient un e', L.fautes('un cœur', 'e').length, 1);
  egal('lipogramme : sans e', L.fautes('Un chat noir court dans un jardin', 'e').length, 0);
  egal('lipogramme : mots comptés', L.mots('Un chat noir court'), 4);
  vrai('lipogramme : défi réussi', L.reussi('Un chat noir court dans un jardin plus grand', 'e', 8));
  vrai('lipogramme : défi trop court', !L.reussi('Un chat', 'e', 8));
  egal('seulement e : « Les rennes » réussit', L.fautesVoyelleUnique('Les rennes', 'e').length, 0);
  egal('seulement e : « Le chat » échoue sur a', L.fautesVoyelleUnique('Le chat', 'e').length, 1);
  egal('seulement e : y compte comme voyelle', L.fautesVoyelleUnique('Le style', 'e').length, 1);
});

await moteur('flocon.js', async (F) => {
  const d = F.nouveauFlocon();
  egal('flocon : 5 étapes', F.ETAPES.length, 5);
  egal('flocon : vide → étape 0 faite', F.etapesFaites(d), 0);
  d.phrase = 'Une petite fille veut apprendre à voler avec les oies.';
  egal('flocon : une phrase → 1 étape', F.etapesFaites(d), 1);
  vrai('flocon : phrase de moins de 15 mots acceptée', F.conseilsPhrase(d.phrase).every((c) => c.ok));
  vrai('flocon : prénom en tête signalé', !F.conseilsPhrase('Lou veut voir la neige.')[1].ok);
  vrai('flocon : « Une » en tête n\'est pas un prénom', F.conseilsPhrase('Une fille veut voir la neige.')[1].ok);
  vrai('flocon : phrase trop longue signalée', !F.conseilsPhrase('un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize').every((c) => c.ok));
  d.paragraphe = ['a', 'b', 'c', 'd', 'e'];
  egal('flocon : paragraphe → 2 étapes', F.etapesFaites(d), 2);
  F.ajouterScene(d, 'Elle rencontre une oie', 'debut'); F.ajouterScene(d, 'La tempête', 'milieu'); F.ajouterScene(d, 'Elle vole', 'fin');
  F.deplacerScene(d, d.scenes[2].id, 'debut');
  egal('flocon : scène déplacée', d.scenes.find((s) => s.texte === 'Elle vole').partie, 'debut');
  egal('flocon : scènes triées par partie', F.scenesTriees(d).map((s) => s.partie).join(), 'debut,debut,milieu');
  const B = await imp('rayons/creer/methodes/bd-squelette.js');
  const sq = B.squeletteBD(d, F.scenesTriees);
  egal('flocon : squelette BD avec une case par scène', sq.pages.flatMap((p) => p.cases).length, 3);
  egal('flocon : squelette BD valide (format.js)', B.problemes(sq).join(' ; '), '');
  vrai('flocon : récitatif de la 1re scène', /^1\. Elle rencontre/.test(sq.pages[0].elements[0].texte));
  const ex = F.floconExemple();
  egal('flocon : l\'exemple est complet', F.etapesFaites(ex), 5);
  vrai('flocon : la phrase d\'exemple suit les conseils', F.conseilsPhrase(ex.phrase).every((c) => c.ok));
  const gros = B.squeletteDepuisScenes('x', Array.from({ length: 8 }, (_, i) => `scène ${i}`));
  egal('squelette : 8 scènes → 2 pages', gros.pages.length, 2);
  egal('squelette : 8 scènes valide', B.problemes(gros).join(' ; '), '');
  const F2 = F.normaliserFlocon({ phrase: 3, scenes: [{ texte: 'a', partie: 'nulle' }, null] });
  vrai('flocon : normaliser un flocon abîmé', F2.phrase === '' && F2.scenes.length === 1 && F2.scenes[0].partie === 'milieu');
});

await moteur('carnet.js', (K) => {
  const c = K.carnetVide();
  K.ajouter(c, 'idees', { texte: 'Et si les nuages parlaient ?' });
  K.ajouter(c, 'idees', { texte: 'Et si les nuages parlaient ?' });
  egal('carnet : pas de doublon', c.idees.length, 1);
  K.ajouter(c, 'personnages', { nom: 'Lina', veut: 'voler' });
  egal('carnet : personnage', c.personnages[0].nom, 'Lina');
  vrai('carnet : texte imprimable', K.enTexte(c).includes('Lina'));
  egal('carnet : normaliser un vieux carnet', K.normaliser({ idees: [{ texte: 'x' }] }).plan.debut.length, 0);
});

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
