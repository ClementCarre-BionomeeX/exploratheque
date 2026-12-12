// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les faits sourcés, les simulations (graines fixes) et chaque nombre écrit dans les trois livres
// de la planche « Mesurer et modéliser » (rayon Faire de la science).
// usage : node tests/science-modeles-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PL = path.join(RACINE, 'rayons/science/modeles');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { F, V, REVISIONS } = await imp('rayons/science/modeles/faits.js');
const C = await imp('rayons/science/modeles/calculs.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const entre = (nom, x, a, b) => { n++; if (!(x >= a && x <= b)) erreurs.push(`${nom} : ${x} hors de [${a}, ${b}]`); };
const egal = (nom, a, b, e = 1e-9) => { n++; if (Math.abs(a - b) > e) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Les faits : citation dans le fichier brut, valeur dans la citation, bonne révision ----------
const brut = (f) => readFileSync(path.join(PL, 'donnees/brut', f), 'utf8');
for (const [cle, f] of Object.entries(F)) {
  const texte = brut(f.src);
  vrai(`fait ${cle} : citation dans ${f.src}`, norm(texte).includes(norm(f.cite)));
  vrai(`fait ${cle} : adresse = révision du fichier`, texte.split('\n')[1].trim() === f.url && REVISIONS[f.src] === f.url);
  const c = f.cite.replace(/(\d),(\d{3})/g, '$1$2');
  const nombres = (c.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  const MOTS = { 4: 'four', 8: 'eight', 10: 'ten' }; // nombres écrits en lettres dans la source
  for (const x of f.v === null ? [] : [].concat(f.v)) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x) || (MOTS[x] && new RegExp(`\\b${MOTS[x]}\\b`).test(c)) || (cle === 'penduleFormule' && /2\\pi/.test(c)));
}
for (const f of readdirSync(path.join(PL, 'donnees/brut'))) vrai(`brut ${f} : en-tête source + révision + licence`, /^Source : Wikipédia .*révision \d+/.test(brut(f)) && /oldid=\d+/.test(brut(f).split('\n')[1]) && /Licence : CC BY-SA/.test(brut(f)));

// ---------- 2. Les images : Commons, ≤ 640 px, créditées ----------
const CREDITS = (await imp('rayons/science/modeles/images/credits.js')).default;
const md = readFileSync(path.join(PL, 'images/CREDITS.md'), 'utf8');
for (const [id, c] of Object.entries(CREDITS)) {
  vrai(`image ${id} : fichier présent`, existsSync(path.join(PL, 'images', c.fichier)));
  vrai(`image ${id} : page Commons`, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(c.page));
  vrai(`image ${id} : licence et auteur`, c.licence && c.auteur);
  vrai(`image ${id} : dans CREDITS.md`, md.includes(c.fichier));
  const b = readFileSync(path.join(PL, 'images', c.fichier));
  let i = 2, l = 0, h = 0; // taille d'un JPEG : on cherche le segment SOF
  while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); l = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  vrai(`image ${id} : au plus 640 px (${l}×${h})`, l > 0 && l <= 640 && h <= 640);
}

// ---------- 3. Mesurer : les simulations ----------
const T = C.dureeChute();
egal('durée de chute sans air depuis 2 m : √(2 × 2 ÷ g)', T, Math.sqrt(4 / V.g));
const une = C.serieChute(400, 8).map((m) => m.valeur), dix = C.moyennesDePaquets(10, 400, 9);
const ratio = C.ecartType(une) / C.ecartType(dix);
entre('« à peu près 3 fois moins » : écart d\'une mesure ÷ écart d\'une moyenne de 10', ratio, 2.5, 3.7);
entre('moyenne de beaucoup de mesures « deux mains » proche de la vraie durée', C.moyenne(C.serieChute(2000, 3).map((m) => m.valeur)), T - 0.02, T + 0.02);
const decal = C.moyenne(C.serieChute(2000, 3, { mode: 'machine' }).map((m) => m.valeur)) - T;
entre('« décalé d\'environ 0,2 s » (machine + main)', decal, 0.15, 0.27);
const reac = Array.from({ length: 4000 }, ((a) => () => C.reactionSimulee(a))(C.graine(4)));
entre('temps de réaction simulé : environ 200 ms', C.moyenne(reac), 0.19, 0.25);
vrai('temps de réaction simulé : penche à droite (moyenne > médiane)', C.moyenne(reac) > C.mediane(reac));
vrai('temps de réaction simulé : jamais sous 100 ms', Math.min(...reac) >= 0.1);
const M = await imp('rayons/science/livres/mesurer.js');
const sb = C.serieChute(12, M.SERIE_BIZARRE.graine, { distraction: M.SERIE_BIZARRE.distraction });
egal('la série « mesure bizarre » a exactement une étourderie', sb.filter((m) => m.etourderie).length, 1);
vrai('l\'étourderie est la plus grande mesure', sb.find((m) => m.etourderie).valeur === Math.max(...sb.map((m) => m.valeur)));
egal('combien de chiffres : on garde les centièmes', C.decimalesUtiles(C.ecartType(une)), 2);
{ const a = C.graine(55); const m = C.moyenne(Array.from({ length: 40 }, () => C.mesureChute(a).valeur)); entre('exemple de barre d\'erreur (40 mesures) : vraie durée dans ± 0,03 s', Math.abs(m - T), 0, 0.03); }
egal('exemple « 0,64 ± 0,02 s » : la vraie durée arrondie', Math.round(T * 100) / 100, 0.64);
egal('les 5 lectures du crayon sont au millimètre', C.lecturesCrayon(5, C.graine(7)).filter((x) => Math.abs(x * 10 - Math.round(x * 10)) > 1e-9).length, 0);
{ const p = C.serieChute(2000, 5).map((m) => m.valeur), m = C.moyenne(p), e = C.ecartType(p); entre('environ 2 mesures sur 3 dans moyenne ± écart typique', p.filter((x) => Math.abs(x - m) <= e).length / p.length, 0.6, 0.8); }

// ---------- 4. Modèles ----------
egal('pendule de 1 m : 2π√(1 ÷ g)', C.periode(1), 2 * Math.PI * Math.sqrt(1 / V.g));
let racineGagne = 0;
for (let g = 1; g <= 300; g++) {
  const a = C.graine(g);
  const pts = [0.2, 0.4, 0.6, 0.8, 1].map((L) => ({ L, T: C.mesurePeriode(L, a) }));
  const vraiT = C.mesurePeriode(2, a);
  if (C.ecartRelatif(C.ajusterRacine(pts).f(2), vraiT) < C.ecartRelatif(C.ajusterDroite(pts).f(2), vraiT)) racineGagne++;
}
egal('pendule : la racine prédit mieux la corde de 2 m (300 essais)', racineGagne, 300);
egal('règle de Naismith : tout droit 4 km + 400 m = 88 min', C.minutesMarche(4, 400), 88);
egal('règle de Naismith : par le tour 6 km = 72 min', C.minutesMarche(6, 0), 72);
egal('20 générations ×2 depuis 2 scarabées', C.modeleDouble(20), 2097152);
const cpt = C.comptages(20);
entre('la population plafonne vers 1 000 (génération 20)', cpt[20], 850, 1150);
const pge = C.premiereGrosseErreur(cpt);
entre('le défi « première génération où ×2 annonce plus du double » existe', pge, 5, 15);
vrai('avant cette génération, ×2 annonce moins du double', cpt.slice(0, pge).every((c, k) => C.modeleDouble(k) <= 2 * c));
const MO = await imp('rayons/science/livres/modeles.js');
entre('le serpent : la règle gagne « presque toujours » sur 1 000 haricots', MO.STATS.regleGagne, 950, 1000);
{ const d = C.duel(1); vrai('le serpent passe exactement par les 6 points', d.erreurConnusSerpent < 1e-6); }
egal('Rutherford : avec l\'atome de Thomson, aucune particule ne revient', C.salveOr(2000, 'thomson').arriere, 0);
vrai('Rutherford : avec le noyau, quelques particules reviennent', C.salveOr(2000, 'rutherford').arriere > 0);
vrai('Rutherford : avec le noyau, presque tout passe presque droit', C.salveOr(2000, 'rutherford').droit > 1000);
F.balmerRaies.v.forEach((nm, i) => entre(`Balmer : barreau ${6 - i} → 2 donne ${nm} nm`, C.balmer(6 - i), nm - 1, nm + 1));
egal('modèle de Bohr page : PAGE_ATOME pointe sur « Une chose que personne ne voit »', MO.default.pages[MO.PAGE_ATOME - 1].titre === 'Une chose que personne ne voit' ? 1 : 0, 1);
vrai('le lien Lego d\'atomes existe dans l\'atelier (vue « atomes »)', /EMB=\{atomes:\["a1","Lego d'atomes"\]/.test(readFileSync(path.join(RACINE, 'gros-livres/atelier-chimie/index.html'), 'utf8')));
vrai('la citation de l\'atelier est bien dans l\'atelier', readFileSync(path.join(RACINE, 'gros-livres/atelier-chimie/index.html'), 'utf8').includes('Les cercles de nos dessins sont une image simple et pratique.'));

// ---------- 5. Intuitions ----------
const I = await imp('rayons/science/livres/intuitions.js');
entre('fer et bois de 10 m : écart de quelques centièmes', Math.abs(I.STATS.dFer - I.STATS.dBois), 0.005, 0.05);
egal('sans air : la durée ne dépend pas de l\'objet', C.chuteAvecAir(C.OBJETS.vide, 10), Math.sqrt(20 / V.g), 0.002);
const t15 = (o) => C.chuteAvecAir(C.OBJETS[o], 1.5);
vrai('la feuille à plat tombe bien plus lentement que le livre', t15('feuille') > 2 * t15('livre'));
entre('la boulette tombe presque comme le livre', t15('boulette') - t15('livre'), 0, 0.05);
entre('la feuille posée sur le livre tombe avec lui', Math.abs(t15('surLivre') - t15('livre')), 0, 0.005);
egal('même poids : boulette = feuille', C.OBJETS.boulette.masse, C.OBJETS.feuille.masse);
for (const r of [0.04, 0.6, 40000000 / (2 * Math.PI)]) egal(`ficelle : 62,8 cm en plus pour un rayon de ${r} m`, C.ficelleEnPlus(r, 0.1), 0.2 * Math.PI, 1e-6);
{ const d = C.detecteur(1000, 100, 9, 1); egal('dorés : 10 sur 1 000', d.dores, 10); egal('dorés qui bipent : 9', d.bipsDores, 9); egal('normaux qui bipent : 99', d.bipsNormaux, 99); egal('bips : 108', d.bips, 108); vrai('chance « moins de 1 sur 10 »', d.chance < 0.1); egal('≈ 8 %', Math.round(d.chance * 100), 8); }
{ const d = C.detecteur(1000, 50, 9, 1); egal('défi 1 sur 50 : 116 bips', d.bips, 116); egal('défi : 18 dorés', d.bipsDores, 18); }
entre('retour vers la moyenne : les 5 meilleurs font moins bien « presque toujours »', I.STATS.retour, 900, 1000);
egal('30 pieds ≈ 9 m', Math.round(30 * 0.3048), 9);

// ---------- 6. Chaque nombre écrit dans les textes ----------
// Autorisés : les valeurs des faits (et ×10, ×100, ×1000…), les petits nombres de raisonnement (0 à 12),
// et les nombres listés ici, chacun avec sa justification.
const fx = (x, d = 2) => x.toFixed(d).replace('.', ',');
const EXPLIQUES = {
  mesurer: { 14: 'crayon de 14 cm (dessin)', 20: 'bouton « 20 mesures »', 50: 'bouton « 50 paquets »', '0,6342': 'affichage du chronomètre du jeu', '12,3456': 'exemple de trop de chiffres', '3,14159': 'exemple de trop de chiffres', '0,64': 'durée vraie arrondie (calculée)', '0,62': '0,64 − 0,02', '0,66': '0,64 + 0,02', '0,02': 'exemple de barre', '0,03': 'défi : barre de ± 0,03 s',
    [fx(C.ecartType(une))]: 'écart typique calculé', [fx(C.ecartType(une), 3)]: 'écart typique calculé', [fx(C.ecartType(dix), 3)]: 'écart d\'une moyenne de 10, calculé', 100: 'fait reactionMin', '0,2': '200 ms', 3: '' },
  modeles: { 1987: 'fait boxLong', 2: 'corde du préau de 2 m', 5: 'bouton « 5 longueurs »', 23: 'fait penduleAmplitude', [fx(C.periode(1))]: 'période calculée pour 1 m', '9,81': 'g arrondi (fait g)', '3,14': 'π', 20: '20 générations', 2097152: '2 × 2^20 (calculé)', 1000: 'nourriture pour 1 000 scarabées (réglage)', 600: 'fait naismith', [MO.STATS.regleGagne]: 'calculé : haricots où la règle gagne', 10000: 'fait noyau', 1890: '« fin des années 1890 » (fait thomsonElectron : 1899)', 4: '4 couleurs (fait balmerRaies)', 200: 'bouton « 200 regards »', 6: '' },
  intuitions: { 10: 'hauteur de 10 m (réglage)', '1,5': 'hauteur d\'une table haute (réglage)', [fx(I.STATS.dFer)]: 'calculé', [fx(I.STATS.dBois)]: 'calculé', 30: 'fait stevin', 9: '30 pieds ≈ 9 m', 1971: 'fait apollo15', '62,8': '2π × 10 cm (calculé)', '3,14': 'π', 100: '1 sur 100', 1000: '1 000 scarabées', 50: '1 sur 50', [C.detecteur().bipsNormaux]: 'calculé', [I.STATS.retour]: 'calculé : tournois', 5: '5 meilleurs', 7: 'le 7 des dés', 12: '' },
};
const valeursFaits = new Set();
const ajouter = (x) => { if (typeof x !== 'number') return; for (const y of [x, x * 1000, x / 1000, x * 100, x / 100, x * 10, x / 10]) valeursFaits.add(Math.round(y * 1000) / 1000); };
for (const f of Object.values(F)) (f.v === null ? [] : [].concat(f.v)).forEach(ajouter);
const livreFaux = { lire: (k, d) => d, params: new URLSearchParams() };
const LIVRES = { mesurer: M, modeles: MO, intuitions: I };
for (const [id, mod] of Object.entries(LIVRES)) {
  const def = mod.default;
  let texte = '';
  for (const p of def.pages) texte += ' ' + (typeof p.texte === 'function' ? p.texte(livreFaux, {}) : p.texte) + ' ' + (p.titre || '');
  texte += ' ' + def.titre + ' ' + (def.sousTitre || '');
  const lisible = texte.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/livre\.html\?\S+/g, ' ');
  const nombres = lisible.match(/\d[\d \u00a0\u202f]*(?:,\d+)?/g) || [];
  for (const brutN of nombres) {
    const t = brutN.trim().replace(/[ \u00a0\u202f]/g, '');
    if (!t) continue;
    const x = Number(t.replace(',', '.'));
    const ok = (Number.isInteger(x) && x <= 12 && !(t in EXPLIQUES[id] && false)) || valeursFaits.has(Math.round(x * 1000) / 1000) || t in EXPLIQUES[id];
    vrai(`${id} : le nombre « ${t} » vient d'un fait ou d'un calcul expliqué`, ok);
  }
  // aucun exemple morbide (règle de Clément)
  vrai(`${id} : pas d'exemple morbide ou anxiogène`, !/maladie|malade|mort|accident|noyad|cancer|virus|blessé/i.test(lisible));
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
