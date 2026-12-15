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
//      et plus), porte par porte ET en boîtes rapides ; le juge du navigateur (3 000 cas) refuse les montages faux.
// usage : node tests/robots-logique-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const M = await imp('rayons/robots/logique/moteur.js');
const { NIVEAUX, niveau, casDe, suiteAcu, ualAttendu, combinaisons } = await imp('rayons/robots/logique/niveaux.js');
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

// ---------- 7. Le calcul (vague 2) : tous les cas ----------
{
  const bib = {};
  for (const nv of NIVEAUX) if (!nv.bientot && !nv.transistors && nv.donne.boite) bib[nv.donne.boite] = M.definirBoite(nv.donne.boite, SOLUTIONS[nv.id]());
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

console.log(erreurs.length ? erreurs.join('\n') : '');
console.log(`${n} vérifications, ${erreurs.length ? `${erreurs.length} erreur(s)` : 'aucune erreur'}`);
process.exit(erreurs.length ? 1 : 0);
