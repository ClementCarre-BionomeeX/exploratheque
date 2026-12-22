// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes partagées : le composant « 🔬 Mon hypothèse » (commun/hypothese.js), par de vrais gestes.
// Tous les rayons passent par ici : une seule phrase pour choisir une carte, une raison, verrouiller, lire la
// question, le rappel « Ce qu'on sait », la comparaison et la règle rappelée. Sur une page à plusieurs boîtes,
// on désigne la boîte par sa question (« à la question « … », … »).
import { Then, When } from '@cucumber/cucumber';
import { verifier, egal, net } from './monde.mjs';
import { lit, texteVisible } from './commun-livre.mjs';

const H = '.hypothese:visible';
/** Dans une page à plusieurs boîtes « Mon hypothèse » : celle dont la question contient ce texte */
export function boiteHypothese(p, question) { return p.locator(H, { hasText: question }).first(); }
const lisse = (x) => net(x).replace(/ ([,.])/g, '$1');

/** Parmi des boutons (cartes ou raisons), celui dont le texte est exactement celui-ci (sans l'icône de la carte) */
async function choix(monde, portee, classe, texte, quoi) {
  const l = portee.locator(classe);
  const noms = await l.evaluateAll((bs) => bs.map((b) => {
    const s = [...b.children].filter((c) => c.tagName === 'SPAN' && !c.classList.contains('hyp-icone'));
    return [b.textContent, s.length === 1 ? s[0].textContent : b.textContent];
  }));
  const t = net(texte);
  const k = noms.findIndex(([tout, nom]) => net(nom) === t || net(tout) === t);
  if (k < 0) throw new Error(`pas de ${quoi} « ${t} » (${noms.map(([, nom]) => net(nom)).join(' | ')})`);
  return l.nth(k);
}

// ---------------- Choisir, écrire, verrouiller ----------------
When(/^je choisis la carte « (.+) » de mon hypothèse$/, async function (t) {
  await (await choix(this, (await this.p()).locator(H), '.hyp-carte', t, 'carte')).click();
});
When(/^j'écris « (.+) » comme hypothèse$/, async function (n) {
  const c = (await this.p()).locator(`${H} .hyp-champ`).first();
  await c.fill(n); await c.press('Enter'); await c.dispatchEvent('change');
});
When(/^je choisis la raison « (.+) »$/, async function (t) {
  await (await choix(this, (await this.p()).locator(H), '.hyp-raison', t, 'raison')).click();
});
When('je verrouille mon hypothèse', async function () {
  const p = await this.p();
  await p.locator(`${H} .hyp-verrou`).first().click();
});
When(/^à la question « (.+) », je choisis la carte « (.+) »$/, async function (q, t) {
  const p = await this.p();
  const b = boiteHypothese(p, q);
  verifier(await b.count(), `pas de question « ${q} » à l'écran`);
  await (await choix(this, b, '.hyp-carte', t, 'carte')).click();
  await p.waitForTimeout(200);
});
When(/^à la question « (.+) », je verrouille$/, async function (q) {
  await boiteHypothese(await this.p(), q).locator('.hyp-verrou').first().click();
});

// ---------------- Lire la boîte ----------------
Then(/^mon hypothèse demande « (.+) »$/, async function (t) { await lit(this, `${H} .hyp-question`, t, 'la question de mon hypothèse', { ms: 5000 }); });
Then(/^une des hypothèses de la page demande « (.+) »$/, async function (t) { await lit(this, `${H} .hyp-question`, t, 'aucune question de la page', { ms: 5000 }); });
Then(/^mon hypothèse rappelle « (.+) »$/, async function (t) { await lit(this, `${H} .hyp-rappel`, t, "le rappel « Ce qu'on sait » de mon hypothèse", { ms: 5000 }); });
/** La comparaison, montrée après le verrou (ou après le résultat, quand il vient d'un essai) */
Then(/^la comparaison de mon hypothèse dit « (.+) »$/, async function (t) {
  const p = await this.p();
  const sel = `${H} .hyp-comparaison`;
  await p.locator(sel).first().waitFor({ timeout: 30000 });
  const voulu = lisse(t);
  const fin = Date.now() + 15000;
  let vu;
  for (;;) {
    vu = [lisse(await p.locator(sel).first().textContent()), lisse(await texteVisible(p, sel))];
    if (vu.some((x) => x.includes(voulu))) return;
    if (Date.now() > fin) throw new Error(`la comparaison ne dit pas « ${voulu} » ; elle dit : « ${vu[0].slice(0, 700)} »`);
    await p.waitForTimeout(150);
  }
});
Then(/^à la question « (.+) », la comparaison dit « (.+) »$/, async function (q, t) {
  const p = await this.p();
  const c = boiteHypothese(p, q).locator('.hyp-comparaison');
  const fin = Date.now() + 30000;
  let vu = '';
  for (;;) {
    vu = (await c.count()) ? lisse(await c.first().textContent()) : '';
    if (vu.includes(lisse(t))) return;
    if (Date.now() > fin) throw new Error(`la comparaison de « ${q} » ne dit pas « ${net(t)} » ; elle dit : « ${vu} »`);
    await p.waitForTimeout(150);
  }
});
/** La règle rappelée (💡) sous la comparaison, quand une raison a été choisie */
Then(/^la règle rappelée sous la comparaison dit « (.+) »$/, async function (t) { await lit(this, '.hypothese .hyp-regle', t, 'la règle rappelée (💡)', { ms: 15000 }); });
Then(/^à la question « (.+) », les autres cartes sont grisées$/, async function (q) {
  const b = boiteHypothese(await this.p(), q);
  const libres = await b.locator('.hyp-carte:not(.choisie)').evaluateAll((l) => l.filter((x) => !x.disabled).length);
  egal(libres, 0, 'cartes encore touchables');
});
Then("mon hypothèse attend toujours d'être verrouillée", async function () {
  const p = await this.p();
  verifier(await p.locator(`${H} .hyp-verrou`).first().isEnabled(), 'plus de bouton « 🔒 Je verrouille »');
  egal(await p.locator(`${H} .hyp-comparaison`).count(), 0, 'des comparaisons déjà montrées');
});

// ---------------- L'appli attend l'hypothèse ----------------
/** Les morceaux de l'appli rendus inertes en attendant l'hypothèse ; ceux de la planche CPU sont aussi floutés */
const ATTENTE = () => [...document.querySelectorAll('.appli [inert], .appli [data-attente], .appli .robots-avant-hyp')].filter((x) => x.inert)
  .map((x) => !x.classList.contains('robots-avant-hyp') || getComputedStyle(x).filter.includes('blur'));
Then("l'appli attend mon hypothèse : elle ne se laisse pas toucher", async function () {
  const l = await (await this.p()).evaluate(ATTENTE);
  verifier(l.length > 0, "rien n'est bloqué dans l'appli");
  verifier(l.every(Boolean), "un morceau bloqué de l'appli n'est pas flouté");
});
Then("l'appli n'attend plus mon hypothèse : elle se laisse toucher", async function () {
  const p = await this.p();
  const fin = Date.now() + 10000;
  for (;;) {
    if ((await p.evaluate(ATTENTE)).length === 0) return;
    if (Date.now() > fin) throw new Error("l'appli est toujours bloquée");
    await p.waitForTimeout(150);
  }
});

// ---------------- Ce que le livre garde en mémoire (le carnet « 📒 Tes hypothèses » ne s'ouvre pas partout) ----------------
/** Les hypothèses gardées par le livre ouvert */
export const hypothesesGardees = (p) => p.evaluate(() => { const h = window.livre.lire('hypotheses', []) || []; return Array.isArray(h) ? h : Object.values(h); });
Then(/^le livre a gardé (\d+) hypothèses? en mémoire(?:, dont (\d+) proches? du résultat)?$/, async function (n, k) {
  const h = await hypothesesGardees(await this.p());
  egal(h.length, +n, 'hypothèses gardées par le livre');
  if (k !== undefined && k !== null) egal(h.filter((x) => x.proche).length, +k, 'hypothèses proches du résultat');
});
