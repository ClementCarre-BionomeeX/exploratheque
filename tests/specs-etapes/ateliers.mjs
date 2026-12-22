// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs des autres ateliers (specs/ateliers/*.feature) : labyrinthes à blocs, dés, cartes, chimie,
// labo des circuits, bande dessinée, Mes projets.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net, BASE as _BASE } from './monde.mjs';
import { allerPage, reussites } from './commun-livre.mjs';
import * as monde from './monde.mjs';

const base = () => monde.BASE;
const D = await imp('rayons/probabilites/moteur/des.js');
const J = await imp('rayons/cartes/jeu.js');
const { simplifier, pourcent } = await imp('commun/outils.js');
const S = await imp('rayons/robots/circuits/solveur.js');

const frac = (n, d) => { const s = simplifier(n, d); return `${s.n}/${s.d}`; };
const attendre = async (monde, ms) => (await monde.p()).waitForTimeout(ms);

// ===================== Commun =====================

// ===================== Labyrinthes à blocs =====================
const ATELIER_LABY = 'labyrinthes/atelier-blocs';
async function ouvrirLaby(monde, extra = '') {
  const p = await monde.p();
  await p.goto(`${base()}/livre.html?l=${ATELIER_LABY}${extra}`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.atelier && window.livre.app.atelier.espace, null, { timeout: 30000 });
  await p.waitForTimeout(200);
  monde.v.livre = ATELIER_LABY;
  return p;
}
const { PROGRAMMES: OFFICIELS } = await imp('rayons/labyrinthes/blocs/programmes/index.js');
/** Le nom affiché d'une méthode officielle (« Le fil d'Ariane ») → son identifiant (backtracker) */
const idMethode = (titre) => { const m = OFFICIELS.find((x) => x.titre === titre); if (!m) throw new Error(`méthode inconnue : « ${titre} »`); return m.id; };
Given(/^l'atelier à blocs des labyrinthes ouvert avec la méthode « (.+) »$/, async function (t) { await ouvrirLaby(this, `&programme=${idMethode(t)}`); });
Given(/^l'atelier à blocs des labyrinthes ouvert$/, async function () { await ouvrirLaby(this); });
Given(/^l'atelier à blocs des labyrinthes ouvert à la page « (.+) »$/, async function (t) { await ouvrirLaby(this); await allerPage(this, t); });
Then(/^le programme est chargé en plus de (\d+) blocs$/, async function (n) {
  const k = await (await this.p()).evaluate(() => window.livre.app.atelier.espace.getAllBlocks(false).length);
  verifier(k > +n, `${k} blocs seulement`);
});
When('la vitesse est mise au plus rapide et je touche « ▶ Lecture »', async function () {
  const p = await this.p();
  await p.evaluate(() => window.livre.app.atelier.vitesse(6));
  await p.click('.ab-lecture');
});
Then('le juge dit que le labyrinthe est parfait', async function () {
  const p = await this.p();
  await p.waitForSelector('.atelier-blocs[data-etat="fini"]', { timeout: 30000 });
  egal(await p.evaluate(() => [document.querySelector('.atelier-blocs').dataset.verdict, !!(window.livre.app.atelier.verdict && window.livre.app.atelier.verdict.parfait)]), ['parfait', true], 'le verdict');
});
Then(/^l'atelier a fait (\d+) étapes$/, async function (n) { egal(await (await this.p()).evaluate(() => window.livre.app.atelier.etapes), +n, 'les étapes'); });
Then('un bloc est allumé dans le programme', async function () {
  verifier(await (await this.p()).locator('.ab-blocs .blocklyHighlighted').count() >= 1, 'aucun bloc allumé');
});
const sansTrou = (espace) => `(() => { const B = window.Blockly; const ws = ${espace}; const tous = [...ws.getAllBlocks(false), ...ws.getFlyout().getWorkspace().getAllBlocks(false)];
  return tous.length > 5 && tous.every((b) => !b.outputConnection && b.inputList.every((i) => i.type !== B.inputs.inputTypes.VALUE)); })()`;
Then("aucun bloc, ni du programme ni de la réserve, n'a de petit trou rond à remplir", async function () {
  verifier(await (await this.p()).evaluate(sansTrou('window.livre.app.atelier.espace')), 'un bloc a un trou rond (entrée de valeur) ou une forme de valeur');
});
When(/^la méthode « (.+) » est chargée, sur une grille 5 × 5$/, async function (t) {
  const id = idMethode(t);
  await (await this.p()).evaluate(async (id) => {
    const { lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
    const prog = await lireProgramme(id); window.livre.app.atelier.charger(prog.blocs, { colonnes: 5, lignes: 5 });
  }, id);
  await attendre(this, 200);
});
/** Les petits programmes des défis, écrits en mots (et leur traduction dans le petit langage des tests, blocs/ecrire.js) */
const PETITS = {
  'aller au hasard, puis répéter 3 fois : avancer vers l\'est': '[X.aller("hasard"), X.repeter(3, [X.avancer("est")])]',
  'marquer, puis tant qu\'il reste des cases non visitées : aller en une case visitée, avancer vers un voisin non visité': '[X.marquer(), X.tantQue("reste-non-visitees", [X.aller("visitee"), X.avancer("voisin-non-visite")])]',
  'aller au départ, marquer, puis tant qu\'il reste des cases non visitées : aller en un voisin, et si la case n\'est pas visitée : casser le mur vers la case d\'avant, marquer':
    '[X.aller("depart"), X.marquer(), X.tantQue("reste-non-visitees", [X.aller("voisin"), X.si("pas-visitee", [X.casser("avant"), X.marquer()])])]',
};
When(/^le programme « (.+) » est chargé, sur une grille 5 × 5$/, async function (mots) {
  const src = PETITS[mots];
  if (!src) throw new Error(`programme inconnu : « ${mots} »`);
  await (await this.p()).evaluate(async (src) => {
    const { X, programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
    const f = new Function('X', 'programme', `return programme(${src});`);
    window.livre.app.atelier.charger(f(X, programme), { colonnes: 5, lignes: 5 });
  }, src);
  await attendre(this, 200);
});
When("l'atelier est mis en pause", async function () { await (await this.p()).evaluate(() => window.livre.app.atelier.pause()); });
Then("l'atelier finit par s'arrêter tout seul", async function () { await (await this.p()).waitForSelector('.atelier-blocs[data-verdict="arret"]', { timeout: 30000 }); });

// ===================== Dés =====================
Given(/^deux dés à 6 faces dont on fait la somme$/, function () { this.v.res = D.calculer([6, 6], 'somme'); });
Then(/^il y a (\d+) cas$/, function (n) { egal(this.v.res.total, +n, 'le nombre de cas'); });
Then(/^(\d+) sort dans (\d+) cas, soit une chance de (\d+\/\d+)$/, function (v, n, f) {
  const c = this.v.res.chance(+v);
  egal({ cas: this.v.res.compte(+v), chance: `${c.n}/${c.d}` }, { cas: +n, chance: f });
});
Given('un dé à 20 faces', function () { this.v.d20 = D.calculer([20], 'somme'); });
Given('trois dés à 6 faces dont on fait la somme', function () { this.v.d3 = D.calculer([6, 6, 6], 'somme'); });
Then(/^faire au moins (\d+) a une chance de (\d+\/\d+) avec (le D20|les trois D6)$/, function (s, f, qui) {
  const c = (qui === 'le D20' ? this.v.d20 : this.v.d3).auMoins(+s);
  egal(`${c.n}/${c.d}`, f, `au moins ${s} avec ${qui}`);
});
Given("l'atelier à blocs des dés ouvert", async function () {
  const p = await this.p();
  await p.goto(`${base()}/livre.html?l=probabilites/atelier-blocs#p1`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.ws && document.querySelector('.atelier-ligne'));
  await p.waitForTimeout(300);
});
Then(/^la ligne de la règle dit « (.+) »$/, async function (t) { egal(net(await (await this.p()).textContent('.atelier-ligne')), net(t), 'la ligne'); });
const SOURCES_DES = { 'le plus petit dé': { f: 'petit' }, 'le plus grand dé': { f: 'grand' }, 'le dé du milieu': { f: 'milieu' }, 'la somme des dés': { f: 'somme' } };
const VERBES_DES = { 'je prends': 'prendre', 'j\'ajoute': 'ajouter', 'j\'enlève': 'enlever', 'je multiplie par': 'multiplier' };
function ligneDes(t) {
  for (const [mots, verbe] of Object.entries(VERBES_DES)) {
    if (!t.startsWith(`${mots} `)) continue;
    const reste = t.slice(mots.length + 1);
    if (SOURCES_DES[reste]) return { t: 'calc', verbe, quoi: SOURCES_DES[reste] };
    if (/^\d+$/.test(reste)) return { t: 'calc', verbe, quoi: { f: 'nombre', p: +reste } };
  }
  throw new Error(`ligne de dés inconnue : « ${t} »`);
}
When(/^la règle de dés est chargée :$/, async function (doc) {
  const prog = { des: [], relances: [], etapes: [] };
  for (const t of doc.split('\n').map((x) => net(x)).filter(Boolean)) {
    let m;
    if ((m = t.match(/^on lance (\d+)D(\d+)$/))) prog.des.push({ n: +m[1], faces: +m[2] });
    else if ((m = t.match(/^si il y a un double, alors (.+)$/))) prog.etapes.push({ t: 'si', c: { t: 'motif', m: 'double' }, alors: [ligneDes(m[1])], sinon: [] });
    else prog.etapes.push(ligneDes(t));
  }
  const p = await this.p();
  await p.evaluate((x) => window.livre.app.charger(x), prog);
  await p.waitForTimeout(400);
});
Then(/^la lecture dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.atelier-lecture'), t, 'la lecture'); });
Then(/^le résumé dit « (.+) »$/, async function (t) { contient(await (await this.p()).textContent('.atelier-resume'), t, 'le résumé'); });
Then(/^la chance de (\d+) est « (.+) »$/, async function (v, t) {
  const puce = net(await (await this.p()).textContent(`.puce-chance[data-v="${v}"]`));
  // la fraction est dessinée en hauteur (13 au-dessus de 54) : son texte est « 13 54 »
  const attendu = net(`${v} ${t.replace(/(\d+)\/(\d+)/, '$1 $2')}`);
  const sans = (x) => x.replace(/\s+/g, '');
  verifier(sans(puce).startsWith(sans(attendu)), `la chance de ${v} dit « ${puce} » au lieu de « ${attendu} »`);
});
When(/^je touche la chance de (\d+)$/, async function (v) { await (await this.p()).click(`.puce-chance[data-v="${v}"]`); await attendre(this, 200); });
Then(/^(\d+) cases sont allumées dans les petites grilles$/, async function (n) { egal(await (await this.p()).locator('.cas-grille td.surligne').count(), +n, 'cases allumées'); });
Then("aucun bloc des dés, ni du programme ni de la réserve, n'a de petit trou rond à remplir", async function () {
  verifier(await (await this.p()).evaluate(sansTrou('window.livre.app.ws')), 'un bloc a un trou rond (entrée de valeur) ou une forme de valeur');
});

// ===================== Cartes =====================
const COND = Object.fromEntries(Object.values(J.CONDITIONS).map((c) => [c.nom, c.test]));
function condition(t) {
  const et = t.split(' ET '), ou = t.split(' OU ');
  const un = (x) => { const f = COND[x.trim()]; if (!f) throw new Error(`condition inconnue : « ${x} » (${Object.keys(COND).join(', ')})`); return f; };
  if (et.length > 1) { const fs = et.map(un); return (c) => fs.every((f) => f(c)); }
  if (ou.length > 1) { const fs = ou.map(un); return (c) => fs.some((f) => f(c)); }
  return un(t);
}
Given('un paquet de 52 cartes', function () { egal(J.PAQUET.length, 52, 'le paquet'); });
Then(/^il y a (\d+) cartes de chaque famille$/, function (n) { for (const f of ['un cœur', 'un carreau', 'un trèfle', 'un pique']) egal(J.compter(COND[f]), +n, f); });
Then(/^il y a (\d+) figures et (\d+) rois$/, function (f, r) { egal([J.compter(COND['une figure']), J.compter(COND['un roi'])], [+f, +r]); });
When(/^je compte les cartes qui sont (.+)$/, function (t) { this.v.n = J.compter(condition(t)); });
Then(/^j'en trouve (\d+)$/, function (n) { egal(this.v.n, +n, 'le compte'); });
Then(/^la chance est (\d+\/\d+), soit (.+)$/, function (f, pc) { egal([frac(this.v.n, 52), net(pourcent(this.v.n / 52))], [f, net(pc)]); });
Then(/^les cœurs OU les figures font 13 \+ 12 − 3 = 22 cartes$/, function () {
  egal([J.compter(COND['un cœur']), J.compter(COND['une figure']), J.compter(condition('un cœur ET une figure')), J.compter(condition('un cœur OU une figure'))], [13, 12, 3, 22]);
});
When(/^je sais déjà que la carte est (.+)$/, function (t) { this.v.reste = J.PAQUET.filter(condition(t)); });
Then(/^la chance qu'elle soit (.+) est (\d+\/\d+)$/, function (t, f) { egal(frac(J.compter(condition(t), this.v.reste), this.v.reste.length), f); });
Then(/^tirer deux as (sans remettre|en remettant) la première carte a une chance de (\d+\/\d+)$/, function (sorte, f) {
  // on écrit TOUS les tirages de deux cartes, dans l'ordre
  let bons = 0, tous = 0;
  for (const a of J.PAQUET) for (const b of J.PAQUET) {
    if (sorte === 'sans remettre' && a === b) continue;
    tous++; if (a.as && b.as) bons++;
  }
  egal(frac(bons, tous), f, `deux as ${sorte}`);
});

// ===================== Chimie =====================
Given("l'Atelier de chimie ouvert sur le Lego d'atomes", async function () {
  const p = await this.p();
  await p.goto(`${base()}/gros-livres/atelier-chimie/#atomes`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
});
Given(/^je ferme la visite guidée « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForSelector('.mdl h2', { timeout: 5000 });
  egal(net(await p.textContent('.mdl h2')), net(t), 'la visite guidée');
  await p.click('#mx');
  await p.waitForTimeout(200);
});
const lireChimie = (p, id) => p.evaluate((i) => document.getElementById(i).textContent.trim(), id);
Then(/^l'atelier montre (\d+) protons?, (\d+) neutrons? et (\d+) électrons?$/, async function (a, b, c) {
  const p = await this.p();
  egal([await lireChimie(p, 'a1-vp'), await lireChimie(p, 'a1-vn'), await lireChimie(p, 'a1-ve')], [String(a), String(b), String(c)], 'protons, neutrons, électrons');
});
Then(/^la fiche dit « (.+) »$/, async function (t) { egal(await lireChimie(await this.p(), 'a1-cName'), t, 'la fiche'); });
Then(/^le badge dit « (.+) »$/, async function (t) { egal(await lireChimie(await this.p(), 'a1-badge'), t, 'le badge'); });
Then(/^l'étiquette montre le symbole (\w+), Z = (\d+), A = (\d+)$/, async function (s, z, a) {
  const p = await this.p();
  egal([await lireChimie(p, 'a1-tS'), await lireChimie(p, 'a1-tZ'), await lireChimie(p, 'a1-tA')], [s, String(z), String(a)], 'symbole, Z, A');
});
When(/^j'(ajoute|enlève) (\d+) (protons?|neutrons?|électrons?)$/, async function (sens, n, quoi) {
  const p = await this.p();
  const k = quoi[0] === 'p' ? 'p' : quoi[0] === 'n' ? 'n' : 'e';
  const signe = sens === 'ajoute' ? 1 : -1;
  let reste = +n;
  for (const pas of [10, 1]) while (reste >= pas) { await p.locator(`[data-k="${k}"][data-d="${signe * pas}"]`).first().click(); reste -= pas; }
  await p.waitForTimeout(150);
});

// ===================== Labo des circuits =====================
const pile = (id, a, b, E, r = 0.5) => ({ id, type: 'pile', a, b, E, r });
const R = (id, a, b, v) => ({ id, type: 'resistance', a, b, R: v });
Given(/^une pile de 9 V \(résistance interne 1 Ω\), une résistance de 100 Ω puis une de 200 Ω, en série$/, function () {
  this.v.circuit = S.resoudre([pile('p', 'A', 'B', 9, 1), R('r1', 'A', 'C', 100), R('r2', 'C', 'B', 200)]);
});
Then(/^le courant vaut 9 ÷ 301 ampère, le même dans les deux résistances$/, function () {
  const r = this.v.circuit;
  verifier(Math.abs(r.I.r1 - 9 / 301) < 1e-9 && Math.abs(r.I.r1 - r.I.r2) < 1e-9, `courants ${r.I.r1} et ${r.I.r2}`);
});
Then("les tensions des deux résistances s'additionnent pour faire la tension aux bornes de la pile", function () {
  const r = this.v.circuit;
  verifier(Math.abs(r.U.r1 + r.U.r2 - r.U.p) < 1e-7, `${r.U.r1} + ${r.U.r2} ≠ ${r.U.p}`);
});
Given("une pile de 9 V, une résistance de 470 Ω et une LED rouge branchée à l'envers", function () {
  this.v.circuit = S.resoudre([pile('p', 'A', 'B', 9, 1.5), R('r', 'A', 'C', 470), { id: 'd', type: 'led', a: 'B', b: 'C', seuil: 1.8, Ron: 10 }]);
});
Then('la LED est bloquée et le courant est presque nul', function () {
  const r = this.v.circuit;
  verifier(!r.passant.d && Math.abs(r.I.r) < 1e-6, `LED passante ${r.passant.d}, courant ${r.I.r}`);
});
Given('une pile ronde de 1,5 V reliée par un simple fil', function () { this.v.circuit = S.resoudre([pile('p', 'A', 'B', 1.5, 0.2), { id: 'f', type: 'fil', a: 'A', b: 'B' }]); });
Then('le calculateur détecte un court-circuit', function () { verifier(this.v.circuit.courtCircuit.includes('p'), 'pas de court-circuit détecté'); });

/** Les défis du labo, par le titre écrit sur leur bouton (« Allume une LED sans la griller ») → leur identifiant */
const idDefiLabo = (p, titre) => p.evaluate(async (t) => {
  const { DEFIS } = await import('./rayons/robots/livres/labo-circuits.js');
  const d = DEFIS.find((x) => x.titre === t);
  if (!d) throw new Error(`pas de défi « ${t} » au labo (${DEFIS.map((x) => x.titre).join(' | ')})`);
  return d.id;
}, titre);
/** Les circuits tout prêts (rayons/robots/circuits/plans.js), désignés par ce qu'ils contiennent : la phrase est vérifiée */
const CIRCUITS = {
  'une pile de 9 V, une résistance de 470 Ω et une LED rouge, à la file': { plan: 'led', pieces: { led: 1, pile: 1, resistance: 1 }, pile: 'neuf', R: 470, couleur: 'rouge' },
  'une pile de 9 V et une LED rouge, sans résistance': { plan: 'ledSeule', pieces: { led: 1, pile: 1 }, pile: 'neuf', couleur: 'rouge' },
  'une pile plate et deux lampes à la file': { plan: 'serie', pieces: { lampe: 2, pile: 1 }, pile: 'plate' },
  'une pile plate et deux lampes, chacune sur sa boucle': { plan: 'parallele', pieces: { lampe: 2, pile: 1 }, pile: 'plate' },
  'une pile plate, une lampe et deux inverseurs': { plan: 'vaEtVient', pieces: { inverseur: 2, lampe: 1, pile: 1 }, pile: 'plate' },
};
// (Ces étapes passent par le programme : le défi est choisi et le circuit posé sans gestes. Les vrais gestes sur le
//  plan de travail sont décrits plus bas dans la même feature, avec les étapes de robots-electricite.mjs.)
When(/^le défi « (.+) » est choisi et le circuit tout prêt « (.+) » est posé sur le plan de travail$/, async function (titre, quoi) {
  const c = CIRCUITS[quoi];
  if (!c) throw new Error(`circuit tout prêt inconnu : « ${quoi} » (${Object.keys(CIRCUITS).join(' | ')})`);
  const p = await this.p();
  const id = await idDefiLabo(p, titre);
  const vu = await p.evaluate(async ([defi, plan]) => {
    const { PLANS } = await import('./rayons/robots/circuits/plans.js');
    window.livre.app.labo.choisir(defi);
    for (const x of PLANS[plan]) window.livre.app.bac.poser(x);
    const pieces = {};
    for (const x of PLANS[plan]) if (x.type !== 'fil') pieces[x.type] = (pieces[x.type] || 0) + 1;
    const un = (type) => PLANS[plan].find((x) => x.type === type) || {};
    return { pieces: Object.fromEntries(Object.entries(pieces).sort()), pile: un('pile').pile, R: un('resistance').R, couleur: un('led').couleur };
  }, [id, c.plan]);
  egal(vu, { pieces: c.pieces, pile: c.pile, R: c.R, couleur: c.couleur }, `le circuit tout prêt « ${quoi} »`);
  await attendre(this, 200);
});
When('le premier inverseur est basculé, puis le second, puis le premier', async function () {
  await (await this.p()).evaluate(() => { const b = window.livre.app.bac; const [i, j] = b.trouver('inverseur'); b.toucherPiece(i.id); b.toucherPiece(j.id); b.toucherPiece(i.id); });
  await attendre(this, 200);
});
When(/^le défi « (.+) » est choisi et deux piles rondes sont posées à la file sur le plan de travail$/, async function (titre) {
  const p = await this.p();
  const id = await idDefiLabo(p, titre);
  await p.evaluate((defi) => {
    window.livre.app.labo.choisir(defi);
    const b = window.livre.app.bac;
    b.poser({ type: 'pile', pile: 'aa', de: [1, 0], vers: [2, 0] }); b.poser({ type: 'pile', pile: 'aa', de: [2, 0], vers: [3, 0] });
  }, id);
});
When('le multimètre est posé aux deux bouts des piles', async function () {
  await (await this.p()).evaluate(() => window.livre.app.bac.mesurerV([1, 0], [3, 0]));
  await attendre(this, 200);
});
Then(/^le défi « (.+) » du labo (est noté réussi|n'est pas noté réussi) dans le livre$/, async function (titre, etat) {
  const id = await idDefiLabo(await this.p(), titre);
  egal((await reussites(this)).includes(id), etat === 'est noté réussi', `le défi « ${titre} » noté réussi`);
});

// ===================== Bande dessinée =====================
const BD = () => '(() => { const a = window.livre.app, d = a.doc, pg = d.pages[a.page]; return { id: d.id, pages: d.pages.length, cases: pg.cases.length, elements: pg.elements.map((e) => ({ type: e.type, outil: e.outil, points: e.points ? e.points.length : 0 })) }; })()';
Given("l'atelier de bande dessinée ouvert", async function () { await this.ouvrirLivre('creer/atelier-bd'); });
Given(/^une nouvelle BD est créée avec le modèle à (\d+) cases$/, async function (n) {
  await (await this.p()).evaluate((n) => window.livre.app.nouvelleBD({ modele: n }), +n);
  await attendre(this, 200);
});
Then(/^la page a (\d+) cases et aucun élément$/, async function (n) {
  const s = await (await this.p()).evaluate(BD());
  egal([s.cases, s.elements.length], [+n, 0], 'cases et éléments');
});
Then("la page n'a aucun élément", async function () { egal((await (await this.p()).evaluate(BD())).elements.length, 0, 'éléments'); });
When(/^je choisis l'outil « (.+) »$/, async function (o) { await (await this.p()).click(`.bd-outil[data-outil="${o}"]`); });
/** Un point de la feuille, en millimètres → l'écran */
async function mm(p, x, y) {
  const r = await p.locator('.bd-feuille > svg').boundingBox();
  const l = await p.evaluate(() => (window.livre.app.doc.pages[window.livre.app.page].orientation === 'paysage' ? 297 : 210));
  const k = r.width / l;
  return [r.x + x * k, r.y + y * k];
}
When('je dessine une vague sur la feuille', async function () {
  const p = await this.p();
  const [x, y] = await mm(p, 30, 40);
  await p.mouse.move(x, y); await p.mouse.down();
  for (let k = 1; k <= 12; k++) await p.mouse.move(x + k * 8, y + Math.sin(k) * 20, { steps: 2 });
  await p.mouse.up();
  await p.waitForTimeout(200);
});
When('je trace un trait sur la feuille', async function () {
  const p = await this.p();
  let [x, y] = await mm(p, 20, 120); await p.mouse.move(x, y); await p.mouse.down();
  [x, y] = await mm(p, 90, 125); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(200);
});
Then(/^la page a (\d+) traits? de plus de (\d+) points$/, async function (n, k) {
  const t = (await (await this.p()).evaluate(BD())).elements.filter((e) => e.type === 'trait');
  verifier(t.length === +n && t.every((e) => e.points > +k), `traits : ${JSON.stringify(t)}`);
});
Then('le dernier trait est droit, avec 2 points', async function () {
  const e = (await (await this.p()).evaluate(BD())).elements.at(-1);
  egal(e && { outil: e.outil, points: e.points }, { outil: 'regle', points: 2 }, 'le dernier trait');
});
When(/^j'écris le titre « (.+) »$/, async function (t) { await (await this.p()).fill('.bd-titre', t); });
When("j'attends l'enregistrement automatique de la BD", async function () {
  const p = await this.p();
  await p.waitForTimeout(1500); // l'atelier enregistre tout seul, 400 ms après le dernier geste (bd/atelier.js)
  this.v.bdAvant = await p.evaluate(BD());
});
Then("la BD a le même identifiant et les mêmes éléments qu'avant", async function () {
  const p = await this.p();
  await p.evaluate((k) => window.livre.app.allerPage && window.livre.app.allerPage(k), 0);
  const s = await p.evaluate(BD());
  egal({ id: s.id, elements: s.elements }, { id: this.v.bdAvant.id, elements: this.v.bdAvant.elements }, 'la BD rechargée');
});
Then(/^le titre est « (.+) »$/, async function (t) { egal(await (await this.p()).inputValue('.bd-titre'), t, 'le titre'); });
When(/^je touche l'œil du calque « (.+) »$/, async function (c) { await (await this.p()).click(`.bd-oeil[data-calque="${c}"]`); });
Then('le calque des bulles est caché', async function () {
  egal(await (await this.p()).evaluate(() => document.querySelector('.bd-feuille .calque-bulles').getAttribute('display')), 'none', 'le calque des bulles');
});

// ===================== Mes projets =====================
const CLE_FAB = 'exploratheque.projets.labyrinthes-blocs';
const etatProjets = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), CLE_FAB);
const parNom = async (p, nom) => Object.values((await etatProjets(p)).projets).find((x) => x.nom === nom);
const memes = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const typesJson = (j) => { const t = []; const voir = (x) => { if (!x || typeof x !== 'object') return; if (typeof x.type === 'string') t.push(x.type); for (const v of Object.values(x)) if (v && typeof v === 'object') voir(v); }; for (const x of j.blocks.blocks) voir(x); return t.sort(); };
const typesEspace = (p) => p.evaluate(() => window.livre.app.atelier.espace.getAllBlocks(false).map((x) => x.type).sort());
const carte = (p, nom) => p.locator('.projet-carte').filter({ has: p.locator('.projet-nom', { hasText: new RegExp(`^(🔒 )?${nom.replace(/[()]/g, '\\$&')}$`) }) });

Given("j'avais déjà un programme en cours dans l'atelier à blocs des labyrinthes, avant les projets", async function () {
  const p = await this.p();
  await p.goto(`${base()}/livre.html?l=labyrinthes/main-sur-le-mur`, { waitUntil: 'networkidle' });
  this.v.original = await p.evaluate(async () => {
    const { programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
    const { SOURCES } = await import('./rayons/labyrinthes/blocs/programmes/sources.js');
    const json = programme(SOURCES.find((s) => s.id === 'backtracker').instructions());
    json.blocks.blocks.push({ type: 'marquer', id: 'seul1', x: 520, y: 40 }); // un bloc posé à côté, pas accroché
    const prog = JSON.parse(localStorage.getItem('exploratheque.progression.v1') || '{}');
    prog['labyrinthes/atelier-blocs'] = { pagesVues: [0, 1, 2], dernierePage: 2, termine: false, reussites: {}, donnees: { vitesse: 4, programme: { v: 2, json, colonnes: 8, lignes: 8 } } };
    localStorage.setItem('exploratheque.progression.v1', JSON.stringify(prog));
    return prog['labyrinthes/atelier-blocs'].donnees.programme;
  });
});
async function ouvrirAtelierProjets(monde) {
  const p = await monde.p();
  await p.goto(`${base()}/livre.html?l=${ATELIER_LABY}`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.atelier && window.livre.app.atelier.espace && window.livre.app.projets, null, { timeout: 30000 });
  await p.waitForTimeout(300);
}
When(/^(?:j'ouvre|je recharge) l'atelier à blocs des labyrinthes$/, async function () { await ouvrirAtelierProjets(this); });
When("je recharge l'atelier", async function () { await ouvrirAtelierProjets(this); });
Then(/^il y a (\d+) projets : « (.+) » et « (.+) »$/, async function (n, a, b) {
  const noms = Object.values((await etatProjets(await this.p())).projets).map((x) => x.nom).sort();
  egal(noms, [a, b].sort(), 'les projets');
});
Then(/^il y a toujours (\d+) projets$/, async function (n) { egal(Object.keys((await etatProjets(await this.p())).projets).length, +n, 'le nombre de projets'); });
Then("les deux sont identiques au programme d'avant", async function () {
  for (const x of Object.values((await etatProjets(await this.p())).projets)) verifier(memes(x.donnees, this.v.original), `« ${x.nom} » n'est pas identique au programme d'avant`);
});
Then(/^« (.+) » est verrouillé 🔒$/, async function (nom) { verifier((await parNom(await this.p(), nom)).verrou === true, `${nom} n'est pas verrouillé`); });
Then(/^le bouton 💾 dit « (.+) »$/, async function (t) { egal(net(await (await this.p()).textContent('.projets-bouton-nom')), net(t), 'le bouton 💾'); });
Then("l'atelier montre les mêmes blocs qu'avant", async function () { egal(await typesEspace(await this.p()), typesJson(this.v.original.json), 'les blocs'); });
Then("l'ancien programme est resté à sa place, sans changer", async function () {
  const vieux = await (await this.p()).evaluate(() => JSON.parse(localStorage.getItem('exploratheque.progression.v1'))['labyrinthes/atelier-blocs'].donnees.programme);
  verifier(memes(vieux, this.v.original), 'l\'ancien programme a changé');
});
When(/^je touche le « Montre-moi » de l'exemple « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.evaluate(() => { const i = window.livre.pages.findIndex((x) => typeof x.texte === 'string' && x.texte.includes('data-action="sauts"')); window.livre.allerA(i); });
  await p.waitForTimeout(300);
  await p.click('.texte button[data-action="sauts"]');
  await p.waitForTimeout(900);
  await p.evaluate(() => window.livre.app.atelier.pause());
  this.v.exemple = t;
});
Then(/^« Mon projet » est toujours identique au programme d'avant$/, async function () { verifier(memes((await parNom(await this.p(), 'Mon projet')).donnees, this.v.original), '« Mon projet » a changé'); });
When(/^je change la taille de la grille en (\d+) × (\d+)$/, async function (c, l) {
  const p = await this.p();
  await p.selectOption('.ab-taille', `${c}x${l}`);
  await p.waitForTimeout(900);
});
Then(/^un nouveau projet « (.+) » est créé, et c'est le projet ouvert$/, async function (nom) {
  const p = await this.p();
  const x = await parNom(p, nom);
  verifier(x && (await etatProjets(p)).courant === x.id, `pas de projet ouvert « ${nom} »`);
});
When("j'ouvre la galerie 💾", async function () { const p = await this.p(); await p.click('.projets-bouton'); await p.waitForSelector('.projets-fenetre'); });
When(/^je crée un nouveau projet « (.+) »$/, async function (nom) {
  const p = await this.p();
  await p.click('.projets-nouveau'); await p.fill('.projets-champ', nom); await p.click('.projets-oui');
  await p.waitForSelector('.projets-fenetre', { state: 'detached' });
});
Then("l'atelier ne montre que le bloc 🏁", async function () { egal(await typesEspace(await this.p()), ['quand_lancer'], 'les blocs'); });
Then(/^le projet « (.+) » a gardé une grille de (\d+) × (\d+)$/, async function (nom, c, l) {
  const x = await parNom(await this.p(), nom);
  egal(x && [x.donnees.colonnes, x.donnees.lignes], [+c, +l], `la grille de « ${nom} »`);
});
When(/^je renomme « (.+) » en « (.+) »$/, async function (a, b) {
  const p = await this.p();
  await carte(p, a).locator('.projet-renommer').click();
  await p.fill('.projets-champ', b); await p.press('.projets-champ', 'Enter');
  await p.waitForTimeout(150);
});
When(/^je duplique « (.+) »$/, async function (nom) {
  const p = await this.p();
  this.v.duplique = await parNom(p, nom);
  await carte(p, nom).locator('.projet-dupliquer').click();
  await p.waitForTimeout(150);
});
Then(/^il y a un projet « (.+) » identique$/, async function (nom) {
  const x = await parNom(await this.p(), nom);
  verifier(x && memes(x.donnees, this.v.duplique.donnees), `pas de copie identique « ${nom} »`);
});
When(/^je veux jeter « (.+) » et je réponds (Non|Oui)$/, async function (nom, r) {
  const p = await this.p();
  await carte(p, nom).locator('.projet-supprimer').click();
  await p.waitForSelector('.projets-question');
  await p.click(r === 'Oui' ? '.projets-oui' : '.projets-non');
  await p.waitForTimeout(150);
});
Then(/^le projet « (.+) » existe toujours$/, async function (nom) { verifier(await parNom(await this.p(), nom), `« ${nom} » a disparu`); });
Then(/^le projet « (.+) » n'existe plus$/, async function (nom) { verifier(!(await parNom(await this.p(), nom)), `« ${nom} » existe encore`); });
Then(/^le bouton pour jeter « (.+) » est grisé$/, async function (nom) { verifier(await carte(await this.p(), nom).locator('.projet-supprimer').isDisabled(), 'le bouton pour jeter n\'est pas grisé'); });
When(/^j'ouvre « (.+) »$/, async function (nom) {
  const p = await this.p();
  this.v.avant = { ...(this.v.avant || {}), [nom]: await parNom(p, nom) };
  await carte(p, nom).locator('.projet-ouvrir').click();
  await p.waitForSelector('.projets-fenetre', { state: 'detached' });
});
Then(/^« (.+) » n'a pas changé d'un octet$/, async function (nom) { verifier(memes(await parNom(await this.p(), nom), this.v.avant[nom]), `« ${nom} » a changé`); });

// (labo des circuits) la LED de trop a grillé
