// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Vivant, planche « Tout le vivant » : vérifie les données et les nombres écrits dans les livres.
//   - especes.json : chaque chiffre (taille, profondeur, poids, surface) se retrouve dans sa citation, chaque nombre d'un fait aussi ;
//     chaque citation est bien dans le fichier brut téléchargé ; chaque photo existe et a un crédit ;
//   - caracteres.js : citations des caractères, arbre de l'atelier cohérent avec l'arbre du vivant, juge de l'atelier ;
//   - les réponses annoncées dans les textes (cousins, nombres) sont celles que l'appli calcule.
// usage : node tests/vivant-commun-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOEUDS, ancetreCommun, FEUILLES } from '../rayons/vivant/commun/arbre.js';
import { ATELIER, REFERENCE, CARACTERES, GROUPES_REF, juger, feuilles } from '../rayons/vivant/commun/caracteres.js';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIVANT = path.join(RACINE, 'rayons/vivant');
const BRUT = path.join(VIVANT, 'donnees/brut');
const lire = (f) => fs.readFileSync(path.join(RACINE, f), 'utf8');
const ESPECES = JSON.parse(lire('rayons/vivant/donnees/especes.json'));
const REPERES = JSON.parse(lire('rayons/vivant/donnees/reperes.json'));
const PAR_ID = new Map(ESPECES.map((e) => [e.id, e]));

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(nom); };
const egal = (nom, a, b) => { n++; if (a !== b) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const normaliser = (t) => String(t).replace(/[  ]/g, ' ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

/** Les nombres d'un texte, en valeurs : « 7 966 » → 7966, « 1,3 » → 1.3, « 7,966 » (anglais) → 7966 */
function nombres(t, anglais = false) {
  const res = [];
  const re = anglais ? /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g : /\d{1,3}(?:[   ]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;
  for (const m of normaliser(t).match(re) || []) res.push(Number(anglais ? m.replace(/,/g, '') : m.replace(/[   ]/g, '').replace(',', '.')));
  return res;
}
/** Tous les nombres d'une citation (lue à la française ET à l'anglaise) */
const nombresCitation = (c) => new Set([...nombres(c), ...nombres(c, true)]);
const proche = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a));
/** Une valeur en mètres se retrouve dans la citation dans une unité courante */
function valeurDans(v, ensemble, facteurs) { return facteurs.some((f) => [...ensemble].some((x) => proche(x, v * f))); }

// ---------- 1. especes.json ----------
for (const e of ESPECES) {
  const v = e.valeurs || {};
  vrai(`${e.id} : branche connue`, FEUILLES.includes(e.branche));
  const base = e.origine === 'donnees/especes-commun.json'; // liste de base : tout doit être sourcé ; planches : on vérifie ce qui a une citation
  if (e.taille_m) {
    vrai(`${e.id} : taille_m sourcée`, !base || !!v.taille_m);
    if (v.taille_m?.citation) vrai(`${e.id} : taille ${e.taille_m} m dans la citation « ${v.taille_m.citation} »`, valeurDans(e.taille_m, nombresCitation(v.taille_m.citation), [1, 100, 1000, 1e6])
      || (e.id === 'pieuvre' && proche(e.taille_m, 0.25 + 1))); // pieuvre : manteau 25 cm + bras 1 m
  }
  for (const k of ['habitat', 'mange']) if (base && e[k]) vrai(`${e.id} : ${k} sourcé`, !!v[k]?.citation);
  if (e.surface_km2 && (base || v.surface_km2?.citation)) vrai(`${e.id} : surface dans la citation`, valeurDans(e.surface_km2, nombresCitation(v.surface_km2?.citation || ''), [1]));
  if (e.poids_kg && (base || v.poids_kg?.citation)) vrai(`${e.id} : poids ${e.poids_kg} kg dans la citation`, valeurDans(e.poids_kg, nombresCitation(v.poids_kg?.citation || ''), [1, 1000, 0.001]));
  if (e.profondeur_m && (base || v.profondeur_m?.citation)) {
    const c = nombresCitation(v.profondeur_m?.citation || '');
    vrai(`${e.id} : profondeur max ${e.profondeur_m.max} dans la citation`, valeurDans(e.profondeur_m.max, c, [1]));
    vrai(`${e.id} : profondeur min ${e.profondeur_m.min} dans la citation`, e.profondeur_m.min === 0 || valeurDans(e.profondeur_m.min, c, [1]));
  }
  // chaque nombre d'un fait se retrouve dans sa citation (sauf les petits nombres écrits en lettres dans la source)
  for (const f of e.faits) {
    if (f.origine !== 'donnees') { vrai(`${e.id} : fait de planche sourcé`, !!(f.source && f.source.nom)); continue; } // vérifiés par construire.mjs et par le test de la planche
    vrai(`${e.id} : fait sourcé (${f.texte.slice(0, 30)}…)`, !!(f.source && (f.source.url || (!base && f.source.nom))));
    if (!f.source?.citation) continue;
    const c = nombresCitation(f.source.citation);
    for (const x of nombres(f.texte)) {
      vrai(`${e.id} : nombre ${x} du fait « ${f.texte.slice(0, 50)}… » absent de la citation`, [...c].some((y) => proche(x, y) || proche(x * 10, y) || proche(x / 10, y)) || x === 1 || x === 2 || x === 3);
    }
  }
  // citation présente dans le brut (construire.mjs le vérifie aussi)
  for (const s of [...Object.values(v), ...e.faits.filter((f) => f.origine === 'donnees').map((f) => f.source)]) {
    if (s?.brut && s.citation && !s.brut.startsWith('..')) vrai(`${e.id} : citation dans ${s.brut}`, normaliser(fs.readFileSync(path.join(VIVANT, 'donnees', s.brut), 'utf8')).includes(normaliser(s.citation)));
  }
  if (e.photo) {
    vrai(`${e.id} : photo présente`, fs.existsSync(path.join(VIVANT, e.photo.fichier)));
    vrai(`${e.id} : photo créditée`, !!(e.photo.auteur && e.photo.licence && /commons\.wikimedia\.org/.test(e.photo.url)));
    vrai(`${e.id} : photo ≤ 200 ko`, fs.statSync(path.join(VIVANT, e.photo.fichier)).size <= 200 * 1024);
  }
  if (e.planche === 'champignons') vrai(`${e.id} : champignon avec mise en garde`, /goûte jamais/.test(e.danger || '') || !/comestible|se mange/.test(JSON.stringify(e)));
}
const credits = lire('rayons/vivant/commun/images/CREDITS.md');
for (const f of fs.readdirSync(path.join(VIVANT, 'commun/images')).filter((x) => x.endsWith('.jpg'))) vrai(`CREDITS.md cite ${f}`, credits.includes(f));

// liens des fiches : vers un livre qui existe dans un catalogue
const catalogues = ['vivant', 'atomes', 'probabilites', 'villes', 'labyrinthes', 'cartes'].map((r) => lire(`rayons/${r}/catalogue.js`));
for (const e of ESPECES) for (const l of e.liens) {
  if (l.l.startsWith('gros-livres/')) { vrai(`${e.id} : lien ${l.l}`, fs.existsSync(path.join(RACINE, l.l))); continue; }
  const [r, id] = l.l.split('/');
  vrai(`${e.id} : lien ${l.l} vers un livre du catalogue`, catalogues.some((c) => c.includes(`id: '${id}'`)) && fs.existsSync(path.join(RACINE, 'rayons', r)));
}

// ---------- 2. Repères ----------
for (const r of REPERES) {
  vrai(`repère ${r.id} sourcé`, !!(r.source && r.source.url));
  if (r.source?.citation) vrai(`repère ${r.id} : ${r.taille_m} m dans « ${r.source.citation} »`, valeurDans(r.taille_m, nombresCitation(r.source.citation), [1, 100, 1000, 1e6]));
}

// ---------- 3. Arbre et atelier ----------
const brutTexte = (b) => normaliser(fs.readFileSync(path.join(BRUT, 'wikipedia', `${b}.txt`), 'utf8'));
for (const c of CARACTERES) {
  vrai(`caractère ${c.id} : espèces de l'atelier`, c.especes.every((x) => ATELIER.includes(x)));
  if (c.source) vrai(`caractère ${c.id} : citation dans ${c.source.brut}`, brutTexte(c.source.brut).includes(normaliser(c.source.citation)));
  else vrai(`caractère ${c.id} : seuls les pièges n'ont pas de source`, c.piege);
  if (c.groupe) {
    const g = GROUPES_REF.find((x) => x.id === c.groupe);
    vrai(`caractère ${c.id} définit exactement le groupe ${c.groupe}`, g && g.especes.size === c.especes.length && c.especes.every((x) => g.especes.has(x)));
  }
}
for (const id of ATELIER) vrai(`atelier : ${id} a une fiche`, PAR_ID.has(id));
egal('atelier : 9 espèces (annoncé dans le texte)', ATELIER.length, 9);
// chaque groupe de la référence = l'ancêtre commun (dans l'arbre du vivant) de ses espèces
for (const g of GROUPES_REF) {
  const branches = [...g.especes].map((x) => PAR_ID.get(x).branche);
  const a = branches.reduce((x, y) => ancetreCommun(x, y));
  egal(`référence : groupe ${g.id} = ancêtre de ses espèces`, a, g.id);
}
// le juge
const grp = (ids) => ({ enfants: ids.map((id) => ({ id })) });
vrai('juge : goliath + isopode = juste', juger(grp(['goliath', 'isopode-geant'])).bon);
vrai('juge : requin + calmar = faux', !juger(grp(['requin-lutin', 'calmar-geant'])).bon);
vrai('juge : requin + calmar → explique la colonne vertébrale', /colonne vertébrale/.test(juger(grp(['requin-lutin', 'calmar-geant'])).texte));
vrai('juge : requin + calmar → signale le piège', /Piège/.test(juger(grp(['requin-lutin', 'calmar-geant'])).texte));
vrai('juge : amanite + chêne = faux (champignons plus proches des animaux)', !juger(grp(['amanite-tue-mouches', 'chene'])).bon);
const copie = (n) => (n.enfants ? { enfants: n.enfants.map(copie) } : { id: n.id });
const tous = []; (function p(x) { if (x.enfants) { tous.push(x); x.enfants.forEach(p); } }(copie(REFERENCE)));
vrai('juge : l\'arbre de référence est jugé parfait', tous.every((g) => { const j = juger(g); return j.bon && j.precis; }));
egal('juge : autant de groupes que la référence', tous.length, GROUPES_REF.length);
egal('référence : toutes les espèces', feuilles(REFERENCE).length, ATELIER.length);

// les réponses des questions du livre (textes : « l'amanite est plus proche du goliath », etc.)
const plusProche = (c, a, b) => {
  const da = NOEUDS.get(ancetreCommun(PAR_ID.get(c).branche, PAR_ID.get(a).branche)).profondeur;
  const db = NOEUDS.get(ancetreCommun(PAR_ID.get(c).branche, PAR_ID.get(b).branche)).profondeur;
  return da > db ? a : db > da ? b : null;
};
egal('question amanite : le goliath', plusProche('amanite-tue-mouches', 'chene', 'goliath'), 'goliath');
egal('question baudroie : l\'humain', plusProche('baudroie-abyssale', 'requin-lutin', 'humain'), 'humain');
egal('question calmar : le goliath', plusProche('calmar-geant', 'baudroie-abyssale', 'goliath'), 'goliath');
egal('question isopode : le scarabée hercule', plusProche('isopode-geant', 'calmar-geant', 'scarabee-hercule'), 'scarabee-hercule');
egal('exemple : goliath et scarabée hercule se rejoignent aux insectes', ancetreCommun(PAR_ID.get('goliath').branche, PAR_ID.get('scarabee-hercule').branche), 'insectes');
egal('exemple : goliath et baudroie se rejoignent aux animaux', ancetreCommun(PAR_ID.get('goliath').branche, PAR_ID.get('baudroie-abyssale').branche), 'animaux');

// ---------- 4. Nombres écrits dans les textes des livres ----------
const duel = lire('rayons/vivant/livres/duel-especes.js');
const limace = PAR_ID.get('poisson-limace-des-mariannes');
vrai('duel : « plus de 8 000 m » pour le poisson-limace', /plus de 8 000 m/.test(duel) && limace.profondeur_m.max > 8000);
const records = [...ESPECES].filter((e) => e.taille_m).sort((a, b) => b.taille_m - a.taille_m);
vrai('duel : les champions de taille cités existent', /séquoia/.test(duel) ? records[0].id === 'sequoia' : true);
const qui = lire('rayons/vivant/livres/qui-suis-je-vivant.js');
const colossal = PAR_ID.get('calmar-colossal');
vrai('qui-suis-je : « presque 500 kg » pour le calmar colossal', /presque 500 kg/.test(qui) && colossal.poids_kg >= 450 && colossal.poids_kg < 500);
const zoom = lire('rayons/vivant/livres/zoom-tailles.js');
vrai('zoom : 1 mm = 1 000 µm, 1 m = 1 000 mm, 1 km = 1 000 m', /1 mm = 1 000 µm/.test(zoom) && /1 m = 1 000 mm/.test(zoom) && /1 km = 1 000 m/.test(zoom));
const arbreLivre = lire('rayons/vivant/livres/arbre-du-vivant.js');
vrai('arbre : « 4 lettres (A, C, G, T) »', /4 lettres \(A, C, G, T\)/.test(arbreLivre));
const fiches = lire('rayons/vivant/livres/fiches-especes.js');
vrai('fiches : pas de nombre écrit en dur', !/\(\d+\)/.test(fiches.replace(/\$\{[^}]*\}/g, '')));
// ---------- 5. Hypothèse d'abord (19/12) : les réponses écrites attendent le verrou ----------
vrai('arbre : plus de bouton « Poser la question » (la question est une hypothèse)', !/data-action="question"/.test(arbreLivre));
for (const id of ['cousin-amanite', 'cousin-baudroie', 'cousin-calmar', 'piege-mer']) {
  vrai(`arbre : boîte ${id} dans le texte`, arbreLivre.includes(`data-hypothese="${id}"`));
  vrai(`arbre : réponse de ${id} cachée jusqu'au verrou`, arbreLivre.includes(`data-quand="hypothese-${id}" class="cache"`));
}
vrai('arbre : la réponse d\'une page ne dépend plus du signal commun « reponse »', !/data-quand="reponse"/.test(arbreLivre));
vrai('arbre : l\'atelier se vérifie avec un verrou', /🔒 Je vérifie mon arbre/.test(arbreLivre) && /noterHypothese\(livre, \{ id: 'atelier-arbre'/.test(arbreLivre));
vrai('zoom : le calcul des spores est caché jusqu\'au verrou', /data-quand="hypothese-spores-en-file" class="cache"><p>On divise/.test(zoom));
vrai('zoom : l\'armillaire est caché jusqu\'au verrou', /data-quand="hypothese-plus-grand" class="cache"><p>Ce n'est ni une baleine/.test(zoom));
vrai('zoom : le titre ne donne pas la réponse', !/titre: 'Bonus : le champignon géant'/.test(zoom));
vrai('fiches : les tris des records attendent les hypothèses', /data-quand="hypothese-record-taille" class="cache"><p><button class="montre" data-action="trier" data-tri="taille"/.test(fiches)
  && /data-quand="hypothese-record-profondeur" class="cache"><p><button class="montre" data-action="trier" data-tri="profondeur"/.test(fiches));
{
  const parTaille = [...ESPECES].filter((e) => e.taille_m).sort((a, b) => b.taille_m - a.taille_m);
  const parProf = [...ESPECES].filter((e) => e.profondeur_m).sort((a, b) => b.profondeur_m.max - a.profondeur_m.max);
  egal('fiches : le record de taille est parmi les cartes proposées', ['baleine-bleue', 'calmar-geant', 'sequoia'].includes(parTaille[0].id), true);
  egal('fiches : le record de profondeur est parmi les cartes proposées', ['cachalot', 'pieuvre-dumbo', 'poisson-limace-des-mariannes'].includes(parProf[0].id), true);
  for (const id of ['baleine-bleue', 'calmar-geant', 'sequoia', 'cachalot', 'pieuvre-dumbo', 'poisson-limace-des-mariannes']) vrai(`fiches : ${id} existe`, PAR_ID.has(id));
  vrai('fiches : « près de 11 000 m » pour la fosse des Mariannes', /près de 11 000 m/.test(fiches) && REPERES.find((r) => r.id === 'mariannes').taille_m > 10500 && REPERES.find((r) => r.id === 'mariannes').taille_m < 11000);
  const arm = PAR_ID.get('armillaria-ostoyae');
  vrai('zoom : l\'armillaire (côté du carré) dépasse le séquoia', Math.sqrt(arm.surface_km2) * 1000 > PAR_ID.get('sequoia').taille_m && PAR_ID.get('sequoia').taille_m > PAR_ID.get('baleine-bleue').taille_m);
}
const espece = lire('rayons/vivant/livres/espece.js');
vrai('fiche : les repères de taille attendent l\'hypothèse « combien de fois toi »', /data-hypothese="fois-toi"/.test(espece) && /data-quand="hypothese-fois-toi" class="cache">\$\{REPERES_TAILLE\(\)/.test(espece));
vrai('qui-suis-je : une seule hypothèse par être vivant (composant)', /hypothese\(\{/.test(qui) && !/Relis les indices, ou demande-en un autre/.test(qui));

// le catalogue : plus de « bientot » sur les 5 livres de la planche
const cat = lire('rayons/vivant/catalogue.js');
for (const id of ['arbre-du-vivant', 'fiches-especes', 'duel-especes', 'qui-suis-je-vivant', 'zoom-tailles']) {
  const ligne = cat.split('\n').find((l) => l.includes(`id: '${id}'`));
  vrai(`catalogue : ${id} publié`, ligne && !/bientot/.test(ligne));
  vrai(`livre ${id}.js présent`, fs.existsSync(path.join(VIVANT, 'livres', `${id}.js`)));
}

if (erreurs.length) { for (const x of erreurs) console.log('ERREUR', x); console.log(`${n} vérifications, ${erreurs.length} erreur(s)`); process.exit(1); }
console.log(`${n} vérifications, aucune erreur`);
