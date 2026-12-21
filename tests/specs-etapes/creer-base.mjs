// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de base du rayon « Créer et raconter » (specs/creer/**) : ouvrir un livre par son TITRE (celui de l'étagère),
// lire le texte de gauche et l'appli de droite, répondre aux lignes de questionnaire « une seule réponse ».
// Les autres fichiers creer-*.mjs et commun-*.mjs s'en servent (fonctions exportées).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, net, verifier, contient } from './monde.mjs';

let titres = null;
/** Le chemin « creer/<id> » d'un livre, d'après son titre sur l'étagère (rayons/creer/catalogue.js) */
export async function cheminDuLivre(titre) {
  if (!titres) {
    titres = new Map();
    const cat = (await imp('rayons/creer/catalogue.js')).default;
    for (const pl of cat.planches) for (const l of pl.livres) titres.set(net(l.titre), `creer/${l.id}`);
  }
  const c = titres.get(net(titre));
  if (!c) throw new Error(`pas de livre « ${titre} » dans le rayon Créer (${[...titres.keys()].join(' | ')})`);
  return c;
}
export async function ouvrirCreer(monde, titre, page = null) {
  const p = await monde.ouvrirLivre(await cheminDuLivre(titre));
  if (page) await monde.allerPage(page);
  return p;
}
/** Le texte visible d'une zone (les morceaux encore cachés ne comptent pas) */
export const visible = async (p, sel) => net(await p.locator(sel).first().innerText());
/** Une ligne de l'appli (questionnaire, carte, fiche…) reconnue à un bout de son texte */
export const ligne = (p, texte) => p.locator('.appli .usage-droits, .appli .carte-dessin, .appli [data-ligne]', { hasText: texte }).first();
/** Attendre qu'une condition devienne vraie (animations, minuteries) */
export async function attendre(f, message, { essais = 60, pause = 250 } = {}) {
  let dernier;
  for (let k = 0; k < essais; k++) { dernier = await f(); if (dernier === true) return; await new Promise((ok) => setTimeout(ok, pause)); }
  throw new Error(typeof dernier === 'string' ? dernier : message);
}
/** Attendre qu'une zone dise un texte */
export async function finitParDire(p, sel, t, quoi) {
  let vu = '';
  await attendre(async () => { vu = await visible(p, sel).catch(() => ''); return vu.includes(net(t)); }, '', { essais: 40 }).catch(() => { contient(vu, t, quoi); });
}

Given(/^le livre du rayon Créer « (.+) » ouvert à la page « (.+) »$/, async function (titre, page) { await ouvrirCreer(this, titre, page); });
Given(/^le livre du rayon Créer « (.+) » ouvert$/, async function (titre) { await ouvrirCreer(this, titre); });
When(/^je vais à la page « (.+) » du livre$/, async function (page) { await this.allerPage(page); });

Then(/^dans le texte, je lis « (.+) »$/, async function (t) { await finitParDire(await this.p(), '.page-gauche .texte', t, 'le texte de gauche'); });
Then(/^le texte ne montre pas encore « (.+) »$/, async function (t) {
  const p = await this.p();
  const tout = net(await p.locator('.page-gauche .texte').first().textContent());
  verifier(tout.includes(net(t)), `« ${t} » n'est écrit nulle part dans la page, même caché`);
  verifier(!(await visible(p, '.page-gauche .texte')).includes(net(t)), `« ${t} » est déjà visible dans le texte`);
});
Then(/^dans l'appli, je lis « (.+) »$/, async function (t) { await finitParDire(await this.p(), '.page-droite .appli', t, 'l\'appli de droite'); });
Then(/^dans l'appli, je ne lis pas « (.+) »$/, async function (t) {
  const vu = await visible(await this.p(), '.page-droite .appli');
  verifier(!vu.includes(net(t)), `l'appli dit déjà « ${t} »`);
});
Then(/^le message sous l'appli dit « (.+) »$/, async function (t) { await finitParDire(await this.p(), '.appli .info-droits', t, 'le message sous l\'appli'); });

// ----- Les lignes « une seule réponse » (ligneHypothese de rayons/creer/droits/droits.js, hypothèses compactes) -----
When(/^sur la ligne « (.+) », je réponds « (.+) »$/, async function (l, r) {
  const p = await this.p();
  const li = ligne(p, l);
  verifier(await li.count(), `pas de ligne « ${l} » dans l'appli`);
  await li.locator('.hyp-carte', { hasText: r }).first().click();
  await p.waitForTimeout(200);
});
Then(/^la ligne « (.+) » répond « (.+) »$/, async function (l, t) {
  const p = await this.p();
  const c = ligne(p, l).locator('.hyp-comparaison');
  await c.waitFor({ timeout: 15000 });
  contient(await c.innerText(), t, `la ligne « ${l} »`);
});
Then(/^sur la ligne « (.+) », l'autre réponse « (.+) » ne peut plus être touchée$/, async function (l, r) {
  const b = ligne(await this.p(), l).locator('.hyp-carte', { hasText: r }).first();
  verifier(await b.isDisabled(), `la carte « ${r} » de la ligne « ${l} » se touche encore`);
});
Then(/^la ligne « (.+) » montre la réponse sans rien noter : « (.+) »$/, async function (l, t) {
  const p = await this.p();
  const c = ligne(p, l).locator('.hyp-comparaison.montree');
  await c.waitFor({ timeout: 15000 });
  contient(await c.innerText(), t, `la ligne « ${l} »`);
  const n = await p.evaluate(() => (window.livre.lire('hypotheses', []) || []).length);
  verifier(n === 0, `${n} hypothèse(s) notée(s) alors que « Montre-moi » ne note rien`);
});
When(/^j'écris « (.*) » dans le champ « (.+) »$/, async function (t, champ) {
  const p = await this.p();
  let c = p.locator(`.appli input[placeholder*="${champ.replace(/"/g, '\\"')}"]:visible, .appli textarea[placeholder*="${champ.replace(/"/g, '\\"')}"]:visible`).first();
  if (!(await c.count())) c = p.getByLabel(champ).first();
  verifier(await c.count(), `pas de champ « ${champ} » dans l'appli`);
  await c.fill(t); await c.dispatchEvent('change'); await c.blur();
  await p.waitForTimeout(150);
});
/** Les hypothèses gardées par le livre ouvert (« 📒 Tes hypothèses ») */
export const hypothesesGardees = (p) => p.evaluate(() => window.livre.lire('hypotheses', []) || []);
Then(/^« 📒 Tes hypothèses » du livre garde (\d+) hypothèses?, dont (\d+) proches? du résultat$/, async function (n, k) {
  const h = await hypothesesGardees(await this.p());
  verifier(h.length === +n, `${h.length} hypothèse(s) gardée(s), attendu ${n}`);
  const pr = h.filter((x) => x.proche).length;
  verifier(pr === +k, `${pr} proche(s), attendu ${k}`);
});
When(/^je touche la carte « (.+) » de l'appli$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.page-droite .appli button:visible', { hasText: t }).first();
  verifier(await b.count(), `pas de carte « ${t} » dans l'appli`);
  await b.click(); await p.waitForTimeout(200);
});
