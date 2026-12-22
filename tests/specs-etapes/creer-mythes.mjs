// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la planche « 📜 Mythes, légendes et genres » (specs/creer/mythes/*.feature).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, net, verifier, egal, contient } from './monde.mjs';
import { visible, attendre } from './creer-base.mjs';

// ---------------- Le quiz « une seule réponse » (rayons/creer/mythes/commun.js) ----------------
When(/^je réponds « (.+) » aux (\d+) questions du quiz$/, async function (r, n) {
  const p = await this.p();
  for (let k = 0; k < +n; k++) {
    contient(await visible(p, '.page-droite .appli'), `Question ${k + 1} sur ${n}`, 'le quiz');
    await p.locator('.appli .hypothese .hyp-carte', { hasText: r }).first().click();
    await p.locator('.appli .hyp-comparaison').first().waitFor({ timeout: 15000 });
    await p.locator('.appli button[data-role="suivante"]').click();
    await p.waitForTimeout(120);
  }
});
When(/^je touche le bouton « (.+) » qui ouvre l'atelier$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.appli button:visible, .appli a:visible').filter({ hasText: t }).first();
  verifier(await b.count(), `pas de bouton « ${t} »`);
  await Promise.all([p.waitForURL(/atelier-bd/, { timeout: 30000 }), b.click()]);
});

// ---------------- Le voyage du héros ----------------
const tri = (p, perso) => p.locator('.appli .my-tri', { hasText: perso }).first();
When(/^je donne le rôle « (.+) » à « (.+) »$/, async function (role, perso) {
  const p = await this.p();
  await tri(p, perso).locator('.hyp-carte', { hasText: role }).click();
  await p.waitForTimeout(150);
});
Then(/^à côté de « (.+) », je lis « (.+) »$/, async function (perso, t) {
  const c = tri(await this.p(), perso).locator('.hyp-comparaison');
  await c.waitFor({ timeout: 15000 });
  contient(await c.innerText(), t, `la ligne de ${perso}`);
});
When(/^je donne le rôle « (.+) » aux (\d+) personnages$/, async function (role, n) {
  const p = await this.p();
  const lignes = p.locator('.appli .my-tri');
  egal(await lignes.count(), +n, 'personnages');
  for (let k = 0; k < +n; k++) { await lignes.nth(k).locator('.hyp-carte', { hasText: role }).click(); await p.waitForTimeout(100); }
});

// ---------------- Les cartes des contes ----------------
const PROPP = () => imp('rayons/creer/livres/contes-propp.js');
Given(/^un tirage des cartes des contes où tout tombe sur la (première|dernière) carte, avec (une héroïne|un héros)$/, async function (laquelle, qui) {
  const P = await PROPP();
  let premier = true;
  // le premier tirage du dé choisit héroïne (< 0,5) ou héros ; les suivants choisissent la carte de chaque moment
  const hasard = () => { if (premier) { premier = false; return qui === 'une héroïne' ? 0.1 : 0.9; } return laquelle === 'première' ? 0 : 0.999; };
  this.v.conte = P.tirerConte({}, {}, hasard);
  this.v.phrases = P.phrasesConte(this.v.conte).map((x) => x.texte);
});
Then(/^le conte tiré a (\d+) phrases$/, function (n) { egal(this.v.phrases.length, +n, 'phrases du conte'); });
Then(/^sa phrase n° (\d+) est « (.+) »$/, function (k, t) { egal(this.v.phrases[k - 1], t, `phrase ${k}`); });
When(/^je retire (\d+) fois en gardant la carte « (.+) »$/, async function (n, nom) {
  const P = await PROPP();
  const depart = this.v.phrases;
  const idx = depart.indexOf('L\'héroïne prend son sac et part sur la route.');
  verifier(nom === 'Le départ' && idx === 1, 'ce scénario garde la carte « Le départ » (2e moment)');
  this.v.retirages = [];
  let t = this.v.conte;
  for (let k = 0; k < +n; k++) { t = P.tirerConte(t, { depart: true }); this.v.retirages.push({ genre: t.genre, phrases: P.phrasesConte(t).map((x) => x.texte) }); }
});
Then(/^la phrase n° (\d+) est restée « (.+) »$/, function (k, t) {
  for (const r of this.v.retirages) egal(r.phrases[k - 1], t, `phrase ${k} après un nouveau tirage`);
  verifier(this.v.retirages.some((r) => r.phrases[0] !== this.v.phrases[0]), 'les autres cartes n\'ont jamais changé en 20 tirages');
});
Then('l\'héroïne est restée une héroïne', function () { verifier(this.v.retirages.every((r) => r.genre === 'elle'), 'le héros a changé de genre alors qu\'une carte était gardée'); });

const cartesConte = (p) => p.locator('.appli .my-carte-conte p').allInnerTexts();
Then('le conte écrit sous les cartes reprend les 8 phrases des cartes, dans l\'ordre', async function () {
  const p = await this.p();
  await attendre(async () => !(await cartesConte(p)).includes('?'), 'les cartes ne sont pas tirées');
  const cartes = (await cartesConte(p)).map(net);
  egal(cartes.length, 8, 'cartes');
  egal(net(await p.locator('.appli .hs-lecture p').innerText()), cartes.join(' '), 'le conte écrit');
});
Then(/^la carte « (.+) » n'a pas de bouton « Garder » : elle dit « (.+) »$/, async function (nom, t) {
  const c = (await this.p()).locator('.appli .my-carte-conte', { hasText: nom }).first();
  egal(await c.locator('button').count(), 0, 'boutons de la carte');
  contient(await c.innerText(), t, `la carte ${nom}`);
});
When(/^je garde la carte du conte « (.+) » et je retire (\d+) fois$/, async function (nom, n) {
  const p = await this.p();
  const c = () => p.locator('.appli .my-carte-conte', { hasText: nom }).first();
  await attendre(async () => !(await cartesConte(p)).includes('?'), 'les cartes ne sont pas tirées');
  await c().locator('button').click();
  contient(await c().locator('button').innerText(), 'Gardé', 'le bouton de la carte');
  this.v.gardee = net(await c().locator('p').innerText());
  this.v.vues = [];
  for (let k = 0; k < +n; k++) {
    await p.locator('.appli button[data-role="tirer"]').click();
    await p.waitForTimeout(900);
    this.v.vues.push({ gardee: net(await c().locator('p').innerText()), tout: (await cartesConte(p)).join(' | ') });
  }
});
Then(/^la carte du conte « (.+) » n'a jamais changé$/, function (nom) {
  verifier(this.v.vues.length && nom, 'aucun tirage');
  for (const v of this.v.vues) egal(v.gardee, this.v.gardee, 'la carte gardée');
  verifier(new Set(this.v.vues.map((v) => v.tout)).size > 1, 'les autres cartes n\'ont jamais changé');
});

// ---------------- Les genres ----------------
When(/^je mélange le genre « (.+) » avec le genre « (.+) »$/, async function (a, b) {
  const G = await imp('rayons/creer/livres/genres.js');
  // les genres sont rangés dans l'ordre des cartes du livre ; on les retrouve par leur nom court dans la phrase produite
  const noms = [];
  for (let i = 0; i < 7; i++) noms.push(/\S+ \+ \S+ (.+?) \+ /.exec(G.melanger(i, (i + 1) % 7))[1]);
  const i = noms.indexOf(a), j = noms.indexOf(b);
  verifier(i >= 0 && j >= 0, `genre inconnu parmi ${noms.join(', ')}`);
  this.v.idee = G.melanger(i, j);
});
Then(/^l'idée d'histoire est « (.+) »$/, function (t) { egal(this.v.idee, t, 'idée d\'histoire'); });
Then('l\'appli écrit une idée d\'histoire qui mélange deux genres différents', async function () {
  const t = await visible(await this.p(), '.page-droite .appli');
  const m = /(\S+) \+ (\S+) (.+?) \+ (.+?) : l'histoire d.+, avec .+\./.exec(t);
  verifier(m, `pas d'idée d'histoire dans : « ${t} »`);
  verifier(m[1] !== m[2] && m[3] !== m[4], `les deux genres sont les mêmes : ${m[3]} et ${m[4]}`);
});

// ---------------- Pourquoi les mythes ? ----------------
When(/^je touche encore (\d+) fois « (.+) »$/, async function (n, t) {
  const p = await this.p();
  for (let k = 0; k < +n; k++) { await p.locator('.appli button:visible', { hasText: t }).first().click(); await p.waitForTimeout(300); }
});
