// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des fonctions communes à tout le site (specs/commun/*.feature) : l'étagère de l'accueil, le livre ouvert
// (double page, navigation), « Qui joue ? », les réglages de la famille SANS réseau, les parcours, les crédits.
// Aucune étape ne parle à GitHub : les appels vers l'extérieur sont surveillés et coupés (voir surveiller()).
import { Given, When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { imp, net, verifier, egal, contient, BASE, RACINE } from './monde.mjs';
import { allerPage } from './commun-livre.mjs';
import { attendre, finitParDire } from './creer-base.mjs';

const exact = (t) => new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
const QJ = '.qui-joue';

/** Surveille (et coupe) tout appel qui sortirait du site : rien ne doit partir vers Internet pendant ces scénarios */
async function surveiller(monde) {
  const p = await monde.p();
  if (monde.v.dehors) return p;
  monde.v.dehors = [];
  await monde.ctx.route((url) => !url.href.startsWith(BASE) && /^https?:/.test(url.href), (route) => { monde.v.dehors.push(route.request().url()); route.abort(); });
  return p;
}
/** Ouvre l'étagère ; si « Qui joue ? » se montre, choisit le joueur demandé */
async function ouvrirEtagere(monde, joueur = null, suite = '') {
  const p = await surveiller(monde);
  await p.goto(`${BASE}/index.html${suite}`, { waitUntil: 'networkidle' });
  await p.waitForSelector('#meuble .rayon');
  if (joueur && await p.locator(QJ).count()) await choisirJoueur(p, joueur);
  return p;
}
async function choisirJoueur(p, nom) {
  const b = p.locator(`${QJ} .joueur-choisir`).filter({ has: p.locator('.joueur-nom', { hasText: exact(nom) }) }).first();
  await Promise.all([p.waitForLoadState('load').catch(() => {}), b.click()]);
  await p.waitForTimeout(400);
  await p.waitForLoadState('networkidle').catch(() => {});
}
const dos = (p, titre) => p.locator(`#meuble .dos[aria-label="${titre.replace(/"/g, '\\"')}"]`).first();
const texteQJ = async (p) => net(await p.locator(`${QJ} .qui-joue-cadre`).innerText());

// =====================================================================================================
// L'étagère
// =====================================================================================================
Given(/^l'étagère de la bibliothèque ouverte, avec « (.+) »$/, async function (joueur) { await ouvrirEtagere(this, joueur); });
Given("l'étagère de la bibliothèque ouverte pour la toute première fois", async function () { await ouvrirEtagere(this); });
When(/^je reviens sur l'étagère$/, async function () { await ouvrirEtagere(this); });
Then(/^l'étagère montre ces rayons, de haut en bas :$/, async function (table) {
  const p = await this.p();
  const vus = await p.evaluate(() => [...document.querySelectorAll('#meuble .rayon')].map((r) => [r.querySelector('h2').textContent, String(r.querySelectorAll('.dos').length)]));
  egal(vus.map(([t, n]) => [net(t), n]), table.rows().map(([t, n]) => [net(t), n]), 'les rayons de l\'étagère');
});
Then(/^le rayon « (.+) » range ses livres sur ces planches :$/, async function (rayon, table) {
  const p = await this.p();
  const vus = await p.evaluate((titre) => {
    const r = [...document.querySelectorAll('#meuble .rayon')].find((x) => x.querySelector('h2').textContent === titre);
    return r ? [...r.querySelectorAll('.planche')].map((pl) => [pl.querySelector('.planche-nom')?.textContent || '', String(pl.querySelectorAll('.dos').length)]) : null;
  }, rayon);
  verifier(vus, `pas de rayon « ${rayon} »`);
  egal(vus.map(([t, n]) => [net(t), n]), table.rows().map(([t, n]) => [net(t), n]), `les planches du rayon ${rayon}`);
});
Then(/^l'en-tête de l'étagère dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.entete-etagere').innerText(), t, 'l\'en-tête'); });
Then(/^le pied de l'étagère dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.pied').innerText(), t, 'le pied de page'); });
When(/^je tire le livre « (.+) » de l'étagère$/, async function (titre) {
  const p = await this.p();
  const d = dos(p, titre);
  egal(await d.count(), 1, `le dos du livre « ${titre} »`);
  await d.click();
  await p.waitForFunction(() => window.livre && window.livre.pages, null, { timeout: 30000 });
  await p.waitForTimeout(300);
});
Then(/^le livre ouvert a pour titre « (.+) »$/, async function (t) {
  const p = await this.p();
  contient(await p.locator('.barre-livre h1').innerText(), t, 'le titre du livre');
  contient(await p.title(), `${t} — L'Exploratheque`, 'le titre de l\'onglet');
});
When(/^je pose le doigt \(ou le clavier\) sur le dos du livre « (.+) »$/, async function (titre) {
  const p = await this.p();
  await dos(p, titre).focus();
  await p.waitForTimeout(150);
});
Then(/^une petite fiche dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.fiche-survol').innerText(), t, 'la fiche du livre'); });
Then(/^le dos du livre « (.+) » ne porte aucune marque$/, async function (titre) {
  egal(net(await dos(await this.p(), titre).locator('.lu').textContent()), '', 'la marque du livre');
});
Then(/^le dos du livre « (.+) » porte la marque « (.+) », qui veut dire « (.+) »$/, async function (titre, marque, sens) {
  const m = dos(await this.p(), titre).locator('.lu');
  egal([net(await m.textContent()), await m.getAttribute('title')], [marque, sens], 'la marque du livre');
});
Then(/^le dos du livre « (.+) » mène à l'adresse « (.+) »$/, async function (titre, adresse) {
  egal(await dos(await this.p(), titre).getAttribute('href'), adresse, 'l\'adresse du livre');
});
When(/^je reviens à l'étagère par le bouton « 📚 Bibliothèque » du livre$/, async function () {
  const p = await this.p();
  await p.locator('.barre-livre a.retour').click();
  await p.waitForSelector('#meuble .rayon', { timeout: 30000 });
  await p.waitForTimeout(400);
});
Then(/^je suis sur l'étagère, devant le rayon « (.+) »$/, async function (rayon) {
  const p = await this.p();
  await p.waitForSelector('#meuble .rayon', { timeout: 30000 });
  await p.waitForTimeout(500);
  const r = await p.evaluate((titre) => {
    const x = [...document.querySelectorAll('#meuble .rayon')].find((y) => y.querySelector('h2').textContent === titre);
    if (!x) return null;
    const b = x.getBoundingClientRect();
    return { ancre: location.hash, id: x.id, haut: b.top, visible: b.top < innerHeight && b.bottom > 0 };
  }, rayon);
  verifier(r, `pas de rayon « ${rayon} » sur l'étagère`);
  egal(r.ancre, `#${r.id}`, 'l\'ancre de l\'adresse');
  verifier(r.visible && r.haut < 300, `le rayon n'est pas en haut de l'écran (haut = ${Math.round(r.haut)} px)`);
});
When(/^j'ouvre l'adresse d'un livre qui n'existe pas : « (.+) »$/, async function (adresse) {
  const p = await surveiller(this);
  await p.goto(`${BASE}/${adresse}`, { waitUntil: 'networkidle' });
  await p.waitForSelector('.erreur-chargement', { timeout: 30000 });
});
Then(/^la page dit « (.+) » et propose « (.+) »$/, async function (t, lien) {
  const p = await this.p();
  contient(await p.locator('.erreur-chargement').innerText(), t, 'le message');
  const a = p.locator('.erreur-chargement a');
  egal([net(await a.innerText()), await a.getAttribute('href')], [lien, './'], 'le lien de retour');
});

// ---------------- Le catalogue (moteur, sans navigateur) ----------------
let rayons = null;
const catalogue = async () => (rayons ||= (await imp('rayons/catalogue.js')).rayons);
const tousLivres = (rs) => rs.flatMap((r) => r.planches.flatMap((pl) => pl.livres.map((l) => ({ rayon: r, planche: pl, livre: l, cle: `${r.id}/${l.id}` }))));
Given("le catalogue de la bibliothèque", async function () { this.v.livres = tousLivres(await catalogue()); });
Then(/^le catalogue compte (\d+) rayons et (\d+) livres$/, function (r, n) { egal([rayons.length, this.v.livres.length], [+r, +n], 'rayons et livres'); });
Then("aucun livre n'est rangé deux fois", function () {
  const vus = new Set();
  for (const l of this.v.livres) { verifier(!vus.has(l.cle), `le livre ${l.cle} est rangé deux fois`); vus.add(l.cle); }
});
Then("chaque livre de l'étagère a un titre, et son fichier existe dans le rayon", function () {
  const manque = [];
  for (const { livre, rayon, cle } of this.v.livres) {
    if (!livre.titre) manque.push(`${cle} : pas de titre`);
    if (livre.bientot) continue;
    if (/^https:\/\//.test(livre.url || '')) continue; // une autre appli en ligne (ex. livre-hero) : rien à trouver dans ce dépôt
    const f = livre.url ? path.join(RACINE, livre.url, 'index.html') : path.join(RACINE, 'rayons', rayon.id, 'livres', `${livre.id}.js`);
    if (!fs.existsSync(f)) manque.push(`${cle} : ${path.relative(RACINE, f)} absent`);
  }
  egal(manque, [], 'livres sans fichier');
});
Then(/^les seuls livres qui s'ouvrent ailleurs que dans la double page sont : (.+)$/, function (liste) {
  egal(this.v.livres.filter((l) => l.livre.url).map((l) => `${l.livre.titre} (${l.livre.url})`), liste.split(' ; '), 'les gros livres');
});
Then(/^le rayon « (.+) » compte (\d+) livres sur (\d+) planches$/, function (titre, n, k) {
  const r = rayons.find((x) => x.titre === titre);
  verifier(r, `pas de rayon « ${titre} »`);
  egal([r.planches.reduce((s, pl) => s + pl.livres.length, 0), r.planches.length], [+n, +k], `le rayon ${titre}`);
});
// =====================================================================================================
// Le livre ouvert : la double page
// =====================================================================================================
async function ouvrirParAdresse(monde, titre, suite = '') {
  const p = await surveiller(monde);
  const chemin = await cheminPartout(titre);
  await p.goto('about:blank');
  await p.goto(`${BASE}/livre.html?l=${chemin}${suite}`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.pages, null, { timeout: 30000 });
  await p.waitForTimeout(300);
  monde.v.livre = chemin;
  return p;
}
/** Le chemin « rayon/id » d'un livre de n'importe quel rayon, d'après son titre sur l'étagère */
async function cheminPartout(titre) {
  const l = tousLivres(await catalogue()).find((x) => net(x.livre.titre) === net(titre) && !x.livre.url);
  if (!l) throw new Error(`pas de livre « ${titre} » sur l'étagère`);
  return l.cle;
}
Given(/^le livre « (.+) » ouvert par son adresse, à la page « (.+) »$/, async function (titre, page) { await ouvrirParAdresse(this, titre); await allerPage(this, page); });
Given(/^le livre « (.+) » ouvert par son adresse, sans numéro de page$/, async function (titre) { await ouvrirParAdresse(this, titre); });
Given(/^le livre « (.+) » ouvert par son adresse, avec « (#p\d+) » au bout$/, async function (titre, ancre) { await ouvrirParAdresse(this, titre, ancre); });
When(/^je rouvre le livre « (.+) » par son adresse, sans numéro de page$/, async function (titre) { await ouvrirParAdresse(this, titre); });
Then(/^le numéro de page dit « (.+) »$/, async function (t) { egal(net(await (await this.p()).locator('.nav-pages .numero > div').first().innerText()), t, 'le numéro de page'); });
Then(/^le bouton « ◀ Précédent » du livre est grisé$/, async function () { verifier(await (await this.p()).locator('.nav-pages button', { hasText: 'Précédent' }).isDisabled(), '« ◀ Précédent » se touche'); });
When(/^je tourne la page avec « Suivant ▶ »$/, async function () { const p = await this.p(); await p.locator('.nav-pages button', { hasText: 'Suivant ▶' }).click(); await p.waitForTimeout(250); });
When(/^je tourne (\d+) pages avec « Suivant ▶ »$/, async function (n) {
  const p = await this.p();
  for (let k = 0; k < +n; k++) { await p.locator('.nav-pages button', { hasText: 'Suivant ▶' }).click(); await p.waitForTimeout(200); }
});
When(/^je reviens d'une page avec « ◀ Précédent »$/, async function () { const p = await this.p(); await p.locator('.nav-pages button', { hasText: 'Précédent' }).click(); await p.waitForTimeout(250); });
When(/^j'appuie sur la flèche (droite|gauche) du clavier$/, async function (sens) {
  const p = await this.p();
  await p.locator('.page-gauche .texte').focus();
  await p.keyboard.press(sens === 'droite' ? 'ArrowRight' : 'ArrowLeft');
  await p.waitForTimeout(250);
});
Then(/^l'adresse du livre finit par « (.+) »$/, async function (t) { const u = (await this.p()).url(); verifier(u.endsWith(t), `l'adresse est ${u}`); });
When(/^je touche l'onglet de chapitre « (.+) »$/, async function (t) { const p = await this.p(); await p.locator('nav.chapitres button', { hasText: exact(t) }).click(); await p.waitForTimeout(250); });
Then(/^les onglets de chapitres sont : (.+)$/, async function (liste) {
  egal((await (await this.p()).locator('nav.chapitres button').allInnerTexts()).map(net), liste.split(', '), 'les chapitres');
});
Then(/^le chapitre allumé en haut de la page est « (.+) »$/, async function (t) { egal(net(await (await this.p()).locator('nav.chapitres button.actif').innerText()), t, 'le chapitre allumé'); });
Then(/^les petits points montrent (\d+) pages?, dont (\d+) déjà vues? et celle où je suis$/, async function (n, vues) {
  const r = await (await this.p()).evaluate(() => { const i = [...document.querySelectorAll('.nav-pages .points i')]; return [i.length, i.filter((x) => x.classList.contains('vu')).length, i.filter((x) => x.classList.contains('ici')).length]; });
  egal(r, [+n, +vues, 1], 'les petits points');
});
Then(/^le bouton pour continuer dit « (.+) »$/, async function (t) { egal(net(await (await this.p()).locator('.nav-pages button.principal').innerText()), t, 'le bouton pour continuer'); });
When(/^je touche le bouton pour continuer « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator('.nav-pages button.principal', { hasText: t }).click();
  await p.waitForTimeout(500);
});
When(/^je touche le mot savant « (.+) »$/, async function (mot) { const p = await this.p(); await p.locator('.texte .mot[data-def]', { hasText: exact(mot) }).first().click(); await p.waitForTimeout(150); });
Then(/^une petite bulle explique : « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.infobulle').innerText(), t, 'la bulle du mot'); });
When("je touche ailleurs dans la page", async function () { const p = await this.p(); await p.locator('.barre-livre h1').click(); await p.waitForTimeout(150); });
Then("la petite bulle du mot a disparu", async function () { egal(await (await this.p()).locator('.infobulle').count(), 0, 'la bulle du mot'); });
Then(/^la page de gauche est (cachée|visible)$/, async function (etat) { egal(await (await this.p()).locator('.page-gauche').isVisible(), etat === 'visible', 'la page de gauche visible'); });
When(/^je touche le bouton « (.+) » de la barre du livre$/, async function (t) { const p = await this.p(); await p.locator('.barre-livre button', { hasText: t }).click(); await p.waitForTimeout(250); });
Then(/^la barre du livre propose « (.+) »$/, async function (t) { verifier(await (await this.p()).locator('.barre-livre button, .barre-livre a', { hasText: t }).first().isVisible(), `pas de « ${t} » dans la barre du livre`); });
Then("la bulle du livre est vide", async function () { egal(net(await (await this.p()).locator('.page-gauche .bulle').innerText()), '', 'la bulle'); });
Then(/^le bouton « 📚 Bibliothèque » du livre ramène au rayon « (.+) »$/, async function (ancre) {
  egal(await (await this.p()).locator('.barre-livre a.retour').getAttribute('href'), `./${ancre}`, 'l\'adresse du bouton');
});

// ---------------- 🔊 Lis-moi (rayons/creer/lire.js) ----------------
Given("j'écoute ce que le livre demande au navigateur de lire à voix haute", async function () {
  const p = await this.p();
  await p.evaluate(() => {
    const s = window.speechSynthesis; let parle = false; window.__lus = [];
    Object.defineProperty(s, 'speaking', { configurable: true, get: () => parle });
    s.speak = (u) => { parle = true; window.__lus.push({ texte: u.text, langue: u.lang }); };
    s.cancel = () => { parle = false; };
  });
  verifier(await p.evaluate(() => { window.speechSynthesis.speak({ text: 'x', lang: 'y' }); const ok = window.speechSynthesis.speaking === true && window.__lus.length === 1; window.speechSynthesis.cancel(); window.__lus = []; return ok; }), 'la voix du navigateur n\'a pas pu être écoutée');
});
When(/^je touche le bouton de lecture « (.+) »$/, async function (t) { const p = await this.p(); await p.locator('.texte .bouton-lire', { hasText: t }).click(); await p.waitForTimeout(200); });
Then(/^le bouton de lecture dit « (.+) »$/, async function (t) { egal(net(await (await this.p()).locator('.texte .bouton-lire').innerText()), t, 'le bouton de lecture'); });
Then(/^le navigateur reçoit à lire, en français, un texte qui commence par « (.+) »$/, async function (t) {
  const lus = await (await this.p()).evaluate(() => window.__lus);
  egal(lus.length, 1, 'le nombre de lectures demandées');
  egal(lus[0].langue, 'fr-FR', 'la langue');
  verifier(net(lus[0].texte).startsWith(net(t)), `le texte à lire commence par « ${net(lus[0].texte).slice(0, 120)} »`);
  this.v.lu = lus[0].texte;
});
Then(/^le texte à lire dit aussi « (.+) »$/, function (t) { contient(this.v.lu, t, 'le texte à lire'); });
Then(/^le texte à lire ne contient ni émoji, ni le nom des boutons « (.+) »$/, function (bouton) {
  verifier(!/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(this.v.lu), `un émoji reste dans le texte : ${this.v.lu.slice(0, 200)}`);
  verifier(!this.v.lu.includes(bouton), `le texte à lire contient « ${bouton} »`);
});
Then("le navigateur a reçu l'ordre de se taire", async function () {
  egal(await (await this.p()).evaluate(() => window.speechSynthesis.speaking), false, 'le navigateur parle encore');
});

// ---------------- Agrandir une image (commun/zoom-image.js) ----------------
When(/^je touche la photo « (.+) »$/, async function (alt) {
  const p = await this.p();
  const img = p.locator(`.texte img[alt^="${alt}"], .appli img[alt^="${alt}"]`).first();
  await img.scrollIntoViewIfNeeded();
  await img.click();
  await p.waitForTimeout(200);
});
Then(/^la photo s'ouvre en grand, avec « (.+) »$/, async function (t) {
  const p = await this.p();
  egal(await p.locator('.zoom-image[role="dialog"] img.zoom-image-photo').count(), 1, 'la grande image');
  contient(await p.locator('.zoom-image').innerText(), t, 'la grande image');
});
When("je touche la grande photo", async function () { const p = await this.p(); await p.locator('.zoom-image img.zoom-image-photo').click(); await p.waitForTimeout(150); });
When("j'appuie sur la touche Échap", async function () { const p = await this.p(); await p.keyboard.press('Escape'); await p.waitForTimeout(150); });
Then("la grande photo est refermée", async function () { egal(await (await this.p()).locator('.zoom-image').count(), 0, 'la grande image'); });

// =====================================================================================================
// « Qui joue ? »
// =====================================================================================================
Given(/^l'Atelier de chimie ouvert par son adresse$/, async function () {
  const p = await surveiller(this);
  await p.goto(`${BASE}/gros-livres/atelier-chimie/`, { waitUntil: 'load' });
  await p.waitForSelector('.profil-bouton', { timeout: 30000 });
});
Then(/^l'écran « Qui joue \? » est ouvert$/, async function () { await (await this.p()).waitForSelector(QJ, { timeout: 30000 }); });
Then(/^l'écran « Qui joue \? » est fermé$/, async function () { await attendre(async () => (await (await this.p()).locator(QJ).count()) === 0, '« Qui joue ? » est encore ouvert', { essais: 20 }); });
Then(/^l'écran « Qui joue \? » dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await finitParDire(p, `${QJ} .qui-joue-cadre`, t, '« Qui joue ? »');
});
Then(/^l'écran « Qui joue \? » ne dit pas « (.+) »$/, async function (t) {
  const vu = await texteQJ(await this.p());
  verifier(!vu.includes(net(t)), `« Qui joue ? » dit « ${t} »`);
});
Then(/^l'écran « Qui joue \? » propose ces joueurs : (.+)$/, async function (liste) {
  const p = await this.p();
  await p.waitForSelector(`${QJ} .qui-joue-liste`);
  const vus = await p.locator(`${QJ} .joueur .joueur-choisir`).evaluateAll((xs) => xs.map((x) => `${x.querySelector('.joueur-avatar').textContent} ${x.querySelector('.joueur-nom').textContent}`));
  egal(vus, liste.split(', '), 'les joueurs');
});
Then("l'écran « Qui joue ? » ne demande aucun mot de passe", async function () {
  const p = await this.p();
  egal(await p.locator(`${QJ} input[type="password"]`).count(), 0, 'les champs de mot de passe');
  verifier(!/mot de passe/i.test(await texteQJ(p)), 'l\'écran parle de mot de passe');
});
When(/^dans « Qui joue \? », je touche le joueur « (.+) »$/, async function (nom) { await choisirJoueur(await this.p(), nom); });
When(/^dans « Qui joue \? », je touche « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator(`${QJ} button`, { hasText: t }).first().click();
  await p.waitForTimeout(300);
});
When(/^dans « Qui joue \? », j'écris le nom « (.*) »$/, async function (nom) { await (await this.p()).fill(`${QJ} input[aria-label="Nom ou surnom"]`, nom); });
When(/^dans « Qui joue \? », je choisis l'animal « (.+) »$/, async function (a) { await (await this.p()).click(`${QJ} button[aria-label="Avatar ${a}"]`); });
When(/^je crée le joueur « (.+) » avec l'animal « (.+) »$/, async function (nom, animal) {
  const p = await this.p();
  if (!(await p.locator(QJ).count())) { await p.locator('.profil-bouton').first().click(); await p.waitForSelector(QJ); }
  await p.locator(`${QJ} .joueur-ajouter`).click();
  await p.fill(`${QJ} input[aria-label="Nom ou surnom"]`, nom);
  await p.click(`${QJ} button[aria-label="Avatar ${animal}"]`);
  await p.click(`${QJ} button[data-outil="valider"]`);
  await p.waitForSelector(`${QJ} .qui-joue-liste`);
});
When(/^je touche le bouton du joueur, en haut de la page$/, async function () {
  const p = await this.p();
  await p.locator('.profil-bouton').first().click();
  await p.waitForSelector(QJ, { timeout: 30000 });
  await p.waitForTimeout(300);
});
Then(/^le bouton du joueur, en haut de la page, montre « (.+) »$/, async function (t) {
  await finitParDire(await this.p(), '.profil-bouton', t, 'le bouton du joueur');
});
Then("le bouton du joueur ne porte aucune marque de synchronisation", async function () {
  egal(await (await this.p()).locator('.profil-bouton .profil-synchro').count(), 0, 'la marque ✓ / ⚠');
});
When("j'ouvre le site dans un nouvel onglet", async function () {
  await this.p();
  this.page = await this.ctx.newPage();
  await this.page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle' });
  await this.page.waitForSelector('#meuble .rayon');
  await this.page.waitForTimeout(300);
});
When(/^sur la ligne du joueur « (.+) », je touche « (.+) »$/, async function (nom, t) {
  const p = await this.p();
  await p.locator(`${QJ} .joueur`, { hasText: nom }).first().locator('.joueur-outils button', { hasText: t }).click();
  await p.waitForTimeout(400);
});
Then(/^la ligne du joueur « (.+) » ne propose pas « (.+) »$/, async function (nom, t) {
  const p = await this.p();
  egal(await p.locator(`${QJ} .joueur`, { hasText: nom }).first().locator('.joueur-outils button', { hasText: t }).count(), 0, `le bouton « ${t} »`);
});
When(/^je sauve le joueur « (.+) » dans un fichier$/, async function (nom) {
  const p = await this.p();
  const [t] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }),
    p.locator(`${QJ} .joueur`, { hasText: nom }).first().locator('button[data-outil="exporter"]').click()]);
  const texte = fs.readFileSync(await t.path(), 'utf8');
  this.v.fichier = { nom: t.suggestedFilename(), texte, json: JSON.parse(texte) };
});
Then(/^je reçois le fichier de joueur « (.+) »$/, function (nom) { egal(this.v.fichier.nom, nom, 'le nom du fichier'); });
Then(/^ce fichier dit que c'est le joueur « (.+) », avec l'animal « (.+) »$/, function (nom, animal) {
  const j = this.v.fichier.json;
  egal([j.format, j.profil.nom, j.profil.avatar], ['exploratheque-profil', nom, animal], 'le fichier du joueur');
});
Then(/^ce fichier contient sa progression dans le livre « (.+) »$/, async function (titre) {
  const chemin = await cheminPartout(titre);
  const prog = Object.entries(this.v.fichier.json.stockage).find(([, v]) => v.includes(`"${chemin}"`));
  verifier(prog, `aucune clé du fichier ne parle de ${chemin} (clés : ${Object.keys(this.v.fichier.json.stockage).join(', ')})`);
});
Then("ce fichier ne contient ni mot de passe, ni clé de la famille", function () {
  verifier(!/mot de passe|password|github_pat_|ghp_|"token"/i.test(this.v.fichier.texte), 'le fichier contient un secret');
  verifier(!Object.keys(this.v.fichier.json.stockage).some((k) => k.startsWith('exploratheque.profil')), 'le fichier contient des réglages de l\'appareil');
});
async function donnerFichier(monde, nom, contenu) {
  const p = await monde.p();
  const [choix] = await Promise.all([p.waitForEvent('filechooser', { timeout: 30000 }), p.locator(`${QJ} button[data-outil="importer"]`).click()]);
  await choix.setFiles({ name: nom, mimeType: 'application/json', buffer: Buffer.from(contenu) });
  await p.waitForTimeout(500);
}
When("j'ouvre ce fichier avec « 📥 Ouvrir un joueur sauvé »", async function () { await donnerFichier(this, this.v.fichier.nom, this.v.fichier.texte); });
When(/^j'ouvre, avec « 📥 Ouvrir un joueur sauvé », un fichier qui n'est pas un joueur$/, async function () { await donnerFichier(this, 'recette.json', '{"gateau":"au chocolat"}'); });
Then(/^le joueur « (.+) » a (\d+) livres? commencés? sur son étagère$/, async function (nom, n) {
  const p = await this.p();
  egal(net(await p.locator('.profil-bouton .profil-nom').first().innerText()), nom, 'le joueur actif');
  egal(await p.locator('#meuble .dos .lu.commence').evaluateAll((xs) => xs.filter((x) => x.textContent.trim()).length), +n, 'les livres commencés');
});

// ---------------- Réglages de la famille, sans réseau ----------------
When(/^je réponds (juste|faux) à la question pour les parents$/, async function (comment) {
  const p = await this.p();
  const q = await p.locator(`${QJ} [data-question]`).getAttribute('data-question');
  const vu = net(await p.locator(`${QJ} [data-question]`).innerText());
  const [a, b] = q.split('x').map(Number);
  egal(vu, `${a} × ${b}`, 'la question affichée');
  await p.fill(`${QJ} input[data-champ="parent"]`, String(comment === 'juste' ? a * b : a * b + 1));
  await p.click(`${QJ} button[data-outil="parent-ok"]`);
  await p.waitForTimeout(300);
});
When(/^j'écris « (.*) » à la place de la clé de la famille, puis je touche « Brancher »$/, async function (cle) {
  const p = await this.p();
  await p.fill(`${QJ} input[data-champ="cle"]`, cle);
  await p.click(`${QJ} button[data-outil="brancher"]`);
  await p.waitForTimeout(500);
});
Then("le champ de la clé de la famille cache ce qu'on y écrit", async function () {
  egal(await (await this.p()).locator(`${QJ} input[data-champ="cle"]`).getAttribute('type'), 'password', 'le type du champ');
});
Then("rien n'est parti vers Internet", function () { egal(this.v.dehors || [], [], 'les appels vers l\'extérieur'); });
Then("l'appareil n'est branché sur aucun dossier de famille", async function () {
  egal(await (await this.p()).evaluate(() => window.Profils.brut.get(window.Profils.CLES.synchro)), null, 'la clé gardée sur l\'appareil');
});

// =====================================================================================================
// Les parcours
// =====================================================================================================
let G = null;
const graphe = async () => (G ||= await imp('commun/parcours-graphe.js'));
const cleParTitre = (titre) => { for (const [cle, l] of G.livres) if (l.livre.titre === titre) return cle; throw new Error(`pas de livre « ${titre} »`); };
const titreDe = (cle) => G.livres.get(cle).livre.titre;
const lus = (titres) => Object.fromEntries(titres.map((t) => [cleParTitre(t), { termine: true, pagesVues: [0] }]));
Given(/^le parcours « (.+) »$/, async function (titre) {
  await graphe();
  this.v.def = G.parcours.find((x) => x.titre === titre);
  verifier(this.v.def, `pas de parcours « ${titre} » (${G.parcours.map((x) => x.titre).join(' | ')})`);
  this.v.arbre = G.arbre(this.v.def);
  this.v.prog = {};
});
Then(/^la bibliothèque propose (\d+) parcours, et chacun mène à un livre qui existe$/, async function (n) {
  await graphe();
  egal(G.parcours.length, +n, 'le nombre de parcours');
  for (const d of G.parcours) verifier(G.livres.has(d.but), `le but du parcours ${d.titre} (${d.but}) n'est pas dans les catalogues`);
});
Then("chaque livre demandé « avant » un autre existe dans les catalogues", async function () {
  await graphe();
  const manque = [];
  for (const [cle, ps] of Object.entries(G.prerequis)) { if (!G.livres.has(cle)) manque.push(cle); for (const x of ps) if (!G.livres.has(x.id)) manque.push(`${cle} ← ${x.id}`); }
  egal(manque, [], 'livres inconnus dans les prérequis');
});
Then("aucun livre ne se demande lui-même avant, même de loin", async function () {
  await graphe();
  const etat = new Map();
  const visiter = (c, chemin) => {
    if (etat.get(c) === 2) return;
    verifier(etat.get(c) !== 1, `boucle de prérequis : ${[...chemin, c].join(' → ')}`);
    etat.set(c, 1); for (const a of G.avant(c)) visiter(a, [...chemin, c]); etat.set(c, 2);
  };
  for (const c of G.livres.keys()) visiter(c, []);
});
Then(/^ce parcours a (\d+) livres, et son but est « (.+) »$/, function (n, but) { egal([this.v.arbre.cles.size, titreDe(this.v.def.but)], [+n, but], 'le parcours'); });
Then(/^ses étages, du bas vers le haut, sont :$/, function (table) {
  egal(this.v.arbre.rangees.map((r) => r.map(titreDe).join(' + ')), table.raw().map(([t]) => t), 'les étages');
});
When(/^j'ai lu jusqu'au bout : (.+)$/, function (liste) { this.v.prog = { ...this.v.prog, ...lus(liste.split(' ; ')) }; });
When(/^j'ai seulement commencé « (.+) »$/, function (titre) { this.v.prog = { ...this.v.prog, [cleParTitre(titre)]: { termine: false, pagesVues: [0, 1] } }; });
Then(/^le livre « (.+) » est « (lu|commencé|prêt à lire|plus tard) »$/, function (titre, etat) {
  egal(G.etat(cleParTitre(titre), this.v.prog), { lu: 'lu', commencé: 'commence', 'prêt à lire': 'pret', 'plus tard': 'plus-tard' }[etat], `l'état de « ${titre} »`);
});
Then(/^le livre suivant conseillé est « (.+) »$/, function (titre) { egal(titreDe(G.suivant(this.v.arbre, this.v.prog)), titre, 'le livre conseillé'); });
Then("plus aucun livre n'est conseillé : le parcours est fini", function () { egal(G.suivant(this.v.arbre, this.v.prog), null, 'le livre conseillé'); });
Then(/^j'ai lu (\d+) livres? de ce parcours$/, function (n) { egal(G.nombreLus(this.v.arbre, this.v.prog), +n, 'les livres lus'); });
Then(/^avant « (.+) », il faut avoir lu « (.+) », parce que : « (.+) »$/, async function (livre, avant, raison) {
  await graphe();
  const [a, b] = [cleParTitre(livre), cleParTitre(avant)];
  verifier(G.avant(a).includes(b), `« ${avant} » n'est pas demandé avant « ${livre} »`);
  egal(G.pourquoi(a, b), raison, 'la raison');
});
Then(/^après « (.+) », on peut lire : (.+)$/, async function (livre, liste) {
  await graphe();
  egal(G.apres(cleParTitre(livre)).map(titreDe), liste.split(' ; '), 'les livres d\'après');
});

const PARC = '#parcours';
Given(/^la page des parcours ouverte, avec « (.+) »$/, async function (joueur) {
  await ouvrirEtagere(this, joueur);
  const p = await this.p();
  await p.goto(`${BASE}/parcours.html`, { waitUntil: 'networkidle' });
  await p.waitForSelector(`${PARC} .carte-parcours`);
});
Then(/^la page des parcours dit « (.+) »$/, async function (t) { await finitParDire(await this.p(), 'body', t, 'la page des parcours'); });
Then(/^la page des parcours montre (\d+) cartes de parcours$/, async function (n) { egal(await (await this.p()).locator(`${PARC} .carte-parcours`).count(), +n, 'les cartes'); });
Then(/^la carte du parcours « (.+) » dit « (.+) »$/, async function (titre, t) {
  contient(await (await this.p()).locator(`${PARC} .carte-parcours`, { hasText: titre }).first().innerText(), t, `la carte ${titre}`);
});
When(/^je touche la carte du parcours « (.+) »$/, async function (titre) {
  const p = await this.p();
  await p.locator(`${PARC} .carte-parcours`, { hasText: titre }).first().click();
  await p.waitForSelector(`${PARC} .arbre-parcours`, { timeout: 30000 });
  await p.waitForTimeout(300);
});
Then(/^l'arbre du parcours montre, de haut en bas : (.+)$/, async function (liste) {
  egal((await (await this.p()).locator(`${PARC} .arbre-parcours .noeud .noeud-texte b`).allInnerTexts()).map(net), liste.split(' ; '), 'les livres de l\'arbre');
});
Then(/^dans l'arbre, le livre « (.+) » est marqué « (.+) »$/, async function (titre, etat) {
  const n = (await this.p()).locator(`${PARC} .noeud`, { hasText: titre }).first();
  egal(await n.locator('.noeud-etat').getAttribute('title'), etat, `l'état de « ${titre} »`);
});
When(/^je touche le bouton « 👉 Livre suivant conseillé » du parcours$/, async function () {
  const p = await this.p();
  await p.locator(`${PARC} .suivant-conseille`).click();
  await p.waitForFunction(() => window.livre && window.livre.pages, null, { timeout: 30000 });
  await p.waitForTimeout(600);
});
When(/^dans l'arbre, je touche le livre « (.+) »$/, async function (titre) {
  const p = await this.p();
  await p.locator(`${PARC} .noeud`, { hasText: titre }).first().click();
  await p.waitForFunction(() => window.livre && window.livre.pages, null, { timeout: 30000 });
  await p.waitForTimeout(600);
});
Then(/^l'entrée « 🧭 Parcours » de l'étagère dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('#entree-parcours').innerText(), t, 'l\'entrée des parcours'); });
When("je touche l'entrée « 🧭 Parcours » de l'étagère", async function () {
  const p = await this.p();
  await p.locator('#entree-parcours').click();
  await p.waitForSelector(`${PARC} .carte-parcours, ${PARC} .arbre-parcours`, { timeout: 30000 });
  await p.waitForTimeout(300);
});
Then(/^la barre du livre montre le bouton de parcours « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForSelector('.barre-livre .vers-parcours', { timeout: 30000 });
  egal(net(await p.locator('.barre-livre .vers-parcours').innerText()), t, 'le bouton 🧭');
});
Then(/^la fin du livre dit « (.+) »$/, async function (t) { await finitParDire(await this.p(), '.texte .fin-parcours', t, '« Et maintenant ? »'); });
Then("la fin du livre ne propose rien « avant ce livre »", async function () { egal(await (await this.p()).locator('.texte .fin-parcours .fin-avant').count(), 0, '« Avant ce livre »'); });
When(/^je touche, à la fin du livre, « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator('.texte .fin-parcours a', { hasText: t }).first().click();
  await p.waitForFunction((x) => window.livre && window.livre.pages && !document.querySelector('.texte .fin-parcours a') || location.pathname.endsWith('parcours.html'), t, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(600);
});

// =====================================================================================================
// Les crédits, le service worker
// =====================================================================================================
Given("la page des crédits ouverte", async function () {
  const p = await surveiller(this);
  await p.goto(`${BASE}/credits.html`, { waitUntil: 'networkidle' });
  await p.waitForSelector('.page-credits');
});
Then(/^la page des crédits dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.page-credits').innerText(), t, 'la page des crédits'); });
Then(/^la liste « (.+) » de la page des crédits a une ligne par rayon qui a des (?:photos|sources), dont « (.+) »$/, async function (titre, ligne) {
  const p = await this.p();
  const lignes = await p.evaluate((t) => {
    const h = [...document.querySelectorAll('.page-credits h2')].find((x) => x.textContent.trim() === t);
    const ul = h && [...document.querySelectorAll('.page-credits ul')].find((u) => h.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_FOLLOWING);
    return ul ? [...ul.querySelectorAll('li a')].map((a) => [a.textContent.trim(), a.getAttribute('href')]) : null;
  }, titre);
  verifier(lignes && lignes.length > 5, `liste « ${titre} » introuvable ou trop courte : ${JSON.stringify(lignes)}`);
  const l = lignes.find(([n]) => n === ligne);
  verifier(l, `pas de ligne « ${ligne} » (${lignes.map(([n]) => n).join(' | ')})`);
  this.v.liens = lignes;
});
Then("chaque ligne de cette liste pointe vers un fichier qui existe dans le dépôt", function () {
  const manque = this.v.liens.map(([, href]) => href.replace(/^.*\/blob\/main\//, '')).filter((f) => !fs.existsSync(path.join(RACINE, f)));
  egal(manque, [], 'fichiers de crédits absents');
});
When(/^je touche le lien « (.+) » de la page$/, async function (t) {
  const p = await this.p();
  await p.locator('a', { hasText: t }).first().click();
  await p.waitForLoadState('networkidle');
  await p.waitForTimeout(300);
});
Then(/^je suis sur la page « (.+) »$/, async function (fichier) {
  const u = new URL((await this.p()).url());
  const chemin = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\//, '');
  egal(chemin, fichier, 'la page ouverte');
});
Then(/^aucun lien de la page « (.+) » ne part de la racine du serveur$/, function (fichier) {
  const html = fs.readFileSync(path.join(RACINE, fichier), 'utf8');
  egal([...html.matchAll(/(?:href|src)="(\/[^"/][^"]*)"/g)].map((m) => m[1]), [], `liens absolus de ${fichier}`);
});
Then(/^la page « (.+) » a un lien vers « (.+) »$/, function (fichier, lien) {
  verifier(fs.readFileSync(path.join(RACINE, fichier), 'utf8').includes(`href="${lien}"`), `${fichier} n'a pas de lien vers ${lien}`);
});
Then(/^la page « (.+) » charge l'inscription du service worker$/, function (fichier) {
  const html = fs.readFileSync(path.join(RACINE, fichier), 'utf8');
  verifier(/sw-inscrire\.js/.test(html), `${fichier} ne charge pas commun/sw-inscrire.js`);
});
Then(/^la page « (.+) » ne charge pas l'inscription du service worker$/, function (fichier) {
  const html = fs.readFileSync(path.join(RACINE, fichier), 'utf8');
  verifier(!/sw-inscrire\.js/.test(html), `${fichier} charge commun/sw-inscrire.js`);
});
Then(/^le fichier d'inscription ne demande le service worker que si l'adresse de la page commence par « (.+) »$/, function (protocole) {
  const js = fs.readFileSync(path.join(RACINE, 'commun/sw-inscrire.js'), 'utf8').replace(/\/\/.*$/gm, '');
  // un seul appel à register, et il est dans un « si » qui exige ce protocole
  egal((js.match(/serviceWorker\.register\(/g) || []).length, 1, 'appels à register');
  const m = /if \(([^{]*)\) \{\s*navigator\.serviceWorker\.register\(/.exec(js);
  verifier(m, "l'inscription n'est pas dans un « si »");
  verifier(m[1].includes(`location.protocol === '${protocole}'`) && !m[1].includes('||'), `la condition de l'inscription est : ${m && m[1]}`);
});
Then(/^le fichier du service worker garde ses copies sous un nom de cache qui commence par « (.+) »$/, function (debut) {
  const m = /const CACHE = '([^']+)'/.exec(fs.readFileSync(path.join(RACINE, 'sw.js'), 'utf8'));
  verifier(m && m[1].startsWith(debut), `nom du cache : ${m && m[1]}`);
});
Then("le service worker ne garde une copie que des pages du site lui-même, demandées en lecture", function () {
  const sw = fs.readFileSync(path.join(RACINE, 'sw.js'), 'utf8');
  verifier(/req\.method !== 'GET' \|\| new URL\(req\.url\)\.origin !== location\.origin\) return;/.test(sw), 'la règle « GET du même site seulement » n\'est plus dans sw.js');
});
