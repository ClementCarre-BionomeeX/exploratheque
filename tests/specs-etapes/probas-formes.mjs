// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la spec du livre « La forme des dés » (specs/probabilites/08-forme-des.feature).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal } from './monde.mjs';
import { texteVisible, attendreTexte, contient } from './probas-outils.mjs';

const P = await imp('rayons/probabilites/formes/polyedres.js');

// ---------- les calculs (sans navigateur) ----------
Given(/^le solide « (.+) » du livre des formes$/, function (id) {
  verifier(P.FORMES[id], `pas de solide « ${id} » (${Object.keys(P.FORMES).join(', ')})`);
  this.v.solide = P.FORMES[id]();
});
Then(/^il a (\d+) sommets, (\d+) arêtes et (\d+) faces$/, function (S, A, F) { egal(P.comptes(this.v.solide), { S, A, F }, 'le compte'); });
Then('son compte d\'Euler S − A + F vaut 2', function () { const c = P.comptes(this.v.solide); egal(c.S - c.A + c.F, 2, 'S − A + F'); });
When("j'essaie de plier 3, 4, 5 ou 6 triangles, carrés, pentagones ou hexagones autour d'un coin", function () {
  this.v.coins = [];
  for (const p of [3, 4, 5, 6]) for (const k of [3, 4, 5, 6]) this.v.coins.push({ p, k, ...P.sommetPlie(p, k, 0) });
});
Then('seuls ces coins se plient :', function (table) {
  const lus = this.v.coins.filter((c) => c.possible).map((c) => ({ polygones: `${c.k} ${P.POLYGONES[c.p]}s`, angles: `${c.somme}°`, trou: `${c.trou}°`, solide: P.SOLIDE_DU_COIN[`${c.p},${c.k}`] }));
  egal(lus, table.hashes(), 'les coins qui se plient');
});
Then('6 triangles, 4 carrés et 3 hexagones restent à plat : pile 360°', function () {
  egal(this.v.coins.filter((c) => c.plat).map((c) => `${c.k} ${P.POLYGONES[c.p]}s ${c.somme}`), ['6 triangles 360', '4 carrés 360', '3 hexagones 360'], 'les coins à plat');
  verifier(this.v.coins.filter((c) => !c.possible && !c.plat).every((c) => c.chevauche && c.somme > 360), 'un coin ni pliable ni plat ne se chevauche pas');
});
Then(/^(\d+) de ses faces comptent, numérotées ([\d, ]+)$/, function (n, liste) {
  egal(this.v.solide.comptent.length, n, 'les faces qui comptent');
  egal([...P.valeursLong(n)].sort((a, b) => a - b), liste.split(',').map(Number), 'les numéros');
});

// ---------- l'appli ----------
Then(/^la fiche du dé dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.formes-fiche', t, 'la fiche du dé'); });
Then('la fiche du dé est voilée', async function () { verifier(await (await this.p()).locator('.formes-fiche.proba-voile').count(), "la fiche n'est pas voilée"); });
Then("la fiche du dé n'est plus voilée", async function () { egal(await (await this.p()).locator('.formes-fiche.proba-voile').count(), 0, 'fiches voilées'); });
Then(/^la jauge des angles dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.formes-jauge', t, 'la jauge des angles'); });
Then(/^le bouton « 🖐 Plier » de la forme des dés est (utilisable|grisé)$/, async function (etat) {
  egal(await (await this.p()).locator('button.formes-plier').isDisabled(), etat === 'grisé', 'le bouton « Plier » grisé');
});
When(/^je règle le curseur « (.+) » de la forme des dés sur ([\d.]+)$/, async function (nom, v) {
  const p = await this.p();
  await p.locator(`.formes-reglages input[type=range][aria-label="${nom}"]`).fill(String(v));
  await p.waitForTimeout(200);
});
