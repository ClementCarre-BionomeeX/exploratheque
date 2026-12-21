// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la planche « La bande dessinée » du rayon Créer (specs/creer/bd/*.feature) :
// « Comment marche une BD » (bd-lire), « Raconter en images » (raconter-images), l'atelier de bande dessinée
// (atelier-bd) et le format d'une BD (rayons/creer/bd/format.js, importé dans Node).
import { Given, When, Then } from '@cucumber/cucumber';
import zlib from 'node:zlib';
import fs from 'node:fs';
import { imp, net, verifier, egal, contient, BASE } from './monde.mjs';
import { finitParDire, attendre } from './creer-base.mjs';

const sansEspace = (s) => String(s || '').replace(/\s/g, '');
const exact = (t) => new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);

// =====================================================================================================
// Comment marche une BD / Raconter en images : la planche de droite
// =====================================================================================================
Then(/^la consigne de la planche dit « (.+) »$/, async function (t) {
  await finitParDire(await this.p(), '.appli .bdl-consigne, .appli .ri-consigne', t, 'la consigne de la planche');
});
When('je touche une bulle de la planche', async function () {
  const p = await this.p();
  await p.locator('.appli svg.planche-bd [data-type="bulle"]').first().click({ force: true });
  await p.waitForTimeout(200);
});
When('je touche le récitatif de la planche', async function () {
  const p = await this.p();
  await p.locator('.appli svg.planche-bd [data-type="recitatif"]').first().click({ force: true });
  await p.waitForTimeout(200);
});
Then('la bonne partie de la planche est entourée en rouge', async function () {
  egal(await (await this.p()).locator('.appli svg .bdl-cible').count(), 1, 'le cadre rouge autour de la bonne partie');
});
Then(/^le bouton « (.+) » ne peut pas encore être touché$/, async function (t) {
  const b = (await this.p()).locator('.appli button:visible', { hasText: t }).first();
  verifier(await b.isDisabled(), `le bouton « ${t} » se touche déjà`);
});
When(/^je numérote les cases de la planche dans l'ordre ([\d, ]+)$/, async function (liste) {
  const p = await this.p();
  const zones = p.locator('.appli svg .bdl-case-jeu');
  const n = await zones.count();
  const ordre = liste.split(',').map((x) => Number(x.trim()));
  egal(ordre.length, n, 'le nombre de cases à numéroter');
  for (const k of ordre) { await zones.nth(k - 1).click({ force: true }); await p.waitForTimeout(80); }
  egal(await p.locator('.appli svg .bdl-numero').count() > 0, true, 'les numéros posés sur les cases');
});
Then(/^(\d+) numéros rouges corrigent la planche$/, async function (n) {
  const p = await this.p();
  const rouges = await p.evaluate(() => [...document.querySelectorAll('.appli svg .bdl-numero')].filter((g) => /e8536a/i.test(g.outerHTML)).length);
  egal(rouges, +n, 'les numéros rouges');
});
Then(/^l'autre carte « (.+) » de mon hypothèse ne peut plus être choisie$/, async function (t) {
  const c = (await this.p()).locator('.hypothese:visible .hyp-carte', { hasText: t }).first();
  verifier(await c.isDisabled(), `la carte « ${t} » se choisit encore`);
});
When(/^je règle la caméra de la planche sur « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli .bdl-outils button', { hasText: exact(t) }).first().click();
  await p.waitForTimeout(200);
});
Then(/^mon hypothèse propose (\d+) cartes$/, async function (n) {
  egal(await (await this.p()).locator('.hypothese:visible .hyp-carte').count(), +n, 'les cartes de mon hypothèse');
});
When('je choisis la première carte de mon hypothèse', async function () {
  const p = await this.p();
  const cartes = p.locator('.hypothese:visible .hyp-carte');
  this.v.mots = (await cartes.allInnerTexts()).map(net);
  this.v.monMot = this.v.mots[0];
  await cartes.first().click();
  await p.waitForTimeout(200);
});
Then('la comparaison de mon hypothèse compare mon mot avec le mot du dictionnaire', async function () {
  const p = await this.p();
  const t = net(await p.locator('.hypothese .hyp-comparaison').first().innerText());
  if (t.includes('👍 Ton hypothèse tient.')) return;
  contient(t, `🤔 Ton hypothèse : ${this.v.monMot}.`, 'la comparaison');
  const autres = this.v.mots.slice(1);
  verifier(autres.some((m) => t.includes(`La réponse : ${m}.`)), `la comparaison ne donne pas un des autres mots (${autres.join(', ')}) : « ${t} »`);
});

// ---------------- Raconter en images ----------------
When(/^je choisis la phrase « (.+) » pour une case$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli .ri-phrase', { hasText: t }).first().click();
  await p.waitForTimeout(120);
});
When(/^je touche la case (\d+) de la planche mélangée$/, async function (k) {
  const p = await this.p();
  await p.locator('.appli svg .ri-case-jeu').nth(k - 1).click({ force: true });
  await p.waitForTimeout(200);
});
When(/^j'échange les cases (\d+) et (\d+) de la planche mélangée$/, async function (a, b) {
  const p = await this.p();
  await p.locator('.appli svg .ri-case-jeu').nth(a - 1).click({ force: true });
  await p.waitForTimeout(150);
  await p.locator('.appli svg .ri-case-jeu').nth(b - 1).click({ force: true });
  await p.waitForTimeout(250);
});
When(/^je touche le moment « (.+) » de la planche$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli .ri-grandes button', { hasText: t }).first().click();
  await p.waitForTimeout(200);
});
Then(/^mon découpage a (\d+) cases et pour titre « (.+) »$/, async function (n, t) {
  const p = await this.p();
  egal([await p.locator('.appli .ri-carte').count(), await p.inputValue('.appli [data-role="titre"]')], [+n, t], 'mon découpage');
});
When(/^j'écris « (.+) » comme titre de mon découpage$/, async function (t) { await (await this.p()).fill('.appli [data-role="titre"]', t); });
When(/^j'écris « (.+) » dans la case (\d+) de mon découpage$/, async function (t, k) {
  await (await this.p()).locator('.appli .ri-carte').nth(k - 1).locator('textarea').fill(t);
});
When(/^je touche le bouton « (.+) » de mon découpage$/, async function (t) {
  const p = await this.p();
  await Promise.all([p.waitForURL(/atelier-bd/, { timeout: 30000 }), p.locator('.appli [data-role="vers-atelier"]', { hasText: t }).click()]);
});
Then(/^l'atelier de bande dessinée s'ouvre sur une BD de (\d+) cases$/, async function (n) {
  const p = await this.p();
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc && /atelier-bd/.test(location.search), null, { timeout: 30000 });
  await p.waitForTimeout(600);
  this.v.bd = await p.evaluate(() => { const d = window.livre.app.doc; return { titre: d.titre, cases: d.pages[0].cases.length }; });
  egal(this.v.bd.cases, +n, 'cases de la BD');
  egal(await p.inputValue('.bd-titre'), this.v.bd.titre, 'le titre écrit dans l\'atelier');
});

// =====================================================================================================
// Le format d'une BD (moteur, sans navigateur)
// =====================================================================================================
let F = null;
const format = async () => (F ||= await imp('rayons/creer/bd/format.js'));
const idModele = (nom) => {
  const e = Object.entries(F.MODELES).find(([, m]) => m.nom === nom);
  if (!e) throw new Error(`pas de modèle « ${nom} » (${Object.values(F.MODELES).map((m) => m.nom).join(', ')})`);
  return /^\d+$/.test(e[0]) ? Number(e[0]) : e[0];
};
Given(/^le modèle de planche « (.+) » sur une feuille A4 en (portrait|paysage)$/, async function (nom, o) {
  await format();
  this.v.cases = F.casesModele(idModele(nom), o);
  this.v.feuille = F.A4[o];
});
Then(/^ce modèle a (\d+) cases$/, function (n) { egal(this.v.cases.length, +n, 'cases du modèle'); });
Then(/^toutes ses cases restent à (\d+) mm au moins du bord de la feuille$/, function (m) {
  const { l, h } = this.v.feuille;
  for (const c of this.v.cases) verifier(c.x >= +m - 0.01 && c.y >= +m - 0.01 && c.x + c.w <= l - m + 0.11 && c.y + c.h <= h - m + 0.11, `case ${c.id} trop près du bord : ${JSON.stringify(c)}`);
});
Then(/^deux cases voisines d'une même rangée sont séparées par une gouttière de (\d+) mm$/, function (g) {
  const [a, b] = this.v.cases;
  egal(Math.round((b.x - (a.x + a.w)) * 10) / 10, +g, 'la gouttière');
});
Then(/^ses cases tiennent dans le tiers haut de la feuille$/, function () {
  const { h } = this.v.feuille;
  for (const c of this.v.cases) verifier(c.y + c.h <= h / 3 + 5, `case ${c.id} descend trop bas : ${JSON.stringify(c)}`);
});
Given(/^une BD neuve intitulée « (.+) », avec le modèle « (.+) »$/, async function (titre, nom) {
  await format();
  this.v.doc = F.nouveauDocument({ titre, modele: idModele(nom) });
});
Then("le vérificateur de BD ne lui trouve aucun problème", function () { egal(F.validerDocument(this.v.doc), [], 'problèmes'); });
When('on lui enlève toutes ses pages', function () { this.v.doc.pages = []; });
Then(/^le vérificateur de BD dit « (.+) »$/, function (t) {
  const pb = F.validerDocument(this.v.doc);
  verifier(pb.includes(t), `problèmes trouvés : ${JSON.stringify(pb)}`);
});
When("on répare un fichier de BD presque vide, sans titre ni pages", async function () { await format(); this.v.doc = F.normaliserDocument({}); });
Then(/^la BD réparée s'appelle « (.+) » et le vérificateur ne lui trouve aucun problème$/, function (t) {
  egal(this.v.doc.titre, t, 'titre');
  egal(F.validerDocument(this.v.doc), [], 'problèmes');
});
When(/^un récitatif « (.+) » est posé dans cette BD$/, function (t) {
  this.v.doc.pages[0].elements.push({ id: 'r1', type: 'recitatif', texte: t, x: 12, y: 12, w: 80, h: 12 });
});
When("la BD est rangée dans une adresse, puis relue depuis cette adresse", async function () {
  this.v.adresse = await F.adresseDocument(this.v.doc);
  this.v.relue = await F.decoderDoc(this.v.adresse.split('#bd=')[1]);
});
Then(/^l'adresse commence par « (.+) »$/, function (t) { verifier(this.v.adresse.startsWith(t), `l'adresse est ${this.v.adresse.slice(0, 80)}…`); });
Then(/^la BD relue a le titre « (.+) », (\d+) cases et le récitatif « (.+) »$/, function (titre, n, t) {
  const d = this.v.relue;
  egal([d.titre, d.pages[0].cases.length, d.pages[0].elements[0].texte], [titre, +n, t], 'la BD relue');
});

// =====================================================================================================
// L'atelier de bande dessinée, par de vrais gestes
// =====================================================================================================
const ETAT = () => {
  const a = window.livre.app, d = a.doc, pg = d.pages[a.page];
  return { id: d.id, titre: d.titre, pages: d.pages.length, orientation: pg.orientation, cases: pg.cases.map((c) => c.id), personnages: d.personnages.map((x) => ({ id: x.id, nom: x.nom })), elements: JSON.parse(JSON.stringify(pg.elements)) };
};
const etat = async (p) => p.evaluate(ETAT);
/** Le milieu d'une case de la feuille, à l'écran */
async function milieuCase(p, k) {
  const r = await p.locator('.bd-feuille > svg').boundingBox();
  const d = await p.evaluate((i) => { const a = window.livre.app, pg = a.doc.pages[a.page]; return { c: pg.cases[i], l: pg.orientation === 'paysage' ? 297 : 210 }; }, k - 1);
  if (!d.c) throw new Error(`pas de case ${k} sur la feuille`);
  const e = r.width / d.l;
  return [r.x + (d.c.x + d.c.w / 2) * e, r.y + (d.c.y + d.c.h / 2) * e];
}
async function mm(p, x, y) {
  const r = await p.locator('.bd-feuille > svg').boundingBox();
  const l = await p.evaluate(() => (window.livre.app.doc.pages[window.livre.app.page].orientation === 'paysage' ? 297 : 210));
  return [r.x + x * r.width / l, r.y + y * r.width / l];
}
const dernier = (s, type) => s.elements.filter((e) => e.type === type).at(-1);

When(/^je prends l'outil « (.+) » de l'atelier BD$/, async function (nom) {
  const p = await this.p();
  await p.locator('.bd-outil', { hasText: nom }).first().click();
  await p.waitForTimeout(150);
});
Then(/^l'outil « (.+) » de l'atelier BD est allumé$/, async function (nom) {
  egal(net(await (await this.p()).locator('.bd-outil.actif').innerText()).replace(/^\S+\s*/, ''), nom, 'l\'outil allumé');
});
When(/^je choisis le modèle de planche « (.+) »$/, async function (nom) {
  const p = await this.p();
  await p.locator('.bd-options .bd-modele', { hasText: exact(nom) }).first().click();
  await p.waitForTimeout(150);
});
Then(/^la feuille a (\d+) cases?$/, async function (n) { egal((await etat(await this.p())).cases.length, +n, 'cases de la feuille'); });
When("j'enlève toutes les cases de la feuille", async function () {
  await (await this.p()).locator('.bd-options button', { hasText: 'Enlever toutes les cases' }).click();
});
When('je trace une case en glissant le doigt en diagonale sur le haut de la feuille', async function () {
  const p = await this.p();
  let [x, y] = await mm(p, 15, 15); await p.mouse.move(x, y); await p.mouse.down();
  [x, y] = await mm(p, 195, 140); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(200);
});
When(/^je choisis le décor « (.+) »$/, async function (nom) {
  const p = await this.p();
  const b = p.locator('.bd-options .bd-decor', { hasText: exact(nom) }).first();
  this.v.decor = await b.getAttribute('data-decor');
  await b.click();
});
When(/^je touche la case (\d+) de la feuille$/, async function (k) {
  const p = await this.p();
  const [x, y] = await milieuCase(p, +k);
  await p.mouse.click(x, y);
  await p.waitForTimeout(250);
});
Then(/^la case (\d+) de la feuille a reçu ce décor$/, async function (k) {
  const s = await etat(await this.p());
  const f = dernier(s, 'fond');
  verifier(f, 'aucun décor posé');
  egal([f.case, f.decor], [s.cases[k - 1], this.v.decor], 'le décor posé');
});
When("j'ouvre la fabrique de personnages", async function () {
  const p = await this.p();
  await p.locator('.bd-options .bd-fabriquer').click();
  await p.waitForSelector('.fab-nom');
});
When(/^je nomme mon personnage « (.+) »$/, async function (nom) { await (await this.p()).fill('.fab-nom', nom); });
When(/^dans la fabrique, je choisis « (.+) »$/, async function (t) {
  await (await this.p()).locator('.fab-option', { hasText: exact(t) }).first().click();
});
When('je garde ce personnage', async function () { const p = await this.p(); await p.click('.fab-garder'); await p.waitForTimeout(200); });
Then(/^l'atelier BD a (\d+) personnage, nommé « (.+) »$/, async function (n, nom) {
  const s = await etat(await this.p());
  egal(s.personnages.map((x) => x.nom), Array(+n).fill(nom), 'les personnages de la BD');
});
When(/^je choisis l'humeur « (.+) » avant de poser mon personnage$/, async function (t) {
  const b = (await this.p()).locator('.bd-options .bd-choix[data-expression]', { hasText: exact(t) }).first();
  this.v.humeur = await b.getAttribute('data-expression');
  await b.click();
});
Then(/^« (.+) » est dans la case (\d+) de la feuille, avec cette humeur$/, async function (nom, k) {
  const s = await etat(await this.p());
  const e = dernier(s, 'personnage');
  verifier(e, 'aucun personnage posé');
  egal([s.personnages.find((x) => x.id === e.persoId)?.nom, e.case, e.expression], [nom, s.cases[k - 1], this.v.humeur], 'le personnage posé');
});
When(/^je choisis la forme de bulle « (.+) »$/, async function (t) {
  const b = (await this.p()).locator('.bd-options .bd-choix[data-forme]', { hasText: exact(t) }).first();
  this.v.forme = await b.getAttribute('data-forme');
  await b.click();
});
When(/^j'écris « (.+) » dans le texte de l'élément choisi$/, async function (t) {
  const p = await this.p();
  await p.fill('.bd-texte', t);
  await p.waitForTimeout(200);
});
Then(/^la feuille montre une bulle de cette forme qui dit « (.+) »$/, async function (t) {
  const p = await this.p();
  const e = dernier(await etat(p), 'bulle');
  verifier(e, 'aucune bulle posée');
  egal([e.forme, e.texte], [this.v.forme, t], 'la bulle');
  verifier(sansEspace(await p.locator('.bd-feuille > svg .calque-bulles').textContent()).includes(sansEspace(t)), `le texte « ${t} » n'est pas dessiné sur la feuille`);
});
Then(/^la feuille montre un récitatif qui dit « (.+) »$/, async function (t) {
  const p = await this.p();
  const e = dernier(await etat(p), 'recitatif');
  verifier(e, 'aucun récitatif posé');
  egal(e.texte, t, 'le récitatif');
  verifier(sansEspace(await p.locator('.bd-feuille > svg .calque-bulles').textContent()).includes(sansEspace(t)), `le texte « ${t} » n'est pas dessiné sur la feuille`);
});
When(/^je choisis le bruit « (.+) »$/, async function (t) { await (await this.p()).locator('.bd-options .bd-mots button', { hasText: exact(t) }).first().click(); });
Then(/^la feuille montre le bruit « (.+) »$/, async function (t) {
  const p = await this.p();
  const e = dernier(await etat(p), 'onomatopee');
  verifier(e, 'aucun bruit posé');
  egal(e.texte, t, 'le bruit');
  verifier(sansEspace(await p.locator('.bd-feuille > svg').textContent()).includes(sansEspace(t)), `« ${t} » n'est pas dessiné`);
});
When(/^je choisis l'autocollant « (.+) »$/, async function (t) {
  const b = (await this.p()).locator(`.bd-options .bd-autocollant[title="${t}"]`).first();
  this.v.autocollant = await b.getAttribute('data-autocollant');
  await b.click();
});
Then(/^la feuille porte cet autocollant$/, async function () {
  const e = dernier(await etat(await this.p()), 'autocollant');
  verifier(e, 'aucun autocollant posé');
  verifier(JSON.stringify(e).includes(this.v.autocollant), `l'autocollant posé n'est pas le bon : ${JSON.stringify(e).slice(0, 200)}`);
});
When(/^je choisis la licence « (.+) » pour mon badge$/, async function (t) {
  const b = (await this.p()).locator('.bd-options .bd-choix[data-licence]', { hasText: exact(t) }).first();
  this.v.licence = await b.getAttribute('data-licence');
  await b.click();
});
Then(/^la feuille porte le badge de cette licence, signé « (.+) »$/, async function (auteur) {
  const e = dernier(await etat(await this.p()), 'badge');
  verifier(e, 'aucun badge posé');
  verifier(/^<svg/.test(e.svg), 'le badge n\'a pas de dessin');
  egal([e.cle, e.auteur], [this.v.licence, auteur], 'le badge');
});
When(/^j'écris « (.+) » dans « Par », en haut de l'atelier BD$/, async function (t) { await (await this.p()).fill('.bd-auteur', t); });

/** Une petite image PNG (24 × 16, un dégradé) fabriquée sur place */
function petitPNG() {
  const W = 24, H = 16, lignes = [];
  for (let y = 0; y < H; y++) { const l = [0]; for (let x = 0; x < W; x++) l.push(x * 10, 120, y * 15); lignes.push(Buffer.from(l)); }
  const crc = (b) => { let c; const t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let r = 0xffffffff; for (const x of b) r = t[(r ^ x) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
  const bloc = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloc('IHDR', ihdr), bloc('IDAT', zlib.deflateSync(Buffer.concat(lignes))), bloc('IEND', Buffer.alloc(0))]);
}
When("je choisis une petite image PNG de mon appareil", async function () {
  const p = await this.p();
  await p.setInputFiles('.bd-fichier', { name: 'mon-dessin.png', mimeType: 'image/png', buffer: petitPNG() });
  await p.waitForFunction(() => { const a = window.livre.app; return a.doc.pages[a.page].elements.some((e) => e.type === 'image'); }, null, { timeout: 30000 });
  await p.waitForTimeout(300);
});
Then("l'image est dessinée sur la feuille", async function () {
  verifier(await (await this.p()).evaluate(() => !!document.querySelector('.bd-feuille > svg image[href^="data:image/png"]')), 'l\'image importée n\'est pas dessinée');
});
Then("l'image est gardée dans l'appareil, pas dans une adresse d'Internet", async function () {
  const p = await this.p();
  const e = dernier(await etat(p), 'image');
  verifier(/^idb:/.test(e.src), `l'image pointe vers ${String(e.src).slice(0, 40)}`);
  verifier(await p.evaluate((cle) => window.livre.app.etat.images.has(cle), e.src.slice(4)), 'l\'image n\'est pas dans la réserve de l\'atelier');
});
When(/^je fais glisser le dernier élément posé de la case (\d+) vers la case (\d+)$/, async function (a, b) {
  const p = await this.p();
  this.v.avantGlisser = (await etat(p)).elements.at(-1);
  let [x, y] = await milieuCase(p, +a); await p.mouse.move(x, y); await p.mouse.down();
  [x, y] = await milieuCase(p, +b); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(250);
});
Then("cet élément a suivi mon doigt vers la droite", async function () {
  const s = await etat(await this.p());
  const e = s.elements.find((x) => x.id === this.v.avantGlisser.id);
  verifier(e && e.x > this.v.avantGlisser.x + 20, `l'élément n'a pas bougé : x = ${this.v.avantGlisser.x} → ${e && e.x}`);
});
Then(/^la feuille a (\d+) éléments?$/, async function (n) { egal((await etat(await this.p())).elements.length, +n, 'éléments de la feuille'); });
When(/^je touche le bouton « (.+) » de l'atelier BD$/, async function (t) {
  const p = await this.p();
  await p.locator('.bd-atelier button:visible', { hasText: t }).first().click();
  await p.waitForTimeout(250);
});
Then(/^la BD a (\d+) pages?, et je suis sur la page (\d+)$/, async function (n, k) {
  const p = await this.p();
  egal([(await etat(p)).pages, (await p.evaluate(() => window.livre.app.page)) + 1], [+n, +k], 'les pages de la BD');
});
Then(/^la page est une feuille en (portrait|paysage)$/, async function (o) { egal((await etat(await this.p())).orientation, o, 'le sens de la feuille'); });
When("j'enregistre la page en image avec « 🖼️ PNG »", async function () {
  const p = await this.p();
  const [t] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('.bd-png')]);
  this.v.telechargement = { nom: t.suggestedFilename(), octets: fs.readFileSync(await t.path()) };
});
Then(/^je reçois le fichier « (.+) », et c'est une vraie image PNG$/, function (nom) {
  const t = this.v.telechargement;
  egal(t.nom, nom, 'le nom du fichier');
  verifier(t.octets.slice(1, 4).toString() === 'PNG' && t.octets.length > 5000, `ce n'est pas une image PNG (${t.octets.length} octets)`);
});
When("je demande à imprimer avec « 🖨️ Imprimer »", async function () {
  const p = await this.p();
  await p.evaluate(() => { window.__imprime = 0; window.print = () => { window.__imprime += 1; }; });
  await p.click('.bd-imprimer');
  await p.waitForTimeout(400);
});
Then(/^l'impression est lancée une fois, avec (\d+) feuilles A4 : une par page$/, async function (n) {
  const r = await (await this.p()).evaluate(() => ({ fois: window.__imprime, feuilles: document.querySelectorAll('#impression-bd .feuille-bd').length }));
  egal(r, { fois: 1, feuilles: +n }, 'l\'impression');
});
When("je demande « 📚 Mes BD »", async function () {
  const p = await this.p();
  await p.evaluate(() => window.livre.app.sauver && window.livre.app.sauver());
  await p.click('.bd-mes');
  await p.waitForSelector('.projets-fenetre .projet-carte', { timeout: 30000 });
  await p.waitForTimeout(300);
});
Then(/^la fenêtre « 💾 Mes projets » montre mes BD, dont « (.+) »$/, async function (nom) {
  const noms = (await (await this.p()).locator('.projets-fenetre .projet-carte .projet-nom').allInnerTexts()).map(net);
  verifier(noms.some((x) => x.includes(nom)), `pas de BD « ${nom} » dans : ${noms.join(' | ')}`);
});
Then(/^la fenêtre « 💾 Mes projets » montre (\d+) BD$/, async function (n) {
  egal(await (await this.p()).locator('.projets-fenetre .projet-carte').count(), +n, 'les BD de la galerie');
});
When(/^une BD « (.+) », modèle « (.+) », m'arrive par son adresse$/, async function (titre, modele) {
  const p = await this.p();
  await format();
  this.v.idAvant = (await etat(p)).id;
  await p.evaluate(() => window.livre.app.sauver && window.livre.app.sauver());
  const d = F.nouveauDocument({ titre, modele: idModele(modele) });
  d.pages[0].elements.push({ id: 'r', type: 'recitatif', texte: 'Il était une fois…', x: 12, y: 12, w: 80, h: 12 });
  const adresse = await F.adresseDocument(d);
  await p.goto('about:blank');
  await p.goto(`${BASE}/${adresse}`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc, null, { timeout: 30000 });
  await p.waitForTimeout(500);
});
Then(/^l'atelier BD montre la BD « (.+) », de (\d+) cases$/, async function (titre, n) {
  const s = await etat(await this.p());
  egal([s.titre, s.cases.length], [titre, +n], 'la BD ouverte');
});
Then("c'est une nouvelle BD : celle d'avant n'a pas été remplacée", async function () {
  const p = await this.p();
  const s = await etat(p);
  verifier(s.id !== this.v.idAvant, 'la BD reçue a pris la place de la BD d\'avant');
  const ids = await p.evaluate(async () => (await (await import('./rayons/creer/bd/stockage.js')).listeDocs()).map((d) => d.id));
  verifier(ids.includes(this.v.idAvant), `la BD d'avant n'est plus dans l'appareil (${ids.join(', ')})`);
});
When(/^je touche le bouton « (.+) » sous la planche$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli button:visible', { hasText: t }).first().click();
  await p.waitForTimeout(250);
});
Then("la page de texte du livre est rangée pour laisser toute la place à l'atelier", async function () {
  const p = await this.p();
  verifier(await p.evaluate(() => document.querySelector('.double-page').classList.contains('agrandie')), 'l\'atelier ne s\'ouvre pas agrandi');
  verifier(!(await p.locator('.page-gauche').isVisible()), 'la page de texte est encore visible');
  egal(net(await p.locator('.barre-livre button', { hasText: 'Remettre le texte' }).innerText()), '📖 Remettre le texte', 'le bouton pour remettre le texte');
});
