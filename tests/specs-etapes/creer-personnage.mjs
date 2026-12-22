// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la planche « 🧑‍🎨 Créer un personnage » (specs/creer/personnage/*.feature).
import { When, Then } from '@cucumber/cucumber';
import { net, verifier, egal, contient } from './monde.mjs';
import { visible } from './creer-base.mjs';

// ---------------- Du croquis à la fiche ----------------
/** Relie les silhouettes aux personnages ; echange = les deux dernières paires sont croisées */
async function relier(p, echange) {
  const ids = await p.locator('.appli [data-sil]').evaluateAll((a) => a.map((x) => x.dataset.sil));
  egal(ids.length, 3, 'silhouettes');
  for (let k = 0; k < 3; k++) {
    await p.locator(`.appli [data-sil="${ids[k]}"]`).click();
    await p.locator(`.appli [data-perso="${ids[echange && k ? 3 - k : k]}"]`).click();
    await p.waitForTimeout(100);
  }
  contient(await visible(p, '.page-droite .appli'), '→', 'les silhouettes reliées');
}
When('je relie chaque silhouette à son personnage', async function () { await relier(await this.p(), false); });
When('je relie les silhouettes en échangeant les deux dernières', async function () { await relier(await this.p(), true); });
When(/^je choisis « (.+) » pour la tête du personnage$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli .hs-morceau', { hasText: 'Tête' }).first().locator('button', { hasText: t }).click();
  await p.waitForTimeout(150);
});

// ---------------- L'arc ----------------
async function trier(p, obstacle, cote) {
  const l = p.locator('.appli .hs-role', { hasText: obstacle }).first();
  verifier(await l.count(), `pas d'obstacle « ${obstacle} »`);
  await l.locator('button', { hasText: cote }).click();
}
When(/^je range l'obstacle « (.+) » du côté « (.+) »$/, async function (o, c) { await trier(await this.p(), o, c); });
When('je trie les obstacles ainsi :', async function (table) {
  const p = await this.p();
  for (const l of table.hashes()) await trier(p, l.obstacle, l['côté']);
});
When(/^je range les (\d+) obstacles du côté « (.+) »$/, async function (n, c) {
  const p = await this.p();
  const b = p.locator('.appli .hs-role button', { hasText: c });
  egal(await b.count(), +n, 'obstacles');
  for (let k = 0; k < +n; k++) await b.nth(k).click();
});

// ---------------- Le montrer plutôt que le dire ----------------
Then('les autres cartes de cette question ne peuvent plus être touchées', async function () {
  const etats = await (await this.p()).locator('.appli .hypothese .hyp-carte').evaluateAll((bs) => bs.map((b) => b.disabled));
  egal(etats.filter((x) => !x).length, 1, 'cartes encore actives (celle que j\'ai choisie)');
});
When(/^je choisis le visage « (.+) », la posture « (.+) » et la réplique « (.+) »$/, async function (v, po, r) {
  const p = await this.p();
  for (const t of [v, po, r]) {
    const b = p.locator('.appli .cp-atelier button:not(.hyp-carte):visible', { hasText: t }).first();
    verifier(await b.count(), `pas de bouton « ${t} »`);
    await b.click(); await p.waitForTimeout(120);
  }
});

// ---------------- Le duo ----------------
When(/^je règle le héros du duo sur « (.+) » et son ami sur « (.+) »$/, async function (h, a) {
  const p = await this.p();
  await p.locator('.appli .cp-colonne[data-qui="heros"] button', { hasText: h }).first().click();
  await p.locator('.appli .cp-colonne:not([data-qui="heros"]) button', { hasText: a }).first().click();
  await p.waitForTimeout(200);
});

// ---------------- Fabrique ton personnage ----------------
Then(/^la feuille A4 dit « (.+) »$/, async function (t) { contient(await visible(await this.p(), '.appli .cp-feuille'), t, 'la feuille A4'); });
When(/^je coche les mots de caractère « (.+) », « (.+) », « (.+) » et « (.+) »$/, async function (a, b, c, d) {
  const p = await this.p();
  for (const m of [a, b, c, d]) { await p.locator(`.appli .cp-caracteres button[data-mot="${m}"]`).click(); await p.waitForTimeout(80); }
});
Then(/^sur la feuille A4, (\d+) mots de caractère sont cochés$/, async function (n) {
  egal(await (await this.p()).locator('.appli .cp-feuille .case.coche').count(), +n, 'mots cochés sur la feuille');
});
Then(/^l'atelier de bande dessinée s'ouvre sur une BD où « (.+) » se présente dans une bulle$/, async function (nom) {
  const p = await this.p();
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc && /atelier-bd/.test(location.search), null, { timeout: 30000 });
  await p.waitForTimeout(500);
  const bulles = await p.evaluate(() => window.livre.app.doc.pages[0].elements.filter((e) => e.type === 'bulle').map((e) => e.texte));
  verifier(bulles.some((b) => net(b).includes(`Je m'appelle ${nom}`)), `aucune bulle ne présente ${nom} (${bulles.join(' | ')})`);
  verifier(await p.evaluate(() => window.livre.app.doc.pages[0].elements.some((e) => e.type === 'personnage')), 'pas de personnage sur la page');
});
