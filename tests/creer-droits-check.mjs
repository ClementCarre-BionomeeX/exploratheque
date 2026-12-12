// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie la planche « Ce que je crée m'appartient » sans navigateur :
//   1. chaque fait juridique est cité mot pour mot dans son fichier source téléchargé (donnees/brut/) ;
//   2. les dates des auteurs viennent de Wikidata et le calcul du domaine public suit L123-1 ;
//   3. le choix de licence couvre toutes les combinaisons de réponses et donne la bonne licence ;
//   4. la table des licences suit les résumés Creative Commons ; les remix (compatibilité) sont justes ;
//   5. le badge exporté pour l'atelier BD est un SVG autonome et un élément JSON valide ;
//   6. les situations du jeu « OK / pas OK / il faut demander » renvoient à des faits qui existent.
// usage : node tests/creer-droits-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOS = path.join(RACINE, 'rayons/creer/droits');
const BRUT = path.join(DOS, 'donnees/brut');
const imp = (f) => import(pathToFileURL(path.join(DOS, f)));

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b) => { n++; if (String(a) !== String(b)) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits ----------
const { F, SOURCES, AUTEURS, anneeDomainePublic } = await imp('faits.js');
const fichiers = new Set(readdirSync(BRUT));
for (const [cle, s] of Object.entries(SOURCES)) {
  vrai(`source ${cle} : fichier ${s.fichier} présent`, fichiers.has(s.fichier));
  vrai(`source ${cle} : adresse https`, /^https:\/\//.test(s.url));
}
const brut = {};
const lire = (f) => (brut[f] ??= norm(readFileSync(path.join(BRUT, f), 'utf8')));
for (const [cle, f] of Object.entries(F)) {
  const s = SOURCES[f.src];
  vrai(`fait ${cle} : source connue (${f.src})`, !!s);
  if (!s) continue;
  vrai(`fait ${cle} : citation trouvée dans ${s.fichier}`, lire(s.fichier).includes(norm(f.cite)));
  if (f.article) vrai(`fait ${cle} : la citation est dans l'article ${f.article}`, articleContient(f.article, f.cite));
}
function articleContient(article, cite) {
  const t = readFileSync(path.join(BRUT, 'cpi-extraits-2025.txt'), 'utf8');
  const blocs = t.split(/^(?=Article L)/m);
  const b = blocs.find((x) => x.startsWith(`Article ${article}\n`));
  return !!b && norm(b).includes(norm(cite));
}

// ---------- 2. Les auteurs et le domaine public ----------
for (const a of AUTEURS) {
  const w = JSON.parse(readFileSync(path.join(BRUT, `wikidata-${a.id}.json`), 'utf8'));
  egal(`${a.nom} : nom Wikidata`, w.label_fr, a.nom);
  egal(`${a.nom} : année de naissance`, Number(w.P569_naissance.slice(1, 5)), a.naissance);
  egal(`${a.nom} : année de fin de vie`, Number(w.P570_deces.slice(1, 5)), a.deces);
}
// L123-1 : « l'année civile en cours et les soixante-dix années qui suivent » → libre le 1er janvier de fin + 71
egal('domaine public : fin en 1905 → 1976', anneeDomainePublic(1905), 1976);
egal('domaine public : fin en 1983 → 2054', anneeDomainePublic(1983), 2054);
vrai('L123-1 dit bien « soixante-dix »', norm(F.duree70.cite).includes('soixante-dix années qui suivent'));

// ---------- 3. Le choix de la licence ----------
const L = await imp('licences.js');
const attendu = (r) => {
  if (!r.permission) return 'tous-droits';
  if (r.toutDonner) return 'cc0';
  const nc = r.vendre ? '' : '-nc';
  if (!r.modifier) return `by${nc}-nd`;
  return `by${nc}${r.pareil ? '-sa' : ''}`;
};
let combinaisons = 0; const vus = new Set();
for (const permission of [true, false]) for (const toutDonner of [true, false]) for (const modifier of [true, false])
  for (const pareil of [true, false]) for (const vendre of [true, false]) {
    const r = { permission, toutDonner, modifier, pareil, vendre };
    const c = L.choisirLicence(r);
    combinaisons++; vus.add(c);
    egal(`choix ${JSON.stringify(r)}`, c, attendu(r));
    // la licence choisie respecte chaque réponse
    const lic = L.LICENCES[c];
    if (permission && !toutDonner) {
      vrai(`${c} : le nom est toujours demandé`, lic.elements.includes('by'));
      egal(`${c} : vendre = ${vendre}`, lic.permet.vendre, vendre);
      egal(`${c} : modifier = ${modifier}`, lic.permet.modifier, modifier);
      if (modifier) egal(`${c} : partager pareil = ${pareil}`, lic.elements.includes('sa'), pareil);
    }
  }
egal('combinaisons essayées', combinaisons, 32);
egal('toutes les licences atteignables', [...vus].sort().join(), Object.keys(L.LICENCES).sort().join());
// les questions posées dépendent des réponses (on ne demande « pareil ? » que si on peut modifier)
egal('questions si pas de permission', L.questionsAPoser({ permission: false }).join(), 'permission');
egal('questions si tout donner', L.questionsAPoser({ permission: true, toutDonner: true }).join(), 'permission,toutDonner');
egal('questions si pas de modification', L.questionsAPoser({ permission: true, toutDonner: false, modifier: false }).join(), 'permission,toutDonner,modifier,vendre');
egal('questions complètes', L.questionsAPoser({ permission: true, toutDonner: false, modifier: true }).join(), 'permission,toutDonner,modifier,pareil,vendre');

// ---------- 4. La table des licences et les remix ----------
const SIX = ['by', 'by-sa', 'by-nd', 'by-nc', 'by-nc-sa', 'by-nc-nd']; // ordre de creativecommons.org (du plus permissif au moins permissif)
egal('les six licences dans l\'ordre de Creative Commons', L.SIX.join(), SIX.join());
const ordre = lire('cc-les-licences-en.txt');
let dernier = -1;
for (const c of SIX) { const i = ordre.indexOf(`CC ${c.toUpperCase()} This license`); vrai(`CC ${c} : décrite par creativecommons.org`, i > dernier); dernier = i; }
for (const c of SIX) {
  const lic = L.LICENCES[c];
  const deed = lire(`cc-resume-${c}-4.0-fr.txt`);
  egal(`${c} : modifier permis selon le résumé`, lic.permet.modifier, deed.includes('Adapter — remixer'));
  egal(`${c} : usage commercial selon le résumé`, lic.permet.vendre, deed.includes('y compris commerciale'));
  egal(`${c} : partage à l'identique selon le résumé`, lic.elements.includes('sa'), deed.includes('Partage dans les Mêmes Conditions'));
  egal(`${c} : adresse du résumé`, lic.url, `https://creativecommons.org/licenses/${c}/4.0/deed.fr`);
  egal(`${c} : code`, lic.code, `CC ${c.toUpperCase()} 4.0`);
}
egal('cc0 : adresse', L.LICENCES.cc0.url, 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr');
// Remix de deux œuvres : licences possibles pour le résultat (règles BY, SA, NC, ND des résumés)
const remix = (a, b) => L.licencesPourRemix([a, b]).join() || 'impossible';
egal('remix BY + BY-SA', remix('by', 'by-sa'), 'by-sa');
egal('remix BY + BY', remix('by', 'by'), SIX.join());
egal('remix BY-SA + BY-NC', remix('by-sa', 'by-nc'), 'impossible');
egal('remix BY-SA + BY-NC-SA', remix('by-sa', 'by-nc-sa'), 'impossible');
egal('remix BY-NC + BY-NC-SA', remix('by-nc', 'by-nc-sa'), 'by-nc-sa');
egal('remix BY-ND + BY', remix('by-nd', 'by'), 'impossible');
egal('remix CC0 + BY-SA', remix('cc0', 'by-sa'), 'by-sa');
egal('remix CC0 + CC0', remix('cc0', 'cc0'), 'cc0,' + SIX.join());
egal('remix BY + BY-NC', remix('by', 'by-nc'), 'by-nc,by-nc-sa,by-nc-nd');

// ---------- 5. Le badge pour l'atelier BD ----------
const B = await imp('badge.js');
for (const c of Object.keys(L.LICENCES)) {
  const el = B.elementBadge({ licence: c, auteur: 'Sacha', annee: 2026, titre: 'Mon dragon' });
  egal(`badge ${c} : type`, el.type, 'badge');
  egal(`badge ${c} : licence en clair`, el.licence, L.LICENCES[c].court);
  vrai(`badge ${c} : validé`, B.validerBadge(el).ok);
  const svg = B.badgeSVG(el);
  vrai(`badge ${c} : SVG autonome`, svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"') && svg.endsWith('</svg>') && !/href="http|<script|<image/.test(svg));
  vrai(`badge ${c} : nom de l'auteur dans le SVG`, svg.includes('Sacha'));
}
vrai('badge : nom avec caractères spéciaux échappé', !B.badgeSVG(B.elementBadge({ licence: 'by', auteur: '<b>&"', annee: 2026 })).includes('<b>&"'));
vrai('badge : licence inconnue refusée', !B.validerBadge({ type: 'badge', licence: 'CC XYZ' }).ok);
vrai('badge : élément sérialisable', JSON.parse(JSON.stringify(B.elementBadge({ licence: 'by-sa', auteur: 'A', annee: 2026 }))).type === 'badge');

// ---------- 6. Le jeu des situations ----------
const J = await imp('situations.js');
for (const s of J.SITUATIONS) {
  vrai(`situation « ${s.texte.slice(0, 30)}… » : réponse connue`, ['ok', 'non', 'demander'].includes(s.reponse));
  for (const cle of s.faits) vrai(`situation « ${s.texte.slice(0, 30)}… » : fait ${cle} existe`, !!F[cle]);
}
for (const r of ['ok', 'non', 'demander']) vrai(`il y a des situations « ${r} »`, J.SITUATIONS.some((s) => s.reponse === r));
for (const s of J.DESSINS) {
  vrai(`dessin ${s.id} : réponse connue`, ['inspiration', 'copie', 'parodie'].includes(s.reponse));
  for (const cle of s.faits) vrai(`dessin ${s.id} : fait ${cle} existe`, !!F[cle]);
}

if (erreurs.length) { console.log(erreurs.join('\n')); console.log(`${n} vérifications, ${erreurs.length} erreur(s)`); process.exit(1); }
console.log(`${n} vérifications, aucune erreur`);
