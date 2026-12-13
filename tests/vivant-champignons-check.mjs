// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les faits et les nombres de la planche « Champignons » (rayon Vivant).
//  1. chaque citation de donnees/chiffres.js est recopiée mot pour mot de son fichier dans donnees/brut/ ;
//  2. chaque nombre d'un fait est dans sa citation (ou dans ses « équivalences ») ;
//  3. chaque nombre écrit dans les textes des 7 livres vient d'un fait (ou d'un réglage de jeu annoncé, ou d'un petit nombre de mise en page) ;
//  4. les espèces de especes-champignons.json ont les champs voulus, un drapeau danger, et leurs faits sont sourcés ;
//  5. les calculs des jeux (âge d'un rond, spores qui germent, décomposition, réseau) sont justes.
// usage : node tests/vivant-champignons-check.mjs   → « N vérifications, aucune erreur »
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ICI = dirname(fileURLToPath(import.meta.url));
const PLANCHE = join(ICI, '..', 'rayons', 'vivant', 'champignons');
const BRUT = join(PLANCHE, 'donnees', 'brut');
const { CHIFFRES } = await import(join(PLANCHE, 'donnees', 'chiffres.js'));
const M = await import(join(PLANCHE, 'modeles.js'));

let n = 0; const erreurs = [];
function vrai(nom, c) { n++; if (!c) erreurs.push(`${nom} : faux`); }
function proche(nom, a, b, e = 1e-9) { n++; if (Math.abs(a - b) > e) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); }

// ---------- 1 et 2 : les citations ----------
const cache = {};
function texteBrut(fichier) {
  if (cache[fichier]) return cache[fichier];
  const chemin = join(BRUT, fichier);
  if (!existsSync(chemin)) return (cache[fichier] = null);
  const brut = readFileSync(chemin, 'utf8');
  let t = brut;
  if (fichier.endsWith('.json')) {
    const d = JSON.parse(brut);
    t = d.texte !== undefined ? d.texte : Object.values(d).map((r) => r.resume || '').join('\n');
  }
  return (cache[fichier] = t.replace(/\s+/g, ' '));
}
/** Les nombres d'un texte : « 4,65 » → 4.65 ; « 1 000 » → 1000 ; « 9,1 » → 9.1 */
export function nombres(t) {
  const sortie = [];
  const propre = t.replace(/<figure class="vignette[\s\S]*?<\/figure>/g, ' ') // vignettes : crédits des photos, pas des faits
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/[  ]/g, ' ');
  for (const m of propre.matchAll(/\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:[,.]\d+)?/g)) {
    sortie.push(Number(m[0].replace(/ /g, '').replace(',', '.')));
  }
  return sortie;
}
function nombresSource(t) {
  const sortie = new Set();
  for (const m of t.matchAll(/\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?/g)) sortie.add(Number(m[0].replace(/,/g, '')));
  for (const m of t.matchAll(/\d+(?:,\d+)?/g)) sortie.add(Number(m[0].replace(',', '.'))); // décimales à la française
  return sortie;
}
const permis = new Set();
for (const [cle, f] of Object.entries(CHIFFRES)) {
  const t = texteBrut(f.fichier);
  vrai(`${cle} : fichier ${f.fichier} présent`, t !== null);
  if (t === null) continue;
  const citation = f.citation.replace(/\s+/g, ' ');
  vrai(`${cle} : citation trouvée mot pour mot dans ${f.fichier}`, t.includes(citation));
  const dansCitation = nombresSource(citation);
  const equiv = new Map((f.equivalences || []).map(([x, mot]) => [x, mot]));
  for (const x of nombres(f.texte)) {
    const ok = dansCitation.has(x) || (equiv.has(x) && citation.includes(equiv.get(x)));
    vrai(`${cle} : le nombre ${x} est dans la citation`, ok);
    permis.add(x);
  }
}
for (const [x] of Object.values(CHIFFRES).flatMap((f) => f.equivalences || [])) vrai(`équivalence ${x} utilisée`, permis.has(x));

// ---------- 3 : les nombres écrits dans les livres ----------
// Nombres de mise en page ou de jeu, annoncés comme tels dans les textes (étapes 1, 2, 3…, réglages de REGLAGES).
const LIBRES = {
  'securite-champignons': [1, 2, 3, 4],
  mycelium: [1, 2, 3, 10],
  sporee: [1, 2, 3, 4, 10, 100, 1000, 1000000, 1000000000],
  'ni-plante-ni-animal': [1, 2, 3],
  decomposeurs: [1, 2, 3, 6, 10, 60, 100],
  'ronds-sorcieres': [1, 2, 3, 10, 30],
  'champignons-zombies': [1, 2, 3],
};
for (const [id, libres] of Object.entries(LIBRES)) {
  const chemin = join(PLANCHE, '..', 'livres', `${id}.js`);
  vrai(`livre ${id} présent`, existsSync(chemin));
  if (!existsSync(chemin)) continue;
  const def = (await import(chemin)).default;
  const textes = def.pages.map((p) => (typeof p.texte === 'function' ? p.texte({ lire: () => undefined, reussites: () => ({}) }, null) : p.texte));
  textes.forEach((t, i) => {
    vrai(`${id} p${i + 1} : rappel de sécurité`, /ne goûte jamais|on ne goûte|jamais à la bouche/i.test(t) || /class="ch-rappel"/.test(t));
    for (const x of nombres(t)) {
      if (permis.has(x) || libres.includes(x)) { n++; continue; }
      erreurs.push(`${id} p${i + 1} : le nombre ${x} n'a pas de source dans chiffres.js`);
    }
  });
}

// ---------- 4 : les espèces ----------
const especes = JSON.parse(readFileSync(join(PLANCHE, 'donnees', 'especes-champignons.json'), 'utf8'));
vrai('au moins 6 espèces', especes.length >= 6);
const credits = JSON.parse(readFileSync(join(PLANCHE, 'images', 'credits.json'), 'utf8'));
for (const e of especes) {
  for (const champ of ['id', 'nomFr', 'nomLatin', 'groupe', 'faits', 'danger', 'taille_m', 'profondeur_m', 'poids_kg', 'photo']) vrai(`${e.id} : champ ${champ}`, e[champ] !== undefined);
  vrai(`${e.id} : danger écrit (avec le rappel « on ne goûte jamais »)`, typeof e.danger === 'string' && /ne goûte jamais/.test(e.danger));
  vrai(`${e.id} : drapeau toxique (vrai, faux, ou null si la source ne dit rien)`, e.toxique === true || e.toxique === false || e.toxique === null);
  for (const f of e.faits) {
    const c = CHIFFRES[f.chiffre];
    vrai(`${e.id} : fait relié à chiffres.js (${f.chiffre})`, !!c);
    if (c) vrai(`${e.id} : texte du fait identique`, c.texte === f.texte);
  }
  if (e.photo) vrai(`${e.id} : photo créditée`, Object.values(credits).some((c) => e.photo.fichier.endsWith(c.fichier) && c.auteur === e.photo.auteur && c.licence === e.photo.licence));
}
{ const a = especes.find((e) => e.id === 'amanite-phalloide'); vrai('amanite phalloïde marquée toxique et mortelle', a && a.toxique === true && a.mortel === true && /MORTELLE/.test(a.danger)); }

// ---------- 5 : les calculs des jeux ----------
// Âge d'un rond : rayon / vitesse
proche('rond 2 m à 5 cm/an', M.ageRond(200, 5), 40);
proche('rond 2 m à 40 cm/an', M.ageRond(200, 40), 5);
proche('Belfort : 300 m à 40 cm/an', M.ageRond(30000, 40), 750);
vrai('Belfort plus de 700 ans à la vitesse la plus rapide de la moyenne', M.ageRond(30000, 40) > 700);
// Spores : espérance et tirage
proche('espérance 4,65 milliards × 1/1 000 000', M.attendus(4.65e9, 1e-6), 4650);
for (let g = 1; g <= 20; g++) {
  const h = M.hasardGraine(g);
  const k = M.tirerGermes(1000, 0.01, h);
  vrai(`tirage ${g} : entre 0 et 1000`, k >= 0 && k <= 1000 && Number.isInteger(k));
}
{ const h = M.hasardGraine(7); let s = 0; for (let i = 0; i < 400; i++) s += M.tirerGermes(1e9, 1e-8, h); proche('moyenne des tirages ≈ 10 (loi de Poisson)', s / 400, 10, 0.6); }
{ const h = M.hasardGraine(3); let s = 0; for (let i = 0; i < 400; i++) s += M.tirerGermes(50, 0.1, h); proche('moyenne des tirages ≈ 5 (petits nombres)', s / 400, 5, 0.4); }
vrai('chance nulle = aucun germe', M.tirerGermes(1e12, 0, M.hasardGraine(1)) === 0);
// Décomposition : demi-vie
proche('masse après une demi-vie', M.masseRestante(1, 10, 10), 0.5);
proche('masse après deux demi-vies', M.masseRestante(1, 20, 10), 0.25);
proche('sans décomposeurs rien ne part', M.masseRestante(1, 50, Infinity), 1);
proche('chaleur +10 °C : 2,6 fois plus vite', M.demiVieChaleur(26, 10), 10);
// Réseau : longueur minimale (arbre couvrant) et connexion sur la grille
{
  const pts = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 4 }];
  proche('arbre couvrant 3-4', M.longueurArbreCouvrant(pts), 7);
  const cases = new Set(['0,0', '1,0', '2,0', '3,0', '3,1', '3,2', '3,3', '3,4']);
  vrai('chemin de cases relie les 3 points', M.tousRelies(cases, pts));
  cases.delete('3,2');
  vrai('chemin coupé : pas relié', !M.tousRelies(cases, pts));
}

// 6. Étagère : « On ne goûte jamais » est le premier livre de la planche 🍄 (tranché par Clément le 13/12)
{
  const { default: cat } = await import(join(ICI, '..', 'rayons', 'vivant', 'catalogue.js'));
  const planche = cat.planches.find((p) => p.livres.some((l) => l.id === 'securite-champignons'));
  vrai('« On ne goûte jamais » en tête de la planche Champignons', planche && planche.livres[0].id === 'securite-champignons');
}
console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? erreurs.length + ' erreur(s)' : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
