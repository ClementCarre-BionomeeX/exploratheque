// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les sources, les calculs et chaque nombre écrit dans les livres de la planche Histoire (rayon « Faire de la science »).
// usage : node tests/science-histoire-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HI = path.join(RACINE, 'rayons/science/histoire');
// les modules lisent leurs données avec fetch : on sert les fichiers du disque
globalThis.fetch = async (u) => { const t = readFileSync(fileURLToPath(String(u)), 'utf8'); return { ok: true, json: async () => JSON.parse(t), text: async () => t }; };

let nb = 0; const erreurs = [];
const vrai = (nom, c) => { nb++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { nb++; const ok = typeof b === 'number' ? Math.abs(a - b) <= e : String(a) === String(b); if (!ok) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits : citation mot pour mot dans le fichier brut, valeurs dans la citation, bonne révision ----------
const F = JSON.parse(readFileSync(path.join(HI, 'donnees/faits.json'), 'utf8'));
const MOTS = { 2: 'two', 8: 'eight', 9: 'ninth', 10: 'tenth' };
const bruts = new Set();
for (const [cle, f] of Object.entries(F)) {
  const fichier = path.join(HI, 'donnees/brut', f.src);
  vrai(`fait ${cle} : fichier ${f.src}`, existsSync(fichier));
  if (!existsSync(fichier)) continue;
  bruts.add(f.src);
  const t = readFileSync(fichier, 'utf8');
  vrai(`fait ${cle} : citation présente dans ${f.src}`, norm(t).includes(norm(f.cite)));
  vrai(`fait ${cle} : l'adresse est la révision du fichier`, t.split('\n')[1].trim() === f.url && /oldid=\d+$/.test(f.url));
  const nombres = (f.cite.replace(/,(?=\d{3})/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number);
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x) || (MOTS[x] && new RegExp(`\\b${MOTS[x]}\\b`, 'i').test(f.cite)));
}
for (const f of readdirSync(path.join(HI, 'donnees/brut'))) vrai(`brut/${f} sert à au moins un fait`, bruts.has(f));
for (const f of bruts) vrai(`brut/${f} : en-tête de révision`, /^Source : Wikipédia \((en|fr)\), « .* », révision \d+ du /.test(readFileSync(path.join(HI, 'donnees/brut', f), 'utf8')));

// ---------- 2. Les images : Commons, licence libre, ≤ 640 px, créditées ----------
const P = JSON.parse(readFileSync(path.join(HI, 'donnees/photos.json'), 'utf8'));
const credits = readFileSync(path.join(HI, 'images/CREDITS.md'), 'utf8');
for (const [nom, p] of Object.entries(P)) {
  const f = path.join(HI, 'images', p.fichier);
  vrai(`image ${nom} : fichier`, existsSync(f));
  vrai(`image ${nom} : lien Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(p.url));
  vrai(`image ${nom} : licence libre`, /^(CC BY(-SA)? [0-9.]+|CC0|Public domain|Copyrighted free use)/.test(p.licence));
  vrai(`image ${nom} : dans CREDITS.md`, credits.includes(p.fichier) && credits.includes(p.url));
  const [w, h] = execFileSync('identify', ['-format', '%w %h', f]).toString().split(' ').map(Number);
  vrai(`image ${nom} : ≤ 640 px (${w}×${h})`, w <= 640 && h <= 640);
}

// ---------- 3. Les livres ----------
const R = await import(pathToFileURL(path.join(RACINE, 'rayons/science/livres/remise-en-question.js')));
const E = await import(pathToFileURL(path.join(RACINE, 'rayons/science/livres/etre-sur.js')));
const v = (k, i) => (i === undefined ? F[k].v : F[k].v[i]);

// 3a. calculs écrits dans les textes
egal('Wegener : 250 cm/an ÷ 2,5 cm/an', R.RAPPORT_VITESSE, v('vitesseWegener') / v('vitesseVraie'));
egal('jeudi → lundi', R.JOURS_JEUDI_LUNDI, 4);
egal('vote : pour + contre + abstentions = astronomes présents', v('vote6A', 0) + v('vote6A', 1) + v('vote6A', 2), v('votants'));
vrai('Einstein ≈ deux fois Newton (« twice »)', Math.abs(v('deviation') / v('newton083') - 2) < 0.15);
egal('Einstein 1915 = la valeur citée', v('einstein1915', 1), v('deviation'));
egal('Ératosthène : 7,2° = 1/50 de tour', v('eratoAngle', 0) * v('eratoAngle', 2), 360);
{ // « une seconde d'arc : une pièce de monnaie (2 cm) vue à plusieurs kilomètres »
  const km = 0.02 / ((1 / 3600) * Math.PI / 180) / 1000;
  vrai(`seconde d'arc : pièce de 2 cm à ${km.toFixed(1)} km (« plusieurs kilomètres »)`, km > 2 && km < 9);
}
// 3b. les frises : années dans l'ordre, cartes du grand jeu toutes différentes
for (const h of R.HISTOIRES) {
  const ans = h.frise.map((x) => x[0]);
  vrai(`frise ${h.id} : années dans l'ordre`, ans.every((a, i) => i === 0 || a >= ans[i - 1]));
  vrai(`${h.id} : le bon pari existe`, h.paris.some((p) => p.id === h.vrai));
  vrai(`${h.id} : une raison juste au moins`, h.justes.length > 0 && h.justes.every((j) => R.RAISONS.some((r) => r.id === j)));
  for (const r of R.RAISONS) vrai(`${h.id} : explication pour « ${r.id} »`, typeof h.raisons[r.id] === 'string');
  vrai(`${h.id} : portrait connu`, h.portrait in P);
}
egal('grand jeu : une carte par histoire', R.CARTES_FRISE.length, R.HISTOIRES.length);
egal('grand jeu : années toutes différentes', new Set(R.CARTES_FRISE.map((c) => c.annee)).size, R.CARTES_FRISE.length);

// 3c. le modèle de Neptune : une seule bonne place, retrouvable avec le curseur
const maxPresDe = (m) => { let x = 0; for (let a = m.vrai - 6; a <= m.vrai + 6; a++) x = Math.max(x, m.distance(a, m.vrai)); return x; };
{
  const m = R.modeleUranus();
  egal('Neptune : distance nulle à la vraie place', m.distance(m.vrai, m.vrai), 0, 1e-12);
  let minLoin = Infinity;
  for (let a = 0; a < 360; a++) if (R.ecartAngles(a, m.vrai) > 20) minLoin = Math.min(minLoin, m.distance(a, m.vrai));
  vrai(`Neptune : loin de la vraie place, les courbes diffèrent nettement (${minLoin.toFixed(2)})`, minLoin > 0.12 && minLoin > 2 * maxPresDe(m));
  let maxPres = 0;
  for (let a = m.vrai - 6; a <= m.vrai + 6; a++) maxPres = Math.max(maxPres, m.distance(a, m.vrai));
  vrai(`Neptune : à 6° près, les courbes se superposent presque (${maxPres.toFixed(2)})`, maxPres < 0.1);
  egal('écart d\'angles 350° / 10°', R.ecartAngles(350, 10), 20);
}

// 3d. les dés (graines fixes) : le premier labo a eu de la chance, le grand labo s'approche de un sur six
{
  const { hasardGraine } = await import(pathToFileURL(path.join(RACINE, 'commun/outils.js')));
  vrai('labo 1 : bien plus de 6 qu\'un dé normal', E.SIX_DU_PREMIER / E.LANCERS_PETIT > 2 / 6);
  const h = hasardGraine(E.GRAINE_LABOS);
  const petits = [0, 1, 2].map(() => E.lancerSix(h, E.LANCERS_PETIT));
  const grand = E.lancerSix(h, E.LANCERS_GRAND);
  vrai(`grand labo (graine ${E.GRAINE_LABOS}) : ${grand} six sur ${E.LANCERS_GRAND}, proche de un sur six`, Math.abs(grand / E.LANCERS_GRAND - 1 / 6) < 0.03);
  vrai(`petits labos : ${petits.join(', ')} six, sous le labo 1`, petits.every((k) => k < E.SIX_DU_PREMIER));
  // sur beaucoup de graines : un petit labo atteint 5 six ou plus assez rarement (coup de chance)
  let rares = 0; const G = hasardGraine(1);
  for (let i = 0; i < 20000; i++) if (E.lancerSix(G, E.LANCERS_PETIT) >= E.SIX_DU_PREMIER) rares++;
  vrai(`5 six ou plus sur 12 : ${(rares / 200).toFixed(1)} % des petits labos (rare mais possible)`, rares / 20000 > 0.01 && rares / 20000 < 0.1);
}
for (const c of E.CONFIANCE) vrai(`confiance ${c.id} : zone 0–100 valide`, c.zone[0] >= 0 && c.zone[1] <= 100 && c.zone[0] < c.zone[1]);
vrai('détecteur : seuil atteignable', E.ARGUMENTS_REUSSITE <= E.ARGUMENTS.length);
vrai('détecteur : des bons et des mauvais', E.ARGUMENTS.some((a) => a.bac === 'bon') && E.ARGUMENTS.some((a) => a.bac === 'mauvais'));
egal('article : 3 problèmes à trouver', E.ARTICLE.filter((a) => a.faute).length, 3);

// ---------- 4. Chaque nombre écrit dans les textes vient d'un fait, d'un calcul ou d'une constante nommée ----------
const permis = new Set();
const ajouter = (x) => { if (typeof x === 'number') permis.add(+x.toFixed(4)); };
for (const f of Object.values(F)) for (const x of f.v === null ? [] : [].concat(f.v)) ajouter(x);
[R.RAPPORT_VITESSE, R.JOURS_JEUDI_LUNDI, E.LANCERS_PETIT, E.LANCERS_GRAND, E.SIX_DU_PREMIER, E.CONFIANCE_REUSSITE, E.CONFIANCE.length,
  E.ARGUMENTS_REUSSITE, E.ARGUMENTS.length, E.ARTICLE.filter((a) => a.faute).length, R.HISTOIRES.length].forEach(ajouter);
ajouter(100); // « 100 % » (sûr à 100 %)
ajouter(2); // « page 2 » (lien interne) et « deux »
const nombresDe = (html) => {
  const t = html.replace(/<[^>]+>/g, ' ').replace(/\[[^\]]*\]/g, ' '); // ni balises, ni noms de sources
  return (t.match(/\d+(?:[   ]\d{3})*(?:,\d+)?/g) || []).map((x) => Number(x.replace(/[   ]/g, '').replace(',', '.')));
};
let tracés = 0;
const verifierTexte = (ou, html) => { for (const x of nombresDe(html)) { tracés++; vrai(`${ou} : le nombre ${x} est tracé`, permis.has(+x.toFixed(4))); } };
const livreFactice = { lire: () => null, reussites: () => ({}) };
for (const [nom, L] of [['remise-en-question', R.default], ['etre-sur', E.default]]) {
  L.pages.forEach((p, i) => verifierTexte(`${nom} p${i + 1}`, typeof p.texte === 'function' ? p.texte(livreFactice) : p.texte));
}
for (const h of R.HISTOIRES) {
  h.indices.forEach(([t, x]) => verifierTexte(`indice ${h.id} « ${t} »`, `${t} ${x}`));
  verifierTexte(`paris ${h.id}`, h.paris.map((p) => p.t).join(' '));
  verifierTexte(`raisons ${h.id}`, Object.values(h.raisons).join(' '));
}
for (const c of [...E.PREUVE_OU_AVIS, ...E.ARGUMENTS]) verifierTexte(`carte ${c.id}`, `${c.t} ${c.pourquoi}`);
for (const c of E.CONFIANCE) verifierTexte(`confiance ${c.id}`, `${c.t} ${c.pourquoi}`);
for (const q of E.PAS_ENCORE) verifierTexte(`je ne sais pas « ${q.q.slice(0, 20)} »`, `${q.q} ${q.options.map((o) => `${o.t} ${o.pourquoi}`).join(' ')}`);
// l'article imaginaire du relecteur : son seul nombre (5 cm) est inventé, et l'appli le dit (« chercheur (imaginaire) »)
vrai('article imaginaire : annoncé comme imaginaire', readFileSync(path.join(RACINE, 'rayons/science/livres/etre-sur.js'), 'utf8').includes('Un chercheur (imaginaire)'));

// ---------- 5. Les sujets sensibles restent sobres (consigne : pas d'exemple morbide ou angoissant) ----------
const tousTextes = readFileSync(path.join(RACINE, 'rayons/science/livres/remise-en-question.js'), 'utf8') + readFileSync(path.join(RACINE, 'rayons/science/livres/etre-sur.js'), 'utf8');
for (const m of ['vomi', 'cadavre', 'guillotin', 'amput', 'mort de', 'mourir', 'décès']) vrai(`pas de « ${m} »`, !tousTextes.toLowerCase().includes(m));

console.log(`(dont ${tracés} nombres de textes tracés)`);
if (erreurs.length) { console.log(erreurs.join('\n')); console.log(`${nb} vérifications, ${erreurs.length} erreur(s)`); process.exit(1); }
console.log(`${nb} vérifications, aucune erreur`);
