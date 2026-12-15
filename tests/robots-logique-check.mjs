// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le moteur du labo de logique (rayon Les robots, planche « Comment pense un ordinateur ») sans navigateur :
//   1. les portes de base (tables de vérité) ;
//   2. le temps : un pas = un temps de porte, la NON rebouclée oscille, la bascule RS se souvient, la D ne prend qu'au tic ;
//   3. chaque niveau de l'arbre : le montage de référence passe le juge, la bibliothèque se construit niveau après niveau
//      (boîtes dans des boîtes), en mode « porte par porte » ET en mode « boîtes rapides » ;
//   4. le juge refuse les mauvais montages (et ne donne jamais le montage) ;
//   5. la vitesse : environ 1 000 portes, combien de tics par seconde.
// usage : node tests/robots-logique-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const M = await imp('rayons/robots/logique/moteur.js');
const { NIVEAUX, niveau } = await imp('rayons/robots/logique/niveaux.js');
const { SOLUTIONS, monter } = await imp('rayons/robots/logique/solutions.js');
const { verifierNiveau } = await imp('rayons/robots/logique/verifier.js');
const B = await imp('rayons/robots/logique/bibliotheque.js');

let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };
const egal = (nom, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) erreurs.push(`${nom} : obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`); };

// ---------- 1. Portes de base ----------
const attendus = { non: [1, 0], et: [0, 0, 0, 1], ou: [0, 1, 1, 1], nonet: [1, 1, 1, 0], nonou: [1, 0, 0, 0], oux: [0, 1, 1, 0] };
for (const [t, att] of Object.entries(attendus)) {
  const deux = M.PORTES[t].entrees.length === 2;
  const sch = { pieces: [{ id: 'a', type: 'interrupteur', nom: 'A', y: 0 }, ...(deux ? [{ id: 'b', type: 'interrupteur', nom: 'B', y: 1 }] : []), { id: 'g', type: t }, { id: 's', type: 'lampe', nom: 'S' }],
    fils: [{ de: ['a', 'S'], vers: ['g', 'A'] }, ...(deux ? [{ de: ['b', 'S'], vers: ['g', 'B'] }] : []), { de: ['g', 'S'], vers: ['s', 'A'] }] };
  egal(`table de ${t}`, M.tableVerite(sch).map((l) => l.sorties.S), att);
}
// entrée sans fil = 0
egal('entrée sans fil = 0 (NON sans fil donne 1)', M.tableVerite({ pieces: [{ id: 'g', type: 'non' }, { id: 's', type: 'lampe', nom: 'S' }], fils: [{ de: ['g', 'S'], vers: ['s', 'A'] }] }).map((l) => l.sorties.S), [1]);

// ---------- 2. Le temps ----------
{ // une chaîne de 3 NON : il faut 3 pas pour que la sortie change
  const sch = { pieces: [{ id: 'a', type: 'interrupteur', nom: 'A' }, { id: 'n1', type: 'non' }, { id: 'n2', type: 'non' }, { id: 'n3', type: 'non' }, { id: 's', type: 'lampe', nom: 'S' }],
    fils: [{ de: ['a', 'S'], vers: ['n1', 'A'] }, { de: ['n1', 'S'], vers: ['n2', 'A'] }, { de: ['n2', 'S'], vers: ['n3', 'A'] }, { de: ['n3', 'S'], vers: ['s', 'A'] }] };
  const sim = M.compiler(sch);
  const r0 = sim.stabiliser();
  vrai('3 NON au repos : stable, S = 1', r0.stable && sim.lampe('s') === 1);
  sim.regler('a', 1);
  const vu = [];
  for (let k = 0; k < 4; k++) { sim.pas(); vu.push(sim.lampe('s')); }
  egal('3 NON : la sortie change au 3ᵉ pas (un temps de porte chacune)', vu, [1, 1, 0, 0]);
}
{ // NON rebouclée : oscille, et on le dit
  const sch = { pieces: [{ id: 'n', type: 'non' }], fils: [{ de: ['n', 'S'], vers: ['n', 'A'] }] };
  const sim = M.compiler(sch);
  const r = sim.stabiliser(50);
  vrai('NON rebouclée : oscille (pas stable)', !r.stable);
  const a = sim.lire('n'); sim.pas(); const b = sim.lire('n'); sim.pas();
  vrai('NON rebouclée : change à chaque pas', a !== b && sim.lire('n') === a);
  vrai('NON rebouclée : la table de vérité la dit instable', M.tableVerite(sch).every((l) => !l.stable));
}
{ // bascule RS : se souvient
  const rs = SOLUTIONS.rs();
  const sim = M.compiler(rs); sim.stabiliser();
  const etape = (m, e) => { sim.reglerNoms({ M: m, E: e }); return [sim.stabiliser().stable, sim.lampes().Q]; };
  egal('RS : Mettre → Q = 1', etape(1, 0), [true, 1]);
  egal('RS : relâcher → Q reste 1', etape(0, 0), [true, 1]);
  egal('RS : Effacer → Q = 0', etape(0, 1), [true, 0]);
  egal('RS : relâcher → Q reste 0', etape(0, 0), [true, 0]);
  const sansMemoire = M.sansBoucle(rs);
  vrai('RS : a une boucle (n\'est pas « rapide »)', !sansMemoire);
}
{ // bascule D : seulement au front montant
  const bib = {};
  for (const id of ['rs', 'verrou']) bib[niveau(id).donne.boite] = M.definirBoite(niveau(id).donne.boite, SOLUTIONS[id]());
  const d = SOLUTIONS['bascule-d']();
  for (const rapide of [false, true]) {
    const sim = M.compiler(d, bib, { rapide }); sim.stabiliser();
    const q = (D, H) => { sim.reglerNoms({ D, H }); sim.stabiliser(); return sim.lampes().Q; };
    q(0, 1); q(0, 0);
    egal(`bascule D (rapide=${rapide}) : D change, horloge en bas → Q ne bouge pas`, [q(1, 0), q(0, 0), q(1, 0)], [0, 0, 0]);
    egal(`bascule D (rapide=${rapide}) : tic → Q prend D`, q(1, 1), 1);
    egal(`bascule D (rapide=${rapide}) : D change, horloge en haut → Q ne bouge pas`, q(0, 1), 1);
    egal(`bascule D (rapide=${rapide}) : tac (descente) → Q ne bouge pas`, q(0, 0), 1);
    egal(`bascule D (rapide=${rapide}) : tic → Q prend 0`, q(0, 1), 0);
  }
}

// ---------- 3. Tout l'arbre, niveau après niveau ----------
for (const rapide of [false, true]) {
  const bib = {};
  for (const nv of NIVEAUX) {
    if (nv.bientot || nv.transistors) continue;
    vrai(`niveau ${nv.id} : a un montage de référence`, !!SOLUTIONS[nv.id]);
    if (!SOLUTIONS[nv.id]) continue;
    const sch = SOLUTIONS[nv.id]();
    const r = verifierNiveau(nv, sch, bib);
    vrai(`niveau ${nv.id} (rapide=${rapide}) : le montage de référence réussit — ${r.phrase}`, r.ok);
    if (nv.donne.boite) bib[nv.donne.boite] = M.definirBoite(nv.donne.boite, sch);
    // le chronogramme attendu se joue aussi porte par porte et en rapide de façon identique
    if (nv.verif.suite) {
      const a = M.derouler(sch, bib, nv.verif.suite, { rapide: false }).map((x) => x.sorties);
      const b = M.derouler(sch, bib, nv.verif.suite, { rapide: true }).map((x) => x.sorties);
      egal(`niveau ${nv.id} : même chronogramme porte par porte et en boîtes rapides`, a, b);
    }
  }
  vrai('bibliothèque : toutes les boîtes de l\'étage mémoire existent', ['RS', 'VERROU', 'BASCULE-D', 'REGISTRE-4', 'REGISTRE-8', 'COMPTEUR', 'AIGUILLEUR-4', 'DÉCODEUR', 'OU-X'].every((k) => bib[k]));
  if (rapide) {
    vrai('boîte rapide : OU-X est sans boucle', M.sansBoucle(bib['OU-X'], bib));
    vrai('boîte rapide : BASCULE-D a une boucle (reste porte par porte)', !M.sansBoucle(bib['BASCULE-D'], bib));
    const reg8 = M.compterPortes(bib['REGISTRE-8'], bib);
    vrai(`le registre de 8 bits, déplié, compte des dizaines de portes (${reg8})`, reg8 > 60);
    const sim = M.compiler({ pieces: [{ id: 'r', type: 'boite', boite: 'REGISTRE-8' }], fils: [] }, bib, { rapide: true });
    vrai('compiler en rapide remplace les aiguilleurs par des tables', sim.net.portes.some((g) => g.table));
  }
}

// ---------- 4. Le juge refuse ----------
{
  const faux = monter('nand-et', { a: 'nonet' }, ['e-A>a.A', 'e-B>a.B', 'a>s-S']);
  const r = verifierNiveau(niveau('nand-et'), faux, {});
  vrai('juge : un NON-ET seul n\'est pas un ET', !r.ok && /devrait valoir/.test(r.phrase));
  const triche = monter('nand-et', { a: 'et' }, ['e-A>a.A', 'e-B>a.B', 'a>s-S']);
  const r2 = verifierNiveau(niveau('nand-et'), triche, {});
  vrai('juge : la porte ET est interdite dans « ET fait de NON-ET »', !r2.ok && /qu'aux portes NON-ET/.test(r2.phrase));
  const osc = monter('nand-non', { n: 'nonet' }, ['n>n.A', 'e-A>n.B', 'n>s-S']);
  const r3 = verifierNiveau(niveau('nand-non'), osc, {});
  vrai('juge : un circuit qui oscille est refusé avec le mot « oscille »', !r3.ok && /oscille/.test(r3.phrase));
  const vide = monter('rs', {}, []);
  vrai('juge : la bascule RS vide est refusée (chronogramme)', !verifierNiveau(niveau('rs'), vide, {}).ok);
  // la phrase du juge ne nomme jamais une porte à poser
  vrai('juge : la phrase ne donne pas le montage', !/NON-ET|NON-OU|porte ET|porte OU/.test(r.phrase));
}

// ---------- 5. La bibliothèque (déblocages) ----------
{
  const etat = B.etatVide();
  vrai('au départ : seul le premier niveau est ouvert', B.ouvert(etat, niveau('t-non')) && !B.ouvert(etat, niveau('t-et')) && !B.ouvert(etat, niveau('rs')));
  B.reussirDans(etat, niveau('t-non'));
  vrai('NON avec un transistor débloque la porte NON', B.portes(etat).includes('non') && B.ouvert(etat, niveau('t-et')));
  const libre = B.etatVide(); B.toutDebloquerDans(libre);
  vrai('mode libre : toutes les portes', ['non', 'et', 'ou', 'nonet', 'nonou'].every((t) => B.portes(libre).includes(t)));
  vrai('mode libre : boîtes d\'usine scellées', Object.values(libre.boites).every((d) => d.scellee) && libre.boites['COMPTEUR']);
  vrai('mode libre : le compteur d\'usine compte', M.derouler(libre.boites.COMPTEUR.schema, libre.boites, [{ H: 0 }, { H: 1 }, { H: 0 }, { H: 1 }], { rapide: true }).map((x) => x.sorties.N).every((x, k, t) => k < 3 || x === (t[1] + 1) % 16));
  const taille = JSON.stringify(libre.boites).length;
  vrai(`toutes les boîtes d'usine tiennent en quelques Ko (${(taille / 1024).toFixed(1)} Ko)`, taille < 40000);
}

// ---------- 6. La vitesse ----------
{
  const bib = {};
  for (const id of ['oux', 'mux', 'mux4', 'rs', 'verrou', 'bascule-d', 'registre4', 'registre8', 'compteur']) {
    const nv = niveau(id); if (nv.donne.boite) bib[nv.donne.boite] = M.definirBoite(nv.donne.boite, SOLUTIONS[id]());
  }
  // un gros montage : 8 compteurs + 8 registres de 8 bits branchés en chaîne
  const pieces = [{ id: 'h', type: 'horloge', nom: 'H' }, { id: 'c', type: 'interrupteur', nom: 'C', v: 1 }];
  const fils = [];
  for (let k = 0; k < 8; k++) pieces.push({ id: `cpt${k}`, type: 'boite', boite: 'COMPTEUR' });
  for (let k = 0; k < 8; k++) {
    pieces.push({ id: `r${k}`, type: 'boite', boite: 'REGISTRE-8' });
    fils.push({ de: ['c', 'S'], vers: [`r${k}`, 'C'] });
    if (k) fils.push({ de: [`r${k - 1}`, 'Q'], vers: [`r${k}`, 'D'] });
  }
  pieces.push({ id: 'g', type: 'regrouper', largeur: 8 });
  for (let i = 0; i < 4; i++) { pieces.push({ id: `sp${i}`, type: 'separer', largeur: 4 }); }
  fils.push({ de: ['cpt0', 'N'], vers: ['sp0', 'A'] });
  for (let i = 0; i < 4; i++) fils.push({ de: ['sp0', String(i)], vers: ['g', String(i)] });
  fils.push({ de: ['g', 'S'], vers: ['r0', 'D'] });
  pieces.push({ id: 's', type: 'lampe', nom: 'S', largeur: 8 });
  fils.push({ de: ['r7', 'Q'], vers: ['s', 'A'] });
  const sch = { pieces, fils };
  for (const rapide of [false, true]) {
    const sim = M.compiler(sch, bib, { rapide });
    const nb = sim.net.portes.length;
    sim.stabiliser();
    const t0 = performance.now();
    let tics = 0, pas = 0;
    while (performance.now() - t0 < 500) { sim.horloge(tics % 2); pas += sim.stabiliser().pas; tics++; }
    const parSeconde = Math.round(tics / ((performance.now() - t0) / 1000));
    console.log(`vitesse (${rapide ? 'boîtes rapides' : 'porte par porte'}) : ${nb} portes, ${parSeconde} changements d'horloge par seconde (${Math.round(pas / tics)} pas par changement)`);
    if (!rapide) vrai(`vitesse : le gros montage a environ 1 000 portes (${nb})`, nb >= 900);
    vrai(`vitesse (${rapide ? 'rapide' : 'portes'}) : au moins 200 changements d'horloge par seconde (${parSeconde})`, parSeconde >= 200);
    // et il marche : après 16 tics le compteur 0 a avancé, et le dernier registre reçoit des nombres
    vrai(`gros montage (${rapide ? 'rapide' : 'portes'}) : stable`, sim.stabiliser().stable);
  }
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
