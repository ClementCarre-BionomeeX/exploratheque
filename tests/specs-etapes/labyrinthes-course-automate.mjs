// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de specs/labyrinthes/sortir-7-course.feature (rayons/labyrinthes/chemins/course.js : la course des chercheurs)
// et de specs/labyrinthes/bizarre-1-automate.feature (rayons/labyrinthes/livres/automate.js, page « Change la règle »).
import { When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const { CHERCHEURS } = await imp('rayons/labyrinthes/chemins/chercheurs.js');

// ---------------- La course des chercheurs ----------------
const boutonCourse = (p, t) => p.locator('.course .cc-partie:not(.cache) button', { hasText: t }).first();
Then(/^le bouton « (.+) » de la course est éteint tant que je n'ai pas parié$/, async function (t) {
  const b = boutonCourse(await this.p(), t);
  verifier(await b.count(), `pas de bouton « ${t} » dans la course`);
  verifier(await b.isDisabled(), `le bouton « ${t} » marche déjà`);
});
Then(/^le bouton « (.+) » de la course marche$/, async function (t) {
  const b = boutonCourse(await this.p(), t);
  verifier(await b.count(), `pas de bouton « ${t} » dans la course`);
  verifier(await b.isEnabled(), `le bouton « ${t} » est éteint`);
});
Then('la course montre un labyrinthe par chercheur, avec son nom', async function () {
  const p = await this.p();
  const noms = (await p.locator('.course .cc-partie:not(.cache) .cc-nom').allTextContents()).map(net);
  egal(noms.length, CHERCHEURS.length, 'chercheurs sur la ligne de départ');
  for (const c of CHERCHEURS) verifier(noms.some((n) => n.includes(c.nom)), `pas de carte pour « ${c.nom} »`);
});
When(/^je touche « (.+) » dans la course$/, async function (t) {
  const p = await this.p(); const b = boutonCourse(p, t);
  verifier(await b.count(), `pas de bouton « ${t} » dans la course`);
  await b.scrollIntoViewIfNeeded(); await b.click();
});
Then('le tableau de la course montre une barre par chercheur', async function () {
  const p = await this.p();
  await p.locator('.course .cc-partie:not(.cache) .cc-stats .cc-barre').first().waitFor({ timeout: 60000 });
  egal(await p.locator('.course .cc-partie:not(.cache) .cc-stats .cc-barre').count(), CHERCHEURS.length, 'barres du tableau');
});
Then(/^le titre du tableau de la course dit « (.+) »$/, async function (t) {
  contient(net(await (await this.p()).locator('.course .cc-partie:not(.cache) .cc-titre').first().textContent()), t, 'le titre du tableau');
});

// ---------------- L'automate : « Change la règle » ----------------
Then(/^l'automate affiche « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForTimeout(150);
  contient(net(await p.locator('.appli .etabli-info').first().textContent()), t, 'sous le titre de l\'automate');
});
When(/^je touche le nombre (\d) de la rangée « (Naissance B|Survie S) » de la règle$/, async function (v, rangee) {
  const p = await this.p();
  const b = p.locator(`.appli [data-regle="${rangee === 'Naissance B' ? 'naissance' : 'survie'}-${v}"]`);
  await b.scrollIntoViewIfNeeded(); await b.click();
});
Then(/^le nombre (\d) de la rangée « (Naissance B|Survie S) » de la règle est (allumé|éteint)$/, async function (v, rangee, etat) {
  const b = (await this.p()).locator(`.appli [data-regle="${rangee === 'Naissance B' ? 'naissance' : 'survie'}-${v}"]`);
  egal(await b.getAttribute('aria-pressed'), String(etat === 'allumé'), `le nombre ${v} de « ${rangee} »`);
});
When(/^je touche « (.+) » sous l'automate$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.appli button:visible', { hasText: t }).first();
  verifier(await b.count(), `pas de bouton « ${t} » sous l'automate`);
  await b.scrollIntoViewIfNeeded(); await b.click(); await p.waitForTimeout(120);
});
