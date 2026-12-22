// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la spec du livre « Fractions et pourcentages » (specs/probabilites/07-fractions.feature).
import { When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, net } from './monde.mjs';
import { texteVisible, attendreTexte, contient } from './probas-outils.mjs';

const C = await imp('rayons/probabilites/fractions/calculs.js');
const fr = (t) => { const [n, d] = t.split('/').map(Number); return { n, d }; };

// ---------- les calculs (sans navigateur) ----------
When(/^le calcul des fractions compte les cas du pari « (.+) »$/, function (texte) {
  const p = Object.values(C.PARIS_TOUS).find((x) => x.texte === texte);
  verifier(p, `pas de pari « ${texte} »`);
  this.v.compte = C.compter(p);
});
Then(/^il trouve (\d+) cas qui gagnent sur (\d+), soit (.+)$/, function (n, d, pc) {
  egal([this.v.compte.n, this.v.compte.d], [n, d], 'le compte');
  egal(net(C.pourcentTexte(n, d)), net(pc), 'le pourcentage');
});
When(/^le calcul des fractions compare (\d+\/\d+) et (\d+\/\d+)$/, function (a, b) { this.v.a = fr(a); this.v.b = fr(b); });
Then(/^il les réécrit (\d+\/\d+) et (\d+\/\d+), et la plus grande est (la première|la seconde|aucune)$/, function (a2, b2, verdict) {
  const [x, y] = C.memeBas(this.v.a, this.v.b);
  egal([`${x.n}/${x.d}`, `${y.n}/${y.d}`], [a2, b2], 'les fractions réécrites');
  egal(C.comparer(this.v.a, this.v.b), { 'la première': 1, 'la seconde': -1, aucune: 0 }[verdict], 'la comparaison');
  egal(C.egales(this.v.a, this.v.b), verdict === 'aucune', 'égales');
});
Then(/^la fraction (\d+\/\d+) s'écrit sur 100 : (.+)$/, function (f, t) {
  const { n, d } = fr(f);
  egal(C.surCent(n, d), /^\d+$/.test(t) ? Number(t) : null, `${f} sur 100`);
});

// ---------- l'appli ----------
const VUE = '.frac-vue:visible';
Then(/^la lecture des fractions dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), `${VUE} .frac-lecture`, t, 'la lecture'); });
When(/^je touche la face (\d+) du dé des fractions$/, async function (v) { await (await this.p()).locator(`${VUE} .frac-face[data-v="${v}"]`).click(); });
When(/^je choisis le dé « (D\d+) » des fractions$/, async function (d) { await (await this.p()).locator(`${VUE} button[data-faces="${d.slice(1)}"]`).click(); });

When(/^je coupe la forme en (\d+) parts avec le bouton « \+ »$/, async function (n) {
  const p = await this.p();
  for (let k = 0; k < 20 && Number(await p.locator(`${VUE} .frac-nb-parts`).innerText()) < n; k++) await p.locator(`${VUE} button[aria-label="une part de plus"]`).click();
  egal(Number(await p.locator(`${VUE} .frac-nb-parts`).innerText()), n, 'le nombre de parts');
});
When(/^je colorie la part (\d+) de la forme$/, async function (i) {
  const p = await this.p();
  await p.locator(`${VUE} .frac-forme-boite .frac-forme .part[data-i="${i - 1}"]`).click();
  verifier(await p.locator(`${VUE} .frac-forme-boite .part.pris[data-i="${i - 1}"]`).count(), `la part ${i} n'est pas colorée`);
});
Then('la lecture de la découpe est voilée', async function () { verifier(await (await this.p()).locator(`${VUE} .frac-lecture.proba-voile`).count(), "la lecture n'est pas voilée"); });
Then("la lecture de la découpe n'est plus voilée", async function () { egal(await (await this.p()).locator(`${VUE} .frac-lecture.proba-voile`).count(), 0, 'lectures voilées'); });
Then('la découpe est figée : je ne peux plus colorier ni recouper', async function () {
  const p = await this.p();
  egal(await p.locator(`${VUE} .frac-forme-boite .frac-forme.touchable`).count(), 0, 'formes encore touchables');
  verifier(await p.locator(`${VUE} button[aria-label="une part de plus"]`).isDisabled(), 'le bouton + marche encore');
  const avant = await p.locator(`${VUE} .frac-forme-boite .part.pris`).count();
  await p.locator(`${VUE} .frac-forme-boite .part`).last().click({ force: true });
  egal(await p.locator(`${VUE} .frac-forme-boite .part.pris`).count(), avant, 'les parts colorées après un toucher');
});

When(/^je réponds aux paris dans l'ordre « (.+) »$/, async function (liste) {
  const p = await this.p();
  const reponses = liste.split(',').map((x) => x.trim());
  for (const [k, r] of reponses.entries()) {
    await p.locator(`${VUE} .frac-reponses button`, { hasText: r }).click();
    if (k < reponses.length - 1 || reponses.length < 6) await p.locator(`${VUE} button`, { hasText: 'Pari suivant' }).click();
  }
});
Then('les trois réponses du pari sont grisées', async function () {
  egal(await (await this.p()).locator(`${VUE} .frac-reponses button:disabled`).count(), 3, 'réponses grisées');
});

const GRILLE = `${VUE} .frac-grille`;
When(/^je glisse le doigt sur les (\d+) premières lignes de la grille de 100 cases$/, async function (n) {
  const p = await this.p();
  for (let l = 0; l < n; l++) {
    const a = await p.locator(`${GRILLE} .frac-case[data-k="${l * 10}"]`).boundingBox();
    const b = await p.locator(`${GRILLE} .frac-case[data-k="${l * 10 + 9}"]`).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 24 });
    await p.mouse.up();
  }
  egal(await p.locator(`${GRILLE} .frac-case.pleine`).count(), n * 10, 'les cases coloriées en glissant');
});
When(/^je touche (\d+) cases de la ligne (\d+) de la grille de 100 cases$/, async function (n, l) {
  const p = await this.p();
  const avant = await p.locator(`${GRILLE} .frac-case.pleine`).count();
  for (let k = 0; k < n; k++) await p.locator(`${GRILLE} .frac-case[data-k="${(l - 1) * 10 + k}"]`).click();
  egal(await p.locator(`${GRILLE} .frac-case.pleine`).count(), avant + n, 'les cases coloriées');
});

// ---------- les trios ----------
// La manche 1 propose 1/2, 1/4, 3/4 et 1/10 (rayons/probabilites/fractions/calculs.js, ASSOCIER) ; les tuiles sont mélangées.
const tuile = (p, col, k) => p.locator(`${VUE} .frac-tuile[data-col="${col}"][data-k="${k}"]`);
async function rangFraction(p, f) {
  const k = await p.evaluate(([n, d]) => [...document.querySelectorAll('.frac-tuile[data-col="f"]')].find((b) => { const s = b.querySelectorAll('.fraction span'); return s[0].textContent === n && s[1].textContent === d; })?.dataset.k, f.split('/'));
  verifier(k !== undefined, `pas de tuile ${f}`);
  return Number(k);
}
async function poserTrio(p, f, i, pc) { await tuile(p, 'f', f).click(); await tuile(p, 'i', i).click(); await tuile(p, 'p', pc).click(); }
Then('le bouton « 🔒 Je vérifie » des trios n\'est pas encore proposé', async function () {
  verifier(!(await (await this.p()).locator(`${VUE} .frac-verif`).isVisible()), 'le bouton « 🔒 Je vérifie » est déjà là');
});
When('je pose les 4 trios qui valent la même chose', async function () {
  const p = await this.p();
  for (let k = 0; k < 4; k++) await poserTrio(p, k, k, k);
  egal(await p.locator(`${VUE} .frac-tuile.propose`).count(), 12, 'tuiles numérotées');
});
When(/^je pose les 4 trios en échangeant les pourcentages de (\d+\/\d+) et de (\d+\/\d+)$/, async function (f1, f2) {
  const p = await this.p();
  const a = await rangFraction(p, f1), b = await rangFraction(p, f2);
  for (let k = 0; k < 4; k++) await poserTrio(p, k, k, k === a ? b : k === b ? a : k);
});
When(/^je pose le trio de la fraction (\d+\/\d+)$/, async function (f) { const p = await this.p(); const k = await rangFraction(p, f); await poserTrio(p, k, k, k); });
When(/^je touche la tuile de la fraction (\d+\/\d+)$/, async function (f) { const p = await this.p(); await tuile(p, 'f', await rangFraction(p, f)).click(); });
