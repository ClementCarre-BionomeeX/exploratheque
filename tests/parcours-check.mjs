// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les prérequis et les parcours (sans navigateur) : node tests/parcours-check.mjs
//   - chaque id de prérequis (et chaque livre qui en a) existe dans un catalogue, avec une raison ;
//   - pas de doublon déjà impliqué par un autre prérequis (prérequis directs seulement) ;
//   - le graphe n'a pas de cycle ;
//   - chaque parcours : son but existe, l'arbre = exactement la fermeture du but, au moins 4 livres,
//     chaque rangée ne dépend que des rangées du dessous, le but tout en haut et seul ;
//   - aucun livre des catalogues n'est oublié (chacun a son fichier ou son adresse) ;
//   - l'état « prêt / lu / suivant » se calcule comme prévu.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { livres, prerequis, parcours, avant, apres, fermeture, arbre, etat, suivant, nombreLus } from '../commun/parcours-graphe.js';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let erreurs = 0;
const ko = (m) => { erreurs++; console.log('✗', m); };

// 1. Les ids existent, chaque prérequis a sa raison, pas de doublon
for (const [cle, ps] of Object.entries(prerequis)) {
  if (!livres.has(cle)) ko(`livre inconnu : ${cle}`);
  if (!Array.isArray(ps) || !ps.length) ko(`${cle} : liste vide`);
  const vus = new Set();
  for (const p of ps) {
    if (!livres.has(p.id)) ko(`${cle} : prérequis inconnu ${p.id}`);
    if (!p.pourquoi || p.pourquoi.length < 5) ko(`${cle} → ${p.id} : pas de raison`);
    if (p.id === cle) ko(`${cle} : prérequis de lui-même`);
    if (vus.has(p.id)) ko(`${cle} : ${p.id} en double`);
    vus.add(p.id);
  }
}

// 2. Pas de cycle (parcours en profondeur avec trois couleurs)
const couleur = new Map();
function visiter(c, chemin) {
  if (couleur.get(c) === 'noir') return;
  if (couleur.get(c) === 'gris') { ko(`cycle : ${[...chemin, c].join(' → ')}`); return; }
  couleur.set(c, 'gris');
  for (const a of avant(c)) visiter(a, [...chemin, c]);
  couleur.set(c, 'noir');
}
for (const c of livres.keys()) visiter(c, []);

// 3. Prérequis directs seulement : aucun prérequis n'est déjà atteint par un autre
if (!erreurs) {
  for (const [cle, ps] of Object.entries(prerequis)) {
    for (const p of ps) {
      for (const q of ps) {
        if (q.id !== p.id && fermeture(q.id).has(p.id)) ko(`${cle} : ${p.id} est déjà un prérequis de ${q.id} (doublon transitif)`);
      }
    }
  }
}

// 4. Les parcours
const ids = new Set();
for (const def of parcours) {
  if (ids.has(def.id)) ko(`parcours en double : ${def.id}`);
  ids.add(def.id);
  if (!livres.has(def.but)) { ko(`${def.id} : but inconnu ${def.but}`); continue; }
  for (const champ of ['titre', 'pitch', 'icone']) if (!def[champ]) ko(`${def.id} : pas de ${champ}`);
  const a = arbre(def);
  const f = fermeture(def.but);
  const dansArbre = a.rangees.flat();
  if (dansArbre.length !== f.size || dansArbre.some((c) => !f.has(c))) ko(`${def.id} : l'arbre n'est pas la fermeture du but`);
  if (new Set(dansArbre).size !== dansArbre.length) ko(`${def.id} : un livre deux fois dans l'arbre`);
  if (f.size < 4) ko(`${def.id} : moins de 4 livres`);
  const haut = a.rangees.at(-1);
  if (haut.length !== 1 || haut[0] !== def.but) ko(`${def.id} : le but n'est pas seul tout en haut`);
  a.rangees.forEach((r, i) => { for (const c of r) for (const p of avant(c)) if (!(a.niveaux.get(p) < i)) ko(`${def.id} : ${c} au niveau ${i} dépend de ${p} pas en dessous`); });
  for (const c of f) if (livres.get(c).livre.bientot) ko(`${def.id} : ${c} n'est pas encore écrit`);
  console.log(`  ${def.icone} ${def.titre} : ${f.size} livres, ${a.rangees.length} étages`);
}

// 5. Aucun livre oublié : chaque livre des catalogues a son fichier (ou son adresse)
for (const { cle, livre, rayon } of livres.values()) {
  if (livre.bientot) continue;
  const fichier = livre.url ? path.join(racine, livre.url, 'index.html') : path.join(racine, 'rayons', rayon.id, 'livres', `${livre.id}.js`);
  if (!/^https:\/\//.test(livre.url || '') && !fs.existsSync(fichier)) ko(`${cle} : fichier introuvable (${path.relative(racine, fichier)})`);
}

// 6. Les états se calculent comme prévu (sur le parcours principal)
{
  const a = arbre(parcours[0]);
  const feuilles = a.rangees[0];
  const vide = {};
  if (etat(feuilles[0], vide) !== 'pret') ko('une feuille doit être « prête » au départ');
  if (etat(a.but, vide) !== 'plus-tard') ko('le but doit être « plus tard » au départ');
  if (!feuilles.includes(suivant(a, vide))) ko('au départ, le livre suivant est une feuille');
  const tout = Object.fromEntries([...a.cles].map((c) => [c, { termine: true }]));
  if (nombreLus(a, tout) !== a.cles.size || suivant(a, tout) !== null) ko('tout lu : plus de livre suivant');
  const presque = { ...tout }; delete presque[a.but];
  if (suivant(a, presque) !== a.but || etat(a.but, presque) !== 'pret') ko('tout lu sauf le but : le but est prêt et conseillé');
  if (!apres(avant(a.but)[0]).includes(a.but)) ko('apres() ne retrouve pas le but');
}

// Pour TROUS.md : les livres dans aucun parcours
const dansUnParcours = new Set(parcours.flatMap((d) => [...fermeture(d.but)]));
const orphelins = [...livres.keys()].filter((c) => !dansUnParcours.has(c));
console.log(`  ${livres.size} livres, ${Object.keys(prerequis).length} avec prérequis, ${Object.values(prerequis).flat().length} liens, ${orphelins.length} dans aucun parcours`);
if (process.argv.includes('--orphelins')) console.log(orphelins.join('\n'));

console.log(erreurs ? `${erreurs} erreur(s)` : 'parcours : tout est bon');
process.exit(erreurs ? 1 : 0);
