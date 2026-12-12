// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie la planche « La méthode » du rayon Faire de la science : les faits sourcés, les images créditées,
// les machines à règle, les simulations (graines fixes) et chaque nombre écrit dans les textes des quatre livres.
// usage : node tests/science-methode-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MET = path.join(RACINE, 'rayons/science/methode');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b, e = 1e-9) => { n++; const ok = typeof b === 'number' ? Math.abs(a - b) <= e : String(a) === String(b); if (!ok) erreurs.push(`${nom} : obtenu ${a}, attendu ${b}`); };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// ---------- 1. Faits : la citation est dans le fichier brut (wikitexte de la révision citée), les valeurs dans la citation ----------
const { FAITS, SOURCES } = await imp('rayons/science/methode/faits.js');
const brut = {};
for (const [cle, s] of Object.entries(SOURCES)) {
  const j = JSON.parse(readFileSync(path.join(MET, 'donnees/brut', s.fichier), 'utf8'));
  const page = j.query.pages[0];
  brut[cle] = norm(page.revisions[0].slots.main.content);
  egal(`source ${cle} : révision citée`, String(page.revisions[0].revid), new URL(s.url).searchParams.get('oldid'));
}
for (const [cle, f] of Object.entries(FAITS)) {
  vrai(`fait ${cle} : citation dans ${SOURCES[f.src].fichier}`, brut[f.src].includes(norm(f.cite)));
  const vals = f.v === null ? [] : Array.isArray(f.v) ? f.v : [f.v];
  const nombres = (f.cite.match(/\d+/g) || []).map(Number);
  for (const x of vals) vrai(`fait ${cle} : ${x} dans la citation`, nombres.includes(x));
}
const sourcesMd = readFileSync(path.join(MET, 'donnees/SOURCES.md'), 'utf8');
for (const s of Object.values(SOURCES)) vrai(`SOURCES.md cite ${s.fichier}`, sourcesMd.includes(s.fichier));

// ---------- 2. Images : ≤ 640 px, créditées ----------
const credits = readFileSync(path.join(MET, 'images/CREDITS.md'), 'utf8');
for (const f of readdirSync(path.join(MET, 'images')).filter((x) => /\.(jpe?g|png)$/.test(x))) {
  vrai(`image ${f} créditée`, credits.includes(f));
  const taille = execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;print(*Image.open(sys.argv[1]).size)', path.join(MET, 'images', f)]).toString().trim().split(' ').map(Number);
  vrai(`image ${f} ≤ 640 px (${taille.join('×')})`, Math.max(...taille) <= 640);
}

// ---------- 3. Les machines ----------
const M = await imp('rayons/science/methode/machines.js');
for (const niv of M.NIVEAUX) {
  vrai(`${niv.id} : la règle est dans la liste des idées`, niv.idees.includes(niv.regle));
  vrai(`${niv.id} : l'exemple dit OUI`, M.repondre(niv, niv.exemple));
  egal(`${niv.id} : toutes les idées marchent avec l'exemple`, M.ideesVivantes(niv, []).length, niv.idees.length);
  for (const id of niv.idees) {
    const ex = M.contreExemple(niv, id, []);
    if (id === niv.regle) { vrai(`${niv.id} : pas de contre-exemple à la bonne règle`, ex === null); continue; }
    vrai(`${niv.id} / ${id} : un contre-exemple existe`, ex && M.REGLES[id].f(ex.t) !== M.repondre(niv, ex.t) && ex.machine === M.repondre(niv, ex.t));
  }
}
const W = M.niveau('wason');
egal('règle de Wason', M.REGLES[W.regle].texte, 'trois nombres qui montent');
vrai('11-13-15 : OUI, et « +2 » le prédit', M.repondre(W, [11, 13, 15]) && M.REGLES.plus2.f([11, 13, 15]));
vrai('11-12-19 : OUI, et « +2 » disait NON', M.repondre(W, [11, 12, 19]) && !M.REGLES.plus2.f([11, 12, 19]));
{
  const t = { t: [6, 4, 2], oui: M.repondre(W, [6, 4, 2]), pari: false };
  const el = M.eliminees(W, M.ideesVivantes(W, []), t);
  vrai('6-4-2 élimine des idées (page « Chercher le NON »)', el.length >= 3 && !el.includes('monte'));
  const tests = [{ t: [6, 4, 2], oui: false }, { t: [1, 2, 3], oui: true }, { t: [5, 7, 9], oui: true }];
  egal('trois tests bien choisis prouvent la règle de Wason', M.ideesVivantes(W, tests).join(), 'monte');
  const b = M.bilan([{ t: [1, 2, 3], oui: true, pari: true }, { t: [3, 2, 1], oui: false, pari: false }, { t: [1, 2, 9], oui: true, pari: false }]);
  egal('bilan : cherche le NON', b.chercheNon, 2); egal('bilan : surprises', b.surprises, 1);
}
vrai('chaque machine peut être prouvée (des tests laissent une seule idée)', M.NIVEAUX.every((niv) => {
  const essais = []; const rest = () => M.ideesVivantes(niv, essais);
  for (const id of niv.idees) { if (id === niv.regle) continue; const ex = M.contreExemple(niv, id, essais); if (ex && !ex.deja) essais.push({ t: ex.t, oui: ex.machine }); }
  return rest().length === 1 && rest()[0] === niv.regle;
}));
vrai('entrée refusée : 1,5', !M.valable(W, [1.5, 2, 3]));
vrai('entrée refusée : vide', !M.valable(W, [NaN, 2, 3]));

// ---------- 4. Les plantes (graines fixes) ----------
const J = await imp('rayons/science/methode/jardin.js');
const H = J.REGLAGES_HONNETES;
const faux = (r, effet = 0) => { const reg = { ...H, ...r }; const lim = J.tremblement(reg.n); return J.repeter(reg, 100, 77, { effet }).filter((e) => e > lim).length; };
egal('expérience honnête : aucun défaut', J.defauts(H).length, 0);
for (const [r, cle] of [[{ temoin: false }, 'temoin'], [{ repartition: 'fenetre' }, 'hasard'], [{ repartition: 'grandes' }, 'hasard'], [{ repartition: 'moi' }, 'hasard'], [{ eauEnPlus: true }, 'une'], [{ aveugle: false }, 'aveugle'], [{ n: 6 }, 'nombre']]) vrai(`défaut ${cle} repéré (${JSON.stringify(r)})`, J.defauts({ ...H, ...r }).some((d) => d.cle === cle));
vrai('même graine → même expérience', JSON.stringify(J.experience(H, 5)) === JSON.stringify(J.experience(H, 5)));
vrai('engrais inutile, expérience honnête : « marche » au plus 5 fois sur 100', faux({}) <= 5);
vrai('engrais inutile près de la fenêtre : « marche » au moins 80 fois sur 100', faux({ repartition: 'fenetre' }) >= 80);
vrai('mesureur qui sait : plus de faux succès qu\'en aveugle', faux({ aveugle: false }) > faux({}));
vrai('défi du tricheur faisable (≥ 90 sur 100)', faux({ repartition: 'fenetre', eauEnPlus: true, aveugle: false }) >= 90);
vrai('engrais mystère, honnête, 24 plantes : vu au moins 90 fois sur 100', faux({}, J.ENGRAIS.mystere.effet) >= 90);
vrai('engrais mystère, 6 plantes : souvent invisible (moins de 60 sur 100)', faux({ n: 6 }, J.ENGRAIS.mystere.effet) < 60);
vrai('tremblement : plus petit avec plus de plantes', J.tremblement(24) < J.tremblement(12) && J.tremblement(12) < J.tremblement(6) && J.tremblement(6) < J.tremblement(2));
egal('SuperPousse ne fait rien', J.ENGRAIS.superpousse.effet, 0);
{
  const p = J.pots(24, 3);
  egal('moitié des pots près de la fenêtre', p.filter((x) => x.fenetre).length, 12);
  const t = J.choisirTraites(p, H, () => 0.5);
  egal('tirage au sort : la moitié reçoit l\'engrais', t.size, 12);
}
const BE = await imp('rayons/science/livres/bonne-experience.js');
egal('fauxSucces (texte « À retenir ») = calcul du bouton', BE.fauxSucces({ repartition: 'fenetre' }), faux({ repartition: 'fenetre' }));

// ---------- 5. Corrélations (graines fixes) ----------
const C = await imp('rayons/science/methode/correlation.js');
const CH = (await imp('rayons/science/livres/cause-ou-hasard.js')).CHIFFRES;
vrai('glaces et coups de soleil : lien fort (> 85 %)', CH.rGlaces > 0.85);
vrai(`à température égale (${C.TRANCHE.join('-')} °C) : presque plus de lien (|r| < 10 %)`, Math.abs(CH.rTranche) < 0.1);
vrai('au moins 10 semaines dans la tranche', CH.nTranche >= 10);
vrai('fermer le glacier : coups de soleil presque pareils (écart < 1)', Math.abs(CH.XP.soleilFerme - CH.XP.soleilOuvert) < 1);
vrai('fermer le glacier : températures équilibrées par le tirage (écart < 0,5 °C)', Math.abs(CH.XP.tempFerme - CH.XP.tempOuvert) < 0.5);
vrai('glacier fermé : zéro glace ces semaines-là', CH.XP.semaines.filter((s) => s.ferme).every((s) => s.glaces === 0));
vrai('pieds et lecture : lien fort (> 75 %)', CH.rPieds > 0.75);
for (const a of C.ENFANTS.ages) { const g = C.enfants().filter((e) => e.age === a); vrai(`à ${a} ans : lien faible (|r| < 30 %)`, Math.abs(C.lien(g.map((e) => e.pied), g.map((e) => e.lecture))) < 0.3); }
egal('60 enfants', C.enfants().length, 60);
egal('52 semaines', C.ville().length, 52);
egal('chance d\'une paire parfaite : 1 sur 2^9', C.UNE_SUR, 512);
egal('paires de 500 courbes', C.paires(500), 124750);
egal('paires de 40 courbes', C.paires(40), 780);
vrai('défi des courbes faisable (9 sur 9 avec 100 ou 500 courbes)', [100, 500].some((k) => C.meilleurePaire(C.courbes(k, 1)).s === 9));
vrai('2 courbes : pas 9 sur 9', C.meilleurePaire(C.courbes(2, 1)).s < 9);
{ // la chance 1/512 vérifiée par simulation : paires de courbes indépendantes
  const L = C.courbes(2000, 9); let parfaites = 0, total = 0;
  for (let i = 0; i < L.length; i += 2) { total++; if (C.memeSens(L[i].valeurs, L[i + 1].valeurs) === 9) parfaites++; }
  vrai(`paires parfaites ≈ 1/512 (${parfaites} sur ${total})`, parfaites <= 8);
}
egal('lien d\'une droite = 100 %', C.lien([1, 2, 3], [2, 4, 6]), 1);

// ---------- 6. Le carnet ----------
const K = await imp('rayons/science/methode/carnet-modele.js');
egal('six idées', K.IDEES.length, 6);
for (const i of K.IDEES) {
  const e = K.nouvelle(i, 't');
  vrai(`idée ${i.id} : question en « ? »`, e.question.endsWith('?'));
  vrai(`idée ${i.id} : au moins deux choses pareilles`, i.pareil.length >= 2);
  vrai(`idée ${i.id} : une seule chose change`, K.verifier(e).find((x) => x.cle === 'change').ok);
}
vrai('idées avec adulte : glaçon et sporée', K.IDEES.filter((i) => i.adulte).map((i) => i.id).join() === 'glacon,sporee');
vrai('sporée : « on ne goûte jamais »', K.idee('sporee').etapes.some((t) => /ne goûte jamais/.test(t)));
egal('lireNombre « 12,5 »', K.lireNombre('12,5'), 12.5);
egal('lireNombre « abc »', K.lireNombre('abc'), null);
{
  const e = K.nouvelle(K.idee('pendule'), 't');
  egal('carnet neuf : rien de complet sauf question/protocole', K.verifier(e).filter((x) => x.ok).map((x) => x.cle).join(), 'question,change,pareil,mesure');
  Object.assign(e, { jePense: 'a', parceQue: 'b', prediction: 'c', idee: 'juste', conclusion: 'd', autrement: 'e' });
  e.lignes = [{ valeur: '20', essais: ['9', '9,2', ''] }, { valeur: '40', essais: ['12', '13', '12'] }];
  egal('carnet complet : 9 sur 9', K.verifier(e).filter((x) => x.ok).length, 9);
  vrai('graphique numérique pour le pendule', K.donneesGraphe(e).numerique);
  egal('moyenne 9 ; 9,2', K.donneesGraphe(e).items[0].moyenne, 9.1, 1e-9);
  e.change = 'la longueur et le poids';
  vrai('« deux choses » repérées', !K.verifier(e).find((x) => x.cle === 'change').ok);
}
const CN = await imp('rayons/science/livres/carnet.js');
egal('exemple : planeur ≈ 563 cm', CN.moyenneExemple(1), 563);
egal('exemple : pointu = 465 cm', CN.moyenneExemple(0), 465);
egal('trois pièges', K.PIEGES.length, 3);
for (const p of K.PIEGES) vrai('piège : la bonne réponse est un choix', p.choix.some(([k]) => k === p.bon));

// ---------- 7. Chaque nombre écrit dans les textes ----------
// On produit tous les textes des pages (textes-fonctions avec un livre factice), on enlève les balises,
// et chaque nombre doit venir d'un fait sourcé, d'une constante des modules ou d'un calcul fait ici.
const livreFactice = { lire: (k, d) => d, reussites: () => ({}) };
const appFactice = { exp: () => null };
const autorises = new Map();
const ajouter = (x, pourquoi) => { const k = String(x).replace('.', ','); if (!autorises.has(k)) autorises.set(k, pourquoi); };
for (const f of Object.values(FAITS)) for (const x of f.v === null ? [] : [].concat(f.v)) ajouter(x, 'fait sourcé');
for (let k = 0; k <= 12; k++) ajouter(k, 'numéro de liste, de partie ou de machine');
ajouter(100, '100 expériences / 100 %'); ajouter(-100, 'force du lien −100 %');
for (const [k, v] of Object.entries(J.EFFETS)) ajouter(v, `jardin.js EFFETS.${k}`);
for (const v of J.NOMBRES) ajouter(v, 'jardin.js NOMBRES'); ajouter(J.ASSEZ, 'jardin.js ASSEZ'); ajouter(4, 'durée simulée : 4 semaines');
ajouter(BE.fauxSucces({ repartition: 'fenetre' }), 'calcul'); ajouter(BE.fauxSucces({ repartition: 'grandes' }), 'calcul'); ajouter(BE.fauxSucces({ aveugle: false }), 'calcul'); ajouter(BE.fauxSucces({}), 'calcul');
for (const k of [2, 24]) ajouter((Math.round(J.tremblement(k) * 10) / 10).toFixed(1).replace(/\.0$/, ''), 'tremblement calculé');
for (const v of [...C.TRANCHE, C.CHAUD, 52, 60, C.ANNEES, C.ANNEES - 1, C.UNE_SUR, CH.nTranche, CH.XP.fermees.length, 500, 40]) ajouter(v, 'correlation.js');
const pct = (r) => Math.round(Math.abs(r) * 100);
for (const r of [CH.rGlaces, CH.rTranche, CH.rPieds, CH.rPieds8]) ajouter((r < 0 ? -1 : 1) * pct(r), 'force du lien calculée');
for (const v of [CH.XP.soleilFerme, CH.XP.soleilOuvert]) ajouter((Math.round(v * 10) / 10).toString(), 'expérience du glacier calculée');
ajouter(C.paires(500).toLocaleString('fr-FR'), 'paires calculées'); ajouter(Math.round(C.paires(500) / C.UNE_SUR), 'paires attendues calculées');
ajouter((100 / C.UNE_SUR).toFixed(1), '1/512 en %');
ajouter(CN.moyenneExemple(0), 'exemple'); ajouter(CN.moyenneExemple(1), 'exemple'); for (const v of [20, 40, 60, 80]) ajouter(v, 'pendule : longueurs du fil (carnet-modele.js)');
ajouter(11, 'exemple de Wason 11-12-19'); ajouter(13, 'exemple de Wason'); ajouter(15, 'exemple'); ajouter(19, 'exemple'); ajouter(30, 'machine 2 : 10-20-30'); ajouter(20, 'machine 2');
ajouter(K.verifier(K.nouvelle()).length, 'points de la vérification');
for (const a of C.ENFANTS.ages) ajouter(a, 'âges');
const sansBalises = (h) => h.replace(/<[^>]+>/g, '|').replace(/&nbsp;/g, ' ');
for (const id of ['boite-noire', 'bonne-experience', 'cause-ou-hasard', 'carnet']) {
  const def = (await imp(`rayons/science/livres/${id}.js`)).default;
  def.pages.forEach((p, i) => {
    const html = `${p.titre || ''} ${typeof p.texte === 'function' ? p.texte(livreFactice, appFactice) : p.texte}`;
    for (const m of sansBalises(html).matchAll(/−?\d[\d   ]*\d(?:,\d+)?|−?\d(?:,\d+)?/g)) {
      const brutNb = m[0].replace(/[  ]/g, ' ').trim();
      const k = brutNb.replace('−', '-');
      const variantes = [k, k.replace(/ /g, ' '), String(Number(k.replace(/\s/g, '').replace(',', '.'))).replace('.', ',')];
      vrai(`${id} p.${i + 1} : le nombre « ${brutNb} » est tracé`, variantes.some((v) => autorises.has(v)));
    }
  });
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
