// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie le moteur du labo de logique (rayon Les robots, planche « Comment pense un ordinateur ») sans navigateur :
//   1. les portes de base (tables de vérité) ;
//   2. le temps : un pas = un temps de porte, la NON rebouclée oscille, la bascule RS se souvient, la D ne prend qu'au tic ;
//   3. chaque niveau de l'arbre : le montage de référence passe le juge, la bibliothèque se construit niveau après niveau
//      (boîtes dans des boîtes), en mode « porte par porte » ET en mode « boîtes rapides » ;
//   4. le juge refuse les mauvais montages (et ne donne jamais le montage) ;
//   5. la vitesse : environ 1 000 portes, combien de tics par seconde ;
//   7. le calcul (vague 2) : additionneurs, soustracteur (complément à 2), comparateur, ET/OU bit à bit, décalage,
//      sélecteur, UAL (drapeaux zéro et retenue) et accumulateur, vérifiés sur TOUS les cas (65 536 paires d'octets,
//      et plus), porte par porte ET en boîtes rapides ; le juge du navigateur (3 000 cas) refuse les montages faux ;
//   8. le bus et la mémoire vive (vague 3) : robinet, bus (conflit), case, RAM de 4, 16, 64, 256 cases (mémoires
//      rapides = mêmes réponses que les portes, sur de longues suites d'écritures et lectures), compteur de programme,
//      registre d'instruction, format des instructions, le cycle « chercher » ; le juge refuse les montages faux ;
//      vitesse de la RAM de 256 cases (tics par seconde) ;
//   9. l'ordinateur (vague 4) : séquenceur, décodeur d'instructions, unité de contrôle, processeur ; le processeur
//      monté de boîtes est comparé tic par tic à l'ordinateur de référence (emulateur.js) pour CHACUN des 256 octets
//      d'instruction (dans plusieurs ACC et mémoires au hasard) et des programmes au hasard, en boîtes rapides ET porte
//      par porte ; programmes de référence ; le juge refuse les montages faux ; vitesse (instructions par seconde) ;
//  10. programmer son processeur en blocs (vague 5) : blocs → octets (aller-retour avec le JSON Blockly, étiquettes,
//      données, erreurs, cases libres), chaque défi : la solution de référence (tests/robots-programmes-blocs.mjs) passe
//      le juge, puis tourne sur le processeur monté de boîtes, porte par porte ET en boîtes rapides, avec les nombres de
//      chaque essai, exactement comme sur l'ordinateur de référence ; des programmes faux sont refusés.
//  11. le processeur labyrinthe (étape A) : le périphérique (capteurs, ordres, bonk), les labyrinthes parfaits 5 × 5,
//      les 4 nouvelles instructions (codes 8 à 11) sur le processeur monté de boîtes (UC-SOURIS + LABYRINTHE) comparé
//      tic par tic à la référence (souris comprise), porte par porte ET en boîtes rapides ; les blocs de la souris ;
//      chaque défi de la souris (solution de référence jugée, et rejouée sur le processeur en portes) ; la main droite
//      sur des centaines de labyrinthes parfaits ; ce qui ne tient pas dans 16 cases ; le juge refuse les faux.
//  12. le processeur labyrinthe v2 (étape B) : format sur deux octets, les périphériques (dé, labyrinthe-2), les
//      niveaux (CP-8, ACU-2, PILE, ADRESSE, BUS-8, DÉCODEUR-2, UC-2 : toutes les lignes), le PROCESSEUR-2 monté de boîtes
//      comparé tic par tic à l'ordinateur de référence (emulateur2.js) pour CHACUN des 256 codes (avec ACC, X, la
//      retenue, la pile, le labyrinthe et le dé au hasard) et des programmes au hasard, en boîtes rapides ET porte par
//      porte ; la pile, APPELER / RETOUR ; le juge refuse les montages faux ; la vitesse (instructions par seconde).
//  13. fabriquer des labyrinthes sur le processeur v2 (étape C) : le petit compilateur (blocs → instructions, chaque
//      bloc ↔ ses instructions, sous-programmes, erreurs gentilles), chaque défi : la solution de référence
//      (tests/robots-programmes-generateur.mjs) donne des labyrinthes PARFAITS sur 200 graines du dé (Trémaux : le
//      bon chemin dans 200 labyrinthes), et tourne pareil sur le PROCESSEUR-2 monté de boîtes ; des programmes faux
//      sont refusés ; le compteur d'instructions.
// usage : node tests/robots-logique-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const M = await imp('rayons/robots/logique/moteur.js');
const { NIVEAUX, niveau, casDe, suiteAcu, ualAttendu, combinaisons, busAttendu, suiteMemoire, cycles } = await imp('rayons/robots/logique/niveaux.js');
const I = await imp('rayons/robots/logique/instructions.js');
const { SOLUTIONS, monter, boiteLabyrinthe, boiteDe: boiteDe2, boiteLabyrinthe2 } = await imp('rayons/robots/logique/solutions.js');
const { verifierNiveau } = await imp('rayons/robots/logique/verifier.js');
const B = await imp('rayons/robots/logique/bibliotheque.js');
const { murs2 } = await imp('rayons/robots/logique/peripheriques2.js');

let n = 0; const erreurs = [];
/** La boîte d'un niveau (avec son modèle de mémoire rapide s'il en a un, comme quand l'enfant le réussit) */
const boiteDe = (nv, sch) => M.definirBoite(nv.donne.boite, sch, nv.donne.modele ? { modele: nv.donne.modele } : {});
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
  const bib = { LABYRINTHE: boiteLabyrinthe(), 'DÉ': boiteDe2(), 'LABYRINTHE-2': boiteLabyrinthe2() };
  for (const nv of NIVEAUX) {
    if (nv.bientot || nv.transistors) continue;
    vrai(`niveau ${nv.id} : a un montage de référence`, !!SOLUTIONS[nv.id]);
    if (!SOLUTIONS[nv.id]) continue;
    const sch = SOLUTIONS[nv.id]();
    const r = verifierNiveau(nv, sch, bib);
    vrai(`niveau ${nv.id} (rapide=${rapide}) : le montage de référence réussit — ${r.phrase}`, r.ok);
    if (nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, sch);
    // le chronogramme attendu se joue aussi porte par porte et en rapide de façon identique
    // (sauf les RAM de 64 et 256 cases : des dizaines de milliers de portes ; la partie 8 les vérifie autrement)
    if (nv.verif.suite && M.compterPortes(sch, bib) < 3000) {
      // (seulement aux instants que le juge regarde : une case jamais écrite contient n'importe quoi)
      const regarde = (x, k) => (nv.verif.attendu && !nv.verif.attendu[k] ? null : x.sorties);
      const a = M.derouler(sch, bib, nv.verif.suite, { rapide: false }).map(regarde);
      const b = M.derouler(sch, bib, nv.verif.suite, { rapide: true }).map(regarde);
      egal(`niveau ${nv.id} : même chronogramme porte par porte et en boîtes rapides`, a, b);
    }
  }
  vrai('bibliothèque : toutes les boîtes de l\'étage mémoire existent', ['RS', 'VERROU', 'BASCULE-D', 'REGISTRE-4', 'REGISTRE-8', 'COMPTEUR', 'AIGUILLEUR-4', 'DÉCODEUR', 'OU-X'].every((k) => bib[k]));
  vrai('bibliothèque : toutes les boîtes de l\'étage calcul existent', ['DEMI-ADD', 'ADD-1', 'ADD-4', 'ADD-8', 'NON-8', 'SOUS-8', 'ZÉRO', 'COMPARER', 'ET-8', 'OU-8', 'DÉCALER', 'AIGUILLEUR-8', 'SÉLECTEUR', 'UAL', 'ACU'].every((k) => bib[k]));
  if (rapide) {
    vrai('boîte rapide : OU-X est sans boucle', M.sansBoucle(bib['OU-X'], bib));
    vrai('boîte rapide : BASCULE-D a une boucle (reste porte par porte)', !M.sansBoucle(bib['BASCULE-D'], bib));
    const reg8 = M.compterPortes(bib['REGISTRE-8'], bib);
    vrai(`le registre de 8 bits, déplié, compte des dizaines de portes (${reg8})`, reg8 > 60);
    const sim = M.compiler({ pieces: [{ id: 'r', type: 'boite', boite: 'REGISTRE-8' }], fils: [] }, bib, { rapide: true });
    vrai('compiler en rapide remplace les aiguilleurs par des tables ou des blocs', sim.net.portes.some((g) => g.table || g.bloc));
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
  // (le processeur v2 en ajoute environ 30 Ko : son UC-2 et son décodeur ont beaucoup de portes ; choix C-L72)
  vrai(`toutes les boîtes d'usine tiennent en quelques dizaines de Ko (${(taille / 1024).toFixed(1)} Ko)`, taille < 150000);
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

// ---------- 7. Le calcul (vague 2) : tous les cas ----------
{
  const bib = {};
  for (const nv of NIVEAUX) if (!nv.bientot && !nv.transistors && nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, SOLUTIONS[nv.id]());
  const t0 = performance.now();
  // deux calculateurs indépendants : la simulation (boîtes rapides, pas à pas) et les portes de base rangées dans l'ordre
  const parSim = (nom, cas) => M.lignesVerite(bib[nom], bib, cas, { rapide: true }).map((l) => (l.stable ? l.sorties : null));
  const parPortes = (nom) => M.evaluateur(bib[nom], bib, { rapide: false });
  /** Vérifie une boîte sur une liste de cas, avec les deux calculateurs ; garde la première faute */
  function tous(nom, cas, attendu) {
    const sim = parSim(nom, cas), portes = parPortes(nom);
    let faute = null;
    for (let k = 0; k < cas.length && !faute; k++) {
      const a = attendu(cas[k]), b = portes(cas[k]);
      for (const [x, v] of Object.entries(a)) if (!sim[k] || sim[k][x] !== v || b[x] !== v) { faute = { cas: cas[k], x, attendu: v, sim: sim[k] && sim[k][x], portes: b[x] }; break; }
    }
    vrai(`${nom} : juste sur les ${cas.length} cas, en simulation et porte par porte${faute ? ` — faute ${JSON.stringify(faute)}` : ''}`, !faute);
  }
  const octets = []; for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) octets.push({ A: a, B: b });
  const avecRe = octets.flatMap((c) => [{ ...c, Re: 0 }, { ...c, Re: 1 }]);
  tous('DEMI-ADD', combinaisons(niveau('demi-add')), (e) => ({ S: (e.A + e.B) & 1, Rs: (e.A + e.B) >> 1 }));
  tous('ADD-1', combinaisons(niveau('add-complet')), (e) => ({ S: (e.A + e.B + e.Re) & 1, Rs: (e.A + e.B + e.Re) >> 1 }));
  tous('ADD-4', combinaisons(niveau('add4')), (e) => ({ S: (e.A + e.B + e.Re) & 15, Rs: (e.A + e.B + e.Re) >> 4 }));
  tous('ADD-8', avecRe, (e) => ({ S: (e.A + e.B + e.Re) & 255, Rs: (e.A + e.B + e.Re) >> 8 }));
  const un = Array.from({ length: 256 }, (_, a) => ({ A: a }));
  tous('NON-8', un, (e) => ({ S: 255 - e.A }));
  tous('ZÉRO', un, (e) => ({ Z: +(e.A === 0) }));
  tous('DÉCALER', un, (e) => ({ G: (e.A * 2) & 255, D: Math.floor(e.A / 2) }));
  tous('SOUS-8', octets, (e) => ({ S: (e.A - e.B + 256) % 256, Rs: +(e.A >= e.B) }));
  tous('COMPARER', octets, (e) => ({ EG: +(e.A === e.B), PP: +(e.A < e.B) }));
  tous('ET-8', octets, (e) => ({ S: e.A & e.B }));
  tous('OU-8', octets, (e) => ({ S: e.A | e.B }));
  tous('AIGUILLEUR-8', octets.flatMap((c) => [{ ...c, C: 0 }, { ...c, C: 1 }]), (e) => ({ S: e.C ? e.B : e.A }));
  tous('UAL', octets.flatMap((c) => [0, 1, 2, 3].map((OP) => ({ ...c, OP }))), (e) => ualAttendu(e.A, e.B, e.OP));
  // le sélecteur a 2^34 réglages : tous les numéros OP × des octets au hasard, et les cas du juge
  tous('SÉLECTEUR', casDe(niveau('selecteur'), 20000), (e) => ({ S: [e.A, e.B, e.C, e.D][e.OP] }));
  console.log(`calcul : tous les cas vérifiés en ${Math.round(performance.now() - t0)} ms`);

  // le complément à 2 : « retourné + 1 » = moins B ; et le soustracteur lu avec les négatifs donne la bonne différence
  const signe = (n) => (n >= 128 ? n - 256 : n);
  const non8 = parPortes('NON-8'), add8 = parPortes('ADD-8'), sous8 = parPortes('SOUS-8');
  let ok2 = true, okSigne = true, nSigne = 0;
  for (let b = 0; b < 256; b++) {
    const moinsB = add8({ A: non8({ A: b }).S, B: 0, Re: 1 }).S;
    if (moinsB !== (256 - b) % 256 || add8({ A: b, B: moinsB, Re: 0 }).S !== 0) ok2 = false;
  }
  for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) {
    const d = signe(a) - signe(b);
    if (d < -128 || d > 127) continue;
    nSigne++;
    if (signe(sous8({ A: a, B: b }).S) !== d) okSigne = false;
  }
  vrai('complément à 2 : pour les 256 octets, NON-8 puis + 1 donne « moins B », et B + (moins B) retombe sur 0', ok2);
  vrai(`complément à 2 : lu avec les négatifs (−128 … 127), le soustracteur donne la bonne différence (${nSigne} paires)`, okSigne);
  egal('complément à 2 : 3 − 5 = 254, c\'est-à-dire −2', [sous8({ A: 3, B: 5 }).S, signe(sous8({ A: 3, B: 5 }).S)], [254, -2]);

  // les drapeaux de l'UAL, quelques cas parlants
  const ual = parPortes('UAL');
  egal('UAL : 200 + 100 = 44 avec retenue', ual({ A: 200, B: 100, OP: 0 }), { S: 44, Z: 0, Rs: 1 });
  egal('UAL : 7 − 7 = 0, drapeau zéro, Rs = 1 (A ≥ B)', ual({ A: 7, B: 7, OP: 1 }), { S: 0, Z: 1, Rs: 1 });
  egal('UAL : 12 ET 3 = 0, drapeau zéro, pas de retenue', ual({ A: 12, B: 3, OP: 2 }), { S: 0, Z: 1, Rs: 0 });
  egal('UAL : 255 + 1 = 0, zéro ET retenue', ual({ A: 255, B: 1, OP: 0 }), { S: 0, Z: 1, Rs: 1 });

  // l'accumulateur : une longue suite de calculs au hasard, en boîtes rapides et porte par porte
  const longue = suiteAcu(150, 99);
  for (const rapide of [true, false]) {
    const t1 = performance.now();
    const r = M.derouler(bib.ACU.schema, bib, longue.suite, { rapide });
    const faute = r.findIndex((x, k) => !x.stable || (longue.attendu[k] && (x.sorties.ACC !== longue.attendu[k].ACC || x.sorties.Z !== longue.attendu[k].Z)));
    vrai(`accumulateur (${rapide ? 'rapide' : 'portes'}) : ${longue.suite.length / 2} calculs à la file, tous justes (${Math.round(performance.now() - t1)} ms)${faute >= 0 ? ` — faute à l'instant ${faute}` : ''}`, faute < 0);
  }

  // le juge (3 000 cas) refuse les montages faux, sans donner le montage
  const { monter: m } = await imp('rayons/robots/logique/solutions.js');
  const sansRetenue = m('add4', { sa: ['separer', 4], sb: ['separer', 4], a0: ['boite', 'ADD-1'], a1: ['boite', 'ADD-1'], a2: ['boite', 'ADD-1'], a3: ['boite', 'ADD-1'], r: ['regrouper', 4] },
    ['e-A>sa.A', 'e-B>sb.A', 'e-Re>a0.Re', ...[0, 1, 2, 3].flatMap((i) => [`sa.${i}>a${i}.A`, `sb.${i}>a${i}.B`, `a${i}.S>r.${i}`]), 'a3.Rs>s-Rs', 'r>s-S']);
  const r1 = verifierNiveau(niveau('add4'), sansRetenue, bib);
  vrai(`juge : un additionneur de 4 bits dont les retenues ne passent pas est refusé (${r1.phrase})`, !r1.ok && /devrait valoir/.test(r1.phrase));
  const moitiesSeparees = SOLUTIONS.add8(); moitiesSeparees.fils = moitiesSeparees.fils.filter((f) => !(f.de[0] === 'lo' && f.de[1] === 'Rs'));
  const r2 = verifierNiveau(niveau('add8'), moitiesSeparees, bib);
  vrai(`juge (3 000 cas) : un ADD-8 qui perd la retenue entre ses deux moitiés est refusé (${r2.phrase})`, !r2.ok);
  const plusUnOublie = SOLUTIONS.sous8(); plusUnOublie.fils = plusUnOublie.fils.filter((f) => f.de[0] !== 'un');
  const r3 = verifierNiveau(niveau('sous8'), plusUnOublie, bib);
  vrai(`juge : un soustracteur sans le « + 1 » est refusé (${r3.phrase})`, !r3.ok);
  const sansZ = SOLUTIONS.ual(); sansZ.fils = sansZ.fils.filter((f) => f.vers[0] !== 's-Z');
  const r4 = verifierNiveau(niveau('ual'), sansZ, bib);
  vrai(`juge : une UAL sans drapeau zéro est refusée (${r4.phrase})`, !r4.ok && /Z vaut 0 mais devrait valoir 1/.test(r4.phrase));
  vrai('juge : ses phrases ne donnent pas le montage', ![r1, r2, r3, r4].some((r) => /ADD-1|NON-8|ZÉRO|porte (ET|OU|NON)/.test(r.phrase)));
  const accFaux = SOLUTIONS.acu(); accFaux.fils = accFaux.fils.filter((f) => !(f.de[0] === 'e-E'));
  vrai('juge : un accumulateur qui ignore E (Écrire) est refusé', !verifierNiveau(niveau('acu'), accFaux, bib).ok);
  // les cas du juge : toujours les mêmes, avec les pièges
  const c8 = casDe(niveau('add8'));
  vrai('juge : 3 000 cas pour l\'additionneur de 8 bits, toujours les mêmes', c8.length === 3000 && JSON.stringify(c8) === JSON.stringify(casDe(niveau('add8'))));
  vrai('juge : les cas piégeux y sont (255 + 1, 128 + 128, 127 + 1)', [[255, 1], [128, 128], [127, 1]].every(([a, b]) => c8.some((c) => c.A === a && c.B === b)));
  vrai('juge : jusqu\'à 12 fils d\'entrée, toutes les lignes (ADD-4 : 512)', casDe(niveau('add4')).length === 512);
  egal('lignesVerite donne la même table que tableVerite (ADD-4)', M.lignesVerite(bib['ADD-4'], bib, combinaisons(niveau('add4'))).map((l) => l.sorties), M.tableVerite(bib['ADD-4'], bib).map((l) => l.sorties));

  // la vitesse du calcul : l'UAL compilée en bloc, et l'accumulateur au tic
  const bloc = M.compiler({ pieces: [{ id: 'u', type: 'boite', boite: 'UAL' }], fils: [] }, bib, { rapide: true });
  vrai('l\'UAL compilée en rapide devient un seul bloc', bloc.net.portes.length === 1 && !!bloc.net.portes[0].bloc);
  const simAcu = M.compiler(bib.ACU.schema, bib, { rapide: true });
  simAcu.reglerNoms({ N: 3, OP: 0, P: 0, E: 1 }); simAcu.stabiliser();
  const t2 = performance.now(); let tics = 0;
  while (performance.now() - t2 < 300) { simAcu.horloge(tics % 2); simAcu.stabiliser(); tics++; }
  const parS = Math.round(tics / ((performance.now() - t2) / 1000));
  console.log(`vitesse : accumulateur (${M.compterPortes(bib.ACU, bib)} portes dépliées, ${simAcu.net.portes.length} en rapide) : ${parS} changements d'horloge par seconde`);
  vrai(`vitesse : l'accumulateur bat au moins 2 000 changements d'horloge par seconde (${parS})`, parS >= 2000);
}

// ---------- 8. Le bus et la mémoire vive (vague 3) ----------
{
  const bib = {};
  for (const nv of NIVEAUX) if (!nv.bientot && !nv.transistors && nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, SOLUTIONS[nv.id]());
  const sansModele = Object.fromEntries(Object.entries(bib).map(([k, d]) => [k, { ...d, modele: undefined }]));
  const ev = (nom) => M.evaluateur(bib[nom], bib, { rapide: false });
  // le robinet : toutes les lignes ; le bus : tous les réglages de parole × des octets choisis
  const rob = ev('ROBINET-8');
  vrai('ROBINET-8 : P = 1 laisse passer D, P = 0 donne 0 (512 lignes)', Array.from({ length: 512 }, (_, k) => ({ D: k & 255, P: k >> 8 })).every((e) => rob(e).S === (e.P ? e.D : 0)));
  const bus = ev('BUS');
  let okBus = true, nb = 0;
  for (const [a, b, c] of [[0, 0, 0], [12, 200, 7], [255, 0, 85], [1, 2, 4], [170, 85, 255], [128, 127, 64]]) for (let p = 0; p < 8; p++) {
    const e = { A: a, B: b, C: c, PA: p & 1, PB: (p >> 1) & 1, PC: (p >> 2) & 1 }, r = bus(e), x = busAttendu(e); nb++;
    if (r.BUS !== x.BUS || r.CONFLIT !== x.CONFLIT) okBus = false;
  }
  vrai(`BUS : un seul qui parle → son nombre ; deux ou trois → CONFLIT (${nb} cas, porte par porte)`, okBus);
  egal('BUS : A = 12 et B = 200 parlent ensemble → mélange 12 OU 200 = 204, conflit', bus({ A: 12, B: 200, C: 7, PA: 1, PB: 1, PC: 0 }), { BUS: 204, CONFLIT: 1 });
  egal('BUS : personne ne parle → 0, pas de conflit', bus({ A: 12, B: 200, C: 7, PA: 0, PB: 0, PC: 0 }), { BUS: 0, CONFLIT: 0 });

  /** Une longue suite d'écritures et de lectures au hasard (fixe) sur une mémoire de 2^ad cases */
  const { hasard } = await imp('rayons/robots/logique/niveaux.js');
  function suiteHasard(ad, nPas, graine, parle = false) {
    const h = hasard(graine), pas = [];
    for (let k = 0; k < nPas; k++) pas.push({ ...(ad ? { AD: Math.floor(h() * 2 ** ad) } : {}), D: Math.floor(h() * 256), E: h() < 0.45 ? 1 : 0, ...(parle ? { L: h() < 0.7 ? 1 : 0 } : {}) });
    return suiteMemoire(pas, { parle });
  }
  /** Joue une suite sur une boîte (par son nom), compare au chronogramme attendu ; renvoie le nombre d'instants faux */
  function jouer(nom, boites, suite, options) {
    const sch = { pieces: [...bib[nom].entrees.map((e, k) => ({ id: `e-${e}`, type: 'interrupteur', nom: e, largeur: (bib[nom].largeurs || {})[e] || 1, y: k })), { id: 'h', type: 'horloge', nom: 'H' },
      { id: 'b', type: 'boite', boite: nom }, { id: 's', type: 'lampe', nom: 'S', largeur: 8, y: 0 }], fils: [...bib[nom].entrees.map((e) => ({ de: [`e-${e}`, 'S'], vers: ['b', e] })), { de: ['b', 'S'], vers: ['s', 'A'] }] };
    const r = M.derouler(sch, boites, suite.suite, options);
    return r.filter((x, k) => !x.stable || (suite.attendu[k] && x.sorties.S !== suite.attendu[k].S)).length;
  }
  // chaque mémoire : en mémoire rapide (le modèle), et montée de boîtes (le modèle enlevé au-dessus) ; les petites aussi porte par porte
  for (const [nom, ad, parle, nPas, portes] of [['CASE', 0, true, 300, true], ['RAM-4', 2, false, 300, true], ['RAM-16', 4, false, 250, true], ['RAM-64', 6, false, 400, false], ['RAM-256', 8, false, 1500, false]]) {
    const suite = suiteHasard(ad, nPas, 31 + ad, parle);
    vrai(`${nom} : ${nPas} écritures / lectures au hasard justes en mémoire rapide`, jouer(nom, bib, suite, { rapide: true }) === 0);
    const dessous = { ...bib, [nom]: { ...bib[nom], modele: undefined } };
    vrai(`${nom} : les mêmes, justes avec la boîte montée (ses boîtes du dedans en mémoires rapides)`, jouer(nom, dessous, suite, { rapide: true }) === 0);
    if (portes) {
      const t1 = performance.now();
      const courte = suiteHasard(ad, 60, 77 + ad, parle);
      vrai(`${nom} : 60 écritures / lectures justes porte par porte (${M.compterPortes(bib[nom], bib)} portes, ${Math.round(performance.now() - t1)} ms)`, jouer(nom, sansModele, courte, { rapide: true }) === 0 && jouer(nom, bib, courte, { rapide: false }) === 0);
    }
  }
  egal('les RAM comptent leurs portes (case, 4, 16, 64, 256 cases)', ['CASE', 'RAM-4', 'RAM-16', 'RAM-64', 'RAM-256'].map((k) => M.compterPortes(bib[k], bib) > [100, 400, 1600, 6400, 25600][['CASE', 'RAM-4', 'RAM-16', 'RAM-64', 'RAM-256'].indexOf(k)]), [true, true, true, true, true]);
  egal('compterPortes boîte par boîte = tout déplier (UAL, ACU, RAM-4)', ['UAL', 'ACU', 'RAM-4'].map((k) => M.compterPortes(bib[k], bib)), ['UAL', 'ACU', 'RAM-4'].map((k) => M.compiler(bib[k].schema, bib).net.portes.length));
  { // une boîte libre qui contient une RAM-256 se compile vite (on ne déplie pas les mémoires pour savoir qu'elles en sont)
    const t1 = performance.now();
    const b2 = { ...bib, ENVELOPPE: M.definirBoite('ENVELOPPE', { pieces: [{ id: 'a', type: 'interrupteur', nom: 'AD', largeur: 8 }, { id: 'r', type: 'boite', boite: 'RAM-256' }, { id: 's', type: 'lampe', nom: 'S', largeur: 8 }], fils: [{ de: ['a', 'S'], vers: ['r', 'AD'] }, { de: ['r', 'S'], vers: ['s', 'A'] }] }) };
    const sim = M.compiler({ pieces: [{ id: 'x', type: 'boite', boite: 'ENVELOPPE' }], fils: [] }, b2, { rapide: true });
    const dt = Math.round(performance.now() - t1);
    vrai(`une boîte qui contient une RAM-256 se compile en rapide en moins de 300 ms (${dt} ms, ${sim.net.portes.length} porte(s))`, dt < 300 && sim.net.portes.length < 10);
  }
  { // sim.memoire : on lit (et on remplit) les cases d'une RAM posée sur le plan
    const sim = M.compiler({ pieces: [{ id: 'r', type: 'boite', boite: 'RAM-16' }], fils: [] }, bib, { rapide: true });
    vrai('sim.memoire donne les 16 cases d\'une RAM-16 rapide', sim.memoire('r') && sim.memoire('r').length === 16);
    vrai('sim.memoire vaut null pour une RAM dépliée', M.compiler({ pieces: [{ id: 'r', type: 'boite', boite: 'RAM-16' }], fils: [] }, bib, { rapide: false }).memoire('r') === null);
  }

  // le compteur de programme : porte par porte et en boîtes rapides, la suite du juge et une longue suite au hasard
  { const h = hasard(5), pas = [{ R: 1, N: 0, A: 0, S: 0 }];
    for (let k = 0; k < 300; k++) pas.push({ N: Math.floor(h() * 16), A: +(h() < 0.7), S: +(h() < 0.15), R: +(h() < 0.05) });
    let cp = 0; const attendu = [];
    for (const x of pas) { attendu.push(cp); if (x.R) cp = 0; else if (x.S) cp = x.N; else if (x.A) cp = (cp + 1) % 16; attendu.push(cp); }
    for (const rapide of [true, false]) {
      const r = M.derouler(bib.CP.schema, bib, cycles(pas), { rapide });
      vrai(`CP (${rapide ? 'rapide' : 'portes'}) : 300 tics au hasard (avancer, sauter, remettre à 0) justes`, r.every((x, k) => x.stable && (k === 0 || x.sorties.CP === attendu[k])));
    }
  }
  // le registre d'instruction : tous les octets
  { const pas = Array.from({ length: 256 }, (_, k) => ({ I: k, C: 1 }));
    const r = M.derouler(bib.RI.schema, bib, cycles(pas), { rapide: true });
    vrai('RI : les 256 octets coupés en CODE (4 grands fils) et ADR (4 petits)', pas.every((x, k) => r[2 * k + 1].sorties.CODE === x.I >> 4 && r[2 * k + 1].sorties.ADR === (x.I & 15)));
  }
  // le format des instructions
  egal('instructions : 8 codes, de 0 (STOP) à 7 (AFFICHER)', I.INSTRUCTIONS.map((x) => `${x.code}:${x.nom}`), ['0:STOP', '1:CHARGER', '2:RANGER', '3:ADDITIONNER', '4:SOUSTRAIRE', '5:SAUTER', '6:SAUTER SI ZÉRO', '7:AFFICHER']);
  vrai('instructions : coder puis décoder redonne le code et l\'adresse (256 octets)', Array.from({ length: 256 }, (_, k) => k).every((k) => { const d = I.decoder(k); return I.coder(d.code, d.adr) === k; }));
  egal('instructions : 0001 1110 = CHARGER 14', [I.binaire(I.coder(1, 14)), I.lire(0b00011110)], ['00011110', 'CHARGER 14 : mettre dans ACC le nombre de la case 14']);
  vrai('instructions : ADDITIONNER et SOUSTRAIRE utilisent les OP 0 et 1 de l\'UAL', I.INSTRUCTIONS[3].op === 0 && I.INSTRUCTIONS[4].op === 1 && ualAttendu(5, 3, I.INSTRUCTIONS[4].op).S === 2);
  { // le compte à rebours, joué par un petit interprète (ce que fera le processeur de la vague 4) : affiche 3, 2, 1, 0
    const m = I.PROGRAMME_EXEMPLE.slice(); let cp = 0, acc = 0; const vu = [];
    for (let k = 0; k < 100; k++) { const { code, adr } = I.decoder(m[cp]); cp = (cp + 1) % 16;
      if (code === 0) break; if (code === 1) acc = m[adr]; if (code === 2) m[adr] = acc; if (code === 3 || code === 4) acc = ualAttendu(acc, m[adr], code - 3).S;
      if (code === 5) cp = adr; if (code === 6 && acc === 0) cp = adr; if (code === 7) vu.push(acc); }
    egal('le programme d\'exemple (compte à rebours) affiche 3, 2, 1, 0', vu, [3, 2, 1, 0]);
  }
  { // le cycle « chercher » : CP → adresse de la RAM-16 → RI ; à chaque tic, RI prend l'instruction et CP avance
    const sch = { pieces: [{ id: 'h', type: 'horloge', nom: 'H' }, { id: 'a', type: 'interrupteur', nom: 'A', v: 1 }, { id: 'r', type: 'interrupteur', nom: 'R' }, { id: 'c', type: 'interrupteur', nom: 'C', v: 1 },
      { id: 'cp', type: 'boite', boite: 'CP' }, { id: 'ram', type: 'boite', boite: 'RAM-16' }, { id: 'ri', type: 'boite', boite: 'RI' }],
    fils: [{ de: ['a', 'S'], vers: ['cp', 'A'] }, { de: ['r', 'S'], vers: ['cp', 'R'] }, { de: ['cp', 'CP'], vers: ['ram', 'AD'] }, { de: ['ram', 'S'], vers: ['ri', 'I'] }, { de: ['c', 'S'], vers: ['ri', 'C'] }] };
    const sim = M.compiler(sch, bib, { rapide: true });
    sim.memoire('ram').set(I.PROGRAMME_EXEMPLE);
    sim.reglerNoms({ R: 1, H: 0 }); sim.stabiliser(); sim.horloge(1); sim.stabiliser(); sim.reglerNoms({ R: 0, H: 0 }); sim.stabiliser();
    const lus = [];
    for (let k = 0; k < 5; k++) { sim.horloge(1); sim.stabiliser(); lus.push([sim.lire('cp', 'CP'), I.coder(sim.lire('ri', 'CODE'), sim.lire('ri', 'ADR'))]); sim.horloge(0); sim.stabiliser(); }
    egal('cycle « chercher » : à chaque tic, RI prend l\'instruction de la case CP, et CP avance', lus, [0, 1, 2, 3, 4].map((k) => [k + 1, I.PROGRAMME_EXEMPLE[k]]));
  }

  // le juge refuse les montages faux (sans donner le montage)
  const { monter: m } = await imp('rayons/robots/logique/solutions.js');
  const refus = (id, sch, motif) => { const r = verifierNiveau(niveau(id), sch, bib); vrai(`juge (${id}) : ${motif} est refusé (${r.phrase})`, !r.ok); return r; };
  const sans = (id, garder) => { const s = SOLUTIONS[id](); s.fils = s.fils.filter(garder); return s; };
  const rs = [
    refus('robinet', m('robinet', { et: ['boite', 'ET-8'] }, ['e-D>et.A', 'et.S>s-S']), 'un robinet toujours fermé'),
    refus('bus', sans('bus', (f) => f.vers[0] !== 's-CONFLIT'), 'un bus sans CONFLIT'),
    refus('bus', sans('bus', (f) => !(f.de[0] === 'e-PC' && f.vers[0] === 'rc')), 'un bus où C parle tout le temps'),
    refus('case', sans('case', (f) => f.de[0] !== 'e-L'), 'une case qui ne parle jamais'),
    refus('case', (() => { const s = sans('case', (f) => f.de[0] !== 'e-E'); s.pieces.push({ id: 'un', type: 'non', x: 0, y: 0 }); s.fils.push({ de: ['un', 'S'], vers: ['reg', 'C'] }); return s; })(), 'une case qui écrit à chaque tic'),
    refus('ram4', sans('ram4', (f) => !(f.de[0] === 'e-E')), 'une RAM-4 qui n\'écrit jamais'),
    refus('ram4', (() => { const s = SOLUTIONS.ram4(); s.fils = s.fils.map((f) => (f.vers[0].startsWith('c') && f.vers[1] === 'E' ? { de: ['e-E', 'S'], vers: f.vers } : f)); return s; })(), 'une RAM-4 qui écrit dans toutes les cases à la fois'),
    refus('ram', sans('ram', (f) => !(f.de[0] === 'sa' && f.de[1] === '1')), 'une RAM-16 avec un fil d\'adresse oublié'),
    refus('ram256', sans('ram256', (f) => !(f.vers[0] === 'dec' && f.vers[1] === 'X')), 'une RAM-256 dont le décodeur a perdu un fil'),
    refus('cp', (() => { const s = SOLUTIONS.cp(); s.fils = s.fils.map((f) => (f.vers[0] === 'm1' && f.vers[1] === 'C' ? { de: ['e-A', 'S'], vers: f.vers } : f)); return s; })(), 'un compteur qui saute quand il devrait avancer'),
    refus('cp', sans('cp', (f) => f.de[0] !== 'un'), 'un compteur qui n\'avance pas'),
    refus('ri', (() => { const s = SOLUTIONS.ri(); s.fils = s.fils.map((f) => (f.vers[0] === 's-CODE' ? { de: ['lo', 'S'], vers: f.vers } : f.vers[0] === 's-ADR' ? { de: ['hi', 'S'], vers: f.vers } : f)); return s; })(), 'un registre d\'instruction coupé à l\'envers'),
  ];
  vrai('juge (vague 3) : ses phrases ne donnent pas le montage', !rs.some((r) => /ROBINET|DÉCODEUR|SÉLECTEUR|REGISTRE|ADD-4|AIGUILLEUR|porte (ET|OU|NON)/.test(r.phrase)));

  // la vitesse de la RAM de 256 cases : en mémoire rapide, et montée de 4 RAM-64 rapides
  const ops = (ad) => { const h = hasard(9); return Array.from({ length: 4000 }, () => ({ AD: Math.floor(h() * 2 ** ad), D: Math.floor(h() * 256), E: +(h() < 0.5) })); };
  for (const [etiquette, boites, mini] of [['mémoire rapide', bib, 20000], ['montée de 4 RAM-64 rapides', { ...bib, 'RAM-256': { ...bib['RAM-256'], modele: undefined } }, 5000]]) {
    const sch = { pieces: [{ id: 'ad', type: 'interrupteur', nom: 'AD', largeur: 8 }, { id: 'd', type: 'interrupteur', nom: 'D', largeur: 8 }, { id: 'e', type: 'interrupteur', nom: 'E' }, { id: 'h', type: 'horloge', nom: 'H' },
      { id: 'r', type: 'boite', boite: 'RAM-256' }, { id: 's', type: 'lampe', nom: 'S', largeur: 8 }],
    fils: [{ de: ['ad', 'S'], vers: ['r', 'AD'] }, { de: ['d', 'S'], vers: ['r', 'D'] }, { de: ['e', 'S'], vers: ['r', 'E'] }, { de: ['r', 'S'], vers: ['s', 'A'] }] };
    const t1 = performance.now();
    const sim = M.compiler(sch, boites, { rapide: true });
    const tCompile = performance.now() - t1;
    const ref = new Uint8Array(256), connu = new Uint8Array(256);
    let faux = 0, tics = 0;
    const t2 = performance.now();
    for (const o of ops(8)) {
      sim.reglerNoms({ ...o, H: 0 }); sim.stabiliser(); sim.horloge(1); sim.stabiliser(); tics += 2;
      if (o.E) { ref[o.AD] = o.D; connu[o.AD] = 1; }
      if (connu[o.AD] && sim.lampe('s') !== ref[o.AD]) faux++;
    }
    const parS = Math.round(tics / ((performance.now() - t2) / 1000));
    console.log(`vitesse : RAM de 256 cases (${etiquette}, ${sim.net.portes.length} porte(s) à calculer, compilée en ${Math.round(tCompile)} ms) : ${parS} changements d'horloge par seconde`);
    vrai(`RAM-256 (${etiquette}) : 4 000 écritures / lectures justes`, faux === 0);
    vrai(`vitesse : RAM-256 (${etiquette}) au moins ${mini} changements d'horloge par seconde (${parS})`, parS >= mini);
  }
  { // et porte par porte : tout déplié, combien de portes, et le temps de compiler (sans la faire tourner : trop lent)
    const t1 = performance.now();
    const sim = M.compiler(bib['RAM-256'].schema, bib, { rapide: false });
    console.log(`RAM de 256 cases dépliée porte par porte : ${sim.net.portes.length} portes, compilée en ${Math.round(performance.now() - t1)} ms`);
    vrai(`RAM-256 dépliée : plus de 30 000 portes (${sim.net.portes.length})`, sim.net.portes.length > 30000);
  }
}

// ---------- 9. L'ordinateur (vague 4) ----------
{
  const E = await imp('rayons/robots/logique/emulateur.js');
  const O = await imp('rayons/robots/logique/ordinateur.js');
  const { hasard } = await imp('rayons/robots/logique/niveaux.js');
  const bib = { LABYRINTHE: boiteLabyrinthe() };
  for (const nv of NIVEAUX) if (!nv.bientot && !nv.transistors && nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, SOLUTIONS[nv.id]());
  vrai('l\'étage « ordinateur » est ouvert : plus de niveau « bientôt »', NIVEAUX.every((x) => !x.bientot));

  // l'ordinateur de référence : les programmes affichent ce qu'on attend
  const affiche = (id) => E.executer(E.programme(id).octets).affiches;
  egal('référence : additionner 25 + 17', affiche('addition'), [42]);
  egal('référence : compte à rebours', affiche('rebours'), [3, 2, 1, 0]);
  egal('référence : ranger puis relire', affiche('ranger'), [42]);
  egal('référence : multiplier 6 × 4 par des additions', affiche('multiplier'), [6, 12, 18, 24, 24]);
  egal('référence : une mémoire vide s\'arrête tout de suite (3 tics)', [affiche('stop'), E.executer(E.programme('stop').octets).tics], [[], 3]);
  egal('référence : sauts et code libre (0 − 1 = 255)', affiche('sauts'), [255]);
  egal('référence : le programme d\'exemple de la vague 3 est le compte à rebours', E.programme('rebours').octets, I.PROGRAMME_EXEMPLE);
  vrai('référence : chaque instruction prend 3 tics', E.executer(E.programme('addition').octets).tics === 12);
  { // les signaux : pendant T0, la RAM parle et RI écoute, quel que soit le code ; pendant T1, rien
    let ok = true;
    for (let c = 0; c < 16; c++) for (const z of [0, 1]) {
      const t0 = E.signauxDe(c, z, true, false), t1 = E.signauxDe(c, z, false, false);
      if (!(t0.PR && t0.EI && t0.AV && !t0.EA && !t0.ER && !t0.SA && !t0.STOP)) ok = false;
      if (Object.entries(t1).some(([k, v]) => v && k !== 'P' && k !== 'OP')) ok = false;
    }
    vrai('signaux : T0 = chercher (PR, EI, AV) pour tous les codes, T1 = rien', ok);
    vrai('signaux : SAUTER SI ZÉRO ne saute que si Z', E.signauxDe(6, 1, false, true).SA === 1 && E.signauxDe(6, 0, false, true).SA === 0);
    vrai('signaux : un code libre (8 à 15) ne fait rien pendant T2', [8, 9, 12, 15].every((c) => Object.values(E.signauxDe(c, 1, false, true)).every((v) => !v)));
  }

  // le processeur monté de boîtes contre la référence, tic par tic : état complet après chaque tic
  const pareil = (o, r) => { const e = o.etat(); return e.cp === r.cp && e.ri === r.ri && e.acc === r.acc && e.phase === r.phase && e.ecran === r.ecran && e.arret === (r.phase < 0) && e.mem.join() === r.mem.join() && o.affiches.join() === r.affiches.join(); };
  const decrire = (o, r) => { const e = o.etat(); return `montage cp ${e.cp} ri ${e.ri} acc ${e.acc} phase ${e.phase} écran ${e.ecran} / référence cp ${r.cp} ri ${r.ri} acc ${r.acc} phase ${r.phase} écran ${r.ecran}`; };
  function comparer(ordi, octets, tics) {
    ordi.charger(octets);
    const e0 = ordi.etat();
    const r = E.creerReference(octets); r.acc = e0.acc; r.ri = e0.ri; r.ecran = e0.ecran; // ce qu'on ne remet pas à zéro
    if (!pareil(ordi, r)) return `au départ : ${decrire(ordi, r)}`;
    for (let k = 0; k < tics; k++) {
      ordi.tic(); E.tic(r);
      if (!pareil(ordi, r)) return `après ${k + 1} tic(s) : ${decrire(ordi, r)}`;
    }
    return null;
  }
  for (const [rapide, contextes, tics] of [[true, [0, 1, 128, 255], 60], [false, [0, 200], 30]]) {
    const ordi = O.creerOrdinateur(bib.PROCESSEUR.schema, bib, { rapide });
    const h = hasard(rapide ? 41 : 43);
    const fautes = [];
    let essais = 0;
    // chacun des 256 octets d'instruction (16 codes × 16 adresses), après « CHARGER 15 » (ACC = a), dans une mémoire au hasard
    for (let b = 0; b < 256; b++) for (const a of contextes) {
      const m = Array.from({ length: 16 }, () => Math.floor(h() * 256));
      m[0] = I.coder(1, 15); m[1] = b; m[15] = a;
      const f = comparer(ordi, m, tics); essais++;
      if (f) fautes.push(`octet ${b} (${I.lire(b)}), ACC = ${a} : ${f}`);
    }
    // des programmes au hasard (des instructions des 8 codes, des nombres)
    for (let k = 0; k < (rapide ? 300 : 40); k++) {
      const m = Array.from({ length: 16 }, () => (h() < 0.7 ? I.coder(Math.floor(h() * 8), Math.floor(h() * 16)) : Math.floor(h() * 256)));
      const f = comparer(ordi, m, 90); essais++;
      if (f) fautes.push(`programme au hasard ${k} : ${f}`);
    }
    vrai(`processeur (${rapide ? 'boîtes rapides' : 'porte par porte'}) : tic par tic comme la référence, ${essais} essais (${fautes.slice(0, 2).join(' ; ')})`, !fautes.length);
    egal(`processeur (${rapide ? 'rapide' : 'portes'}) : aucun instant instable`, ordi.instables, 0);
  }

  // l'API (pour la vague 5) : charger, exécuter, lire
  {
    const ordi = O.creerOrdinateur(bib.PROCESSEUR.schema, bib);
    egal('API : les rôles du processeur sont reconnus', Object.keys(ordi.roles).sort(), ['acu', 'bus', 'cp', 'ecran', 'ram', 'ri', 'seq', 'uc']);
    ordi.charger(E.programme('multiplier').octets).executer();
    egal('API : multiplier 6 × 4 sur le processeur de boîtes', [ordi.affiches, ordi.arrete, ordi.instructions], [[6, 12, 18, 24, 24], true, E.executer(E.programme('multiplier').octets).tics / 3]);
    ordi.charger(E.programme('addition').octets);
    ordi.tic();
    const e = ordi.etat();
    vrai('API : après un tic, RI a pris CHARGER 14 et CP vaut 1, on est au temps « décoder »', e.ri === I.coder(1, 14) && e.cp === 1 && e.phase === 1 && e.code === 1 && e.adr === 14);
    ordi.tic();
    const e2 = ordi.etat();
    vrai('API : pendant « exécuter » de CHARGER 14, la RAM parle (25 sur le bus) et ACC écoute', e2.phase === 2 && e2.signaux.PR && e2.signaux.EA && e2.signaux.P && e2.bus === 25 && e2.adresse === 14);
  }

  // le juge refuse les montages faux (sans donner le montage)
  const refus = (id, sch, motif) => { const r = verifierNiveau(niveau(id), sch, bib); vrai(`juge (${id}) : ${motif} est refusé (${r.phrase})`, !r.ok); return r; };
  const sans = (id, garder) => { const s = SOLUTIONS[id](); s.fils = s.fils.filter(garder); return s; };
  const changer = (id, f) => { const s = SOLUTIONS[id](); s.fils = s.fils.map(f); return s; };
  const rs = [
    refus('sequenceur', sans('sequenceur', (f) => f.de[0] !== 'nr'), 'un séquenceur sans remise à zéro'),
    refus('sequenceur', sans('sequenceur', (f) => !(f.de[0] === 'ba' && f.vers[0] === 't0')), 'un séquenceur qui repart après ARRÊT'),
    refus('decodeur-instr', sans('decodeur-instr', (f) => f.vers[0] !== 'g6' || f.vers[1] !== 'B'), 'un décodeur qui ne regarde pas les grands fils pour SAUTZ'),
    refus('decodeur-instr', changer('decodeur-instr', (f) => (f.de.join() === 'sc,3' ? { de: ['sc', '2'], vers: f.vers } : f)), 'un décodeur qui oublie le fil 8 (codes libres)'),
    refus('uc', sans('uc', (f) => f.de[0] !== 'e-Z'), 'une unité de contrôle où SAUTER SI ZÉRO ne regarde pas Z'),
    refus('uc', changer('uc', (f) => (f.vers[0] === 's-EA' ? { de: ['o2', 'S'], vers: f.vers } : f)), 'une unité de contrôle où ACC écoute aussi en T0'),
    refus('uc', sans('uc', (f) => f.vers[0] !== 's-STOP'), 'une unité de contrôle sans STOP'),
    refus('processeur', sans('processeur', (f) => f.vers[0] !== 'ecr' || f.vers[1] !== 'C'), 'un processeur dont l\'écran n\'écoute jamais'),
    refus('processeur', sans('processeur', (f) => !(f.de[0] === 'uc' && f.de[1] === 'STOP')), 'un processeur qui ne s\'arrête pas'),
    refus('processeur', sans('processeur', (f) => !(f.de[0] === 'uc' && f.de[1] === 'ER')), 'un processeur qui ne range jamais'),
    refus('processeur', sans('processeur', (f) => !(f.de[0] === 'seq' && f.vers[0] === 'ad')), 'un processeur dont l\'adresse est toujours ADR'),
    refus('processeur', sans('processeur', (f) => !(f.de[0] === 'acu' && f.de[1] === 'Z')), 'un processeur qui ne voit pas le zéro'),
    refus('processeur', (() => { const s = SOLUTIONS.processeur(); s.pieces = s.pieces.filter((p) => p.id !== 'ram'); s.fils = s.fils.filter((f) => f.de[0] !== 'ram' && f.vers[0] !== 'ram'); return s; })(), 'un processeur sans RAM-16'),
  ];
  vrai('juge (vague 4) : ses phrases ne donnent pas le montage', !rs.some((r) => /SÉQUENCEUR|DÉCODEUR|AIGUILLEUR|REGISTRE|BASCULE|porte (ET|OU|NON)/.test(r.phrase)));

  // la vitesse : combien d'instructions par seconde (boîtes rapides, et porte par porte)
  for (const [rapide, mini] of [[true, 2000], [false, 100]]) {
    const ordi = O.creerOrdinateur(bib.PROCESSEUR.schema, bib, { rapide });
    const p = E.programme('multiplier').octets;
    let n = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < 600) { ordi.charger(p).executer(); n += ordi.instructions; }
    const parS = Math.round(n / ((performance.now() - t0) / 1000));
    console.log(`vitesse : le processeur (${rapide ? 'boîtes rapides' : 'porte par porte, sauf la RAM'}, ${ordi.sim.net.portes.length} portes à calculer) : ${parS} instructions par seconde (${parS * 3} tics)`);
    vrai(`vitesse : processeur (${rapide ? 'rapide' : 'portes'}) au moins ${mini} instructions par seconde (${parS})`, parS >= mini);
  }
}

// ---------- 10. Programmer son processeur en blocs (vague 5) ----------
{
  const E = await imp('rayons/robots/logique/emulateur.js');
  const O = await imp('rayons/robots/logique/ordinateur.js');
  const A = await imp('rayons/robots/logique/assembleur.js');
  const { SOLUTIONS_BLOCS } = await imp('tests/robots-programmes-blocs.mjs');
  const { L } = A;
  const bib = { LABYRINTHE: boiteLabyrinthe() };
  for (const nv of NIVEAUX) if (!nv.bientot && !nv.transistors && nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, SOLUTIONS[nv.id]());
  const octetsDe = (lignes) => A.assembler(A.lignesDe(A.versBlocs(lignes)).lignes);

  // l'aller-retour blocs ↔ lignes
  for (const [id, l] of Object.entries(SOLUTIONS_BLOCS)) egal(`blocs (${id}) : JSON Blockly → lignes → mêmes lignes`, A.lignesDe(A.versBlocs(l)).lignes.map(({ id: _x, ...r }) => r), l);
  // chaque bloc-ligne donne le bon octet, pour chaque case
  {
    let ok = true;
    for (const [type, d] of Object.entries(A.BLOCS_LIGNES)) for (let c = 0; c < 16; c++) {
      if (d.souris) continue; // (les blocs de la souris : partie 11)
      const l = d.champ === 'CASE' ? [{ type, CASE: c }] : d.champ === 'ETIQ' ? [...Array.from({ length: c }, () => L.afficher()), L.etiquette('ici'), { type, ETIQ: 'ici' }].slice(-16) : [{ type }];
      if (l.length > 16 || (d.champ === 'ETIQ' && c > 14)) continue;
      const r = A.assembler(l);
      const k = r.instructions - 1;
      const attendu = I.coder(d.code, d.champ ? (d.champ === 'CASE' ? c : c) : 0);
      if (r.octets[k] !== attendu || !r.ok) { ok = false; erreurs.push(`blocs : ${type} (${c}) → ${r.octets[k]} au lieu de ${attendu}`); }
    }
    vrai('blocs : chaque bloc-ligne donne son octet (CODE + ADRESSE), pour les 16 cases et les étiquettes', ok);
  }
  // les blocs retrouvent les programmes de référence de la vague 4
  egal('blocs : « additionner deux nombres » = le programme de référence', octetsDe([L.charger(14), L.ajouter(15), L.afficher(), L.stop(), L.donnee(25, 14), L.donnee(17, 15)]).octets, E.programme('addition').octets);
  egal('blocs : le compte à rebours avec deux étiquettes = le programme de référence', octetsDe([L.charger(13), L.etiquette('boucle'), L.afficher(), L.enlever(14), L.siZero('fin'), L.aller('boucle'), L.etiquette('fin'), L.afficher(), L.stop(), L.donnee(3, 13), L.donnee(1, 14)]).octets, E.programme('rebours').octets);
  egal('blocs : multiplier 6 × 4 = le programme de référence', octetsDe([L.etiquette('début'), L.charger(12), L.siZero('fin'), L.enlever(14), L.ranger(12), L.charger(15), L.ajouter(13), L.ranger(15), L.afficher(), L.aller('début'),
    L.etiquette('fin'), L.charger(15), L.afficher(), L.stop(), L.donnee(4, 12), L.donnee(6, 13), L.donnee(1, 14), L.donnee(0, 15)]).octets, E.programme('multiplier').octets);
  // les cases : instructions, données, libres ; le texte « assembleur »
  {
    const r = A.assembler([L.charger(14), L.etiquette('fin'), L.afficher(), L.stop(), L.donnee(7, 14)]);
    egal('blocs : 3 instructions + 1 donnée → 12 cases libres', [r.instructions, r.donnees, r.libres], [3, 1, 12]);
    egal('blocs : une étiquette ne prend pas de case (fin = case 1)', r.etiquettes, { fin: 1 });
    egal('blocs : les sortes de cases', r.cases.map((c) => c.sorte[0]).join(''), 'iiivvvvvvvvvvvdv');
    egal('blocs : le texte en langage d\'assemblage', r.texte, [' 0  CHARGER 14', 'fin :', ' 1  AFFICHER', ' 2  STOP', 'case 14 = 7']);
  }
  // les erreurs (chacune dit quel bloc)
  const erreur = (nom, lignes, re) => { const r = A.assembler(lignes.map((l, k) => ({ ...l, id: `b${k}` }))); vrai(`blocs : erreur « ${nom} »`, !r.ok && r.erreurs.some((x) => re.test(x.phrase) && x.id)); };
  erreur('étiquette absente', [L.aller('fin'), L.stop()], /pas d'étiquette 📍 fin/);
  erreur('étiquette posée deux fois', [L.etiquette('boucle'), L.afficher(), L.etiquette('boucle'), L.aller('boucle')], /deux fois/);
  erreur('donnée sur une instruction', [L.afficher(), L.afficher(), L.stop(), L.donnee(4, 1)], /instruction y est déjà/);
  erreur('deux données dans la même case', [L.stop(), L.donnee(4, 15), L.donnee(5, 15)], /même case 15/);
  erreur('plus de 16 instructions', Array.from({ length: 17 }, () => L.afficher()), /que 16 cases/);
  erreur('étiquette après la case 15', [...Array.from({ length: 16 }, () => L.afficher()), L.etiquette('fin')], /après la case 15/);
  vrai('blocs : 16 instructions tiennent juste', A.assembler(Array.from({ length: 16 }, () => L.afficher())).ok);
  {
    const j = A.versBlocs([L.afficher()]);
    j.blocks.blocks.push({ type: 'p_stop', x: 300, y: 20, next: { block: { type: 'p_afficher' } } });
    const r = A.lignesDe(j);
    egal('blocs : les blocs pas accrochés au chapeau ne comptent pas (mais sont comptés)', [r.lignes.length, r.orphelins, r.depart], [1, 2, true]);
    egal('blocs : sans chapeau, pas de programme', A.lignesDe({ blocks: { blocks: [{ type: 'p_stop' }] } }).lignes.length, 0);
  }

  // chaque défi : la solution de référence passe le juge, et tourne sur le processeur en portes comme sur la référence
  const procs = [['boîtes rapides', O.creerOrdinateur(bib.PROCESSEUR.schema, bib, { rapide: true })], ['porte par porte', O.creerOrdinateur(bib.PROCESSEUR.schema, bib, { rapide: false })]];
  for (const [id, lignes] of Object.entries(SOLUTIONS_BLOCS)) {
    vrai(`défi ${id} : il existe dans DEFIS`, !!E.DEFIS[id]);
    const r = octetsDe(lignes);
    vrai(`défi ${id} : la solution de référence s'assemble sans erreur (${r.erreurs.map((x) => x.phrase).join(' ; ')})`, r.ok);
    const j = E.jugerProgramme(id, r.octets);
    vrai(`défi ${id} : la solution de référence passe le juge (${j.phrase})`, j.ok);
    for (const essai of E.DEFIS[id].essais) {
      const m = r.octets.slice();
      for (const [k, v] of Object.entries(essai)) m[+k] = v;
      const ref = E.executer(m, 400);
      for (const [nom, ordi] of procs) {
        ordi.charger(m);
        while (!ordi.arrete && ordi.tics < ref.tics + 9) ordi.tic();
        egal(`défi ${id} (${JSON.stringify(essai)}) sur le processeur ${nom} : mêmes affichages, même arrêt, mêmes tics, même mémoire`,
          [ordi.affiches, ordi.arrete, ordi.tics, ordi.mem()], [E.DEFIS[id].attendu(essai), true, ref.tics, ref.mem]);
      }
    }
  }
  // le juge refuse des programmes faux (et ne donne pas la solution)
  const faux = (id, lignes, nom) => { const j = E.jugerProgramme(id, A.assembler(lignes).octets); vrai(`défi ${id} : refuse ${nom}`, !j.ok); return j; };
  const sansLigne = (id, test) => SOLUTIONS_BLOCS[id].filter((l) => !test(l));
  const js = [
    faux('compter', sansLigne('compter', (l) => l.type === 'p_ranger'), 'un compteur jamais rangé'),
    faux('compter', [L.charger(13), L.afficher(), L.charger(14), L.afficher(), L.stop(), L.donnee(1, 13), L.donnee(2, 14)], 'un programme qui affiche des nombres tout faits'),
    faux('somme', [L.charger(14), L.ajouter(15), L.afficher(), L.afficher(), L.stop()], 'un programme qui affiche deux fois'),
    faux('somme', [L.charger(13), L.afficher(), L.stop(), L.donnee(42, 13)], 'un programme qui affiche 42 tout fait'),
    faux('liste', sansLigne('liste', (l) => l.type === 'p_ajouter' && l.CASE === 15), 'une liste dont on oublie le dernier nombre'),
    faux('multiplier', sansLigne('multiplier', (l) => l.type === 'p_si_zero'), 'une boucle sans sortie'),
    faux('multiplier', [L.charger(14), L.ajouter(14), L.ajouter(14), L.ajouter(14), L.afficher(), L.stop()], 'quatre additions écrites à la main (seulement × 4)'),
    faux('rebours', sansLigne('rebours', (l) => l.type === 'p_si_zero'), 'un compte à rebours qui ne s\'arrête pas'),
  ];
  vrai('défis : les phrases du juge ne donnent pas de programme', !js.some((j) => /CHARGER|AJOUTER|aller à/.test(j.phrase)));
  vrai('défis : chaque défi a des indices', Object.values(E.DEFIS).every((d) => Array.isArray(d.indices) && d.indices.length >= 2));
}

// ---------- 11. Le processeur labyrinthe (étape A) ----------
{
  const E = await imp('rayons/robots/logique/emulateur.js');
  const O = await imp('rayons/robots/logique/ordinateur.js');
  const A = await imp('rayons/robots/logique/assembleur.js');
  const S5 = await imp('rayons/robots/logique/souris.js');
  const L5 = await imp('rayons/robots/logique/labyrinthe5.js');
  const { hasard } = await imp('rayons/robots/logique/niveaux.js');
  const { SOLUTIONS_SOURIS } = await imp('tests/robots-programmes-blocs.mjs');
  const { L } = A;
  const bib = { LABYRINTHE: boiteLabyrinthe() };
  for (const nv of NIVEAUX) if (!nv.bientot && !nv.transistors && nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, SOLUTIONS[nv.id]());

  // les instructions
  egal('souris : le jeu d\'instructions du processeur labyrinthe (12 codes)', I.jeu(true).map((x) => `${x.code}:${x.nom}`).slice(8), ['8:AVANCER', '9:TOURNER À GAUCHE', '10:TOURNER À DROITE', '11:REGARDER']);
  vrai('souris : pour le processeur d\'avant, les codes 8 à 11 restent libres', I.decoder(0x80).instr === null && I.decoder(0xb1, true).instr.nom === 'REGARDER' && I.INSTRUCTIONS.length === 8);
  vrai('souris : les codes 12 à 15 restent libres', [12, 13, 14, 15].every((c) => I.decoder(c << 4, true).instr === null));

  // le périphérique
  {
    const p = L5.FIXES.virage(); // A1 → D1 puis D1 → D5
    const s = S5.creerSouris(p);
    egal('périphérique : au départ du virage, devant passage (0), droite mur, gauche mur, pas le fromage (1)', [0, 1, 2, 3].map((q) => S5.reponse(s, q)), [0, 1, 1, 1]);
    S5.agir(s, { TG: 1 }); S5.agir(s, { AV: 1 });
    egal('périphérique : contre un mur, AVANCER ne bouge pas (bonk) et compte une bosse', [s.c, s.r, s.pas, s.bosses, s.dernier], [0, 0, 0, 1, 'bonk']);
    S5.agir(s, { TD: 1 }); for (let k = 0; k < 3; k++) S5.agir(s, { AV: 1 });
    egal('périphérique : trois pas vers l\'est, en D1', [S5.nomCase(s.c), s.pas, S5.reponse(s, 0), S5.reponse(s, 1)], ['D1', 3, 1, 0]);
    S5.agir(s, { TD: 1 }); for (let k = 0; k < 4; k++) S5.agir(s, { AV: 1 });
    egal('périphérique : au fromage, le capteur 3 répond 0', [S5.nomCase(s.c), S5.reponse(s, 3), S5.reponse(s, 9)], ['D5', 0, 0]);
    egal('périphérique : 40 murs intérieurs dans une grille 5 × 5', S5.mursInterieurs(p).length, 40);
  }
  // les labyrinthes
  {
    const t = L5.tirage(300, 3);
    vrai('labyrinthes : 300 tirages de toutes les fabriques sont parfaits (24 passages, tout relié)', t.every(L5.estParfait));
    vrai('labyrinthes : la spirale et le serpent sont parfaits', L5.estParfait(L5.spirale()) && L5.estParfait(L5.serpent()));
    vrai('labyrinthes : les tirages sont variés', new Set(t.map((p) => p.ouverts.join())).size > 250);
  }
  // les signaux de l'UC-SOURIS : les mêmes que l'UC pour les codes 0 à 7
  {
    let ok = true;
    for (let c = 0; c < 16; c++) for (const z of [0, 1]) for (const [t0, t2] of [[1, 0], [0, 0], [0, 1]]) {
      const a = E.signauxDe(c, z, t0, t2), b = E.signauxDe(c, z, t0, t2, true);
      if (c < 8 && Object.keys(a).some((k) => a[k] !== b[k])) ok = false;
      if (c < 8 && (b.MAV || b.MTG || b.MTD || b.PL)) ok = false;
      if (c >= 12 && t2 && Object.values(b).some((v) => v)) ok = false;
    }
    vrai('signaux : l\'UC-SOURIS fait comme l\'UC pour les codes 0 à 7, rien pour 12 à 15', ok);
    const r = E.signauxDe(11, 0, 0, 1, true);
    vrai('signaux : REGARDER (T2) = PL, EA, P (ACC prend la réponse telle quelle), la RAM se tait', r.PL && r.EA && r.P && !r.PR && !r.OP);
  }

  // le processeur labyrinthe monté de boîtes contre la référence, tic par tic, souris comprise
  const pareil = (o, r) => { const e = o.etat(); const a = JSON.stringify(S5.resume(o.souris)), b = JSON.stringify(S5.resume(r.souris)); return e.cp === r.cp && e.ri === r.ri && e.acc === r.acc && e.phase === r.phase && e.ecran === r.ecran && e.mem.join() === r.mem.join() && o.affiches.join() === r.affiches.join() && a === b; };
  const decrire = (o, r) => { const e = o.etat(); return `montage cp ${e.cp} acc ${e.acc} phase ${e.phase} souris ${JSON.stringify(S5.resume(o.souris))} / référence cp ${r.cp} acc ${r.acc} phase ${r.phase} souris ${JSON.stringify(S5.resume(r.souris))}`; };
  function comparer(ordi, octets, plan, tics) {
    ordi.charger(octets, plan);
    const e0 = ordi.etat();
    const r = E.creerReference(octets, { souris: plan }); r.acc = e0.acc; r.ri = e0.ri; r.ecran = e0.ecran;
    if (!pareil(ordi, r)) return `au départ : ${decrire(ordi, r)}`;
    for (let k = 0; k < tics; k++) {
      ordi.tic(); E.tic(r);
      if (!pareil(ordi, r)) return `après ${k + 1} tic(s) : ${decrire(ordi, r)}`;
    }
    return null;
  }
  const plans = L5.tirage(40, 5);
  for (const [rapide, contextes, tics] of [[true, [0, 1, 255], 60], [false, [0, 7], 30]]) {
    const ordi = O.creerOrdinateur(bib['PROCESSEUR-SOURIS'].schema, bib, { rapide });
    vrai(`processeur labyrinthe (${rapide ? 'rapide' : 'portes'}) : le périphérique et l'UC-SOURIS sont reconnus`, !!ordi.souris && ordi.roles.ucSouris && ordi.signaux.length === 15);
    const h = hasard(rapide ? 61 : 67);
    const fautes = [];
    let essais = 0;
    for (let b = 0; b < 256; b++) for (const a of contextes) {
      const m = Array.from({ length: 16 }, () => Math.floor(h() * 256));
      m[0] = I.coder(1, 15); m[1] = b; m[2] = b; m[15] = a;
      const plan = { ...plans[(b + a) % plans.length] };
      plan.depart = Math.floor(h() * 25); plan.regard = Math.floor(h() * 4);
      const f = comparer(ordi, m, plan, tics); essais++;
      if (f) fautes.push(`octet ${b} (${I.lire(b, true)}), ACC = ${a} : ${f}`);
    }
    for (let k = 0; k < (rapide ? 300 : 40); k++) {
      const m = Array.from({ length: 16 }, () => (h() < 0.8 ? I.coder(Math.floor(h() * 12), Math.floor(h() * 16)) : Math.floor(h() * 256)));
      const f = comparer(ordi, m, plans[k % plans.length], 90); essais++;
      if (f) fautes.push(`programme au hasard ${k} : ${f}`);
    }
    vrai(`processeur labyrinthe (${rapide ? 'boîtes rapides' : 'porte par porte'}) : tic par tic comme la référence, souris comprise, ${essais} essais (${fautes.slice(0, 2).join(' ; ')})`, !fautes.length);
    egal(`processeur labyrinthe (${rapide ? 'rapide' : 'portes'}) : aucun instant instable`, ordi.instables, 0);
  }
  // le processeur d'avant ne bouge pas la souris (codes libres) : les programmes de souris ne font rien de plus
  vrai('processeur d\'avant : AVANCER est un code libre (aucun signal)', Object.values(E.signauxDe(8, 0, 0, 1)).every((v) => !v));

  // bonk : la souris se cogne, le programme continue
  {
    const ordi = O.creerOrdinateur(bib['PROCESSEUR-SOURIS'].schema, bib);
    ordi.charger(A.assembler([L.gauche(), L.avancer(), L.avancer(), L.fromage(), L.afficher(), L.stop()]).octets, L5.FIXES.couloir());
    ordi.executer();
    egal('bonk : deux fois contre le mur du nord, la souris reste en A3 et le programme va jusqu\'au bout', [S5.nomCase(ordi.souris.c), ordi.souris.bosses, ordi.affiches, ordi.arrete], ['A3', 2, [1], true]);
  }

  // les blocs de la souris → octets
  {
    const r = A.assembler([L.avancer(), L.gauche(), L.droite(), L.regarder('devant'), L.regarder('droite'), L.regarder('gauche'), L.fromage(), L.stop()]);
    egal('blocs souris : chaque bloc donne son octet', r.octets.slice(0, 8), [0x80, 0x90, 0xa0, 0xb0, 0xb1, 0xb2, 0xb3, 0x00]);
    egal('blocs souris : les noms en langage d\'assemblage', r.cases.slice(0, 7).map((c) => c.nom), ['AVANCER', 'TOURNER À GAUCHE', 'TOURNER À DROITE', 'REGARDER 0 (devant)', 'REGARDER 1 (à droite)', 'REGARDER 2 (à gauche)', 'REGARDER 3 (le fromage)']);
    for (const [id, l] of Object.entries(SOLUTIONS_SOURIS)) egal(`blocs souris (${id}) : JSON Blockly → lignes → mêmes lignes`, A.lignesDe(A.versBlocs(l)).lignes.map(({ id: _x, ...x }) => x), l);
  }

  // les défis
  const octetsDe = (lignes) => A.assembler(A.lignesDe(A.versBlocs(lignes)).lignes);
  const procs = [['boîtes rapides', O.creerOrdinateur(bib['PROCESSEUR-SOURIS'].schema, bib, { rapide: true })], ['porte par porte', O.creerOrdinateur(bib['PROCESSEUR-SOURIS'].schema, bib, { rapide: false })]];
  for (const [id, lignes] of Object.entries(SOLUTIONS_SOURIS)) {
    vrai(`défi souris ${id} : il existe`, !!E.DEFIS_SOURIS[id]);
    const r = octetsDe(lignes);
    vrai(`défi souris ${id} : la solution s'assemble (${r.instructions + r.donnees} cases)`, r.ok);
    const j = E.jugerSouris(id, r.octets);
    vrai(`défi souris ${id} : la solution passe le juge (${j.phrase})`, j.ok);
    for (const [nom, ordi] of procs) {
      const fautes = [];
      for (const plan of E.DEFIS_SOURIS[id].plans()) {
        const ref = E.promenade(r.octets, plan);
        ordi.charger(r.octets, plan);
        while (!ordi.arrete && ordi.tics < ref.o.tics + 9) ordi.tic();
        const a = [ordi.affiches, ordi.arrete, ordi.tics, S5.resume(ordi.souris)], b = [ref.o.affiches, true, ref.o.tics, S5.resume(ref.souris)];
        if (JSON.stringify(a) !== JSON.stringify(b)) fautes.push(`${plan.nom} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`);
      }
      vrai(`défi souris ${id} sur le processeur labyrinthe ${nom} : chaque labyrinthe du juge, comme la référence (${fautes.slice(0, 1).join('')})`, !fautes.length);
    }
  }
  egal('défi souris : la main droite tient en 12 cases, compter en 15', ['main-droite', 'compter'].map((id) => { const r = octetsDe(SOLUTIONS_SOURIS[id]); return r.instructions + r.donnees; }), [12, 15]);
  // la main droite sur beaucoup de labyrinthes parfaits, avec un budget de pas
  {
    const W = octetsDe(SOLUTIONS_SOURIS['main-droite']).octets;
    let pire = 0, ok = 0;
    const t = L5.tirage(500, 101);
    for (const plan of t) {
      const r = E.promenade(W, plan, 2000);
      if (r.fin === 'stop' && r.souris.c === plan.sortie && r.souris.pas <= 48) ok++;
      pire = Math.max(pire, r.instructions);
    }
    egal(`main droite : sort des 500 labyrinthes parfaits en au plus 48 pas (2 × 24 couloirs), pire cas ${pire} instructions`, ok, 500);
    vrai('main droite : même en partant au milieu, regard au nord', t.slice(0, 100).every((p) => { const q = { ...p, depart: 12, regard: 0 }; const r = E.promenade(W, q, 2000); return r.fin === 'stop' && r.souris.c === q.sortie; }));
  }
  // ce qui ne tient pas dans 16 cases (la leçon de mémoire)
  {
    const trop = [...SOLUTIONS_SOURIS['main-droite'].filter((l) => !(l.type === 'p_stop')).slice(0, -1), L.charger(14), L.ajouter(15), L.ranger(14), L.aller('boucle'), L.etiquette('fin'), L.charger(14), L.afficher(), L.stop(), L.donnee(0, 14), L.donnee(1, 15)];
    const r = A.assembler(trop);
    vrai(`mémoire : la main droite + compter ses pas ne tient pas dans 16 cases (${r.instructions} instructions + ${r.donnees} données)`, !r.ok && r.instructions + 2 > 16);
  }
  // le juge refuse des programmes faux (et ne donne pas la solution)
  const faux = (id, lignes, nom) => { const j = E.jugerSouris(id, A.assembler(lignes).octets); vrai(`défi souris ${id} : refuse ${nom} (${j.phrase})`, !j.ok); return j; };
  const sansLigne = (id, test) => SOLUTIONS_SOURIS[id].filter((l) => !test(l));
  const js = [
    faux('couloir', [L.avancer(), L.avancer(), L.avancer(), L.avancer(), L.stop()], 'quatre pas écrits à la main'),
    faux('couloir', sansLigne('couloir', (l) => l.type === 'p_si_zero'), 'une boucle sans sortie'),
    faux('virage', SOLUTIONS_SOURIS.couloir, 'le programme du couloir (il se cogne au virage)'),
    faux('main-droite', SOLUTIONS_SOURIS.virage, 'le programme du virage'),
    faux('main-droite', [L.etiquette('boucle'), L.fromage(), L.siZero('fin'), L.regarder('droite'), L.siZero('droite'), L.regarder('devant'), L.siZero('avance'), L.gauche(), L.etiquette('avance'), L.avancer(), L.aller('boucle'), L.etiquette('droite'), L.droite(), L.avancer(), L.aller('boucle'), L.etiquette('fin'), L.stop()], 'avancer juste après avoir tourné à gauche'),
    faux('main-droite', sansLigne('main-droite', (l) => l.type === 'p_fromage'), 'oublier de regarder le fromage'),
    faux('compter', SOLUTIONS_SOURIS.virage, 'arriver sans rien afficher'),
    faux('compter', sansLigne('compter', (l) => l.type === 'p_ranger'), 'un compteur jamais rangé'),
  ];
  vrai('défis souris : les phrases du juge ne donnent pas de programme', !js.some((j) => /REGARDER|AVANCER|aller à|tourne à droite/.test(j.phrase)));
  vrai('défis souris : chaque défi a des indices', Object.values(E.DEFIS_SOURIS).every((d) => d.indices.length >= 3));

  // les niveaux : le juge refuse les montages faux
  const refus = (id, sch, motif) => { const r = verifierNiveau(niveau(id), sch, bib); vrai(`juge (${id}) : ${motif} est refusé (${r.phrase})`, !r.ok); return r; };
  const sans = (id, garder) => { const s = SOLUTIONS[id](); s.fils = s.fils.filter(garder); return s; };
  refus('decodeur-souris', sans('decodeur-souris', (f) => f.de[0] !== 'n4'), 'un décodeur qui ne regarde pas le fil 4 (codes 12 à 15)');
  refus('uc-souris', sans('uc-souris', (f) => !(f.vers[0] === 'o1' && f.vers[1] === 'B')), 'une UC où ACC n\'écoute pas REGARDER');
  refus('uc-souris', sans('uc-souris', (f) => f.vers[0] !== 'a2' || f.vers[1] !== 'A'), 'une UC où la souris avance à chaque temps');
  refus('processeur-souris', sans('processeur-souris', (f) => f.vers[0] !== 'lab' || f.vers[1] !== 'Q'), 'un processeur qui pose toujours la question 0');
  refus('processeur-souris', sans('processeur-souris', (f) => !(f.de[0] === 'lab')), 'un processeur où la réponse du labyrinthe n\'arrive pas au bus');
  refus('processeur-souris', (() => { const s = SOLUTIONS['processeur-souris'](); s.pieces = s.pieces.filter((p) => p.id !== 'lab'); s.fils = s.fils.filter((f) => f.de[0] !== 'lab' && f.vers[0] !== 'lab'); return s; })(), 'un processeur sans périphérique');
  refus('processeur-souris', SOLUTIONS.processeur(), 'le processeur d\'avant (UC sans souris)');
  // la bibliothèque : le périphérique arrive avec l'étage, et seulement dans ses niveaux
  {
    const e = B.etatVide();
    vrai('bibliothèque : pas de LABYRINTHE tant que l\'étage souris est fermé', !B.avecPeripheriques(e).boites.LABYRINTHE);
    B.toutDebloquerDans(e);
    vrai('bibliothèque : le mode libre apporte le LABYRINTHE (scellé) et PROCESSEUR-SOURIS', e.boites.LABYRINTHE && e.boites.LABYRINTHE.scellee && e.boites['PROCESSEUR-SOURIS']);
    const { reserveDe } = await imp('rayons/robots/logique/jeu.js').catch(() => ({}));
    if (reserveDe) vrai('réserve : le LABYRINTHE seulement à l\'étage souris', reserveDe(e, niveau('processeur-souris')).includes('boite:LABYRINTHE') && !reserveDe(e, niveau('processeur')).includes('boite:LABYRINTHE'));
  }
}

// ---------- 12. Le processeur labyrinthe v2 (étape B) ----------
{
  const I2 = await imp('rayons/robots/logique/instructions2.js');
  const E2 = await imp('rayons/robots/logique/emulateur2.js');
  const P2 = await imp('rayons/robots/logique/peripheriques2.js');
  const O2 = await imp('rayons/robots/logique/ordinateur2.js');
  const S5 = await imp('rayons/robots/logique/souris.js');
  const L5 = await imp('rayons/robots/logique/labyrinthe5.js');
  const { hasard } = await imp('rayons/robots/logique/niveaux.js');
  const bib = { LABYRINTHE: boiteLabyrinthe(), 'DÉ': boiteDe2(), 'LABYRINTHE-2': boiteLabyrinthe2() };
  for (const nv of NIVEAUX) if (!nv.transistors && nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, SOLUTIONS[nv.id]());

  // le format
  egal('v2 : 26 instructions, codes 0 à 25 dans l\'ordre', I2.INSTRUCTIONS2.map((x, k) => x.code === k).every(Boolean) && I2.NB_INSTRUCTIONS2, 26);
  egal('v2 : les 8 instructions d\'avant gardent leur code', I2.INSTRUCTIONS2.slice(0, 8).map((x) => x.nom), I.INSTRUCTIONS.map((x) => x.nom));
  egal('v2 : noms courts', [I2.nom2(1, 14), I2.nom2(12, 200), I2.nom2(8, 3), I2.nom2(16, 3), I2.nom2(23), I2.nom2(99)], ['CHARGER 14', 'CHARGER 200 +X', 'CHARGER LE NOMBRE 3', 'HASARD 3', 'CASSER', '(code libre 99)']);
  egal('v2 : une instruction = deux octets', I2.assembler2([['CHARGER', 200], ['AFFICHER'], ['STOP']]).slice(0, 6), [1, 200, 7, 0, 0, 0]);
  vrai('v2 : le processeur d\'avant ne change pas (16 cases, un octet)', I.INSTRUCTIONS.length === 8 && I.decoder(0x80).instr === null);

  // le dé
  { const a = P2.creerDe(5), b = P2.creerDe(5), t = [], u = [];
    for (let k = 0; k < 50; k++) { t.push(P2.valeurDe(a, 5)); P2.tirer(a); u.push(P2.valeurDe(b, 5)); P2.tirer(b); }
    egal('dé : même graine, mêmes tirages', t, u);
    vrai('dé : de 0 à n', t.every((x) => x >= 0 && x <= 5));
    const c = new Array(4).fill(0); const d = P2.creerDe(9); for (let k = 0; k < 40000; k++) { c[P2.valeurDe(d, 3)]++; P2.tirer(d); }
    vrai(`dé : à peu près équitable (${c.join(', ')})`, c.every((x) => Math.abs(x - 10000) < 400));
    vrai('dé : une autre graine, d\'autres tirages', JSON.stringify(t) !== JSON.stringify((() => { const e = P2.creerDe(6); return Array.from({ length: 50 }, () => { const v = P2.valeurDe(e, 5); P2.tirer(e); return v; }); })()));
  }
  // le labyrinthe-2
  { const l = P2.creerLab2();
    egal('labyrinthe-2 : voisins de A1 (nord, est, sud, ouest)', [0, 1, 2, 3].map((d) => P2.reponse2(l, 0, d, 0)), [255, 1, 5, 255]);
    egal('labyrinthe-2 : voisins de C3', [0, 1, 2, 3].map((d) => P2.reponse2(l, 12, d, 0)), [7, 13, 17, 11]);
    egal('labyrinthe-2 : tout fermé au départ (le bord compte comme un mur)', [0, 1, 2, 3].map((d) => P2.reponse2(l, 12, d, 1)), [1, 1, 1, 1]);
    P2.agir2(l, { c: 12, a: 1, CA: 1 }); P2.agir2(l, { c: 0, a: 0, CA: 1 }); P2.agir2(l, { c: 4, a: 1, CA: 1 });
    egal('labyrinthe-2 : casser C3 → est ouvre les deux côtés ; au bord, rien', [P2.reponse2(l, 12, 1, 1), P2.reponse2(l, 13, 3, 1), l.casses, P2.murs2(l)], [0, 0, 1, [[12, 13]]]);
    P2.agir2(l, { c: 7, a: 99, MQ: 1 });
    egal('labyrinthe-2 : une marque par case', [P2.reponse2(l, 7, 0, 2), P2.reponse2(l, 8, 0, 2), P2.reponse2(l, 30, 0, 2), P2.reponse2(l, 30, 0, 0)], [99, 0, 0, 255]);
    const p = L5.FIXES.couloir(); const l2 = P2.creerLab2(p); P2.agir2(l2, { c: 0, a: 2, CA: 1 });
    vrai('labyrinthe-2 : casser ne touche pas le plan d\'origine', p.ouverts[0] === 0 && l2.plan.ouverts[0] === 4);
  }
  // les programmes de référence
  const aff = (id) => { const p = E2.programme2(id); return E2.executer2(p.octets, 3000, E2.optionsDe2(p)).affiches; };
  egal('v2 référence : les 8 d\'avant sur 256 cases', aff('v2-base'), [42, 3, 2, 1]);
  egal('v2 référence : nombres et retenue', aff('v2-nombres'), [44, 252, 252]);
  egal('v2 référence : le registre X (somme d\'une liste, case 220 + X)', aff('v2-x'), [150, 9, 3]);
  egal('v2 référence : la pile et les sous-programmes', aff('v2-pile'), [3, 2, 1, 7, 7]);
  egal('v2 référence : le labyrinthe', aff('v2-labyrinthe'), [7, 0, 1, 255, 0, 0, 42]);
  egal('v2 référence : code libre et grand saut', aff('v2-libres'), [9]);
  vrai('v2 référence : chaque instruction prend 3 tics', E2.executer2(E2.programme2('v2-base').octets).tics % 3 === 0);
  { const o = E2.executer2(E2.programme2('v2-pile').octets);
    vrai('v2 référence : la pile est rangée tout en haut (cases 253 à 255 ; l\'adresse de retour 28 dans la case 255) et revient vide', o.sp === 0 && o.mem[255] === 28 && o.mem[254] === 2 && o.mem[253] === 3); }
  { // les signaux : T0 et T1 cherchent (pour tous les codes), un code libre ne fait rien pendant T2
    let ok = true;
    for (let c = 0; c < 256; c++) for (const z of [0, 1]) for (const r of [0, 1]) {
      const t0 = E2.signauxDe2(c, z, r, 1, 0, 0), t1 = E2.signauxDe2(c, z, r, 0, 1, 0);
      const vrais = (s) => Object.entries(s).filter(([k, v]) => v && k !== 'P' && k !== 'OP' && k !== 'LQ').map(([k]) => k).sort().join();
      if (vrais(t0) !== 'AF,AV,EI,PR' || vrais(t1) !== 'AF,AV,EV,PR') ok = false;
      if (c >= 26 && vrais(E2.signauxDe2(c, z, r, 0, 0, 1))) ok = false;
    }
    vrai('signaux v2 : T0 = chercher le code, T1 = chercher le 2e octet ; codes 26 à 255 : rien en T2', ok);
    vrai('signaux v2 : SAUTER SI RETENUE ne saute que si Rs', E2.signauxDe2(11, 0, 1, 0, 0, 1).SA === 1 && E2.signauxDe2(11, 1, 0, 0, 0, 1).SA === 0);
  }

  // les niveaux combinatoires : TOUTES les lignes (ou beaucoup) avec l'évaluateur de la boîte de référence
  const toutes = (id, cas, f) => {
    const ev = M.evaluateur(bib[niveau(id).donne.boite], bib);
    let faux = null;
    for (const e of cas) { const a = f(e), o = ev(e); if (Object.entries(a).some(([k, v]) => o[k] !== v)) { faux = { e, a, o }; break; } }
    vrai(`${id} : ${cas.length} lignes justes${faux ? ` (faux : ${JSON.stringify(faux)})` : ''}`, !faux);
  };
  toutes('decodeur2', Array.from({ length: 256 }, (_, k) => ({ CODE: k })), E2.decodeur2Attendu);
  { const cas = []; for (let c = 0; c < 256; c++) for (let b = 0; b < 32; b++) cas.push({ CODE: c, Z: b & 1, Rs: (b >> 1) & 1, T0: (b >> 2) & 1, T1: (b >> 3) & 1, T2: (b >> 4) & 1 });
    toutes('uc2', cas, E2.ucAttendu2); }
  { const h = hasard(77); const cas = []; for (let k = 0; k < 20000; k++) cas.push({ CP: Math.floor(h() * 256), RA: Math.floor(h() * 256), X: Math.floor(h() * 256), HAUT: Math.floor(h() * 256), LIBRE: Math.floor(h() * 256), AF: +(h() < 0.3), AX: +(h() < 0.5), AP: +(h() < 0.4), AH: +(h() < 0.5) });
    toutes('adresse', cas, E2.adresseAttendue); }
  { const h = hasard(78); const cas = []; for (let k = 0; k < 20000; k++) { const e = {}; for (const x of E2.PLACES8) { e[x] = Math.floor(h() * 256); e[`P${x}`] = +(h() < 0.2); } cas.push(e); }
    toutes('grand-bus', cas, E2.bus8Attendu); }

  // le PROCESSEUR-2 monté de boîtes contre la référence, tic par tic
  const etatRef = (r) => [r.cp, r.ri, r.ra, r.x, r.acc, r.rs, r.sp, r.phase, r.ecran, r.mem.join(), r.affiches.join(), r.lab.plan.ouverts.join(), Array.from(r.lab.marques).join(), r.de.x].join('|');
  const etatMontage = (o) => { const e = o.etat(); return [e.cp, e.ri, e.ra, e.x, e.acc, e.rs, e.sp, e.phase, e.ecran, e.mem.join(), o.affiches.join(), o.lab.plan.ouverts.join(), Array.from(o.lab.marques).join(), o.de.x].join('|'); };
  function comparer2(ordi, octets, tics, opt) {
    ordi.charger(octets, opt);
    const e0 = ordi.etat();
    const r = E2.creerReference2(octets, opt);
    Object.assign(r, { ri: e0.ri, ra: e0.ra, x: e0.x, acc: e0.acc, rs: e0.rs, ecran: e0.ecran }); // ce que R ne remet pas à zéro
    if (etatMontage(ordi) !== etatRef(r)) return `au départ : ${etatMontage(ordi).slice(0, 60)} / ${etatRef(r).slice(0, 60)}`;
    for (let k = 0; k < tics; k++) {
      ordi.tic(); E2.tic2(r);
      const a = etatMontage(ordi), b = etatRef(r);
      if (a !== b) { const i = a.split('|').findIndex((x, j) => x !== b.split('|')[j]); return `après ${k + 1} tic(s), champ ${['cp', 'ri', 'ra', 'x', 'acc', 'rs', 'sp', 'phase', 'écran', 'mem', 'affichés', 'murs', 'marques', 'dé'][i]} : ${a.split('|')[i].slice(0, 40)} au lieu de ${b.split('|')[i].slice(0, 40)}`; }
    }
    return null;
  }
  for (const [rapide, parCode, nProg] of [[true, 3, 150], [false, 1, 12]]) {
    const ordi = O2.creerOrdinateur2(bib['PROCESSEUR-2'].schema, bib, { rapide });
    const h = hasard(rapide ? 51 : 53);
    const fautes = [];
    let essais = 0;
    // chacun des 256 codes, avec X, ACC et la retenue au hasard, un 2e octet au hasard, une mémoire au hasard, un labyrinthe
    for (let c = 0; c < 256; c++) for (let k = 0; k < parCode; k++) {
      const m = Array.from({ length: 256 }, () => Math.floor(h() * 256));
      const xv = h() < 0.7 ? Math.floor(h() * 25) : Math.floor(h() * 256), p = Math.floor(h() * 256), q = Math.floor(h() * 256);
      const av = c >= 21 && c <= 24 && h() < 0.7 ? Math.floor(h() * 4) : null;
      const debut = [8, xv, 14, 0, 8, p, 9, q, ...(av === null ? [] : [8, av]), c, c === 16 ? Math.floor(h() * 8) : Math.floor(h() * 256)];
      debut.forEach((v, i) => { m[i] = v; });
      const opt = { plan: E2.planEssai2(Math.floor(h() * 1000) + 1), graine: Math.floor(h() * 1000) + 1 };
      const f = comparer2(ordi, m, 3 * (debut.length / 2) + 9, opt); essais++;
      if (f) fautes.push(`code ${c} (${I2.nom2(c)}) : ${f}`);
    }
    for (let k = 0; k < nProg; k++) {
      const m = E2.programmeAuHasard2(1000 + k + (rapide ? 0 : 500));
      const f = comparer2(ordi, m, rapide ? 240 : 120, { plan: E2.planEssai2(k + 1), graine: k + 1 }); essais++;
      if (f) fautes.push(`programme au hasard ${k} : ${f}`);
    }
    vrai(`processeur v2 (${rapide ? 'boîtes rapides' : 'porte par porte'}) : tic par tic comme la référence, ${essais} essais (${fautes.slice(0, 2).join(' ; ')})`, !fautes.length);
    egal(`processeur v2 (${rapide ? 'rapide' : 'portes'}) : aucun instant instable`, ordi.instables, 0);
  }
  { // l'API
    const ordi = O2.creerOrdinateur2(bib['PROCESSEUR-2'].schema, bib);
    egal('v2 API : les rôles sont reconnus (les 4 registres par leur signal)', Object.keys(ordi.roles).sort(), ['acu', 'adr', 'bus', 'cp', 'de', 'ecran', 'lab', 'pile', 'ra', 'ram', 'ri', 'seq', 'uc', 'x']);
    ordi.charger(E2.programme2('v2-pile').octets).executer();
    egal('v2 API : la pile sur le processeur de boîtes', [ordi.affiches, ordi.arrete], [[3, 2, 1, 7, 7], true]);
    ordi.charger(E2.programme2('v2-x').octets); ordi.tic(); ordi.tic();
    const e = ordi.etat();
    vrai('v2 API : après deux tics, RI = 8 (CHARGER LE NOMBRE), RA = 0, CP = 2, on est au temps « exécuter »', e.ri === 8 && e.ra === 0 && e.cp === 2 && e.phase === 2);
  }

  // le juge refuse les montages faux (sans donner le montage)
  const refus = (id, sch, motif) => { const r = verifierNiveau(niveau(id), sch, bib); vrai(`juge v2 (${id}) : ${motif} est refusé (${r.phrase.slice(0, 120)})`, !r.ok); return r; };
  const sans = (id, garder) => { const s = SOLUTIONS[id](); s.fils = s.fils.filter(garder); return s; };
  const rs = [
    refus('cp8', sans('cp8', (f) => f.de[0] !== 'un'), 'un CP-8 qui n\'avance pas'),
    refus('acu2', sans('acu2', (f) => f.de[0] !== 'np'), 'une retenue prise même quand ACC prend N tel quel'),
    refus('pile', sans('pile', (f) => !(f.de[0] === 'e-M' && f.vers[0] === 'm1')), 'une pile qui descend toujours'),
    refus('adresse', sans('adresse', (f) => f.de[0] !== 'e-AX'), 'une adresse qui n\'ajoute jamais X'),
    refus('grand-bus', sans('grand-bus', (f) => !(f.de[0] === 'g' && f.de[1] === 'CONFLIT')), 'un grand bus qui ne voit pas les conflits entre deux petits bus'),
    refus('decodeur2', sans('decodeur2', (f) => f.de[0] !== 'nz'), 'un décodeur qui oublie les fils 64 et 128'),
    refus('uc2', sans('uc2', (f) => f.de[0] !== 'e-Rs'), 'une UC-2 où SAUTER SI RETENUE ne regarde pas la retenue'),
    refus('processeur2', sans('processeur2', (f) => !(f.de[0] === 'uc' && f.de[1] === 'SB')), 'un processeur dont RETOUR saute au mauvais endroit'),
    refus('processeur2', sans('processeur2', (f) => !(f.de[0] === 'x' && f.vers[0] === 'adr')), 'un processeur sans adressage indexé'),
    refus('processeur2', sans('processeur2', (f) => !(f.de[0] === 'uc' && f.de[1] === 'LC')), 'un processeur qui ne casse jamais de mur'),
    refus('processeur2', sans('processeur2', (f) => !(f.de[0] === 'uc' && f.de[1] === 'DT')), 'un processeur dont le dé ne roule jamais'),
    refus('processeur2', SOLUTIONS.processeur(), 'le processeur d\'avant'),
  ];
  vrai('juge v2 : ses phrases ne donnent pas le montage', !rs.some((r) => /AIGUILLEUR|REGISTRE|BASCULE|porte (ET|OU|NON)|ROBINET/.test(r.phrase)));
  { // la bibliothèque : le DÉ et le LABYRINTHE-2 arrivent avec l'étage v2, et seulement là dans la réserve
    const e = B.etatVide();
    vrai('bibliothèque v2 : pas de DÉ tant que l\'étage v2 est fermé', !B.avecPeripheriques(e).boites['DÉ']);
    B.toutDebloquerDans(e);
    vrai('bibliothèque v2 : le mode libre apporte le DÉ, le LABYRINTHE-2 (scellés) et PROCESSEUR-2', e.boites['DÉ'].scellee && e.boites['LABYRINTHE-2'].scellee && e.boites['PROCESSEUR-2']);
    const { reserveDe } = await imp('rayons/robots/logique/jeu.js').catch(() => ({}));
    if (reserveDe) vrai('réserve v2 : le DÉ seulement à l\'étage v2, le LABYRINTHE (souris) pas à l\'étage v2', reserveDe(e, niveau('processeur2')).includes('boite:DÉ') && !reserveDe(e, niveau('processeur-souris')).includes('boite:DÉ') && !reserveDe(e, niveau('processeur2')).includes('boite:LABYRINTHE'));
  }
  // la vitesse
  for (const [rapide, mini] of [[true, 800], [false, 20]]) {
    const ordi = O2.creerOrdinateur2(bib['PROCESSEUR-2'].schema, bib, { rapide });
    const p = E2.programme2('v2-x').octets;
    let n = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < 800) { ordi.charger(p).executer(); n += ordi.instructions; }
    const parS = Math.round(n / ((performance.now() - t0) / 1000));
    console.log(`vitesse : le processeur v2 (${rapide ? 'boîtes rapides' : 'porte par porte, sauf la RAM'}, ${ordi.sim.net.portes.length} portes à calculer) : ${parS} instructions par seconde (${parS * 3} tics)`);
    vrai(`vitesse : processeur v2 (${rapide ? 'rapide' : 'portes'}) au moins ${mini} instructions par seconde (${parS})`, parS >= mini);
  }
  { const t0 = performance.now(); let n = 0; while (performance.now() - t0 < 300) { n += E2.executer2(E2.programme2('v2-x').octets).instructions; }
    console.log(`vitesse : l'ordinateur de référence v2 (JavaScript) : ${Math.round(n / ((performance.now() - t0) / 1000))} instructions par seconde`); }
}

// ---------- 13. Fabriquer des labyrinthes sur le processeur v2 (étape C) ----------
{
  const C = await imp('rayons/robots/logique/compilateur.js');
  const D = await imp('rayons/robots/logique/defis-generateur.js');
  const E2 = await imp('rayons/robots/logique/emulateur2.js');
  const O2 = await imp('rayons/robots/logique/ordinateur2.js');
  const G = await imp('rayons/robots/logique/blocs-generateur.js');
  const L5 = await imp('rayons/robots/logique/labyrinthe5.js');
  const { programme, X } = await imp('rayons/labyrinthes/blocs/ecrire.js');
  const { SOLUTIONS_GEN, FAUX_GEN } = await import(pathToFileURL(path.join(RACINE, 'tests/robots-programmes-generateur.mjs')));
  // le compilateur
  { const r = C.compiler2(programme([X.pourChaque('toutes', [X.marquer(), X.casser('est')])]));
    const pc = r.parBloc.b2 || [];
    egal('compilateur : « pour chaque case » devient 10 instructions (compteur, X ← K, K + 1, K = 25 ?, sauts)', pc.length, 10);
    egal('compilateur : « casser le mur de l\'est » = CHARGER LE NOMBRE 1, CASSER', (r.parBloc.b4 || []).map((a) => r.lignes.find((l) => l.adresse === a).nom), ['CHARGER LE NOMBRE 1', 'CASSER']);
    vrai('compilateur : « marquer » appelle un sous-programme écrit une fois (APPELER … RETOUR)', r.routines.includes('marquer') && r.lignes.some((l) => l.nom.startsWith('APPELER')) && r.lignes.some((l) => l.routine === 'marquer' && l.nom === 'RETOUR'));
    vrai('compilateur : le programme commence par X ← 0 et finit par STOP avant les sous-programmes', r.lignes[0].nom === 'CHARGER LE NOMBRE 0' && r.lignes[1].nom === 'ACC → X' && r.lignes.find((l) => !l.bloc && l.routine).adresse > r.lignes.find((l) => l.nom === 'STOP').adresse);
    vrai('compilateur : les cases de travail juste après le programme', r.variables[0].adresse === r.taille && r.octets.slice(0, r.taille).some(Boolean));
    const o = E2.executer2(r.octets);
    egal('compilateur : les couloirs donnent 20 passages et 25 cases marquées', [murs2(o.lab).length, Array.from(o.lab.marques).filter(Boolean).length, L5.estParfait(o.lab.plan)], [20, 25, false]);
    const g = C.compiler2(G.versGen(programme([X.pourChaque('toutes', [X.marquer(), X.casser('est')])])));
    egal('compilateur : les blocs « g_ » donnent les mêmes octets que ceux de l\'atelier des labyrinthes', g.octets, r.octets);
    const e1 = C.compiler2(programme([X.casserFamilles()])), e2 = C.compiler2(programme([X.pourChaqueEnsemble('toutes', [X.marquer()])])), e3 = C.compiler2({ blocks: { blocks: [] } }), e4 = C.compiler2(programme([X.sortir()]));
    vrai(`compilateur : erreurs gentilles (${[e1, e2, e3, e4].map((x) => x.erreurs[0] && x.erreurs[0].phrase.slice(0, 50)).join(' | ')})`, [e1, e2, e3, e4].every((x) => !x.ok && x.erreurs.length));
    const long = C.compiler2(programme(Array.from({ length: 60 }, () => X.aller('voisin'))));
    vrai('compilateur : un programme trop long pour 256 cases est refusé', !long.ok && /trop long/.test(long.erreurs[0].phrase));
  }
  // chaque défi : la solution de référence, sur 200 graines
  const bibG = { LABYRINTHE: boiteLabyrinthe(), 'DÉ': boiteDe2(), 'LABYRINTHE-2': boiteLabyrinthe2() };
  for (const nv of NIVEAUX) if (!nv.transistors && nv.donne.boite) bibG[nv.donne.boite] = boiteDe(nv, SOLUTIONS[nv.id]());
  const ordi = O2.creerOrdinateur2(bibG['PROCESSEUR-2'].schema, bibG);
  for (const [id, f] of Object.entries(SOLUTIONS_GEN)) {
    const r = C.compiler2(f());
    vrai(`défi ${id} : la solution se compile (${r.instructions} instructions, ${r.finDonnees} cases + pile ${r.pile} ≤ 256 ; ${r.erreurs.map((e) => e.phrase).join(' ')})`, r.ok);
    const j = D.jugerGeneration(id, r.octets, { essais: 200 });
    vrai(`défi ${id} : 200 graines → ${j.phrase}`, j.ok);
    const jg = C.compiler2(G.versGen(f()));
    egal(`défi ${id} : mêmes octets avec les blocs « g_ » de l'atelier`, jg.octets, r.octets);
    // sur le processeur monté de boîtes : 3 graines, comme la référence (affichages, labyrinthe, nombre d'instructions)
    let pareil = true;
    for (const g of [1, 2, 3]) {
      const plan = D.DEFIS_GEN[id].sorte === 'chercher' ? D.planChercher(g) : null;
      const ref = E2.executer2(r.octets, D.MAX_INSTRUCTIONS, { plan, graine: g });
      ordi.charger(r.octets, { plan, graine: g }).executer(D.MAX_INSTRUCTIONS);
      if (ordi.affiches.join() !== ref.affiches.join() || ordi.lab.plan.ouverts.join() !== ref.lab.plan.ouverts.join() || ordi.instructions !== ref.instructions || !ordi.arrete) pareil = false;
    }
    vrai(`défi ${id} : sur le PROCESSEUR-2 monté de boîtes, exactement comme la référence (3 graines)`, pareil);
  }
  for (const [id, liste] of Object.entries(FAUX_GEN)) for (const [nom, f] of liste) {
    const r = C.compiler2(f());
    const j = r.ok ? D.jugerGeneration(id, r.octets, { essais: 40 }) : { ok: false, phrase: 'ne se compile pas' };
    vrai(`défi ${id} : refuse un programme ${nom} (${j.phrase.slice(0, 110)})`, !j.ok);
  }
  vrai('défis : chacun a 3 indices et un lien vers son livre du rayon Labyrinthes', Object.values(D.DEFIS_GEN).every((d) => d.indices.length >= 3 && d.lien));
  // le compteur d'instructions : l'arbre binaire travaille le moins, la promenade au hasard varie le plus
  const m = Object.fromEntries(['arbre-binaire', 'sidewinder', 'backtracker', 'aldous-broder'].map((id) => [id, D.mesurer(C.compiler2(SOLUTIONS_GEN[id]()).octets, 'fabriquer', 30)]));
  console.log(`compteur d'instructions (30 graines) : ${Object.entries(m).map(([k, v]) => `${k} ${v.moyenne} (${v.min} à ${v.max})`).join(' ; ')}`);
  vrai('compteur : l\'arbre binaire < le serpentin < le fil d\'Ariane < la promenade au hasard', m['arbre-binaire'].moyenne < m.sidewinder.moyenne && m.sidewinder.moyenne < m.backtracker.moyenne && m.backtracker.moyenne < m['aldous-broder'].moyenne);
  vrai('compteur : la promenade au hasard varie le plus', m['aldous-broder'].max - m['aldous-broder'].min > m.backtracker.max - m.backtracker.min);
  vrai('blocs : mêmes couleurs que l\'atelier des labyrinthes', G.BLOCS_GEN.find((b) => b.type === 'g_casser').colour === G.COULEURS.murs && G.BLOCS_GEN.find((b) => b.type === 'g_pour_chaque').colour === G.COULEURS.controle);
}

// ---------- 14. Hypothèse d'abord (19/12) : la prédiction avant le juge ----------
// Les compteurs de la prédiction (combien de lignes, d'instants, d'essais, de labyrinthes passent) doivent dire la
// même chose que le juge : tout passe ⇔ le juge dit oui ; un montage ou un programme faux ⇒ moins que le total.
{
  const J = await imp('rayons/robots/logique/jeu.js');
  const E = await imp('rayons/robots/logique/emulateur.js');
  const A = await imp('rayons/robots/logique/assembleur.js');
  const D = await imp('rayons/robots/logique/defis-generateur.js');
  const C = await imp('rayons/robots/logique/compilateur.js');
  const { SOLUTIONS_BLOCS, SOLUTIONS_SOURIS } = await imp('tests/robots-programmes-blocs.mjs');
  const { SOLUTIONS_GEN } = await imp('tests/robots-programmes-generateur.mjs');
  // les niveaux de tables et de chronogrammes : le montage de référence fait le compte plein ; un plan vide, moins
  const bib = {};
  for (const nv of NIVEAUX) {
    if (nv.bientot || !SOLUTIONS[nv.id]) continue;
    const sch = SOLUTIONS[nv.id]();
    if (nv.verif.table || nv.verif.suite) {
      const m = J.mesureJuge(nv);
      const c = J.compterJuge(nv, verifierNiveau(nv, sch, bib));
      egal(`prédiction (${nv.id}) : le montage de référence passe ${m.total} ${m.unite} sur ${m.total}`, c.justes, m.total);
      const vide = J.compterJuge(nv, verifierNiveau(nv, { pieces: [], fils: [] }, bib));
      vrai(`prédiction (${nv.id}) : un plan vide passe moins de ${m.total} ${m.unite} (${vide.justes})`, vide.justes < m.total);
    } else {
      const m = J.mesureJuge(nv);
      vrai(`prédiction (${nv.id}) : un processeur se prédit en tout / pas tout`, m.ouiNon === true);
    }
    if (nv.donne && nv.donne.boite) bib[nv.donne.boite] = boiteDe(nv, sch);
  }
  // les défis de programmes : la référence passe tout ; un programme vide ou faux, moins (et le compte ≠ le premier raté)
  for (const [id, l] of Object.entries(SOLUTIONS_BLOCS)) {
    const o = A.assembler(l).octets;
    const c = E.compterProgramme(id, o);
    egal(`prédiction (défi ${id}) : la solution passe tous les essais`, c.justes, c.total);
    vrai(`prédiction (défi ${id}) : un programme vide en passe moins`, E.compterProgramme(id, new Array(16).fill(0)).justes < c.total);
  }
  for (const [id, l] of Object.entries(SOLUTIONS_SOURIS)) {
    const c = E.compterSouris(id, A.assembler(l).octets);
    egal(`prédiction (souris ${id}) : la solution passe tous les labyrinthes`, c.justes, c.total);
  }
  // le couloir pour le virage : il passe les labyrinthes « tout droit », pas les autres (un compte entre les deux)
  const cv = E.compterSouris('virage', A.assembler(SOLUTIONS_SOURIS.couloir).octets);
  vrai(`prédiction (souris virage) : le programme du couloir passe une partie des labyrinthes (${cv.justes} sur ${cv.total})`, cv.justes > 0 && cv.justes < cv.total);
  vrai('prédiction (souris virage) : le juge refuse quand même le couloir', !E.jugerSouris('virage', A.assembler(SOLUTIONS_SOURIS.couloir).octets).ok);
  const g = C.compiler2(SOLUTIONS_GEN['arbre-binaire']());
  egal('prédiction (générateur arbre binaire) : 40 labyrinthes parfaits sur 40', D.compterGeneration('arbre-binaire', g.octets).justes, D.NB_ESSAIS);
}

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
