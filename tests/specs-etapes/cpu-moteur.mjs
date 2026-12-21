// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs CPU jouées dans Node, sur les modules purs du labo (specs/cpu/01 à 04 et 06).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const M = await imp('rayons/robots/logique/moteur.js');
const NV = await imp('rayons/robots/logique/niveaux.js');
const { SOLUTIONS } = await imp('rayons/robots/logique/solutions.js');
const { verifierNiveau } = await imp('rayons/robots/logique/verifier.js');
const B = await imp('rayons/robots/logique/bibliotheque.js');
const I = await imp('rayons/robots/logique/instructions.js');
const E = await imp('rayons/robots/logique/emulateur.js');
const O = await imp('rayons/robots/logique/ordinateur.js');
const L5 = await imp('rayons/robots/logique/labyrinthe5.js');
const S = await imp('rayons/robots/logique/souris.js');
const C2 = await imp('rayons/robots/logique/compilateur.js');
const DG = await imp('rayons/robots/logique/defis-generateur.js');
const { SOURCES } = await imp('rayons/labyrinthes/blocs/programmes/sources.js');
const { programme: programmeLaby } = await imp('rayons/labyrinthes/blocs/ecrire.js');
const GEN = await imp('tests/robots-programmes-generateur.mjs');

const PORTES = { NON: 'non', ET: 'et', OU: 'ou', 'NON-ET': 'nonet', 'NON-OU': 'nonou', 'OU exclusif': 'oux' };
const niveauDeTitre = (t) => { const n = NV.NIVEAUX.find((x) => x.titre === t); if (!n) throw new Error(`pas de niveau « ${t} »`); return n; };
/** La bibliothèque d'un enfant qui a réussi (avec les montages de référence) tous les niveaux d'avant `id` (ou tous) */
function bibliothequeAvant(id = null) {
  const etat = B.etatVide();
  const fin = id ? NV.NIVEAUX.findIndex((x) => x.id === id) : NV.NIVEAUX.length;
  for (const n of NV.NIVEAUX.slice(0, fin)) if (!n.bientot) B.reussirDans(etat, n, SOLUTIONS[n.id] ? SOLUTIONS[n.id]() : undefined);
  return B.avecPeripheriques(etat);
}
/** « A = 8, PA = 0, … » → { A: 8, PA: 0 } */
const valeurs = (t) => Object.fromEntries(t.split(/,\s*/).map((x) => x.split('=').map((y) => y.trim())).map(([k, v]) => [k, Number(v)]));
const nombres = (t) => (t.trim() ? t.split(/[,\s]+/).filter(Boolean).map(Number) : []);

// ---------------- Les portes et les montages ----------------
Given(/^une porte (.+) seule sur le plan, branchée entre les interrupteurs et la lampe$/, function (nom) {
  const type = PORTES[nom];
  const entrees = M.PORTES[type].entrees;
  const pieces = [...entrees.map((e, k) => ({ id: `e-${e}`, type: 'interrupteur', nom: e, x: 20, y: 40 + 110 * k })), { id: 'g', type, x: 200, y: 60 }, { id: 's-S', type: 'lampe', nom: 'S', x: 440, y: 40 }];
  const fils = [...entrees.map((e) => ({ de: [`e-${e}`, 'S'], vers: ['g', e] })), { de: ['g', 'S'], vers: ['s-S', 'A'] }];
  this.v.entrees = entrees;
  this.v.sim = M.compiler({ pieces, fils }, {});
});
When(/^j'essaie toutes les positions des interrupteurs, dans l'ordre .*$/, function () {
  const n = this.v.entrees.length;
  this.v.lampe = [];
  for (let k = 0; k < 2 ** n; k++) {
    this.v.entrees.forEach((e, i) => this.v.sim.regler(`e-${e}`, (k >> (n - 1 - i)) & 1));
    this.v.sim.stabiliser();
    this.v.lampe.push(this.v.sim.lampe('s-S'));
  }
});
Then(/^la lampe donne ([\d ]+)$/, function (t) { egal(this.v.lampe, nombres(t), 'la lampe'); });

Given('une porte NON dont la sortie revient sur sa propre entrée', function () {
  this.v.sim = M.compiler({ pieces: [{ id: 'g', type: 'non', x: 100, y: 100 }], fils: [{ de: ['g', 'S'], vers: ['g', 'A'] }] }, {});
});
When('je laisse le circuit se stabiliser', function () { this.v.stab = this.v.sim.stabiliser(60); });
Then('le circuit oscille : il ne se stabilise jamais', function () { verifier(this.v.stab && this.v.stab.stable === false, `le circuit s'est stabilisé (${JSON.stringify(this.v.stab)})`); });

Given(/^le montage de référence du niveau « (.+) »$/, function (titre) {
  const n = niveauDeTitre(titre);
  this.v.niveau = n;
  this.v.boites = bibliothequeAvant(n.id).boites;
  this.v.schema = SOLUTIONS[n.id]();
  this.v.sim = M.compiler(this.v.schema, this.v.boites, { rapide: true });
  this.v.sim.horloge(0);
  this.v.sim.stabiliser();
});
const tic = (sim, vals = {}) => { sim.reglerNoms({ ...vals, H: 0 }); sim.stabiliser(); sim.horloge(1); sim.stabiliser(); };
Given('un tic avec D à 0', function () { tic(this.v.sim, { D: 0 }); });
When(/^j'appuie sur (\w+) puis je relâche tout$/, function (x) {
  const tous = Object.fromEntries((this.v.niveau.entrees || []).map((e) => [e.nom, 0]));
  this.v.sim.reglerNoms({ ...tous, [x]: 1 }); this.v.sim.stabiliser();
  this.v.sim.reglerNoms(tous); this.v.sim.stabiliser();
});
When(/^je (?:mets|remets) (\w+) à (\d+) (?:sans toucher l'horloge|pendant que l'horloge reste en haut)$/, function (x, v) {
  this.v.sim.reglerNoms({ [x]: +v }); this.v.sim.stabiliser();
});
When("l'horloge monte", function () { this.v.sim.horloge(0); this.v.sim.stabiliser(); this.v.sim.horloge(1); this.v.sim.stabiliser(); });
When(/^au tic les entrées valent (.+)$/, function (t) { tic(this.v.sim, valeurs(t)); });
When(/^les entrées valent (.+)$/, function (t) { this.v.sim.reglerNoms(valeurs(t)); this.v.sim.stabiliser(); });
Then(/^la lampe (\w+) vaut (\d+)$/, function (x, v) { egal(this.v.sim.lampes()[x], +v, `la lampe ${x}`); });
Then(/^les lampes valent (.+)$/, function (t) {
  const l = this.v.sim.lampes();
  for (const [k, v] of Object.entries(valeurs(t))) egal(l[k], v, `la lampe ${k}`);
});

// ---------------- Le juge et la bibliothèque ----------------
Given(/^le niveau « (.+) »$/, function (titre) {
  this.v.niveau = niveauDeTitre(titre);
  this.v.boites = bibliothequeAvant(this.v.niveau.id).boites;
  this.v.schema = NV.schemaDepart(this.v.niveau);
});
const poser = (sch, id, type, extra = {}) => sch.pieces.push({ id, type, x: 220, y: 60 + 80 * sch.pieces.length, ...extra });
const fil = (sch, a, b) => { const [ia, ba = 'S'] = a.split('.'); const [ib, bb = 'A'] = b.split('.'); sch.fils.push({ de: [ia, ba], vers: [ib, bb] }); };
When('je branche une seule porte NON-ET entre A, B et S', function () {
  poser(this.v.schema, 'g', 'nonet'); fil(this.v.schema, 'e-A', 'g.A'); fil(this.v.schema, 'e-B', 'g.B'); fil(this.v.schema, 'g', 's-S');
});
When('je branche une porte NON entre A et S', function () { poser(this.v.schema, 'g', 'non'); fil(this.v.schema, 'e-A', 'g.A'); fil(this.v.schema, 'g', 's-S'); });
When('je branche une porte NON-ET avec A sur ses deux entrées et sa sortie sur S', function () {
  poser(this.v.schema, 'g', 'nonet'); fil(this.v.schema, 'e-A', 'g.A'); fil(this.v.schema, 'e-A', 'g.B'); fil(this.v.schema, 'g', 's-S');
});
When('je branche seulement mon additionneur de 8 bits entre A, B et S', function () {
  poser(this.v.schema, 'add', 'boite', { boite: 'ADD-8' }); fil(this.v.schema, 'e-A', 'add.A'); fil(this.v.schema, 'e-B', 'add.B'); fil(this.v.schema, 'add.S', 's-S');
});
When('je demande au juge de vérifier', function () { this.v.verdict = verifierNiveau(this.v.niveau, this.v.schema, this.v.boites); });
Then('le juge refuse le montage', function () { verifier(this.v.verdict.ok === false, `le juge a accepté : ${this.v.verdict.phrase}`); });
Then('le juge accepte le montage', function () { verifier(this.v.verdict.ok === true, `le juge a refusé : ${this.v.verdict.phrase}`); });
Then(/^le juge dit (?:notamment )?« (.*) »$/, function (t) { contient(this.v.verdict.phrase, t, 'le juge'); });

Given('une bibliothèque toute neuve', function () { this.v.etat = B.etatVide(); });
Then(/^le niveau « (.+) » est (fermé 🔒|ouvert)$/, function (titre, quoi) {
  egal(B.ouvert(this.v.etat, niveauDeTitre(titre)), quoi === 'ouvert', `le niveau « ${titre} » ouvert ?`);
});
When(/^je réussis tous les niveaux avant « (.+) » avec les montages de référence$/, function (titre) {
  const n = niveauDeTitre(titre);
  for (const x of NV.NIVEAUX.slice(0, NV.NIVEAUX.indexOf(n))) if (!x.bientot) B.reussirDans(this.v.etat, x, SOLUTIONS[x.id] ? SOLUTIONS[x.id]() : undefined);
});
When(/^je réussis le niveau « (.+) » avec le montage de référence$/, function (titre) {
  const n = niveauDeTitre(titre);
  const r = verifierNiveau(n, SOLUTIONS[n.id](), this.v.etat.boites);
  verifier(r.ok, `le montage de référence est refusé : ${r.phrase}`);
  B.reussirDans(this.v.etat, n, SOLUTIONS[n.id]());
});
Then(/^la boîte « (.+) » est rangée dans ma bibliothèque$/, function (nom) {
  const b = this.v.etat.boites[nom];
  verifier(b && !b.scellee, `pas de boîte ${nom} fabriquée (${Object.keys(this.v.etat.boites).join(', ')})`);
});
When('je passe en mode libre, tout débloqué', function () { B.toutDebloquerDans(this.v.etat); });
Then('tous les niveaux sont ouverts', function () {
  const fermes = NV.NIVEAUX.filter((n) => !n.bientot && !B.ouvert(this.v.etat, n));
  egal(fermes.map((n) => n.titre), [], 'niveaux encore fermés');
});
Then(/^la boîte « (.+) » est une boîte d'usine scellée 🔒$/, function (nom) {
  const b = this.v.etat.boites[nom];
  verifier(b && b.scellee === true, `la boîte ${nom} n'est pas une boîte d'usine scellée (${JSON.stringify(b && { scellee: b.scellee })})`);
});

// ---------------- Le format des instructions et l'ordinateur de référence ----------------
const NOMS = [...I.INSTRUCTIONS, ...I.INSTRUCTIONS_SOURIS].map((x) => x.nom);
/** « SAUTER SI ZÉRO 5 » → [code, adresse] */
function instr(t) {
  const m = t.trim().match(/^(.*?)(?:\s+(\d+))?$/);
  const code = NOMS.indexOf(m[1]);
  if (code < 0) throw new Error(`instruction inconnue : ${t}`);
  return [code, m[2] ? +m[2] : 0];
}
When(/^j'écris l'instruction (.+) en octet$/, function (t) { const [c, a] = instr(t); this.v.octet = I.coder(c, a); });
Then(/^j'obtiens l'octet ([01]{4}) ([01]{4})$/, function (h, b) { egal(`${I.binaire(this.v.octet >> 4, 4)} ${I.binaire(this.v.octet & 15, 4)}`, `${h} ${b}`, 'l\'octet'); });
Then(/^il se lit « (.*) »$/, function (t) { egal(net(I.lire(this.v.octet)), net(t), 'la phrase'); });

Given(/^le programme « (.+) » avec (.+)$/, function (prog, nb) {
  const lignes = prog.split(/,\s*/).map(instr);
  const m = new Array(16).fill(0);
  lignes.forEach(([c, a], k) => { m[k] = I.coder(c, a); });
  for (const [, v, k] of nb.matchAll(/(\d+) dans la case (\d+)/g)) m[+k] = +v;
  this.v.octets = m;
  this.v.ordi = E.creerReference(m, this.v.plan ? { souris: this.v.plan } : {});
});
Given(/^le programme de référence « (.+) »$/, function (titre) {
  const p = E.PROGRAMMES.find((x) => x.titre === titre);
  if (!p) throw new Error(`pas de programme de référence « ${titre} »`);
  this.v.octets = p.octets.slice();
  this.v.ordi = E.creerReference(this.v.octets);
});
Given(/^le labyrinthe tout fait « (.+) »$/, function (nom) { this.v.plan = L5.FIXES[nom](); });
Given(/^le programme de référence de la souris « (.+) »$/, function (titre) {
  const p = E.PROGRAMMES_SOURIS.find((x) => x.titre === titre);
  if (!p) throw new Error(`pas de programme de la souris « ${titre} »`);
  this.v.octets = p.octets.slice();
  this.v.ordi = E.creerReference(this.v.octets, { souris: this.v.plan });
});
When(/^le processeur fait (?:encore )?(\d+) tics?$/, function (n) { for (let k = 0; k < +n; k++) E.tic(this.v.ordi); });
When("le processeur va jusqu'au bout", function () {
  for (let k = 0; k < 2000 && this.v.ordi.phase >= 0; k++) E.instruction(this.v.ordi);
});
Then(/^il est au temps « (.+) », CP vaut (\d+) et ACC vaut (\d+)$/, function (t, cp, acc) {
  const o = this.v.ordi;
  egal({ temps: E.PHASES[o.phase], cp: o.cp, acc: o.acc }, { temps: t, cp: +cp, acc: +acc });
});
Then(/^l'écran a affiché ([\d, ]+)$/, function (t) { egal(this.v.ordi.affiches, nombres(t), 'l\'écran'); });
Then("l'écran n'a rien affiché", function () { egal(this.v.ordi.affiches, [], 'l\'écran'); });
Then(/^le processeur est arrêté(?: après (\d+) tics)?$/, function (n) {
  verifier(this.v.ordi.phase < 0, 'le processeur tourne encore');
  if (n) egal(this.v.ordi.tics, +n, 'les tics');
});

// la souris
Then(/^la souris n'a pas bougé de la case (\w\d)$/, function (c) {
  const s = this.v.ordi.souris;
  egal({ case: S.nomCase(s.c), pas: s.pas }, { case: c, pas: 0 });
});
Then(/^la souris s'est cognée (\d+) fois?$/, function (n) { egal(this.v.ordi.souris.bosses, +n, 'les bosses'); });
Then(/^la souris est en (\w\d) après (\d+) pas, regardant vers l'(\w+)$/, function (c, n, d) {
  const s = this.v.ordi.souris;
  egal({ case: S.nomCase(s.c), pas: s.pas, regard: S.DIRS[s.r].nom }, { case: c, pas: +n, regard: d });
});

// le processeur monté de boîtes contre l'ordinateur de référence
Given("le processeur de référence, monté avec les boîtes de tout l'arbre", function () {
  const etat = bibliothequeAvant();
  this.v.monte = O.creerOrdinateur(SOLUTIONS.processeur(), etat.boites, { rapide: true });
});
Given(/^le programme de référence « (.+) » rangé dans sa RAM$/, function (titre) {
  const p = E.PROGRAMMES.find((x) => x.titre === titre);
  this.v.octets = p.octets.slice();
  this.v.avantR = this.v.monte.etat();
  this.v.monte.charger(this.v.octets);
  this.v.ordi = E.creerReference(this.v.octets);
});
Then('ranger le programme a appuyé sur R : CP vaut 0 et le temps est « chercher »', function () {
  const e = this.v.monte.etat();
  egal({ cp: e.cp, temps: E.PHASES[e.phase] }, { cp: 0, temps: 'chercher' });
});
Then("ACC et l'écran sont restés ceux d'avant : R ne les remet pas à zéro", function () {
  const e = this.v.monte.etat(), a = this.v.avantR;
  egal({ acc: e.acc, ecran: e.ecran }, { acc: a.acc, ecran: a.ecran });
});
When("l'ordinateur de référence part du même ACC, du même RI et du même écran", function () {
  // (comme dans tests/robots-logique-check.mjs)
  const e = this.v.monte.etat();
  Object.assign(this.v.ordi, { acc: e.acc, ri: e.ri, ecran: e.ecran });
});
When("il tourne jusqu'à STOP", function () {
  const ecarts = [];
  for (let k = 0; k < 3000 && this.v.ordi.phase >= 0; k++) {
    E.tic(this.v.ordi); this.v.monte.tic();
    const a = this.v.monte.etat(), r = this.v.ordi;
    if (a.cp !== r.cp || a.acc !== r.acc || a.ecran !== r.ecran) ecarts.push(`tic ${r.tics} : monté ${JSON.stringify({ cp: a.cp, acc: a.acc, ecran: a.ecran })}, référence ${JSON.stringify({ cp: r.cp, acc: r.acc, ecran: r.ecran })}`);
  }
  this.v.ecarts = ecarts;
});
Then("à chaque tic, son CP, son ACC et son écran sont ceux de l'ordinateur de référence", function () { egal(this.v.ecarts.slice(0, 3), [], 'écarts'); });
Then('il affiche les mêmes nombres', function () { egal(this.v.monte.affiches, this.v.ordi.affiches, 'les affichages'); verifier(this.v.monte.etat().arret, 'le processeur monté ne s\'est pas arrêté'); });

// ---------------- Le processeur v2 et le compilateur ----------------
const { PROGRAMMES: OFFICIELS } = await imp('rayons/labyrinthes/blocs/programmes/index.js');
Given(/^la méthode « (.+) » de l'atelier à blocs des labyrinthes$/, function (titre) {
  const m = OFFICIELS.find((x) => x.titre === titre);
  if (!m) throw new Error(`méthode inconnue : « ${titre} »`);
  const id = m.id;
  const s = SOURCES.find((x) => x.id === id);
  if (!s) throw new Error(`pas de programme officiel ${id}`);
  this.v.json = programmeLaby(s.instructions());
  this.v.defiGen = id;
});
Given(/^la solution de référence du défi de génération « (.+) »$/, function (id) { this.v.json = GEN.SOLUTIONS_GEN[id](); this.v.defiGen = id; });
Given(/^le programme faux « (.+) » du défi de génération « (.+) »$/, function (nom, id) {
  const f = (GEN.FAUX_GEN[id] || []).find(([n]) => n === nom);
  if (!f) throw new Error(`pas de programme faux « ${nom} » pour ${id}`);
  this.v.json = f[1](); this.v.defiGen = id;
});
When('le compilateur le traduit pour le processeur v2', function () { this.v.compil = C2.compiler2(this.v.json); });
Then("la traduction n'a aucune erreur", function () { verifier(this.v.compil.ok, `erreurs : ${this.v.compil.erreurs.map((e) => e.phrase).join(' | ')}`); });
When(/^le juge le fait tourner avec (\d+) graines différentes du dé$/, function (n) { this.v.verdict = DG.jugerGeneration(this.v.defiGen, this.v.compil.octets, { essais: +n }); });
Then('le juge refuse', function () { verifier(this.v.verdict.ok === false, `le juge a accepté : ${this.v.verdict.phrase}`); });

// ---------------- Les défis de chaque livre, côté juge (specs/cpu/livres) ----------------
When('je pose le montage de référence de ce niveau', function () { this.v.schema = SOLUTIONS[this.v.niveau.id](); });
Then(/^ce niveau donne la boîte « (.+) »$/, function (nom) { egal(this.v.niveau.donne && this.v.niveau.donne.boite, nom, 'la boîte donnée'); });
Then(/^ce niveau s'ouvre après : (.+)$/, function (t) { egal(this.v.niveau.apres.map((id) => NV.niveau(id).titre), t.split(/\s*;\s*/), 'les niveaux d\'avant'); });
When(/^je note ce que montre la lampe (\w+)$/, function (x) { this.v.note = this.v.sim.lampes()[x]; });
When(/^l'horloge monte (\d+) fois$/, function (n) { for (let k = 0; k < +n; k++) { this.v.sim.horloge(0); this.v.sim.stabiliser(); this.v.sim.horloge(1); this.v.sim.stabiliser(); } });
Then(/^la lampe (\w+) montre 1 de plus que ce que j'avais noté, en faisant le tour après 15$/, function (x) { egal(this.v.sim.lampes()[x], (this.v.note + 1) % 16, `la lampe ${x}`); });

// ---------------- L'assembleur des blocs-lignes (logique/assembleur.js) ----------------
const ASM = await imp('rayons/robots/logique/assembleur.js');
const { ligne: ligneBloc } = await import('./cpu-navigateur.mjs');
When(/^l'assembleur traduit ce programme en blocs :$/, function (doc) {
  this.v.asm = ASM.assembler(doc.split('\n').map((x) => x.trim()).filter(Boolean).map(ligneBloc));
});
Then(/^la traduction compte (\d+) instructions? et (\d+) données?, sans erreur$/, function (a, b) {
  const r = this.v.asm;
  egal({ instructions: r.instructions, donnees: r.donnees, erreurs: r.erreurs.map((e) => e.phrase), ok: r.ok }, { instructions: +a, donnees: +b, erreurs: [], ok: true });
});
Then(/^l'étiquette « (.+) » nomme la case (\d+)$/, function (nom, k) { egal(this.v.asm.etiquettes[nom], +k, `l'étiquette ${nom}`); });
Then(/^la mémoire traduite contient :$/, function (table) {
  for (const l of table.hashes()) {
    const k = +l.case, x = this.v.asm.octets[k], c = this.v.asm.cases[k];
    egal({ octet: `${I.binaire(x >> 4, 4)} ${I.binaire(x & 15, 4)}`, nom: String(c.nom) }, { octet: l.octet, nom: l['c\'est…'] }, `la case ${k}`);
  }
});
Then(/^l'assembleur refuse et dit « (.+) »$/, function (t) {
  verifier(!this.v.asm.ok, 'la traduction est acceptée');
  contient(this.v.asm.erreurs.map((e) => e.phrase).join(' | '), t, 'les erreurs');
});

// ---------------- Le transistor, interrupteur commandé (logique/transistor.js) ----------------
const TR = await imp('rayons/robots/logique/transistor.js');
const MONTAGES = { 'la LED à la file': 'oui', 'la porte NON': 'non', 'deux transistors à la file': 'nonet', 'deux transistors côte à côte': 'nonou' };
Given(/^le circuit à transistors « (.+) »$/, function (nom) {
  verifier(MONTAGES[nom], `pas de circuit « ${nom} »`);
  this.v.montage = MONTAGES[nom];
});
When(/^A vaut ([01]) et B vaut ([01]) dans ce circuit$/, function (a, b) { this.v.tr = TR.calculer(this.v.montage, +a, +b); });
Then(/^la LED du circuit est (allumée|éteinte)$/, function (q) { egal(this.v.tr.S, q === 'allumée' ? 1 : 0, 'la LED'); });
Then(/^le courant passe par (la LED|les transistors|aucun chemin)$/, function (q) {
  egal(this.v.tr.courant, { 'la LED': 'led', 'les transistors': 'transistors', 'aucun chemin': 'aucun' }[q], 'le chemin du courant');
});
