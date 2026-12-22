// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs de la planche « 🌊 Les abysses » (specs/vivant/abysses/*.feature) : les calculs (pression, lumière,
// neige marine, ébullition, juge de la fabrique) dans Node, et les applis des sept livres dans Chrome.
import { When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';
import { jusqua } from './vivant-commun.mjs';

const A = await imp('rayons/vivant/abysses/abysses-calculs.js');
const FB = await imp('rayons/vivant/abysses/fabrique-calculs.js');
const { REGLES } = await imp('rayons/vivant/abysses/donnees.js');
const fr = (x, d = 0) => A.nb(x, d);
const num = (t) => Number(String(t).replace(/[\s  ]/g, '').replace(',', '.'));

// ===================== Les calculs =====================
When(/^je calcule la pression de l'eau à (\d+) m de profondeur$/, function (z) { this.v.z = +z; });
Then(/^la pression vaut ([\d ,]+) atmosphères, soit environ ([\d ,]+) kg sur un ongle$/, function (atm, kg) {
  egal([fr(A.pressionAtm(this.v.z), 1), fr(A.kgParCm2(this.v.z))].map(net), [net(atm), net(kg)], 'atmosphères et kilos');
});
Then(/^cette profondeur est dans « (.+) »$/, function (zone) { egal(A.zoneA(this.v.z).surnom, zone, 'la zone'); });
When(/^je cherche à quelle profondeur il ne reste que 1 % de la lumière (\S+)$/, function (c) { this.v.prof = A.profondeurOuReste(c, 0.01); });
Then(/^c'est vers (\d+) m$/, function (z) { egal(Math.round(this.v.prof), +z, 'la profondeur'); });
When(/^je calcule ce qui reste de 100 g de neige marine à (\d+) m$/, function (z) { this.v.z = +z; });
Then(/^il en arrive environ ([\d,]+) g$/, function (g) { egal(fr(A.neige(this.v.z), 2), g, 'les grammes'); });
Then(/^dans un endroit très riche \(40 % quittent la surface\), environ ([\d,]+) g$/, function (g) {
  egal(A.F('neige_export_max'), 40, 'la part la plus grande citée par les sources');
  egal(fr(A.neige(this.v.z, 100, 40), 2), g, 'les grammes');
});
When(/^je calcule à quelle température l'eau pure bout à (\d+) m de profondeur$/, function (z) { this.v.bar = A.pressionBar(+z); this.v.bout = A.ebullition(this.v.bar); });
Then(/^la pression y est d'environ (\d+) bars et l'eau bout vers (\d+) °C$/, function (b, t) { egal([Math.round(this.v.bar), Math.round(this.v.bout)], [+b, +t], 'bars et température'); });
Then(/^la pression y dépasse le point critique \((\d+) bars, (\d+) °C\) : l'eau ne peut plus bouillir$/, function (b, t) {
  egal([Math.round(A.PRESSION_CRITIQUE_BAR), Math.round(A.TEMPERATURE_CRITIQUE)], [+b, +t], 'le point critique');
  verifier(this.v.bar > A.PRESSION_CRITIQUE_BAR, `${this.v.bar} bars ne dépasse pas le point critique`);
  egal(this.v.bout, null, "la température d'ébullition");
});

// ----- le juge de la fabrique -----
Then("le juge de la fabrique dit « 😀 parfait » à partir de 5 points, « 🙂 ça va » à partir de 2, « 😟 difficile » à partir de 0 et « 💀 ne survit pas » en dessous", function () {
  egal([5, 4, 2, 1, 0, -1].map((p) => FB.verdict(p).texte), ['😀 parfait', '🙂 ça va', '🙂 ça va', '😟 difficile', '😟 difficile', '💀 ne survit pas'], 'les verdicts');
});
When(/^le juge de la fabrique regarde un animal qui n'a qu'une couleur : (\S+)$/, function (c) {
  const o = REGLES.traits.find((t) => t.id === 'couleur').options.find((x) => x.texte === c);
  verifier(o, `pas de couleur « ${c} » dans la fabrique`);
  this.v.jugement = FB.evaluer({ couleur: o.v });
});
Then(/^il lui donne (-?\d+) points? dans « (.+) »$/, function (n, zone) {
  this.v.etage = this.v.jugement.find((e) => e.zone.surnom === zone);
  egal(this.v.etage.points, +n, `les points dans ${zone}`);
});
Then(/^sa raison est « (.+) »$/, function (t) { egal(this.v.etage.raisons.map((r) => r.texte), [t], 'les raisons du juge'); });
Then(/^la fabrique permet (\d+) animaux différents$/, function (n) { egal(FB.tousLesAnimaux().length, +n, 'les animaux fabricables'); });
Then(/^(\d+) sont parfaits dans la zone du crépuscule, (\d+) dans la zone de minuit, et seulement (\d+) dans les deux$/, function (a, b, c) {
  egal([FB.nbParfaits('meso'), FB.nbParfaits('bathy'), FB.nbParfaits('meso', 'bathy')], [+a, +b, +c], 'les animaux parfaits');
});

// ===================== Les applis =====================
Then("la carte d'animal des abysses montre sa photo chargée et son crédit", async function () {
  const p = await this.p();
  const c = p.locator('.appli .aby-carte').first();
  await c.locator('img').evaluate(async (i) => { i.loading = 'eager'; if (!i.complete) await new Promise((ok) => { i.onload = ok; i.onerror = ok; }); });
  verifier(await c.locator('img').evaluate((i) => i.naturalWidth > 0), "la photo de la carte n'est pas chargée");
  contient(await c.locator('figcaption').innerText(), '📷', 'le crédit de la photo');
});
/** Le labo des couleurs : la 2e rangée de boutons est la couleur de la lumière, la 3e celle de l'animal */
When(/^je règle le labo des couleurs sur un animal « (.+) » éclairé par une lumière « (.+) »$/, async function (animal, lumiere) {
  const p = await this.p();
  const rangees = p.locator('.appli .aby-choix');
  await rangees.nth(1).locator('button', { hasText: lumiere }).first().click();
  await rangees.nth(2).getByRole('button', { name: animal, exact: true }).click();
  await p.waitForTimeout(250);
});
Then("la comparaison du leurre donne plus de proies leurre allumé que leurre éteint", async function () {
  const t = net(await (await this.p()).locator('.hypothese .hyp-comparaison').first().innerText());
  const m = t.match(/([\d,]+) proies en moyenne leurre allumé, ([\d,]+) leurre éteint/);
  verifier(m, `pas de moyennes dans la comparaison : « ${t} »`);
  verifier(num(m[1]) > 3 * num(m[2]), `leurre allumé ${m[1]}, éteint ${m[2]} : pas « beaucoup moins »`);
});
Then("le compteur des flocons finit par dire combien sur 100 sont arrivés au fond, et c'est moins de 10", async function () {
  // (le compteur est écrit dans le dessin : on le lit dans l'état de l'appli)
  const p = await this.p();
  const e = await jusqua(() => p.evaluate(() => ({ ...window.livre.app.etat, fin: window.livre.signauxRecus.has('fin') })),
    (x) => x.fin, (x) => `les flocons ne sont pas arrivés au bout : ${JSON.stringify({ lances: x.lances, arrives: x.arrives })}`, 60000);
  egal(e.lances, 100, 'les flocons lâchés');
  verifier(e.arrives < 10, `${e.arrives} flocons arrivés au fond`);
});
const TRAITS_FABRIQUE = ['Couleur', 'Yeux', 'Lumières', 'Bouche', 'Corps', 'Taille'];
When(/^je choisis dans la fabrique « (.+) » pour « (.+) »$/, async function (valeur, trait) {
  const p = await this.p();
  const k = TRAITS_FABRIQUE.indexOf(trait);
  verifier(k >= 0, `pas de trait « ${trait} »`);
  egal(REGLES.traits.map((t) => t.nom), TRAITS_FABRIQUE, 'les traits de la fabrique');
  await p.locator('.appli .aby-choix').nth(k).getByRole('button', { name: valeur, exact: true }).click();
  await p.waitForTimeout(250);
});
