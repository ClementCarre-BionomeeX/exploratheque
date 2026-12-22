// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs de la planche « 🌳 Tout le vivant » (specs/vivant/tout-le-vivant/*.feature) :
// l'arbre du vivant et son atelier, le duel des espèces, « Qui suis-je ? », les fiches, le zoom des tailles.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';
import { allerPage } from './commun-livre.mjs';
import * as monde from './monde.mjs';
import { espece, ESPECES, visible, jusqua } from './vivant-commun.mjs';

const A = await imp('rayons/vivant/commun/arbre.js');
const C = await imp('rayons/vivant/commun/caracteres.js');
const nomFr = (id) => ESPECES.find((e) => e.id === id)?.nomFr || id;

// ===================== L'arbre : le moteur =====================
const brancheDeNom = (nom) => { const n = [...A.NOEUDS.values()].find((x) => x.nom === nom); if (!n) throw new Error(`pas de branche « ${nom} » dans l'arbre`); return n.id; };
When(/^je cherche où se rejoignent les branches « (.+) » et « (.+) » de l'arbre du vivant$/, function (a, b) {
  this.v.ancetre = A.NOEUDS.get(A.ancetreCommun(brancheDeNom(a), brancheDeNom(b)));
});
Then(/^elles se rejoignent à l'embranchement « (.+) »$/, function (nom) { egal(this.v.ancetre.nom, nom, "l'ancêtre commun"); });
When(/^le juge de l'arbre regarde le groupe « (.+) »$/, function (liste) {
  const ids = liste.split(' + ').map((n) => espece(n).id);
  this.v.jugement = C.juger({ enfants: ids.map((id) => ({ id })) }, nomFr);
});
Then(/^le juge de l'arbre (l'accepte|le refuse)$/, function (v) { egal(this.v.jugement.bon, v === "l'accepte", 'le jugement'); });
Then(/^le juge de l'arbre explique « (.+) »$/, function (t) { contient(this.v.jugement.texte.replace(/<[^>]+>/g, ''), t, "l'explication du juge"); });
Then(/^l'arbre de référence de l'atelier réunit (\d+) espèces en (\d+) groupes$/, function (n, g) {
  egal([C.feuilles(C.REFERENCE).length, C.ATELIER.length, C.GROUPES_REF.length], [+n, +n, +g], 'espèces et groupes');
});
Then("le juge de l'arbre accepte tous les groupes de l'arbre de référence, sans rien à préciser", function () {
  const copie = (n) => (n.enfants ? { enfants: n.enfants.map(copie) } : { id: n.id });
  const tous = []; (function p(x) { if (x.enfants) { tous.push(x); x.enfants.forEach(p); } }(copie(C.REFERENCE)));
  egal(tous.map((g) => { const j = C.juger(g, nomFr); return j.bon && j.precis; }), tous.map(() => true), 'les jugements');
});

// ===================== L'arbre : l'appli =====================
When(/^je touche dans l'arbre la feuille « (.+) »$/, async function (nom) {
  const p = await this.p();
  const f = p.locator(`.vv-vue-arbre svg g.espece[data-id="${espece(nom).id}"]`);
  await f.scrollIntoViewIfNeeded();
  await f.click();
  await p.waitForTimeout(250);
});
Then(/^(\d+) feuilles de l'arbre sont allumées$/, async function (n) { egal(await (await this.p()).locator('.vv-vue-arbre svg g.espece.choisie').count(), +n, 'feuilles choisies'); });
const morceau = (p, nom) => p.locator('.vv-etabli .vv-groupe-btn', { hasText: nom }).first();
When(/^je regroupe sur l'établi le morceau de « (.+) » et celui de « (.+) »$/, async function (a, b) {
  const p = await this.p();
  const avant = await p.locator('.vv-etabli .vv-groupe-btn').count();
  await morceau(p, a).click();
  await morceau(p, b).click();
  await p.locator('.vv-atelier button', { hasText: '🔗 Regrouper' }).click();
  await p.waitForTimeout(150);
  egal(await p.locator('.vv-etabli .vv-groupe-btn').count(), avant - 1, "les morceaux sur l'établi");
});
When("je regroupe sur l'établi tous les morceaux qui restent", async function () {
  const p = await this.p();
  const n = await p.locator('.vv-etabli .vv-groupe-btn').count();
  for (let k = 0; k < n; k++) await p.locator('.vv-etabli .vv-groupe-btn').nth(k).click();
  await p.locator('.vv-atelier button', { hasText: '🔗 Regrouper' }).click();
  await p.waitForTimeout(150);
  egal(await p.locator('.vv-etabli .vv-groupe-btn').count(), 1, "les morceaux sur l'établi");
});
Then(/^le tableau des caractères a (\d+) lignes d'espèces et (\d+) colonnes, dont (\d+) piège et (\d+) connues par l'ADN$/, async function (l, c, pg, adn) {
  const t = await (await this.p()).evaluate(() => { const m = document.querySelector('.vv-matrice');
    return [m.querySelectorAll('tr').length - 1, m.querySelectorAll('th.car').length, m.querySelectorAll('th.piege').length, m.querySelectorAll('th.adn').length]; });
  egal(t, [+l, +c, +pg, +adn], 'le tableau');
});

// ===================== Le duel =====================
When(/^le duel compare « (.+) » et « (.+) » sur « (.+) »$/, async function (a, b, stat) {
  this.v.duel = await (await this.p()).evaluate(async ([a, b, stat]) => {
    const D = await import('./rayons/vivant/livres/duel-especes.js');
    const { chargerEspeces } = await import('./rayons/vivant/commun/especes.js');
    const E = await chargerEspeces();
    const s = D.STATS.find((x) => x.nom === stat);
    if (!s) throw new Error(`pas de caractéristique « ${stat} »`);
    return D.comparer(s, E.find((e) => e.id === a), E.find((e) => e.id === b));
  }, [espece(a).id, espece(b).id, stat]);
});
Then(/^au duel, c'est (ma carte qui gagne|l'adversaire qui gagne|une égalité)$/, function (r) {
  egal(this.v.duel, { 'ma carte qui gagne': 1, "l'adversaire qui gagne": -1, 'une égalité': 0 }[r], 'le résultat du duel');
});
When(/^les cartes du duel sont distribuées : « (.+) » pour moi, « (.+) » pour l'ordinateur$/, async function (a, b) {
  const p = await this.p();
  await p.evaluate(async ([a, b]) => {
    const { chargerEspeces } = await import('./rayons/vivant/commun/especes.js');
    const E = await chargerEspeces();
    window.livre.app.nouvellePartie([E.find((e) => e.id === a), E.find((e) => e.id === b)]);
  }, [espece(a).id, espece(b).id]);
  await p.waitForTimeout(200);
});
When(/^je touche sur ma carte du duel la caractéristique « (.+) »$/, async function (stat) {
  const p = await this.p();
  await p.locator('.vv-duel .vv-carte li button', { hasText: stat }).first().click();
  await p.waitForTimeout(250);
});
Then("chaque carte à imprimer porte ses 5 caractéristiques et le crédit de sa photo", async function () {
  const l = await (await this.p()).evaluate(() => [...document.querySelectorAll('.vv-planche-cartes .vv-carte')].map((c) => ({
    nom: c.querySelector('.haut b').textContent, stats: c.querySelectorAll('li[data-stat]').length, credit: c.querySelector('.credit')?.textContent || '' })));
  egal(l.length, 57, 'les cartes');
  egal(l.filter((c) => c.stats !== 5 || !/^Photo : .+Wikimedia Commons$/.test(c.credit)).map((c) => c.nom), [], 'cartes incomplètes');
});

// ===================== Qui suis-je ? =====================
Given(/^le jeu « Qui suis-je \? » est préparé avec « (.+) » comme être vivant mystère$/, async function (nom) {
  const p = await this.p();
  await p.evaluate((id) => window.livre.app.nouvelle(id), espece(nom).id);
  await p.waitForTimeout(200);
  this.v.mystere = nom;
});
Then(/^le jeu « Qui suis-je \? » montre (\d+) indices?$/, async function (n) { egal(await (await this.p()).locator('.vv-indices li').count(), +n, 'les indices lus'); });
Then(/^aucun indice du jeu « Qui suis-je \? » ne contient le mot « (.+) »$/, async function (mot) {
  const t = (await (await this.p()).locator('.vv-indices').innerText()).toLowerCase();
  verifier(!t.includes(mot.toLowerCase()), `un indice contient « ${mot} » : ${t}`);
});
Then("la photo mystère est montrée floue, sans son crédit", async function () {
  const p = await this.p();
  const f = p.locator('.vv-photo-floue').first();
  verifier(await f.locator('img').count() === 1, 'pas de photo mystère');
  verifier(!(await f.evaluate((x) => x.classList.contains('nette'))), 'la photo est déjà nette');
  const flou = await f.locator('img').evaluate((i) => getComputedStyle(i).filter);
  verifier(/blur/.test(flou), `la photo n'est pas floutée (filter : ${flou})`);
  egal(await f.locator('figcaption').count(), 0, 'crédit affiché');
});
When(/^je choisis au jeu « Qui suis-je \? » une autre carte que « (.+) »$/, async function (nom) {
  const p = await this.p();
  const autre = p.locator('.hypothese:visible .hyp-carte').filter({ hasNotText: nom }).first();
  this.v.autre = net(await autre.innerText());
  await autre.click();
});
Then("la comparaison du jeu « Qui suis-je ? » explique l'indice qui ne collait pas, ou qu'il fallait un indice de plus", async function () {
  const t = net(await (await this.p()).locator('.hypothese .hyp-comparaison').first().innerText());
  verifier(/Un indice déjà lu ne collait pas avec .+ : .*« .+ » — mais pour .+ : « .+ »/.test(t) || /Avec les indices lus, les deux étaient possibles : il fallait un indice de plus pour les départager/.test(t),
    `la comparaison n'explique pas l'écart : « ${t} »`);
});

// ===================== Les fiches =====================
When(/^j'écris « (.+) » dans la recherche des fiches$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli input[type=search]').fill(t);
  await p.waitForTimeout(250);
});
When(/^je touche la carte de la fiche « (.+) »$/, async function (nom) {
  const p = await this.p();
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.locator(`.vv-galerie a.vv-carte-espece[data-id="${espece(nom).id}"]`).click()]);
  await p.waitForFunction(() => window.livre && window.livre.app, null, { timeout: 30000 });
});
Then(/^la fiche qui s'ouvre a pour titre « (.+) » et pour sous-titre « (.+) »$/, async function (t, st) {
  const p = await this.p();
  contient(await p.locator('.barre-livre h1').innerText(), t, 'le titre du livre');
  contient(await p.locator('.barre-livre h1').innerText(), st, 'le sous-titre du livre');
  verifier(/l=vivant\/espece&id=/.test(p.url()), `adresse inattendue : ${p.url()}`);
});
Then(/^le tri des fiches est (fermé|ouvert)$/, async function (e) {
  egal(await (await this.p()).locator('.appli select[aria-label="Trier"]').isDisabled(), e === 'fermé', 'le tri fermé');
});
Then(/^la première carte de la galerie est « (.+) »$/, async function (nom) {
  egal(net(await (await this.p()).locator('.vv-galerie a.vv-carte-espece').first().locator('b').first().innerText()), nom, 'la première carte');
});
async function ouvrirFiche(m, id, page) {
  const p = await m.p();
  await p.goto(`${monde.BASE}/livre.html?l=vivant/espece&id=${encodeURIComponent(id)}&cle=vivant/espece-${encodeURIComponent(id)}#p1`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.pages, null, { timeout: 30000 });
  await p.waitForTimeout(200);
  m.v.livre = `vivant/espece (${id})`;
  if (page) await allerPage(m, page);
}
Given(/^la fiche de l'espèce « (.+) » ouverte à la page « (.+) »$/, async function (nom, page) { await ouvrirFiche(this, espece(nom).id, page); });
Given("une fiche d'espèce ouverte avec un nom que les fiches ne connaissent pas", async function () { await ouvrirFiche(this, 'licorne-des-abysses', null); });
Then("chaque fait étonnant de la fiche est suivi de sa source", async function () {
  const l = await (await this.p()).evaluate(() => [...document.querySelectorAll('.vv-faits li')].map((li) => ({ t: li.textContent.slice(0, 40), src: !!li.querySelector('.vv-source a[href^="http"]') })));
  verifier(l.length >= 2, `seulement ${l.length} fait(s)`);
  egal(l.filter((x) => !x.src).map((x) => x.t), [], 'faits sans source');
});
