// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de specs/atomes/09-atelier-chimie.feature : l'accueil et les onglets de l'Atelier de chimie
// (gros-livres/atelier-chimie/index.html). Les étapes du Lego d'atomes sont dans ateliers.mjs.
import { Given, When, Then } from '@cucumber/cucumber';
import { verifier, net } from './monde.mjs';
import * as monde from './monde.mjs';
import { contient } from './probas-outils.mjs';

const base = () => monde.BASE;
const texte = async (p, sel) => net(await p.locator(sel).first().innerText());
async function attendre(p, lire, morceau, quoi, ms = 10000) {
  const fin = Date.now() + ms;
  let t = '';
  for (;;) { t = await lire(); if (t.includes(net(morceau)) || Date.now() > fin) break; await p.waitForTimeout(150); }
  contient(t, morceau, quoi);
}
Given("l'Atelier de chimie ouvert sur son accueil", async function () {
  const p = await this.p();
  await p.goto(`${base()}/gros-livres/atelier-chimie/`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
});
Then(/^la visite guidée de l'Atelier de chimie dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForSelector('.mdl', { timeout: 8000 });
  await attendre(p, () => texte(p, '.mdl'), t, 'la visite guidée');
});
When(/^j'ouvre l'onglet « (.+) » de l'Atelier de chimie$/, async function (nom) {
  const p = await this.p();
  await p.locator('a[data-r]').filter({ hasText: new RegExp(`^${nom}$`) }).first().click();
  await p.waitForTimeout(800);
});
Then(/^l'onglet « (.+) » de l'Atelier de chimie est allumé$/, async function (nom) {
  const p = await this.p();
  const c = await p.locator('a[data-r]').filter({ hasText: new RegExp(`^${nom}$`) }).first().getAttribute('class');
  verifier(/\bon\b/.test(c || ''), `l'onglet « ${nom} » n'est pas allumé (classe « ${c} »)`);
});
Then(/^l'Atelier de chimie dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await attendre(p, async () => net(await p.evaluate(() => document.body.innerText)), t, "l'Atelier de chimie");
});
