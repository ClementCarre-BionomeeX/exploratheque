// Étapes du livre « Mon processeur fabrique des labyrinthes » (rayons/robots/livres/processeur-generateur.js) :
// l'atelier à blocs du processeur v2 (logique/atelier-generateur.js), son compilateur (logique/compilateur.js),
// les défis jugés sur 40 graines du dé (logique/defis-generateur.js), le compteur d'instructions.
// Les programmes (solutions de référence, programmes faux) sont CHARGÉS par l'API de l'atelier : les étapes le disent.
import { When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const DG = await imp('rayons/robots/logique/defis-generateur.js');
const GEN = await imp('tests/robots-programmes-generateur.mjs');
const idDefi = (titre) => {
  const id = Object.keys(DG.DEFIS_GEN).find((k) => DG.DEFIS_GEN[k].titre === titre);
  if (!id) throw new Error(`pas de défi de génération « ${titre} » (${Object.values(DG.DEFIS_GEN).map((d) => d.titre).join(' | ')})`);
  return id;
};
const chargerJson = async (monde, json) => {
  const p = await monde.p();
  await p.evaluate((j) => { window.livre.app.charger(j); }, json);
  await p.waitForTimeout(300);
};

// ---------------- le moteur ----------------
Then(/^il y a (\d+) défis de génération : (.+)$/, function (n, t) {
  egal(Object.values(DG.DEFIS_GEN).map((d) => d.titre), t.split(/\s*;\s*/), 'les défis');
  egal(Object.keys(DG.DEFIS_GEN).length, +n, 'le nombre de défis');
});
Then(/^le défi de génération « (.+) » est un défi pour (fabriquer|chercher), avec (\d+) indices$/, function (titre, sorte, n) {
  const d = DG.DEFIS_GEN[idDefi(titre)];
  egal([d.sorte, d.indices.length], [sorte, +n], `le défi ${titre}`);
});
Then(/^le juge des défis de génération essaie (\d+) graines du dé, et arrête un programme après (\d+) instructions$/, function (n, m) {
  egal([DG.NB_ESSAIS, DG.MAX_INSTRUCTIONS], [+n, +m], 'les réglages du juge');
});

// ---------------- l'atelier, dans le navigateur ----------------
When(/^la solution de référence du défi « (.+) » est chargée dans l'atelier du processeur v2$/, async function (titre) {
  await chargerJson(this, GEN.SOLUTIONS_GEN[idDefi(titre)]());
});
When(/^le programme faux « (.+) » du défi « (.+) » est chargé dans l'atelier du processeur v2$/, async function (nom, titre) {
  const f = (GEN.FAUX_GEN[idDefi(titre)] || []).find(([n]) => n === nom);
  if (!f) throw new Error(`pas de programme faux « ${nom} » pour « ${titre} »`);
  await chargerJson(this, f[1]());
});
Then(/^le titre de l'atelier du processeur v2 dit « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.appli .ap-titre').innerText(), t, "le titre de l'atelier");
});
Then(/^le compteur du code machine dit « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.appli .ap-compteur').innerText(), t, 'le compteur du code machine');
});
Then(/^le code machine a (\d+) lignes d'instructions, et la première est « (.+) »$/, async function (n, t) {
  const l = await (await this.p()).$$eval('.appli .listing-gen li[data-adresse]', (x) => x.map((li) => li.innerText.replace(/\s+/g, ' ').trim()));
  egal(l.length, +n, 'les lignes du code machine');
  contient(l[0], t, 'la première ligne');
});
Then(/^(\d+) lignes du code machine sont allumées$/, async function (n) {
  egal(await (await this.p()).locator('.appli .listing-gen li.liee').count(), +n, 'les lignes allumées');
});
When(/^je touche la ligne de la case (\d+) dans le code machine$/, async function (a) {
  const p = await this.p();
  const l = p.locator(`.appli .listing-gen li[data-adresse="${a}"]`);
  await l.scrollIntoViewIfNeeded();
  await l.click();
  await p.waitForTimeout(200);
});
Then(/^le code machine nomme le sous-programme « (.+) »$/, async function (t) {
  const l = await (await this.p()).locator('.appli .listing-gen li.etiquette-gen').allInnerTexts();
  verifier(l.some((x) => net(x).includes(net(`📦 sous-programme : ${t}`))), `pas de sous-programme « ${t} » (${l.join(' | ')})`);
});
Then(/^le code machine range ses cases de travail : « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.appli .listing-gen li.etiquette-gen').last().innerText(), t, 'les cases de travail');
});
Then(/^le bilan sous le labyrinthe dit « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.appli .ap-bilan').innerText(), t, 'le bilan');
});
Then(/^le défi de génération « (.+) » (est coché comme réussi|n'est pas coché)$/, async function (titre, q) {
  const id = idDefi(titre);
  egal(await (await this.p()).evaluate((x) => `gen-${x}` in window.livre.reussites(), id), q.startsWith('est'), `le défi ${titre} coché`);
});
Then(/^les boutons du juge \(vérifier, indice, tout effacer\) sont (cachés|montrés)$/, async function (q) {
  const p = await this.p();
  for (const sel of ['[data-juger]', '[data-indice]', '[data-effacer]']) egal(await p.locator(`.appli ${sel}`).isVisible(), q === 'montrés', `le bouton ${sel}`);
});
Then(/^la graine du dé affichée est (\d+)$/, async function (n) {
  egal(net(await (await this.p()).locator('.appli .ap-col-lab .petit-texte').first().innerText()), `graine du dé : ${n}`, 'la graine');
});
Then(/^la graine du dé affichée est un nombre de 1 à 9999$/, async function () {
  const t = net(await (await this.p()).locator('.appli .ap-col-lab .petit-texte').first().innerText());
  const m = /^graine du dé : (\d+)$/.exec(t);
  verifier(m && +m[1] >= 1 && +m[1] <= 9999, `la graine : « ${t} »`);
  egal(await (await this.p()).evaluate(() => window.livre.app.graineActuelle), +m[1], "la graine de l'atelier");
});
Then(/^le graphique du compteur d'instructions a (\d+) barres : (.+)$/, async function (n, t) {
  const l = (await (await this.p()).locator('.appli .gen-graphe .barre-compteur .nom-graphe').allTextContents()).map(net);
  egal(l, t.split(/\s*;\s*/).map(net), 'les barres');
  egal(l.length, +n, 'le nombre de barres');
});
Then(/^la plus longue barre du graphique est celle de « (.+) »$/, async function (nom) {
  const l = await (await this.p()).$$eval('.appli .gen-graphe .barre-compteur', (x) => x.map((g) => ({ nom: g.querySelector('.nom-graphe').textContent, w: +g.querySelector('rect').getAttribute('width') })));
  const plus = l.reduce((a, b) => (b.w > a.w ? b : a));
  egal(plus.nom, nom, `la plus longue barre (${JSON.stringify(l)})`);
});
Then(/^la plus courte barre du graphique est celle de « (.+) »$/, async function (nom) {
  const l = await (await this.p()).$$eval('.appli .gen-graphe .barre-compteur', (x) => x.map((g) => ({ nom: g.querySelector('.nom-graphe').textContent, w: +g.querySelector('rect').getAttribute('width') })));
  const moins = l.reduce((a, b) => (b.w < a.w ? b : a));
  egal(moins.nom, nom, `la plus courte barre (${JSON.stringify(l)})`);
});
Then(/^le graphique du compteur d'instructions est (caché|montré)$/, async function (q) {
  egal(await (await this.p()).locator('.appli .gen-graphe').isVisible(), q === 'montré', 'le graphique visible');
});
