// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des composants communs (specs/commun/mon-hypothese*.feature, mes-projets*.feature) :
// la boîte « 🔬 Mon hypothèse » et le carnet « 📒 Tes hypothèses » (commun/hypothese.js),
// la galerie « 💾 Mes projets » (commun/projets.js) et ses règles de fusion entre appareils.
// Les étapes partagées de commun-hypothese.mjs (carte, nombre, raison, verrou, comparaison) servent aussi ici.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, net, verifier, egal, contient } from './monde.mjs';
import { finitParDire } from './creer-base.mjs';

const exact = (t) => new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
const H = '.hypothese:visible';

// =====================================================================================================
// « 🔬 Mon hypothèse » : la boîte
// =====================================================================================================
Then(/^ma boîte « 🔬 Mon hypothèse » dit « (.+) »$/, async function (t) { await finitParDire(await this.p(), H, t, 'la boîte « Mon hypothèse »'); });
Then(/^ma boîte « 🔬 Mon hypothèse » ne dit pas encore « (.+) »$/, async function (t) {
  const vu = net(await (await this.p()).locator(H).first().innerText());
  verifier(!vu.includes(net(t)), `la boîte dit déjà « ${t} »`);
});
Then(/^le nombre de mon hypothèse est « (.+) »$/, async function (t) { egal(net(await (await this.p()).locator(`${H} .hyp-valeur`).first().innerText()), net(t), 'le nombre affiché'); });
When(/^dans ma boîte d'hypothèse, je touche « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator(`${H} button`, { hasText: exact(t) }).first().click();
  await p.waitForTimeout(250);
});
Then(/^le bouton « (.+) » de ma boîte d'hypothèse est grisé$/, async function (t) {
  verifier(await (await this.p()).locator(`${H} button`, { hasText: t }).first().isDisabled(), `« ${t} » se touche`);
});
Then(/^le bouton « (.+) » de ma boîte d'hypothèse peut être touché$/, async function (t) {
  verifier(await (await this.p()).locator(`${H} button`, { hasText: t }).first().isEnabled(), `« ${t} » est grisé`);
});
Then("mon hypothèse verrouillée ne peut plus être changée", async function () {
  const p = await this.p();
  egal([await p.locator(`${H} .hyp-champ`).first().isDisabled(), await p.locator(`${H} .hyp-curseur`).first().isDisabled(), await p.locator(`${H} .hyp-verrou`).count()], [true, true, 0], 'champ grisé, curseur grisé, plus de bouton pour verrouiller');
});
Then(/^sous la comparaison, la règle qui aide dit « (.+) »$/, async function (t) { await finitParDire(await this.p(), `${H} .hyp-regle`, t, 'la règle qui aide'); });
When("j'ouvre le carnet « 📒 Tes hypothèses »", async function () {
  const p = await this.p();
  await p.locator(`${H} .hyp-historique-bouton`).first().click();
  await p.waitForSelector('.hyp-historique');
});
Then(/^le carnet « 📒 Tes hypothèses » dit « (.+) »$/, async function (t) { contient(await (await this.p()).locator('.hyp-historique').innerText(), t, 'le carnet'); });
Then(/^le carnet « 📒 Tes hypothèses » a (\d+) lignes?$/, async function (n) { egal(await (await this.p()).locator('.hyp-historique ol li').count(), +n, 'les lignes du carnet'); });
When("je ferme le carnet « 📒 Tes hypothèses »", async function () {
  const p = await this.p();
  await p.locator('.hyp-historique button', { hasText: '✖ Fermer' }).click();
  egal(await p.locator('.hyp-historique').count(), 0, 'le carnet ouvert');
});

// ---------------- Les calculs du composant (moteur, sans navigateur) ----------------
let Hyp = null;
const hyp = async () => (Hyp ||= await imp('commun/hypothese.js'));
const sansBalise = (h) => net(String(h).replace(/<[^>]*>/g, ''));
When(/^on compare l'hypothèse (\d+) au résultat (\d+), en (ordres de grandeur|différences)(?:, avec « (.+) » pour unité)?(?:, en tolérant un écart de ([\d,]+))?$/, async function (pari, vrai, echelle, unite, tol) {
  await hyp();
  this.v.ecart = Hyp.ecartNombre(+pari, +vrai, { echelle: echelle === 'différences' ? 'lin' : 'log', unite: unite || '', tolerance: tol ? Number(tol.replace(',', '.')) : undefined });
});
Then(/^la comparaison calculée dit « (.+) »$/, function (t) { egal(sansBalise(this.v.ecart.html), net(t), 'la comparaison'); });
Then(/^cette hypothèse compte comme « (proche|une surprise) »$/, function (m) { egal(this.v.ecart.proche, m === 'proche', 'proche du résultat'); });
Then(/^(\d+) avec l'unité « (.+) » s'écrit « (.+) »$/, async function (n, unite, attendu) {
  await hyp();
  egal(`${n} ${Hyp.accorder(unite, +n)}`, attendu, 'l\'accord');
});
Then(/^« (.+) » suivi de l'unité « (.+) » s'écrit « (.+) »$/, async function (texte, unite, attendu) {
  await hyp();
  egal(Hyp.avecUnite(texte, unite), attendu, 'le nombre avec son unité');
});
Then(/^le nombre (\d+) s'écrit pour un enfant « (.+) »$/, async function (n, attendu) {
  await hyp();
  egal(net(Hyp.joliNombre(+n)), net(attendu), 'le nombre lisible');
});

// =====================================================================================================
// « 💾 Mes projets » : la galerie (par les noms affichés), puis la fusion entre appareils (moteur)
// =====================================================================================================
const G = '.projets-fenetre';
const carteProjet = (p, nom) => p.locator(`${G} .projet-carte`).filter({ has: p.locator('.projet-nom', { hasText: exact(nom) }) }).first();
Then(/^la galerie 💾 montre ces projets : (.+)$/, async function (liste) {
  const p = await this.p();
  await p.waitForSelector(G);
  egal((await p.locator(`${G} .projet-carte .projet-nom`).allInnerTexts()).map(net).sort(), liste.split(', ').sort(), 'les projets de la galerie');
});
Then("la galerie 💾 ne montre encore aucun projet", async function () {
  const p = await this.p();
  await p.waitForSelector(G);
  egal([await p.locator(`${G} .projet-carte`).count(), net(await p.locator(`${G} .projets-vide`).innerText())], [0, 'Pas encore de projet ici.'], 'la galerie vide');
});
Then(/^la galerie 💾 dit « (.+) »$/, async function (t) { await finitParDire(await this.p(), G, t, 'la galerie'); });
When(/^dans la galerie 💾, je touche « 📄 Enregistrer sous… » et je nomme le projet « (.+) »$/, async function (nom) {
  const p = await this.p();
  await p.click(`${G} .projets-enregistrer-sous`);
  contient(await p.locator(`${G} .projets-question`).innerText(), 'Enregistrer ce que tu as dans l\'atelier dans un nouveau projet, qui s\'appelle :', 'la question');
  await p.fill(`${G} .projets-champ`, nom);
  await p.click(`${G} .projets-oui`);
  await p.waitForTimeout(400);
});
When("dans la galerie 💾, je touche « 💾 Enregistrer »", async function () { const p = await this.p(); await p.click(`${G} .projets-enregistrer`); await p.waitForTimeout(300); });
When(/^dans la galerie 💾, sur le projet « (.+) », je touche « (.+) »$/, async function (nom, t) {
  const p = await this.p();
  await carteProjet(p, nom).locator('button', { hasText: t }).click();
  await p.waitForTimeout(300);
});
Then(/^dans la galerie 💾, le projet « (.+) » est marqué « (.+) »$/, async function (nom, t) {
  contient(await carteProjet(await this.p(), nom).innerText(), t, `la carte du projet ${nom}`);
});
When("je ferme la galerie 💾", async function () {
  const p = await this.p();
  await p.click(`${G} .projets-fermer`);
  await p.waitForSelector(G, { state: 'detached' });
});
Then(/^je retrouve le livre « (.+) », et le bouton du joueur montre « (.+) »$/, async function (titre, joueur) {
  const p = await this.p();
  await p.waitForFunction(() => window.livre && window.livre.pages && document.querySelector('.barre-livre .profil-nom'), null, { timeout: 30000 });
  await p.waitForTimeout(400);
  contient(await p.locator('.barre-livre h1').innerText(), titre, 'le titre du livre');
  egal(net(await p.locator('.barre-livre .profil-nom').innerText()), joueur, 'le joueur actif');
});

let Proj = null;
const AVANT = Date.now() - 3 * 864e5; // il y a trois jours : les effacements récents ne sont pas encore oubliés
const jour = (n) => AVANT + n * 3600e3;
const etatAppareil = () => ({ v: 1, courant: null, projets: {}, tombes: {}, migre: null });
Given("deux appareils de la famille, la tablette et l'ordinateur, sans aucun projet", async function () {
  Proj ||= await imp('commun/projets.js');
  this.v.app = { tablette: etatAppareil(), ordinateur: etatAppareil() };
});
const appareil = (monde, nom) => { const a = monde.v.app[nom.replace(/^(la |l')/, '')]; if (!a) throw new Error(`appareil inconnu : ${nom}`); return a; };
Given(/^sur (la tablette|l'ordinateur), le projet « (.+) » contient « (.+) », changé à l'heure (\d+)$/, function (ou, nom, contenu, h) {
  const id = `p-${nom}`;
  appareil(this, ou).projets[id] = { id, nom, cree: jour(0), maj: jour(+h), verrou: false, donnees: { texte: contenu } };
});
Given(/^sur (la tablette|l'ordinateur), le projet « (.+) » a été jeté à l'heure (\d+)$/, function (ou, nom, h) {
  const id = `p-${nom}`;
  delete appareil(this, ou).projets[id];
  appareil(this, ou).tombes[id] = jour(+h);
});
When("les deux appareils se synchronisent", function () {
  this.v.reuni = Proj.reunirProjets(this.v.app.tablette, this.v.app.ordinateur, true);
  this.v.reuniInverse = Proj.reunirProjets(this.v.app.ordinateur, this.v.app.tablette, false);
});
Then(/^les projets réunis sont : (.+)$/, function (liste) {
  const noms = (e) => Object.values(e.projets).map((x) => `${x.nom} (« ${x.donnees.texte} »)`).sort();
  egal(noms(this.v.reuni), liste.split(' ; ').sort(), 'les projets réunis');
  egal(noms(this.v.reuniInverse), liste.split(' ; ').sort(), 'les projets réunis, vus de l\'autre appareil');
});
Then("il ne reste aucun projet après la réunion", function () { egal(Object.keys(this.v.reuni.projets), [], 'les projets réunis'); });
