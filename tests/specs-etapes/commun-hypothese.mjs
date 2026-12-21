// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes partagées : le composant « 🔬 Mon hypothèse » (commun/hypothese.js), par de vrais gestes.
import { Then, When } from '@cucumber/cucumber';
import { contient } from './monde.mjs';

const H = '.hypothese:visible';
When(/^je choisis la carte « (.+) » de mon hypothèse$/, async function (t) {
  await (await this.p()).locator(`${H} .hyp-carte`, { hasText: t }).first().click();
});
When(/^j'écris « (.+) » comme hypothèse$/, async function (n) {
  const c = (await this.p()).locator(`${H} .hyp-champ`).first();
  await c.fill(n); await c.press('Enter'); await c.dispatchEvent('change');
});
When(/^je choisis la raison « (.+) »$/, async function (t) {
  await (await this.p()).locator(`${H} .hyp-raison`, { hasText: t }).first().click();
});
When('je verrouille mon hypothèse', async function () {
  const p = await this.p();
  await p.locator(`${H} .hyp-verrou`).first().click();
});
Then(/^la comparaison de mon hypothèse dit « (.+) »$/, async function (t) {
  const p = await this.p();
  const c = p.locator('.hypothese .hyp-comparaison').first();
  await c.waitFor({ timeout: 30000 });
  contient(await c.textContent(), t, 'la comparaison');
});
