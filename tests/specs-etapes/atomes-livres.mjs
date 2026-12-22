// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des livres du rayon Atomes (specs/atomes/02 à 05) : le tableau des 118 éléments, les fiches,
// le duel et « Qui suis-je ? ». Les étapes communes (ouvrir un livre, page de gauche, bulle, hypothèse)
// sont dans probas-outils.mjs et commun-hypothese.mjs.
import { Given, When, Then } from '@cucumber/cucumber';
import { verifier, egal, net } from './monde.mjs';
import { allerPage } from './commun-livre.mjs';
import { texteVisible, attendreTexte, contient } from './probas-outils.mjs';

async function patienter(p, fn, message, ms = 10000) {
  const fin = Date.now() + ms;
  for (;;) { if (await fn()) return; if (Date.now() > fin) throw new Error(typeof message === 'function' ? await message() : message); await p.waitForTimeout(150); }
}

// ---------------------------------------------------------------- le tableau
const caseDe = (p, nom) => p.locator(`.at-tableau .at-case[aria-label^="${nom}, numéro "]`);
Then(/^le tableau périodique montre (\d+) cases$/, async function (n) { egal(await (await this.p()).locator('.at-tableau .at-case').count(), n, 'cases du tableau'); });
Then(/^la ligne d'aide du tableau dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.at-info', t, "la ligne d'aide du tableau", 8000); });
Then(/^(\d+) cases du tableau sont surlignées$/, async function (n) {
  const p = await this.p();
  await patienter(p, async () => (await p.locator('.at-tableau .at-case.marque').count()) === n, async () => `cases surlignées : ${await p.locator('.at-tableau .at-case.marque').count()}, attendu ${n}`, 5000);
});
Then(/^la case « (.+) » du tableau est surlignée$/, async function (nom) {
  const c = caseDe(await this.p(), nom);
  verifier(await c.count(), `pas de case « ${nom} »`);
  verifier(await c.evaluate((b) => b.classList.contains('marque')), `la case « ${nom} » n'est pas surlignée`);
});
Then(/^la case « (.+) » est rangée (?:sous|dans) le tableau, à la ligne (\d+)$/, async function (nom, ligne) {
  egal(await caseDe(await this.p(), nom).evaluate((b) => b.style.gridRow.split(' ')[0]), String(ligne), `la ligne de « ${nom} »`);
});
Then(/^la légende du tableau dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.at-legende', t, 'la légende', 8000); });
Then(/^le tableau est colorié selon « (.+) »$/, async function (nom) {
  const p = await this.p();
  await patienter(p, async () => net(await p.locator('.at-proprietes button.actif').innerText()) === net(nom), async () => `le tableau est colorié selon « ${await p.locator('.at-proprietes button.actif').innerText()} », attendu « ${nom} »`, 8000);
});
When(/^je touche la case « (.+) » du tableau$/, async function (nom) {
  const p = await this.p();
  await caseDe(p, nom).click();
  await p.waitForTimeout(200);
});
When(/^je colorie le tableau selon « (.+) »$/, async function (nom) {
  const p = await this.p();
  await p.locator('.at-proprietes button', { hasText: nom }).first().click();
  await p.waitForTimeout(200);
});
Then(/^le bouton « ✖ Effacer la sélection » du tableau est grisé$/, async function () { verifier(await (await this.p()).locator('.at-effacer').isDisabled(), 'le bouton « Effacer la sélection » est utilisable'); });
Then(/^la fiche qui s'ouvre commence par « (.+) »$/, async function (titre) {
  const p = await this.p();
  await p.waitForURL(/l=atomes\/element/, { timeout: 20000 });
  await p.waitForFunction(() => window.livre && window.livre.app, null, { timeout: 30000 });
  await attendreTexte(p, '.page-gauche', titre, 'la fiche', 10000);
});

// ---------------------------------------------------------------- les fiches
Given(/^la fiche de l'élément n° (\d+) ouverte à la page « (.+) »$/, async function (z, page) {
  await this.ouvrirLivre(`atomes/element&z=${z}&cle=atomes/element-${z}`);
  await allerPage(this, page);
});
const thermoMasque = (p) => p.evaluate(() => { const c = document.querySelector('.page-droite [data-carte="thermo"]'); return !!c && c.classList.contains('at-masque'); });
Then("le thermomètre de la fiche est caché tant que je n'ai pas répondu", async function () { verifier(await thermoMasque(await this.p()), 'le thermomètre est déjà visible'); });
Then('le thermomètre de la fiche est visible', async function () {
  const p = await this.p();
  await patienter(p, async () => !(await thermoMasque(p)), 'le thermomètre reste caché');
});
Then('la page ne pose aucune hypothèse', async function () { egal(await (await this.p()).locator('.hypothese:visible').count(), 0, 'hypothèses sur la page'); });

// ---------------------------------------------------------------- le duel
/** Pose les deux cartes du dessus (par l'appli du livre : le paquet est mélangé au hasard) */
async function poserDuel(p, moi, lui, fin = false) {
  const r = await p.evaluate(({ moi, lui, fin }) => {
    const app = window.livre.app;
    const tout = [...app.joueur, ...app.ordi];
    const a = tout.find((e) => e.nom === moi), b = tout.find((e) => e.nom === lui);
    if (!a || !b) return false;
    const reste = tout.filter((e) => e !== a && e !== b);
    if (fin) { app.joueur = [a, ...reste]; app.ordi = [b]; } else {
      app.joueur = [a, ...reste.filter((_, i) => i % 2 === 0)]; app.ordi = [b, ...reste.filter((_, i) => i % 2 === 1)];
    }
    app.dessiner();
    return true;
  }, { moi, lui, fin });
  verifier(r, `cartes introuvables : « ${moi} » ou « ${lui} »`);
}
Given(/^une manche du duel où ma carte est « (.+) » et celle de l'ordinateur « (.+) »$/, async function (moi, lui) { await poserDuel(await this.p(), moi, lui); });
Given(/^une fin de duel où l'ordinateur n'a plus que « (.+) » face à mon « (.+) »$/, async function (lui, moi) { await poserDuel(await this.p(), moi, lui, true); });
Then(/^le score du duel dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.at-duel .at-score', t, 'le score', 5000); });
Then(/^ma carte du duel propose (\d+) caractéristiques à toucher$/, async function (n) { egal(await (await this.p()).locator('.at-table-jeu .at-carte li button').count(), n, 'caractéristiques à toucher'); });
Then("la carte de l'ordinateur est face cachée", async function () { egal(await (await this.p()).locator('.at-table-jeu .at-carte .dos-carte').count(), 1, 'cartes face cachée'); });
const ligneStat = (p, nom) => p.locator('.at-table-jeu > div').first().locator('.at-carte li', { hasText: nom }).first();
When(/^je joue la caractéristique « (.+) » de ma carte$/, async function (nom) {
  const p = await this.p();
  await ligneStat(p, nom).locator('button').click();
  await p.waitForTimeout(200);
});
Then(/^ma carte du duel affiche « (.+) » pour « (.+) »$/, async function (v, nom) { egal(net(await ligneStat(await this.p(), nom).locator('b').innerText()), v, `la valeur de « ${nom} »`); });
Then(/^la caractéristique « (.+) » est marquée gagnante sur ma carte et perdante sur celle de l'ordinateur$/, async function (nom) {
  const p = await this.p();
  const cl = (k) => p.locator('.at-table-jeu > div').nth(k).locator('.at-carte li', { hasText: nom }).first().getAttribute('class');
  egal(await cl(0), 'gagne', 'ma carte'); egal(await cl(1), 'perd', "la carte de l'ordinateur");
});
Then(/^la planche à imprimer montre (\d+) cartes$/, async function (n) {
  const p = await this.p();
  await patienter(p, async () => (await p.locator('.at-planche .at-carte').count()) === n, async () => `cartes sur la planche : ${await p.locator('.at-planche .at-carte').count()}, attendu ${n}`, 5000);
});
When(/^je demande les cartes du n° (\d+) au n° (\d+)$/, async function (a, b) {
  const p = await this.p();
  const champs = p.locator('.at-planche-zone input[type=number]');
  await champs.nth(0).fill(String(a)); await champs.nth(0).dispatchEvent('change');
  await champs.nth(1).fill(String(b)); await champs.nth(1).dispatchEvent('change');
});

// ---------------------------------------------------------------- qui suis-je ?
const quiz = (p) => p.evaluate(() => { const a = window.livre.app; return { cible: a.cible.nom, symbole: a.cible.symbole, nb: a.indices.length, vus: a.vus, score: a.score, record: a.record, choix: a.choix.map((e) => e.nom) }; });
Then(/^la liste « 📚 Les indices lus » montre (\d+) indices?$/, async function (n) {
  const p = await this.p();
  await patienter(p, async () => (await p.locator('.at-indices li').count()) === n, async () => `indices lus : ${await p.locator('.at-indices li').count()}, attendu ${n}`, 5000);
});
Then(/^mon hypothèse propose (\d+) éléments$/, async function (n) { egal(await (await this.p()).locator('.at-quiz .hyp-carte').count(), n, 'éléments proposés'); });
Then(/^le niveau « (.+) » du quiz est choisi$/, async function (nom) { egal(net(await (await this.p()).locator('.at-quiz .rangee button.petit.actif').innerText()), nom, 'le niveau'); });
Then(/^les raisons de mon hypothèse reprennent les (\d+) indices lus$/, async function (n) {
  const p = await this.p();
  const lus = (await p.locator('.at-indices li').allInnerTexts()).map(net);
  const raisons = (await p.locator('.at-quiz .hyp-raison').allInnerTexts()).map(net);
  egal(lus.length, n, 'indices lus');
  egal(raisons.join(' | '), lus.join(' | '), 'les raisons proposées');
});
When('je demande tous les indices du quiz', async function () {
  const p = await this.p();
  const b = p.locator('.at-quiz button', { hasText: 'Un indice de plus' });
  for (let i = 0; i < 20 && !(await b.isDisabled()); i++) { await b.click(); await p.waitForTimeout(60); }
  const q = await quiz(p);
  egal(await p.locator('.at-indices li').count(), q.nb, 'tous les indices sont lus');
});
Then(/^le dernier indice lu dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.at-indices li').last().innerText(), t, 'le dernier indice'); });
Then(/^le bouton « 💡 Un indice de plus » du quiz est grisé$/, async function () { verifier(await (await this.p()).locator('.at-quiz button', { hasText: 'Un indice de plus' }).isDisabled(), 'le bouton « Un indice de plus » est encore utilisable'); });
When('je choisis le bon élément du quiz', async function () {
  const p = await this.p();
  this.v.quiz = await quiz(p);
  await p.locator('.at-quiz .hyp-carte', { hasText: `${this.v.quiz.symbole} · ${this.v.quiz.cible}` }).first().click();
});
When('je choisis un autre élément que le bon dans le quiz', async function () {
  const p = await this.p();
  this.v.quiz = await quiz(p);
  this.v.autre = this.v.quiz.choix.find((n) => n !== this.v.quiz.cible);
  await p.locator('.at-quiz .hyp-carte').filter({ hasText: new RegExp(` · ${this.v.autre}$`) }).first().click();
});
const comparaisonQuiz = async (p) => { const c = p.locator('.at-quiz .hyp-comparaison'); await c.waitFor({ timeout: 15000 }); return net(await c.innerText()); };
Then(/^la comparaison du quiz dit « C'est bien » et « trouvé avec 1 indice : \+ » autant de points qu'il y avait d'indices$/, async function () {
  const t = await comparaisonQuiz(await this.p());
  const q = this.v.quiz;
  contient(t, "C'est bien l", 'la comparaison'); contient(t, q.cible, 'la comparaison');
  contient(t, `trouvé avec 1 indice : +${q.nb} point${q.nb > 1 ? 's' : ''}.`, 'la comparaison');
});
Then("le score du quiz a augmenté d'autant, et le record aussi", async function () {
  const p = await this.p();
  const q = await quiz(p);
  egal(q.score, this.v.quiz.score + this.v.quiz.nb, 'le score'); egal(q.record, q.score, 'le record');
});
Then("le lien « Fiche : » de l'élément trouvé apparaît", async function () {
  const p = await this.p();
  await attendreTexte(p, '.at-quiz .at-fiche-cible', `Fiche : ${this.v.quiz.cible}`, 'le lien vers la fiche', 5000);
});
Then('la comparaison du quiz nomme mon hypothèse et le bon élément', async function () {
  const t = await comparaisonQuiz(await this.p());
  verifier(t.startsWith('Ton hypothèse : l'), `la comparaison commence par « ${t.slice(0, 60)} »`);
  contient(t, this.v.autre, 'la comparaison'); contient(t, "C'était l", 'la comparaison'); contient(t, this.v.quiz.cible, 'la comparaison');
});
Then("elle montre l'indice qui ne collait pas, ou dit qu'il fallait un indice de plus", async function () {
  const p = await this.p();
  const t = await comparaisonQuiz(p);
  const contre = t.includes('Un indice déjà lu ne collait pas avec');
  const plus = t.includes('il fallait un indice de plus pour les départager') && t.includes('Quand deux suspects collent, demander un indice vaut mieux que deviner.');
  verifier(contre !== plus, `la comparaison ne dit ni l'un ni l'autre (ou les deux) : « ${t} »`);
  if (contre) verifier((await p.locator('.at-quiz .at-contre li').count()) >= 1, "pas d'indice contradictoire montré");
});

// ---------------------------------------------------------------- c'est quoi, un atome ?
Then(/^le bouton « 🔍 Zoomer ×10 » du grand zoom est (grisé|utilisable)$/, async function (etat) {
  const b = (await this.p()).locator('.page-droite button', { hasText: 'Zoomer ×10' });
  egal(await b.isDisabled(), etat === 'grisé', 'le bouton « Zoomer ×10 » est grisé');
});
When(/^je touche « 🔍 Zoomer ×10 » jusqu'à ce que le bouton se grise$/, async function () {
  const p = await this.p();
  const b = p.locator('.page-droite button', { hasText: 'Zoomer ×10' });
  let n = 0;
  while (!(await b.isDisabled())) { verifier(++n <= 20, 'le bouton « Zoomer ×10 » ne se grise jamais'); await b.click(); await p.waitForTimeout(700); }
  this.v.zooms = n;
});
const COMPTE = { proton: 'proton', neutron: 'neutron', 'électron': 'électron' };
const compteDe = (p, quoi) => p.evaluate((q) => {
  const moins = [...document.querySelectorAll(`.page-droite button[aria-label="enlever un ${q}"]`)].find((b) => b.getClientRects().length);
  let n = moins && moins.nextElementSibling;
  while (n && n.tagName === 'BUTTON') n = n.nextElementSibling;
  const v = n ? parseInt(n.textContent, 10) : NaN;
  return Number.isNaN(v) ? null : v;
}, quoi);
Then(/^le constructeur d'atomes montre (\d+) protons?, (\d+) neutrons? et (\d+) électrons?$/, async function (a, b, c) {
  const p = await this.p();
  egal(await compteDe(p, 'proton'), a, 'protons'); egal(await compteDe(p, 'neutron'), b, 'neutrons'); egal(await compteDe(p, 'électron'), c, 'électrons');
});
When(/^je touche le bouton « ((?:ajouter|enlever) un (?:proton|neutron|électron)) » du constructeur$/, async function (nom) {
  const p = await this.p();
  await p.locator(`.page-droite button[aria-label="${nom}"]:visible`).click();
  await p.waitForTimeout(150);
});
When(/^je construis un atome de (\d+) protons?, (\d+) neutrons? et (\d+) électrons? avec les boutons du constructeur$/, async function (a, b, c) {
  const p = await this.p();
  for (const [quoi, voulu] of [['proton', a], ['neutron', b], ['électron', c]]) {
    const depart = await compteDe(p, COMPTE[quoi]);
    verifier(depart !== null, `compteur de ${quoi}s illisible`);
    const bouton = p.locator(`.page-droite button[aria-label="${voulu > depart ? 'ajouter' : 'enlever'} un ${quoi}"]:visible`);
    for (let i = 0; i < Math.abs(voulu - depart); i++) await bouton.click();
    egal(await compteDe(p, COMPTE[quoi]), voulu, `${quoi}s après les touchers`);
  }
  await p.waitForTimeout(200);
});
When(/^je choisis la règle « (.+) » et j'écris autant de neutrons que l'élément a de protons$/, async function (regle) {
  const p = await this.p();
  const t = await texteVisible(p, '.page-droite .appli');
  const m = /avec (\d+) protons?/.exec(t);
  verifier(m, `nombre de protons introuvable dans « ${t.slice(0, 200)} »`);
  this.v.protons = Number(m[1]);
  await p.locator('.atm-hypo-regle', { hasText: regle }).click();
  await p.locator('.atm-hypo-nombre').fill(String(this.v.protons));
  await p.locator('.atm-hypo-nombre').dispatchEvent('change');
});
Then('le verdict sur mes neutrons compare mon nombre à ceux de la nature', async function () {
  const p = await this.p();
  await attendreTexte(p, '.page-droite .appli', `Tu as dit ${this.v.protons}, la nature en met`, 'le verdict', 8000);
});
When(/^je touche l'atome n° (\d+) puis l'atome n° (\d+) du jeu des mains$/, async function (a, b) {
  const p = await this.p();
  const pions = p.locator('.page-droite .atm-pion');
  await pions.nth(a - 1).click(); await p.waitForTimeout(150);
  await pions.nth(b - 1).click(); await p.waitForTimeout(300);
});

// ---------------------------------------------------------------- les matériaux des Anciens
When(/^je mets « (.+) » puis « (.+) » dans le mélangeur de métaux$/, async function (a, b) {
  const p = await this.p();
  for (const n of [a, b]) { await p.locator('.page-droite .an-ing').filter({ hasText: new RegExp(`^${n.replace(/[()]/g, '\\$&')}$`) }).click(); await p.waitForTimeout(250); }
});
/** Une ligne d'une liste d'hypothèses compactes (défi de l'artisan, Lavoisier, élément caché) */
const ligneListe = (p, titre) => p.locator('.page-droite .appli *', { has: p.locator(':scope > .hypothese') }).filter({ hasText: titre }).last();
When(/^je réponds « (.+) » pour « (.+) » dans la liste$/, async function (reponse, titre) {
  const p = await this.p();
  const l = ligneListe(p, titre);
  verifier(await l.count(), `pas de ligne « ${titre} » dans la liste`);
  await l.locator('.hyp-carte', { hasText: reponse }).first().click();
  await p.waitForTimeout(500);
});
Then(/^la ligne « (.+) » de la liste dit « (.+) »$/, async function (titre, t) {
  const p = await this.p();
  const fin = Date.now() + 8000;
  let texte = '';
  for (;;) { texte = net(await ligneListe(p, titre).innerText()); if (texte.includes(net(t)) || Date.now() > fin) break; await p.waitForTimeout(150); }
  contient(texte, t, `la ligne « ${titre} »`);
});
When('je relie les métaux aux planètes :', async function (table) {
  const p = await this.p();
  for (const { 'métal': metal, 'planète': planete } of table.hashes()) {
    await p.locator('.page-droite .an-relie').filter({ hasText: new RegExp(`^${metal}$`) }).click();
    await p.locator('.page-droite .an-relie').filter({ hasText: new RegExp(` ${planete}$`) }).click();
    await p.waitForTimeout(120);
  }
});
Then(/^la vérification des planètes montre (\d+) paires justes$/, async function (n) {
  const p = await this.p();
  await p.waitForTimeout(600);
  const t = await texteVisible(p, '.page-droite .appli');
  const apres = t.slice(t.indexOf('Recommencer'));
  egal((apres.match(/✔️/g) || []).length, n, `paires justes (« ${apres.slice(0, 300)} »)`);
});
When('je range les moments dans cet ordre :', async function (table) {
  const p = await this.p();
  for (const [nom] of table.raw()) { await p.locator('.page-droite .an-evt', { hasText: nom }).first().click(); await p.waitForTimeout(120); }
});

// ---------------------------------------------------------------- la lumière et les couleurs
const exact = (t) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
When(/^je range les couleurs de l'arc dans l'ordre « (.+) »$/, async function (liste) {
  const p = await this.p();
  for (const c of liste.split(',').map((x) => x.trim())) { await p.locator('.page-droite .lu-puce').filter({ hasText: exact(c) }).first().click(); await p.waitForTimeout(80); }
});
When(/^je règle la règle des couleurs sur (\d+) nanomètres$/, async function (nm) {
  const p = await this.p();
  await p.locator('.page-droite .lu-curseur-regle').fill(String(nm));
  await p.waitForTimeout(250);
});
When(/^je touche l'objet « (.+) » sous la lampe$/, async function (nom) {
  const p = await this.p();
  await p.locator('.page-droite .lu-objet').filter({ hasText: exact(nom) }).click();
  await p.waitForTimeout(250);
});
When(/^je règle les lumières de l'écran sur rouge (\d+), vert (\d+) et bleu (\d+)$/, async function (r, v, b) {
  const p = await this.p();
  for (const [nom, val] of [['rouge', r], ['vert', v], ['bleu', b]]) { await p.locator(`.page-droite input[aria-label="lumière ${nom}"]`).fill(String(val)); await p.waitForTimeout(120); }
});
When(/^je verse le pot de peinture « (.+) »$/, async function (nom) {
  const p = await this.p();
  await p.locator('.page-droite .lu-pot').filter({ hasText: exact(nom) }).click();
  await p.waitForTimeout(250);
});
When(/^je mets l'élément « (.+) » dans la flamme$/, async function (symbole) {
  const p = await this.p();
  await p.locator('.page-droite .appli button').filter({ hasText: exact(symbole) }).click();
  await p.waitForTimeout(300);
});
When(/^je choisis la LED « (.+) »$/, async function (nom) {
  const p = await this.p();
  await p.locator('.page-droite .appli button').filter({ hasText: exact(nom) }).click();
  await p.waitForTimeout(250);
});
