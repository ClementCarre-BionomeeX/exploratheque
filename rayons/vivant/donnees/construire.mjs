#!/usr/bin/env node
// SPDX-License-Identifier: LGPL-3.0-or-later
// Construit rayons/vivant/donnees/especes.json (sans réseau).
//   node rayons/vivant/donnees/construire.mjs
// Fusionne :
//   1. la liste de base : donnees/especes-commun.json (sources : donnees/brut/, voir SOURCES.md) ;
//   2. tous les fichiers rayons/vivant/<planche>/donnees/especes-<planche>.json présents.
// Vérifie chaque citation { brut, citation } contre le fichier brut téléchargé (mots recopiés tels quels),
// complète la classification (brut/gbif/<id>.json) et la photo (brut/photos.json), devine la branche de l'arbre.
// Écrit aussi donnees/reperes.json (repères de taille et de profondeur, depuis reperes-commun.json).
// Schéma : rayons/vivant/commun/SCHEMA-ESPECE.md. Code de sortie 1 si une erreur est trouvée.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEUILLES, devinerBranche } from '../commun/arbre.js';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const VIVANT = path.join(ICI, '..');
const BRUT = path.join(ICI, 'brut');
const PLANCHES = ['abysses', 'insectes', 'champignons', 'reperes'];
const erreurs = []; const avertissements = [];

const lireJSON = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const normaliser = (t) => String(t).replace(/&nbsp;/g, ' ').replace(/[  ]/g, ' ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
const deEntites = (t) => String(t || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// ---------- Sources brutes ----------
const RACINE = path.join(VIVANT, '..', '..');
const cacheBrut = new Map();
/** Texte d'un fichier brut : .txt tel quel ; .json → toutes ses chaînes de caractères mises bout à bout */
function texteDe(fichier) {
  const brutTexte = fs.readFileSync(fichier, 'utf8');
  if (!fichier.endsWith('.json')) return brutTexte;
  const morceaux = [];
  (function parcourir(x) {
    if (typeof x === 'string') morceaux.push(x);
    else if (Array.isArray(x)) x.forEach(parcourir);
    else if (x && typeof x === 'object') Object.values(x).forEach(parcourir);
  }(JSON.parse(brutTexte)));
  return morceaux.join('\n');
}
/**
 * Trouve un fichier brut. Accepte : « calmar-geant.fr » (= donnees/brut/wikipedia/calmar-geant.fr.txt), un chemin depuis donnees/brut/,
 * depuis le dossier du fichier d'espèces de la planche, depuis rayons/vivant/ ou depuis la racine du site ; avec ou sans .txt/.json.
 */
function brut(nom, dossier = ICI) {
  const cle = `${dossier}|${nom}`;
  if (cacheBrut.has(cle)) return cacheBrut.get(cle);
  const bases = [path.join(BRUT, nom), path.join(BRUT, 'wikipedia', nom), path.join(dossier, nom), path.join(dossier, 'brut', nom), path.join(VIVANT, nom), path.join(RACINE, nom)];
  let fichier = null;
  for (const b of bases) {
    for (const c of [b, `${b}.txt`, `${b}.json`]) if (fs.existsSync(c) && fs.statSync(c).isFile()) { fichier = c; break; }
    if (fichier) break;
  }
  let r = null;
  if (fichier) {
    const metaF = fichier.replace(/\.txt$/, '.json');
    const meta = fichier.endsWith('.txt') && fs.existsSync(metaF) ? lireJSON(metaF) : null;
    const t = texteDe(fichier);
    // wikitexte : on accepte aussi la citation lue sans les notes <ref>…</ref> (qui coupent les phrases)
    const sansRefs = t.replace(/<ref[^>]*\/>/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '');
    r = { texte: `${normaliser(t)}\n${normaliser(sansRefs)}`, meta, fichier: path.relative(ICI, fichier) };
  }
  cacheBrut.set(cle, r);
  return r;
}
/** Tous les fichiers bruts d'une planche (pour une citation donnée sans fichier) */
function brutsDe(dossier) {
  const res = [];
  (function lister(d) {
    if (!fs.existsSync(d)) return;
    for (const f of fs.readdirSync(d)) {
      const c = path.join(d, f);
      if (fs.statSync(c).isDirectory()) lister(c); else if (/\.(txt|json)$/.test(f)) res.push(path.relative(dossier, c));
    }
  }(path.join(dossier, 'brut')));
  return res;
}

/**
 * Transforme une source en { nom, url, citation?, brut? } et vérifie la citation.
 * ctx = { dossier: dossier du fichier d'espèces, base: true pour la liste de base }.
 * Renvoie null si la citation est introuvable : erreur pour la liste de base, avertissement (fait retiré) pour une planche.
 */
function source(s, ou, ctx = { dossier: ICI, base: true }, citationAJoindre = null) {
  if (!s) return null;
  let r = typeof s === 'string' ? (() => { const url = (s.match(/https?:\/\/\S+/) || [null])[0]; return { nom: s.replace(/https?:\/\/\S+/, '').replace(/[\s,:–-]+$/, '').trim() || url, url }; })() : { ...s };
  if (citationAJoindre && !r.citation) r.citation = citationAJoindre;
  const echec = (msg) => { if (ctx.base) erreurs.push(`${ou} : ${msg}`); else retires.push(`${ou} : ${msg}`); return null; };
  if (r.brut) {
    const b = brut(r.brut, ctx.dossier);
    if (!b) return echec(`fichier brut introuvable « ${r.brut} »`);
    if (r.citation && !b.texte.includes(normaliser(r.citation))) return echec(`citation absente de ${b.fichier} : « ${r.citation} »`);
    if (b.meta) {
      r.nom = r.nom || `Wikipédia (${b.meta.langue}), « ${b.meta.titre} »`;
      r.url = r.url || b.meta.url;
      r.revision = b.meta.revision;
    }
    r.brut = b.fichier;
  } else if (r.citation) {
    // citation sans fichier : on la cherche mot pour mot dans les fichiers bruts de la planche
    const trouve = brutsDe(ctx.dossier).find((f) => brut(f, ctx.dossier).texte.includes(normaliser(r.citation)));
    if (!trouve) return echec(`citation introuvable dans les fichiers bruts de ${path.relative(VIVANT, ctx.dossier)} : « ${r.citation} »`);
    r.brut = brut(trouve, ctx.dossier).fichier;
  }
  if (!r.nom) erreurs.push(`${ou} : source sans nom`);
  return r;
}
const retires = [];

// ---------- Lecture des fichiers ----------
const fichiers = [{ f: path.join(ICI, 'especes-commun.json'), planche: 'reperes', origine: 'donnees/especes-commun.json' }];
for (const d of fs.readdirSync(VIVANT)) {
  const dd = path.join(VIVANT, d, 'donnees');
  if (d === 'donnees' || !fs.existsSync(dd) || !fs.statSync(dd).isDirectory()) continue;
  for (const f of fs.readdirSync(dd).sort()) {
    if (/^especes-[a-z0-9-]+\.json$/.test(f)) fichiers.push({ f: path.join(dd, f), planche: PLANCHES.includes(d) ? d : 'reperes', origine: `${d}/donnees/${f}` });
  }
}

const photos = fs.existsSync(path.join(BRUT, 'photos.json')) ? lireJSON(path.join(BRUT, 'photos.json')) : {};
const especes = new Map();
for (const { f, planche, origine } of fichiers) {
  let liste;
  try { liste = lireJSON(f); } catch (e) { erreurs.push(`${origine} : JSON illisible (${e.message})`); continue; }
  if (!Array.isArray(liste)) { erreurs.push(`${origine} : il faut un tableau`); continue; }
  for (const x of liste) {
    if (!x || !/^[a-z0-9-]+$/.test(x.id || '')) { erreurs.push(`${origine} : id manquant ou invalide (${x && x.id})`); continue; }
    const ctx = { dossier: path.dirname(f), base: origine === 'donnees/especes-commun.json' };
    x.faits = (x.faits || []).map((y) => (y && typeof y === 'object' ? { ...y, _ctx: ctx } : y));
    if (x.valeurs) x.valeurs = Object.fromEntries(Object.entries(x.valeurs).map(([k, v]) => [k, { v, ctx }]));
    const ancien = especes.get(x.id);
    if (!ancien) { especes.set(x.id, { planche, ...x, origine, origines: [origine] }); continue; }
    // fusion : la première valeur reste, on complète ; les faits et les liens s'ajoutent
    for (const [k, v] of Object.entries(x)) {
      if (k === 'faits' || k === 'liens') {
        const deja = new Set((ancien[k] || []).map((y) => JSON.stringify(k === 'liens' ? y.l : y.texte)));
        ancien[k] = [...(ancien[k] || []), ...(v || []).filter((y) => !deja.has(JSON.stringify(k === 'liens' ? y.l : y.texte)))];
      } else if (k === 'valeurs') ancien.valeurs = { ...(v || {}), ...(ancien.valeurs || {}) };
      else if (ancien[k] === undefined || ancien[k] === null) ancien[k] = v;
    }
    ancien.origines.push(origine);
  }
}

// ---------- Contrôle et complément ----------
const GENRES = lireJSON(path.join(ICI, 'genres.json'));
const sortie = [];
const PAR_ID_NOM = new Map([...especes.values()].map((e) => [e.id, e.nomFr]));
for (const e of especes.values()) {
  const ou = `${e.id} (${e.origines.join(' + ')})`;
  for (const k of ['nomFr', 'nomLatin', 'groupe']) if (!e[k] || typeof e[k] !== 'string') erreurs.push(`${ou} : champ ${k} manquant`);
  if (!PLANCHES.includes(e.planche)) erreurs.push(`${ou} : planche inconnue « ${e.planche} »`);
  for (const k of ['taille_m', 'poids_kg']) {
    if (e[k] === undefined) e[k] = null;
    if (e[k] !== null && !(typeof e[k] === 'number' && e[k] > 0)) erreurs.push(`${ou} : ${k} doit être un nombre positif ou null`);
  }
  if (e.profondeur_m === undefined) e.profondeur_m = null;
  if (e.profondeur_m !== null) {
    const p = e.profondeur_m;
    if (typeof p !== 'object' || typeof p.min !== 'number' || typeof p.max !== 'number' || p.min > p.max || p.min < 0) erreurs.push(`${ou} : profondeur_m doit être {min, max} en mètres`);
  }
  // classification GBIF
  const g = path.join(BRUT, 'gbif', `${e.id}.json`);
  if (!e.classification && fs.existsSync(g)) {
    const m = lireJSON(g);
    e.classification = { regne: m.kingdom || null, embranchement: m.phylum || null, classe: m.class || null, ordre: m.order || null, famille: m.family || null, gbif: m.usageKey ? `https://www.gbif.org/species/${m.usageKey}` : null };
  }
  if (!e.genre && GENRES[e.id]) e.genre = GENRES[e.id];
  if (e.genre && !['f', 'pl', 'm'].includes(e.genre)) erreurs.push(`${ou} : genre « ${e.genre} » inconnu (f, pl ou m)`);
  if (!e.branche) e.branche = devinerBranche(e);
  if (!FEUILLES.includes(e.branche)) erreurs.push(`${ou} : branche inconnue « ${e.branche} »`);
  // sources
  e.faits = (e.faits || []).map((fait, i) => {
    if (!fait || !fait.texte) { erreurs.push(`${ou} : fait n° ${i + 1} sans texte`); return null; }
    if (!fait.source) erreurs.push(`${ou} : fait n° ${i + 1} sans source`);
    const src = source(fait.source, `${ou} fait ${i + 1} (« ${fait.texte.slice(0, 40)}… »)`, fait._ctx, fait.citation);
    return src ? { texte: fait.texte, source: src, origine: path.relative(VIVANT, path.join(fait._ctx.dossier, '')) || 'donnees' } : null;
  }).filter(Boolean);
  if (e.valeurs) {
    for (const [k, { v, ctx }] of Object.entries(e.valeurs)) {
      const src = source(v, `${ou} valeur ${k}`, ctx);
      if (src) e.valeurs[k] = src; else delete e.valeurs[k];
    }
  }
  for (const k of ['taille_m', 'profondeur_m', 'poids_kg']) if (e[k] !== null && !(e.valeurs && e.valeurs[k])) avertissements.push(`${ou} : ${k} sans source dans « valeurs »`);
  // photo
  if (!e.photo && photos[e.id]) {
    const p = photos[e.id];
    e.photo = { fichier: p.fichier, auteur: deEntites(p.auteur) || 'auteur non indiqué sur Commons', licence: p.licence, url: p.url };
  }
  if (e.photo) {
    let f = (e.photo.fichier || '').replace(/^\/?rayons\/vivant\//, '');
    if (f && !f.includes('/')) f = `${e.planche}/images/${f}`;
    e.photo = { ...e.photo, fichier: f, auteur: deEntites(e.photo.auteur) };
    if (!fs.existsSync(path.join(VIVANT, f))) { avertissements.push(`${ou} : photo absente (${f}) : fiche sans photo`); e.photo = null; }
    else if (!e.photo.licence || !e.photo.url) erreurs.push(`${ou} : photo sans licence ou sans adresse`);
  } else e.photo = null;
  for (const l of e.liens || []) if (!/^[a-z0-9-]+\/[a-z0-9-]+(&.*)?$/.test(l.l || '') || !l.titre) erreurs.push(`${ou} : lien invalide ${JSON.stringify(l)}`);
  e.liens = e.liens || [];
  e.origine = e.origines.join(' + ');
  delete e.origines;
  sortie.push(e);
}
// ---------- Repères (pièce, bus, fosse des Mariannes…) : donnees/reperes-commun.json → reperes.json ----------
const reperes = lireJSON(path.join(ICI, 'reperes-commun.json')).map((r) => {
  if (!r.id || !r.nom || !(r.taille_m > 0)) erreurs.push(`repère ${r.id} : id, nom ou taille_m manquant`);
  if (!r.source) erreurs.push(`repère ${r.id} : sans source`);
  return { ...r, source: source(r.source, `repère ${r.id}`) };
});

const ordre = (e) => PLANCHES.indexOf(e.planche);
sortie.sort((a, b) => ordre(a) - ordre(b) || a.nomFr.localeCompare(b.nomFr, 'fr'));

for (const a of avertissements) console.warn('attention :', a);
for (const a of retires) console.warn('RETIRÉ (citation introuvable dans un fichier brut) :', a);
if (erreurs.length) {
  for (const x of erreurs) console.error('ERREUR :', x);
  console.error(`${erreurs.length} erreur(s) : especes.json n'est pas écrit.`);
  process.exit(1);
}
fs.writeFileSync(path.join(ICI, 'especes.json'), `${JSON.stringify(sortie, null, 1)}\n`);
// crédits des photos de la liste de base (commun/images/CREDITS.md)
// la section « vignettes » (écrite par telecharger-vignettes.py) est gardée telle quelle
const fichierCredits = path.join(VIVANT, 'commun', 'images', 'CREDITS.md');
const ancien = fs.existsSync(fichierCredits) ? fs.readFileSync(fichierCredits, 'utf8') : '';
const debutVignettes = ancien.indexOf('<!-- vignettes : début');
const sectionVignettes = debutVignettes >= 0 ? `\n${ancien.slice(debutVignettes)}` : '';
const lignes = Object.entries(photos).sort().map(([id, p]) => `| \`${path.basename(p.fichier)}\` | ${PAR_ID_NOM.get(id) || id} | ${(deEntites(p.auteur) || 'auteur non indiqué sur Commons').replace(/\|/g, '/')} | ${p.licence} | <${p.url}> |`);
fs.writeFileSync(path.join(VIVANT, 'commun', 'images', 'CREDITS.md'), `# Crédits des photos (planche « Tout le vivant »)

Toutes les photos viennent de Wikimedia Commons, sous licence libre. Elles ont été téléchargées par
\`donnees/telecharger.py\` (vignette de 960 px), puis réduites à 640 px au plus (JPEG qualité 72).
Ce fichier est écrit par \`donnees/construire.mjs\` à partir de \`donnees/brut/photos.json\`.
Chaque fiche affiche aussi l'auteur et la licence sous la photo.

| Fichier | Espèce | Auteur | Licence | Page Commons |
|---|---|---|---|---|
${lignes.join('\n')}
${sectionVignettes}`);
fs.writeFileSync(path.join(ICI, 'reperes.json'), `${JSON.stringify(reperes, null, 1)}\n`);
console.log(`especes.json : ${sortie.length} espèces (${fichiers.length} fichier(s) : ${fichiers.map((x) => x.origine).join(', ')})`);
