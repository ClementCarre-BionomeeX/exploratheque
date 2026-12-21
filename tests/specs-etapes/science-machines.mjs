// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs « La machine mystère » et « L'atelier des machines mystères » (specs/science/methode/machine-mystere.feature,
// atelier-machines.feature). Le moteur rayons/science/methode/machines.js est partagé avec un autre projet : on le LIT seulement.
// Les gestes généraux (ouvrir un livre, toucher un bouton, lire l'appli) sont dans vivant-commun.mjs.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, net } from './monde.mjs';
import { visible, jusqua } from './vivant-commun.mjs';

const M = await imp('rayons/science/methode/machines.js');
const A = await imp('rayons/science/methode/atelier-regles.js');
const L = await imp('rayons/science/methode/labo.js');
const B = await imp('rayons/science/methode/briques.js');

const NOMS_MACHINES = { 'n° 1': 'wason', 'n° 2': 'dizaines', 'n° 3': 'piege', 'n° 4': 'sommet' };
const triplet = (s) => s.split(/\s*[–-]\s+|\s+–\s*/).map((x) => Number(x.replace('−', '-').trim()));
const ouiNon = (s) => s === 'OUI';
const idee = (niv, texte) => {
  const id = niv.idees.find((i) => M.reglesDe(niv)[i].texte === texte);
  if (!id) throw new Error(`pas d'idée « ${texte} » dans la liste de cette machine (${niv.idees.map((i) => M.reglesDe(niv)[i].texte).join(' | ')})`);
  return id;
};
const textes = (niv, ids) => ids.map((i) => M.reglesDe(niv)[i].texte);

// ===================== Le moteur des machines (Node) =====================
Given(/^la machine mystère (n° \d) du livre, dans le moteur$/, function (n) { this.v.niv = M.niveau(NOMS_MACHINES[n]); this.v.tests = []; verifier(this.v.niv, `pas de machine ${n}`); });
Then(/^son exemple de départ est « (.+) », et elle lui répond OUI$/, function (t) {
  egal(M.ecrireNombres(this.v.niv.exemple), t, "l'exemple de départ");
  egal(M.repondre(this.v.niv, this.v.niv.exemple), true, "la réponse à l'exemple");
});
Then(/^elle propose (\d+) idées possibles, toutes d'accord avec son exemple$/, function (n) {
  egal(this.v.niv.idees.length, +n, 'idées de la liste');
  egal(M.ideesVivantes(this.v.niv, []).length, +n, "idées d'accord avec l'exemple");
});
Then(/^à « (.+) » elle répond (OUI|NON)$/, function (t, r) { egal(M.repondre(this.v.niv, triplet(t)), ouiNon(r), `la réponse à ${t}`); });
When(/^je lui fais tester « (.+) » en pariant (OUI|NON)$/, function (t, pari) {
  const tt = triplet(t);
  verifier(M.valable(this.v.niv, tt), `essai refusé : ${t}`);
  const avant = M.ideesVivantes(this.v.niv, this.v.tests);
  const test = { t: tt, oui: M.repondre(this.v.niv, tt), pari: ouiNon(pari) };
  this.v.eliminees = M.eliminees(this.v.niv, avant, test);
  this.v.tests.push(test);
});
Then(/^ce test élimine (\d+) idées? :$/, function (n, table) {
  egal(this.v.eliminees.length, +n, 'idées éliminées');
  egal(textes(this.v.niv, this.v.eliminees).sort(), table.raw().map((l) => l[0]).sort(), 'les idées éliminées');
});
Then("ce test n'élimine aucune idée", function () { egal(this.v.eliminees, [], 'idées éliminées'); });
Then(/^il reste (\d+) idées? possibles? :$/, function (n, table) {
  const v = M.ideesVivantes(this.v.niv, this.v.tests);
  egal(v.length, +n, 'idées encore possibles');
  egal(textes(this.v.niv, v).sort(), table.raw().map((l) => l[0]).sort(), 'les idées encore possibles');
});
Then(/^le bilan compte (\d+) tests?, dont (\d+) qui cherchai(?:en)?t le NON, et (\d+) surprises?$/, function (n, non, s) {
  const b = M.bilan(this.v.tests);
  egal([b.n, b.chercheNon, b.surprises], [+n, +non, +s], 'le bilan [tests, cherchent le NON, surprises]');
});
Then(/^un essai de (deux nombres|trois nombres dont 1 000|trois nombres entiers entre −999 et 999) est (refusé|accepté)$/, function (quoi, etat) {
  const t = { 'deux nombres': [1, 2], 'trois nombres dont 1 000': [1, 2, 1000], 'trois nombres entiers entre −999 et 999': [-999, 0, 999] }[quoi];
  egal(M.valable(this.v.niv, t), etat === 'accepté', `l'essai ${t}`);
});
Then(/^annoncer « (.+) » sans avoir rien testé donne le contre-exemple « (.+) » : l'idée dit (OUI|NON), la machine dit (OUI|NON)$/, function (texte, t, i, m) {
  const ex = M.contreExemple(this.v.niv, idee(this.v.niv, texte), []);
  verifier(ex, 'pas de contre-exemple');
  egal([M.ecrireNombres(ex.t), ex.idee, ex.machine, ex.deja], [t, ouiNon(i), ouiNon(m), false], 'le contre-exemple');
});
Then(/^annoncer « (.+) » ne donne aucun contre-exemple : c'est la règle cachée$/, function (texte) {
  egal(M.contreExemple(this.v.niv, idee(this.v.niv, texte), this.v.tests), null, 'le contre-exemple');
});
Then(/^annoncer « (.+) » me renvoie à mon propre test « (.+) », qui l'éliminait déjà$/, function (texte, t) {
  const ex = M.contreExemple(this.v.niv, idee(this.v.niv, texte), this.v.tests);
  egal([M.ecrireNombres(ex.t), ex.deja], [t, true], 'le contre-exemple');
});

// ----- le plan d'expérience (moteur) -----
When("je prépare ce plan d'expérience pour l'idée « chaque nombre = celui d'avant + 2 » :", function (table) {
  this.v.plan = table.hashes().map((l) => ({ t: triplet(l.test), pari: ouiNon(l['mon idée prédit']) }));
});
Then(/^un plan compte de (\d+) à (\d+) tests$/, function (a, b) { egal([M.PLAN.min, M.PLAN.max], [+a, +b], 'les bornes du plan'); });
Then(/^mon plan contient (\d+) tests où mon idée dit NON$/, function (n) { egal(M.nbNonPredits(this.v.plan), +n, 'tests « NON »'); });
Then(/^avant de lancer, la seule idée de la liste qui prédit exactement mes paris est « (.+) »$/, function (texte) {
  egal(textes(this.v.niv, M.ideesCompatibles(this.v.niv, this.v.plan)), [texte], 'idées compatibles avec les paris');
});
Then(/^une fois lancé, le plan contredit mon idée aux lignes (.+)$/, function (lignes) {
  const r = M.evaluerPlan(this.v.niv, this.v.plan);
  egal(r.refutee, true, 'idée contredite');
  egal(r.refutantes.map((i) => i + 1), lignes.split(/\s*(?:,|et)\s*/).map(Number), 'lignes ✘');
});

// ----- la bibliothèque de l'atelier, le défi, la machine du jour (moteur) -----
Then(/^la bibliothèque de l'atelier compte (\d+) machines : (.+)$/, function (n, detail) {
  egal(A.BIBLIOTHEQUE.length, +n, 'machines de la bibliothèque');
  const noms = { nombres: 'nombres', tuiles: 'formes et couleurs', mots: 'mots', cartes: 'cartes à jouer', des: 'dés' };
  egal(Object.keys(noms).map((m) => `${A.parMonde(m).length} ${noms[m]}`).join(', '), detail, 'par monde');
});
Then(/^(\d+) machines de la bibliothèque sont « 😈 vicieuses mais justes »$/, function (n) { egal(A.BIBLIOTHEQUE.filter((e) => e.vicieuse).length, +n, 'machines vicieuses'); });
Then("l'exemple de départ de chaque machine de la bibliothèque fait bien dire OUI à sa règle", function () {
  for (const e of A.BIBLIOTHEQUE) { const m = A.machineDeBibliotheque(e); verifier(m.f(m.exemple) === true, `${e.id} : l'exemple ${m.exemple} ne dit pas OUI`); }
});
Then(/^au défi, (\d+) tests dont (\d+) qui cherchaient le NON, règle (prouvée|trouvée sans preuve), valent (\d+) points$/, function (t, non, p, pts) {
  egal(A.scoreDefi({ tests: +t, chercheNon: +non, prouvee: p === 'prouvée' }), +pts, 'le score du défi');
});
Then(/^la machine du jour du (\d{4}-\d{2}-\d{2}) est la même pour tout le monde, et celle du lendemain (\d{4}-\d{2}-\d{2}) est différente$/, function (a, b) {
  egal(A.machineDuJour(a).texte, A.machineDuJour(a).texte, 'deux tirages du même jour');
  verifier(A.machineDuJour(a).texte !== A.machineDuJour(b).texte || A.planDuJour(a).monde !== A.planDuJour(b).monde, 'la machine du lendemain est la même');
});
Then(/^la machine du jour du lundi (\d{4}-\d{2}-\d{2}) est de niveau (\d), celle du samedi (\d{4}-\d{2}-\d{2}) de niveau (\d)$/, function (a, na, b, nb) {
  egal([new Date(a).getUTCDay(), new Date(b).getUTCDay()], [1, 6], 'les jours de la semaine [lundi = 1, samedi = 6]');
  egal([A.planDuJour(a).niveau, A.planDuJour(b).niveau], [+na, +nb], 'les niveaux');
});
Then(/^une machine inventée avec la même graine est deux fois la même, et son exemple lui fait dire OUI$/, function () {
  for (const [m, n, g] of [['des', 2, 777], ['nombres', 1, 5], ['mots', 3, 42], ['cartes', 4, 9], ['tuiles', 2, 31]]) {
    const a = A.machineInventee(m, n, g), b = A.machineInventee(m, n, g);
    egal(a.texte, b.texte, `machine inventée ${m} ${n} ${g}`);
    egal(a.f(a.exemple), true, `l'exemple de la machine inventée ${m} ${n} ${g}`);
  }
});

// ----- le mode scientifique (moteur : labo.js + briques.js) -----
const regle = (abrege, monde = 'nombres') => B.lire(monde, abrege);
const ABREGES = { 'Chaque nombre est celui d\'avant + 2': 'tout pas:2', 'Les trois nombres montent': 'tout monte', 'Chaque nombre est pair': 'chaque pair', 'Chaque nombre n\'est pas impair': 'chaque !impair' };
const modele = (texte) => {
  verifier(ABREGES[texte], `modèle inconnu des specs : « ${texte} »`);
  const r = regle(ABREGES[texte]);
  egal(B.texteRegle(r), texte, 'le modèle, relu en français par le moteur');
  return r;
};
Given("la machine 2 – 4 – 6 du mode scientifique, dans le moteur", function () { this.v.mw = L.machineWason(); egal(this.v.mw.texte, 'Les trois nombres montent', 'la règle cachée'); });
Then(/^le modèle « (.+) » est contredit par l'essai « (.+) » de mon carnet \(la machine a dit (OUI|NON)\)$/, function (texte, t, r) {
  const c = L.contreditCarnet(this.v.mw, B.compiler(modele(texte)), [{ t: triplet(t), oui: ouiNon(r) }]);
  verifier(c, 'le carnet ne contredit pas ce modèle');
  egal([c.t, c.oui, c.modele], [triplet(t), ouiNon(r), !ouiNon(r)], "l'essai qui contredit");
});
Then(/^le modèle « (.+) » (prédit comme la machine sur tous les cas|ne prédit pas comme la machine)$/, function (texte, quoi) {
  egal(L.equivalent(this.v.mw, B.compiler(modele(texte))), quoi.startsWith('prédit'), 'même prédictions que la machine');
});
Then(/^la machine pose (\d+) nouvelles questions à chaque modèle soumis$/, function (n) { egal(L.NB_QUESTIONS, +n, 'questions par soumission'); });
Then(/^« (.+) » et « (.+) » disent OUI et NON exactement aux mêmes essais : c'est la même règle$/, function (a, b) {
  verifier(!B.desaccord(B.essaisDe('nombres'), B.compiler(modele(a)), B.compiler(modele(b))), 'les deux règles ne sont pas d\'accord partout');
});
Then(/^le modèle « (.+) » compte (\d+) blocs?, et « (.+) » en compte (\d+)$/, function (a, na, b, nb) {
  const r2 = b === 'Chaque nombre est pair ET chaque nombre n\'est pas impair' ? regle('chaque pair et chaque !impair') : modele(b);
  egal([B.tailleRegle(modele(a)), B.tailleRegle(r2)], [+na, +nb], 'le nombre de blocs');
});

// ===================== Dans le navigateur : la machine du livre et de l'atelier =====================
/** Les trois champs de l'essai (vraie saisie), dans le panneau guidé ou dans le labo, celui qui est visible */
async function ecrireEssai(m, t) {
  const p = await m.p();
  const c = p.locator('.appli input.mt-champ:visible');
  egal(await c.count(), 3, "champs de l'essai visibles");
  const v = triplet(t);
  for (let i = 0; i < 3; i++) await c.nth(i).fill(String(v[i]));
}
When(/^j'écris l'essai « (.+) » dans la machine mystère et je teste en pariant (OUI|NON)$/, async function (t, pari) {
  const p = await this.p();
  await ecrireEssai(this, t);
  await p.locator('.appli button.mt-tester:visible', { hasText: `je parie ${pari}` }).click();
  await p.waitForTimeout(300);
});
When(/^j'annonce à la machine mystère la règle « (.+) »$/, async function (texte) {
  const p = await this.p();
  await p.locator('.appli button:visible', { hasText: '💡 Je connais la règle !' }).first().click();
  await p.locator('.appli button.mt-idee:visible', { hasText: texte }).first().click();
  await p.waitForTimeout(300);
});
Then(/^le verdict de la machine mystère dit « (.+) »$/, async function (t) {
  await jusqua(() => visible(this, '.appli .mt-verdict'), (x) => net(x).includes(net(t)), (x) => `le verdict ne dit pas « ${t} » ; il dit : « ${net(x).slice(0, 600)} »`, 8000);
});
Then(/^la liste des idées de la machine mystère marque (\d+) idées encore possibles sur (\d+)$/, async function (n, sur) {
  const p = await this.p();
  const t = net(await visible(this, '.page-droite .appli'));
  verifier(t.includes(`Les idées de la liste encore possibles : ${n} sur ${sur}`), `la liste dit autre chose : « ${(t.match(/Les idées de la liste[^✂✅]*/) || [''])[0]} »`);
  egal((t.match(/✅/g) || []).length, +n, 'idées marquées ✅');
});
Then(/^l'étoile de la machine (n° \d) est gagnée$/, async function (n) {
  egal(await (await this.p()).evaluate((id) => id in window.livre.reussites(), NOMS_MACHINES[n]), true, `le trophée de la machine ${n}`);
});
Then("la règle cachée de la machine mystère n'est écrite nulle part à l'écran", async function () {
  const p = await this.p();
  const t = await p.evaluate(() => (window.livre.app.machine || window.livre.app.niv || {}).texte);
  const regleCachee = t || M.REGLES[await p.evaluate(() => window.livre.app.niv.regle)].texte;
  // la liste des idées peut la contenir (parmi les autres) : on regarde tout le reste de l'écran
  const ecran = await p.evaluate(() => { const c = document.querySelector('.double-page').cloneNode(true); c.querySelectorAll('.mt-idees, .mt-choix, .mt-idee').forEach((x) => x.remove()); return c.innerText; });
  verifier(!net(ecran).includes(net(regleCachee)), `la règle « ${regleCachee} » est lisible à l'écran`);
});

// ----- le mode scientifique dans l'atelier -----
When(/^j'écris l'essai « (.+) » dans le carnet de laboratoire et je touche « 🔬 Faire l'essai »$/, async function (t) {
  const p = await this.p();
  await ecrireEssai(this, t);
  await p.locator('.at-labo button:visible', { hasText: "Faire l'essai" }).click();
  await p.waitForTimeout(300);
});
/** (les blocs Blockly se posent ici par l'éditeur de l'appli, pas au doigt : le geste « toucher un bloc » est testé par tests/science-machines.cjs) */
When(/^le modèle « (.+) » est posé en blocs dans l'éditeur du mode scientifique$/, async function (texte) {
  const p = await this.p();
  modele(texte);
  await p.evaluate(async (x) => { const Bq = await import('./rayons/science/methode/briques.js'); window.livre.app.labo.editeur.poser(Bq.versArbre(Bq.lire('nombres', x))); }, ABREGES[texte]);
  await jusqua(() => visible(this, '.at-labo .br-apercu'), (x) => net(x).includes(`« ${texte} »`), (x) => `l'aperçu ne relit pas le modèle : « ${net(x)} »`, 8000);
});
When("je soumets mon modèle à la machine", async function () { const p = await this.p(); await p.click('.lb-soumettre'); await p.waitForTimeout(400); });
When(/^je prédis les (\d+) nouvelles questions (comme mon modèle|en me trompant exprès à la première)$/, async function (n, comment) {
  const p = await this.p();
  let k = 0;
  for (; k < 8; k++) {
    const q = await p.evaluate(() => window.livre.app.labo.questionEnCours());
    if (!q) break;
    const dire = comment === 'comme mon modèle' ? q.modele : (k === 0 ? !q.modele : q.modele);
    await p.click(dire ? '.lb-predit-oui' : '.lb-predit-non');
    await p.waitForTimeout(120);
  }
  egal(k, +n, 'questions posées');
});
Then(/^le verdict du mode scientifique dit « (.+) »$/, async function (t) {
  await jusqua(() => visible(this, '.at-labo .lb-verdict'), (x) => net(x).includes(net(t)), (x) => `le verdict ne dit pas « ${t} » ; il dit : « ${net(x).slice(0, 700)} »`, 8000);
});
Then(/^l'histoire de mon modèle raconte (\d+) versions?, dont « (.+) »$/, async function (n, t) {
  const p = await this.p();
  egal(await p.locator('.lb-versions li').count(), +n, 'versions dans l\'histoire');
  verifier(net(await visible(this, '.lb-versions')).includes(net(t)), `l'histoire ne dit pas « ${t} » : « ${net(await visible(this, '.lb-versions')).slice(0, 500)} »`);
});
Then("le mode scientifique n'écrit jamais « bonne règle », « prouvé », « juste » ni « modèle vrai »", async function () {
  // (les blocs eux-mêmes disent « tout ceci est vrai », « c'est vrai : … » : ce n'est pas un jugement sur le modèle)
  const t = net(await visible(this, '.at-labo')).replace(/jamais « vrai »/g, '').replace(/tout ceci est vrai/g, '').replace(/c'est vrai :/g, '');
  const m = t.match(/bonne règle|prouvé|\bjuste\b|\bcorrect|modèle (est )?vrai|est vrai\b/i);
  verifier(!m, `le mode scientifique écrit « ${m && m[0]} »`);
});
