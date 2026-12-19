// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les données, les calculs et les nombres écrits dans les livres de la planche « Les abysses ».
// usage : node tests/vivant-abysses-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
//
// 1. Chaque fait (faits.json) et chaque fait d'espèce cite mot pour mot sa source téléchargée (brut/).
// 2. Les calculs (lumière, pression, neige, ébullition…) redonnent les valeurs publiées.
// 3. Le juge de la fabrique : chaque vrai animal, avec ce qu'on sait de lui, a son meilleur étage là où il vit vraiment.
// 4. Les textes des livres : aucun nombre écrit « en dur » qui ne vienne pas des données (ou d'une liste justifiée),
//    et chaque page se dessine sans « undefined », « NaN », « null ».
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ICI = dirname(fileURLToPath(import.meta.url));
const AB = join(ICI, '..', 'rayons', 'vivant', 'abysses');
const lire = (f) => JSON.parse(readFileSync(join(AB, 'donnees', f), 'utf8'));
const D = await import('../rayons/vivant/abysses/donnees.js');
const C = await import('../rayons/vivant/abysses/abysses-calculs.js');
const J = await import('../rayons/vivant/abysses/fabrique-calculs.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const proche = (nom, a, b, tol) => { n++; if (!(Math.abs(a - b) <= tol)) erreurs.push(`${nom} : ${a} au lieu de ${b} (± ${tol})`); };

// ---------- 1. Les sources ----------
const ART = lire('brut/wikipedia-articles.json').articles;
const RES = lire('brut/resumes-articles.json').resumes;
const nettoyer = (t) => t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '');
for (const f of lire('faits.json')) {
  const texte = f.article ? ART[f.article].wikitexte + '\n' + nettoyer(ART[f.article].wikitexte) : RES[f.resume].abstractText;
  vrai(`fait ${f.id} : citation dans la source`, texte.includes(f.citation));
  if (f.valeur !== null && f.verifNombre !== false) vrai(`fait ${f.id} : valeur dans la citation`, f.citation.replace(/,/g, '').includes(String(f.valeur)));
  vrai(`fait ${f.id} : passé dans donnees.js`, D.FAITS[f.id] && D.FAITS[f.id].v === f.valeur);
}
const parRevision = Object.fromEntries(Object.values(ART).map((a) => [String(a.revision), a]));
const especesJson = lire('especes-abysses.json');
for (const e of especesJson) {
  for (const k of ['id', 'nomFr', 'nomLatin', 'groupe', 'taille_m', 'profondeur_m', 'poids_kg', 'faits', 'photo']) vrai(`espèce ${e.id} : champ ${k}`, k in e);
  for (const x of e.faits) {
    const a = parRevision[x.source.split('oldid=')[1]];
    vrai(`espèce ${e.id} : « ${x.texte.slice(0, 30)}… » cité`, a && nettoyer(a.wikitexte).includes(x.citation));
  }
  if (e.photo) {
    vrai(`espèce ${e.id} : photo téléchargée`, !!e.photo.fichier && readFileSync(join(ICI, '..', e.photo.fichier)).length > 1000);
    vrai(`espèce ${e.id} : licence libre`, /CC BY|CC0|Public domain/i.test(e.photo.licence));
    vrai(`espèce ${e.id} : auteur`, !!e.photo.auteur);
  }
  if (e.profondeur_m) vrai(`espèce ${e.id} : profondeur min ≤ max`, e.profondeur_m.min <= e.profondeur_m.max);
}
vrai('crédits : une ligne par photo', readFileSync(join(AB, 'images', 'CREDITS.md'), 'utf8').split('\n').filter((l) => l.startsWith('| ') && l.includes('.jpg') && !l.startsWith('| vignette-')).length
  === especesJson.filter((e) => e.photo && e.photo.fichier).length + lire('photos-livres.json').length);

// ---------- 2. Les calculs ----------
// zones bout à bout
for (let i = 1; i < C.ZONES.length; i++) vrai(`zones ${i} contiguës`, C.ZONES[i].min === C.ZONES[i - 1].max);
// lumière : le rouge s'éteint en premier, le bleu-violet en dernier ; ordre des couleurs
const d1 = C.COULEURS.map((c) => C.profondeurOuReste(c.nom, 0.01));
for (let i = 1; i < d1.length - 1; i++) vrai(`profondeur du 1 % : ${C.COULEURS[i].nom} avant ${C.COULEURS[i + 1].nom}`, d1[i] > d1[i + 1]);
proche('rouge : 1 % vers une douzaine de mètres', d1[6], 12, 3);
vrai('lumière : décroît avec la profondeur', [0, 10, 100, 500].every((z, i, t) => i === 0 || C.lumiereTotale(z) < C.lumiereTotale(t[i - 1])));
vrai('eau pure plus claire que la vraie mer (1 % sous 200 m)', C.profondeurOuReste(null, 0.01) > D.FAITS.zone_epi_max.v);
// pression : règle des 10 m contre la mesure de Challenger
proche('pression au fond (règle) ≈ mesure', C.pressionBar(D.FAITS.challenger_pression_profondeur.v), D.FAITS.challenger_pression_mesuree.v, 0.03 * D.FAITS.challenger_pression_mesuree.v);
proche('kg par cm² en surface', C.kgParCm2(0), 1.033, 1e-9);
// neige : 10 % à 100 m, baisse d'environ 90 % entre 100 et 1 000 m, moins de 0,5 % au fond, ~1 % « environ »
proche('neige à 100 m', C.neige(100), 10, 1e-9);
proche('neige : baisse 100 → 1 000 m ≈ 90 %', 1 - C.neige(1000) / C.neige(100), D.FAITS.martin_baisse_1000.v / 100, 0.05); // « approximately a 90% decline »
vrai('neige au fond (4 000 m) < 0,5 %', C.neige(4000) < D.FAITS.neige_fond.v);
vrai('neige : décroît', [0, 50, 100, 200, 1000, 4000, 10000].every((z, i, t) => i === 0 || C.neige(z) < C.neige(t[i - 1])));
// tirage des flocons : la part qui dépasse z vaut neige(z)/100
for (const z of [50, 100, 1000, 4000]) {
  let k = 0; const N = 20000;
  for (let i = 0; i < N; i++) if (C.profondeurFlocon((i + 0.5) / N) > z) k++;
  proche(`flocons au-delà de ${z} m`, k / N * 100, C.neige(z), 0.05);
}
// eau qui bout
proche('ébullition à 1 atm', C.ebullition(1.01325), 100, 0.5);
vrai('ébullition : plus de pression, plus chaud', C.ebullition(10) > C.ebullition(2) && C.ebullition(100) > C.ebullition(10));
vrai('plus d\'ébullition au-delà du point critique', C.ebullition(C.PRESSION_CRITIQUE_BAR + 1) === null);
proche('point critique (table) ≈ source', C.TEMPERATURE_CRITIQUE, D.FAITS.critique_eau_t.v, 1);
proche('pression critique (table) ≈ source', C.PRESSION_CRITIQUE_BAR, D.FAITS.critique_eau_p.v * 1.01325, 5);
vrai('fumeur noir à 2 500 m : l\'eau pure ne bout plus', C.ebullition(C.pressionBar(D.FAITS.fumeurs_profondeur_min.v)) === null);
// sources chaudes : chaque habitant a une place dans le schéma, et 400 °C → 2-4 °C
const S = await import('../rayons/vivant/livres/sources-chaudes.js');
proche('schéma : 400 °C à la cheminée', S.temperatureSchema(0), D.FAITS.fumeur_400.v, 1e-9);
vrai('schéma : 2-4 °C à quelques mètres', S.temperatureSchema(S.DISTANCE_MAX) <= D.FAITS.fumeur_froid_max.v);
vrai('défi Pompéi possible', [...Array(500).keys()].some((i) => { const t = S.temperatureSchema(i / 100); return S.vitIci(S.HABITANTS[0], t) && !S.vitIci(S.HABITANTS[1], t); }));
// baleine : étapes bout à bout, calcul des jours
const B = await import('../rayons/vivant/livres/chute-de-baleine.js');
const E = B.etapes();
for (let i = 1; i < E.length; i++) vrai(`baleine : étape ${i + 1} après ${i}`, E[i].debut === E[i - 1].fin);
proche('baleine : 15 t à 40 kg/jour', B.joursPourManger(15000, 40), 375, 1e-9);
vrai('baleine : 10 ans → étape 3', B.etapeA(10 * 365.25).n === 3);
// couleurs : rouge caché avant bleu, noir toujours caché, blanc visible en surface
const CO = await import('../rayons/vivant/livres/couleurs-abysses.js');
vrai('rouge caché avant le bleu', CO.profondeurCache('rouge') < CO.profondeurCache('bleu'));
vrai('noir toujours caché', CO.profondeurCache('noir') === 0);
vrai('blanc visible en surface', CO.vu('soleil', 'blanche', 'blanc', 0).rapport > 0.5);
vrai('lampe rouge invisible pour un poisson ordinaire', CO.vu('lampe', 'rouge', 'rouge', 1, 'profond').rapport === 0);
vrai('lampe rouge visible de près pour le poisson-dragon', CO.vu('lampe', 'rouge', 'rouge', 1, 'dragon').rapport > CO.SEUIL_CACHE);
vrai('défi 50 m possible', ['rouge', 'noir'].some((c) => CO.vu('soleil', 'blanche', c, 50).rapport < CO.SEUIL_CACHE));
// bioluminescence : le jeu de l'ombre se gagne en brillant comme le fond, et se perd sans lumière
const BI = await import('../rayons/vivant/livres/bioluminescence.js');
for (const z of BI.PROFS_OMBRE) {
  vrai(`ombre ${z} m : ventre réglé = caché`, !BI.ombreVue(z, BI.lumiereDessus(z)));
  vrai(`ombre ${z} m : sans lumière = vu`, BI.ombreVue(z, 0));
  vrai(`ombre ${z} m : réglable au curseur (0-100 %)`, BI.lumiereDessus(z) <= 1);
}

// hypothèse d'abord (19/12) : les réponses calculées des hypothèses
const DE = await import('../rayons/vivant/livres/descente.js');
proche('descente : 100 kg sur l\'ongle vers 960 m', DE.PROF_CENT, 958, 5);
proche('descente : à PROF_CENT, 100 kg', C.kgParCm2(DE.PROF_CENT), 100, 1e-6);
vrai('couleurs : la lampe rouge du poisson-dragon porte quelques mètres', CO.porteeLampeRouge() > 1 && CO.porteeLampeRouge() < C.profondeurOuReste('rouge', 0.01));
vrai('couleurs : cachette à 50 m — rouge et noir cachent, bleu et blanc non', CO.cacheA('rouge') && CO.cacheA('noir') && !CO.cacheA('bleu') && !CO.cacheA('blanc'));
vrai('bioluminescence : leurre allumé ≥ 5 fois plus de proies qu\'éteint', BI.moyenneLeurre(true) >= 5 * Math.max(0.1, BI.moyenneLeurre(false)));
vrai('bioluminescence : plus profond, ventre moins lumineux', BI.PROFS_OMBRE.slice().sort((a, b) => a - b).every((z, i, t) => i === 0 || BI.lumiereDessus(z) < BI.lumiereDessus(t[i - 1])));
{ const t = S.temperatureSchema(S.distancePour(36)); vrai('sources : le thermomètre de la réponse « Pompéi » tombe entre 30 et 42 °C', S.vitIci(S.HABITANTS[0], t) && !S.vitIci(S.HABITANTS[1], t)); }
vrai('sources : à 1 000 m, l\'eau bout entre 250 et 400 °C', C.ebullition(C.pressionBar(1000)) > 250 && C.ebullition(C.pressionBar(1000)) < 400);
vrai('fabrique : 720 animaux possibles', J.tousLesAnimaux().length === 720);
vrai('fabrique : des animaux parfaits aux deux étages', J.nbParfaits('meso', 'bathy') > 0);

// ---------- 3. Le juge de la fabrique ----------
const R = D.REGLES;
const zonesIds = C.ZONES.map((z) => z.id);
for (const t of R.traits) for (const o of t.options) {
  const r = R.regles.filter((x) => x.trait === t.id && x.valeur === o.v);
  vrai(`règle pour ${t.id} = ${o.v}`, r.length === 1);
  for (const x of r) {
    vrai(`règle ${x.id} : points pour chaque étage`, zonesIds.every((z) => Number.isInteger(x.points[z]) && Math.abs(x.points[z]) <= 2));
    vrai(`règle ${x.id} : une explication par étage`, zonesIds.every((z) => typeof x.pourquoi[z] === 'string' && x.pourquoi[z].length > 10));
    vrai(`règle ${x.id} : sourcée`, x.faits.length > 0 && x.faits.every((f) => f in D.FAITS));
  }
}
for (const a of R.animauxReels) {
  const e = D.ESPECES.find((x) => x.id === a.id);
  vrai(`fabrique : ${a.id} — son meilleur étage est là où il vit`, J.meilleursEtages(a.traits).some((z) => J.chevauche(z, e.profondeur_m)));
  vrai(`fabrique : ${a.id} se reconnaît lui-même`, J.ressemblants({ ...a.traits }, 1)[0].score === 1);
}
// les défis sont faisables
const tous = (f) => { const res = []; const rec = (i, acc) => { if (i === R.traits.length) { res.push({ ...acc }); return; } for (const o of R.traits[i].options) rec(i + 1, { ...acc, [R.traits[i].id]: o.v }); }; rec(0, {}); return res.filter(f); };
const parfait = (a, z) => J.evaluer(a).find((x) => x.zone.id === z).verdict.id === 'parfait';
vrai('défi : parfait au crépuscule possible', tous((a) => parfait(a, 'meso')).length > 0);
vrai('défi : parfait à minuit possible', tous((a) => parfait(a, 'bathy')).length > 0);
vrai('défi bonus : parfait aux deux possible', tous((a) => parfait(a, 'meso') && parfait(a, 'bathy')).length > 0);

// ---------- 4. Les nombres des textes ----------
// Nombres « autorisés » : ceux des données (faits, citations, espèces, règles) ; les nombres calculés passent par ${…}.
const autorises = new Set();
const ajouter = (x) => { if (typeof x === 'number' && isFinite(x)) { autorises.add(+x.toFixed(6)); } };
const nombresDe = (t) => (String(t).match(/\d+(?:[   ]\d{3})*(?:[.,]\d+)?/g) || []).map((s) => parseFloat(s.replace(/[   ]/g, '').replace(',', '.')));
for (const f of lire('faits.json')) { ajouter(f.valeur); nombresDe(f.citation).forEach(ajouter); }
for (const e of D.ESPECES) { ajouter(e.taille_m); ajouter(e.taille_m * 100); ajouter(e.poids_kg); if (e.profondeur_m) { ajouter(e.profondeur_m.min); ajouter(e.profondeur_m.max); } e.faits.forEach((x) => nombresDe(x.texte).forEach(ajouter)); }
nombresDe(JSON.stringify(R)).forEach(ajouter);
// Nombres choisis par le livre (pas des mesures), avec la raison
const LIBRES = {
  tous: { 1: 'une unité : 1 cm, 1 atmosphère, 1 jour…', 2: 'petits nombres de comptage', 3: 'petits nombres de comptage', 4: 'petits nombres de comptage', 5: 'petits nombres de comptage', 10: 'petits nombres de comptage', 100: 'les 100 g de départ / un pourcentage' },
  descente: { 11: '10 935 m arrondi en km', 50: 'profondeur choisie pour un « Montre-moi »', 2500: 'profondeur choisie pour un « Montre-moi »' },
  'couleurs-abysses': {},
  bioluminescence: {},
  'neige-marine': { 600: 'profondeur choisie', 5000: 'profondeur choisie', 4000: 'fond d\'une plaine abyssale (début des abysses)' },
  'sources-chaudes': { 0.6: 'distance choisie pour un « Montre-moi »', 1000: 'profondeur choisie', 2500: 'profondeur choisie' },
  'chute-de-baleine': { 0.3: 'temps choisi (≈ 4 mois)', 30: 'temps choisi (ans)', 140: 'temps choisi (ans)', 150: 'fin de la frise' },
  'fabrique-abysses': { 25: 'taille « petite » (règle des 25 cm)', 200: 'bornes des étages', 1000: 'bornes des étages', 4000: 'bornes des étages' },
};
/** Le texte « en dur » d'une page : le gabarit, sans les ${…} (qui viennent des données) ni les balises */
function enDur(texte) {
  let s = typeof texte === 'function' ? texte.toString() : texte;
  if (typeof texte === 'function') { const a = s.indexOf('`'), b = s.lastIndexOf('`'); s = s.slice(a + 1, b); }
  let out = '', prof = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '$' && s[i + 1] === '{') { prof++; i++; continue; }
    if (prof) { if (s[i] === '{') prof++; else if (s[i] === '}') prof--; continue; }
    out += s[i];
  }
  return out.replace(/<figure class="vignette[\s\S]*?<\/figure>/g, ' ') // vignettes : crédits des photos, pas des faits
    .replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ');
}
const stub = { lire: (k, d) => d, garder() {}, signaler() {}, reussir() {}, zoneTexte: { append() {} } };
for (const id of ['descente', 'couleurs-abysses', 'bioluminescence', 'neige-marine', 'sources-chaudes', 'chute-de-baleine', 'fabrique-abysses']) {
  const L = (await import(`../rayons/vivant/livres/${id}.js`)).default;
  const libres = { ...LIBRES.tous, ...LIBRES[id] };
  L.pages.forEach((p, i) => {
    const rendu = typeof p.texte === 'function' ? p.texte(stub, {}) : p.texte;
    vrai(`${id} p${i + 1} : texte sans undefined/NaN/null`, !/\b(undefined|NaN|null)\b/.test(rendu.replace(/<[^>]*>/g, '')));
    for (const x of nombresDe(enDur(p.texte))) {
      n++;
      if (!autorises.has(+x.toFixed(6)) && !(x in libres) && !(String(x) in libres)) erreurs.push(`${id} p${i + 1} : le nombre ${x} n'est ni dans les données ni dans la liste justifiée`);
    }
  });
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? erreurs.length + ' erreur(s)' : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
