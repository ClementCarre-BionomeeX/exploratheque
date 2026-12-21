// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la planche « ✍️ Raconter une histoire » (specs/creer/histoire/*.feature).
import { Given, When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { imp, net, verifier, egal, contient, RACINE } from './monde.mjs';
import { ouvrirCreer, visible, attendre } from './creer-base.mjs';

// ---------------- Gestes communs aux livres d'histoires ----------------
When(/^je touche l'idée « (.+) »$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.appli .hs-idees button:visible, .appli .cp-idees button:visible, .appli button.petit:visible').filter({ hasText: new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) }).first();
  verifier(await b.count(), `pas d'idée « ${t} » à toucher`);
  await b.click(); await p.waitForTimeout(150);
});
When(/^j'ouvre le livre du rayon Créer « (.+) » à la page « (.+) »$/, async function (titre, page) { await ouvrirCreer(this, titre, page); });
Then(/^le bouton « (.+) » ne peut plus être touché$/, async function (t) {
  const b = (await this.p()).locator('.appli button:visible', { hasText: t }).first();
  verifier(await b.isDisabled(), `le bouton « ${t} » se touche encore`);
});
Then(/^le livre est à la page « (.+) »$/, async function (t) {
  egal(await (await this.p()).evaluate(() => window.livre.pages[window.livre.page].titre), t, 'page du livre');
});

// ---------------- Le problème et le méchant ----------------
const CAMPS = { aide: 'aide', empêche: 'empeche' };
async function ranger(p, carte, camp) {
  const c = p.locator('.appli .hs-reserve .hs-role', { hasText: carte }).first();
  verifier(await c.count(), `pas de carte « ${carte} » à ranger`);
  await c.locator(`button[data-camp="${camp}"]`).click();
  await p.waitForTimeout(80);
}
When(/^je range la carte « (.+) » du côté 🚧 de ceux qui empêchent$/, async function (c) { await ranger(await this.p(), c, 'empeche'); });
When('je range les cartes de Plume ainsi :', async function (table) {
  const p = await this.p();
  for (const l of table.hashes()) await ranger(p, l.carte, CAMPS[l['côté']]);
});
When(/^je range les (\d+) cartes de Plume du côté 🤝 de ceux qui aident$/, async function (n) {
  const p = await this.p();
  const r = p.locator('.appli .hs-reserve .hs-role');
  egal(await r.count(), +n, 'cartes à ranger');
  for (let k = 0; k < +n; k++) { await r.first().locator('button[data-camp="aide"]').click(); await p.waitForTimeout(80); }
});

// ---------------- Le chemin d'une histoire ----------------
Given('un premier lancer des dés à histoires', async function () {
  const D = await imp('rayons/creer/histoire/des.js');
  this.v.des = D.lancerDes();
});
When('je lance les dés à histoires', async function () { this.v.des = (await imp('rayons/creer/histoire/des.js')).lancerDes(); });
Then('j\'obtiens un héros, un lieu, un problème et un objet magique pris sur les faces des dés', async function () {
  const D = await imp('rayons/creer/histoire/des.js');
  egal(Object.keys(this.v.des), ['heros', 'lieu', 'probleme', 'objet'], 'les quatre dés');
  for (const d of D.ORDRE_DES) { verifier(D.FACES[d].faces.includes(this.v.des[d]), `« ${this.v.des[d]} » n'est pas une face du dé ${D.FACES[d].titre}`); egal(D.FACES[d].faces.length, 8, 'faces du dé'); }
});
When(/^je relance (\d+) fois en gardant le dé « (.+) »$/, async function (n, titre) {
  const D = await imp('rayons/creer/histoire/des.js');
  const de = D.ORDRE_DES.find((d) => D.FACES[d].titre === titre);
  verifier(de, `pas de dé « ${titre} »`);
  this.v.tirages = [];
  let t = this.v.des;
  for (let k = 0; k < +n; k++) { t = D.lancerDes(t, { [de]: true }); this.v.tirages.push(t); }
});
Then('le héros n\'a jamais changé', function () { verifier(this.v.tirages.every((t) => t.heros === this.v.des.heros), 'le héros a changé'); });
Then('le lieu a changé au moins une fois', function () { verifier(this.v.tirages.some((t) => t.lieu !== this.v.des.lieu), 'le lieu n\'a jamais changé en 20 lancers'); });
Given(/^les dés à histoires posés sur « (.+) », « (.+) », « (.+) » et « (.+) »$/, function (heros, lieu, probleme, objet) { this.v.des = { heros, lieu, probleme, objet }; });
Then(/^l'amorce dit « (.+) »$/, async function (t) {
  contient((await imp('rayons/creer/histoire/des.js')).amorce(this.v.des), t, 'l\'amorce');
});

When('je glisse les cartes de l\'histoire de Tom dans cet ordre :', async function (table) {
  const p = await this.p();
  let i = 0;
  for (const { carte } of table.hashes()) {
    const a = await p.locator('.appli .hs-carte-histoire', { hasText: carte }).first().boundingBox();
    const b = await p.locator(`.appli .hs-case[data-case="${i}"]`).boundingBox();
    verifier(a && b, `carte « ${carte} » ou case ${i + 1} introuvable`);
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
    await p.mouse.move(a.x + a.width / 2 + 20, a.y + 20, { steps: 3 });
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await p.mouse.up();
    await p.waitForTimeout(150);
    const posee = await p.locator(`.appli .hs-case[data-case="${i}"] .hs-carte-histoire`).innerText().catch(() => '');
    contient(posee, carte, `la case ${i + 1}`);
    i++;
  }
});
Then(/^la frise de l'histoire a (\d+) cases$/, async function (n) { egal(await (await this.p()).locator('.appli .hs-frise .hs-case').count(), +n, 'cases de la frise'); });
Then(/^le verbe « (.+) » est colorié en passé simple, « (.+) » en imparfait et « (.+) » en présent$/, async function (ps, imp_, pr) {
  const p = await this.p();
  for (const [classe, mot] of [['hs-v-ps', ps], ['hs-v-imp', imp_], ['hs-v-pr', pr]]) {
    const mots = await p.locator(`.appli .hs-frise-app .${classe}`).allInnerTexts();
    verifier(mots.map(net).includes(mot), `« ${mot} » n'est pas colorié en ${classe} (${mots.join(', ')})`);
  }
});
const amorceVue = async (p) => net(await p.locator('.appli .hs-phrase.grande').first().innerText());
Then(/^l'appli finit par écrire une amorce qui commence par « (.+) »$/, async function (t) {
  const p = await this.p();
  await attendre(async () => (await amorceVue(p)).startsWith(t) && !(await p.locator('.appli .hs-de-face').allInnerTexts()).includes('?'), 'pas d\'amorce écrite');
});
When(/^je garde le dé « (.+) » et je relance (\d+) fois$/, async function (titre, n) {
  const p = await this.p();
  const de = p.locator('.appli .hs-de', { hasText: titre }).first();
  await de.locator('button').click();
  contient(await de.locator('button').innerText(), '🔒 Gardé', 'le bouton du dé');
  this.v.face = net(await de.locator('.hs-de-face').innerText());
  this.v.amorces = [];
  for (let k = 0; k < +n; k++) {
    await p.locator('.appli button[data-role="lancer"]').click();
    await p.waitForTimeout(1300);
    await attendre(async () => !(await p.locator('.appli button[data-role="lancer"]').isDisabled()), 'les dés roulent encore');
    this.v.amorces.push(await amorceVue(p));
  }
});
Then('le héros de l\'amorce est toujours le même', function () {
  for (const a of this.v.amorces) contient(a, `Il était une fois ${this.v.face}`, 'l\'amorce');
});

// ---------------- Rendre une histoire meilleure ----------------
Then(/^les exemples d'histoires sont (\d+) paires « première idée » et « autre idée »$/, async function (n) {
  const E = await imp('rayons/creer/histoire/exemples-source.js');
  egal(E.PAIRES.length, +n, 'paires');
  egal(E.tousLesExemples().length, 2 * n, 'BD d\'exemple');
});
Then('chacune de ces BD est acceptée telle quelle par l\'atelier de bande dessinée', async function () {
  const F = await imp('rayons/creer/bd/format.js');
  const E = await imp('rayons/creer/histoire/exemples-source.js');
  for (const { id } of E.tousLesExemples()) {
    const f = path.join(RACINE, 'rayons/creer/histoire/exemples', `${id}.json`);
    verifier(fs.existsSync(f), `il manque ${id}.json`);
    const pbs = F.validerDocument(JSON.parse(fs.readFileSync(f, 'utf8')));
    verifier(!pbs.length, `${id} : ${pbs.join(' ; ')}`);
  }
});
Then(/^l'onglet allumé est « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.appli .hs-onglets button.actif').innerText(), t, 'l\'onglet allumé');
});
When(/^je touche le premier lien « (.+) »$/, async function (t) {
  const p = await this.p();
  await Promise.all([p.waitForURL(/atelier-bd/, { timeout: 30000 }), p.locator('.appli a:visible', { hasText: t }).first().click()]);
});
async function bdOuverte(p) {
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc && /atelier-bd/.test(location.search), null, { timeout: 30000 });
  await p.waitForTimeout(600);
  return p.evaluate(() => { const d = window.livre.app.doc; return { titre: d.titre, cases: d.pages[0].cases.length, textes: d.pages[0].elements.filter((e) => e.texte).map((e) => e.texte) }; });
}
Then(/^l'atelier de bande dessinée s'ouvre sur une BD de (\d+) cases qui raconte « (.+) »$/, async function (n, t) {
  const bd = this.v.bd = await bdOuverte(await this.p());
  egal(bd.cases, +n, 'cases de la BD');
  verifier(bd.textes.some((x) => net(x).includes(net(t))), `aucun texte de la BD ne dit « ${t} » (${bd.textes.join(' | ')})`);
  // sur la feuille, le texte est coupé en lignes (tspan) : on compare sans les espaces
  const feuille = (await visible(await this.p(), '.appli .bd-feuille')).replace(/\s/g, '');
  verifier(feuille.includes(t.replace(/\s/g, '')), `la feuille de l'atelier ne montre pas « ${t} »`);
});
Then(/^le titre de cette BD est « (.+) »$/, function (t) { egal(this.v.bd.titre, t, 'titre de la BD'); });

// ---------------- Toutes les histoires sont permises ----------------
Then(/^l'histoire de l'appli commence par « (.+) »$/, async function (t) {
  const p = await this.p();
  const premiere = net(await p.locator('.appli .hs-mini-histoire p').first().innerText());
  verifier(premiere.startsWith(net(t)), `la première phrase est « ${premiere} »`);
});
When('je touche la première « 🃏 Une idée »', async function () { await (await this.p()).locator('.appli button[data-idee]').first().click(); });
Then(/^l'étape « (.+) » de mon plan commence par « (.+) »$/, async function (etape, t) {
  const v = await (await this.p()).getByLabel(etape).first().inputValue();
  verifier(net(v).startsWith(net(t)), `l'étape « ${etape} » dit « ${v} »`);
});
Then(/^mon plan a (\d+) étapes$/, async function (n) { egal(await (await this.p()).locator('.appli .hs-plan textarea').count(), +n, 'étapes du plan'); });
