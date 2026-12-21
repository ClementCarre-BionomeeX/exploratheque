// Étapes du livre « Le labo de logique » (rayons/robots/livres/labo-logique.js) : l'arbre des niveaux, le plan libre,
// « 🎁 Mettre en boîte », la bibliothèque des boîtes et le mode libre. Tout passe par l'écran (vrais clics).
// Les gestes du plan (poser une porte, tirer un fil, basculer) sont dans cpu-livres.mjs.
import { When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const NV = await imp('rayons/robots/logique/niveaux.js');
const niveauDeTitre = (t) => { const n = NV.NIVEAUX.find((x) => x.titre === t); if (!n) throw new Error(`pas de niveau « ${t} »`); return n; };
const PLAN = '(window.livre.app.niveau ? window.livre.app.niveau.plan : window.livre.app.plan)';
const noeud = async (monde, titre) => {
  const l = (await monde.p()).locator(`.appli .arbre-logique [data-niveau="${niveauDeTitre(titre).id}"]`);
  egal(await l.count(), 1, `le niveau « ${titre} » dans l'arbre`);
  return l;
};

// ---------------- l'arbre ----------------
Then(/^l'arbre de l'atelier annonce « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.appli .q-sci').first().innerText(), t, "l'annonce de l'arbre");
});
Then(/^dans l'arbre de l'atelier, le niveau « (.+) » est marqué « (.+) »$/, async function (titre, marque) {
  const l = await noeud(this, titre);
  contient(await l.textContent(), titre, 'le nom du niveau');
  egal(net(await l.locator('small').textContent()), net(marque), `la marque du niveau « ${titre} »`);
});
Then(/^dans l'arbre de l'atelier, le niveau « (.+) » est dessiné comme (fermé|ouvert|réussi)$/, async function (titre, q) {
  const c = await (await noeud(this, titre)).getAttribute('class');
  verifier(c.split(/\s+/).includes({ fermé: 'ferme', ouvert: 'ouvert', réussi: 'reussi' }[q]), `le niveau « ${titre} » est dessiné « ${c} »`);
});
When(/^je touche le niveau « (.+) » dans l'arbre de l'atelier$/, async function (titre) {
  const l = await noeud(this, titre);
  await l.scrollIntoViewIfNeeded();
  await l.click();
  await (await this.p()).waitForTimeout(250);
});
Then(/^l'arbre de l'atelier est (caché|montré)$/, async function (q) {
  egal(await (await this.p()).locator('.appli .arbre-logique').first().isVisible(), q === 'montré', "l'arbre visible");
});
Then(/^l'arbre de l'atelier a (\d+) étages, du bas vers le haut : (.+)$/, async function (n, t) {
  const l = (await (await this.p()).locator('.appli .arbre-logique .etage-logique h4').allTextContents()).map(net);
  egal(l.length, +n, "le nombre d'étages");
  egal(l, t.split(/\s*;\s*/).map(net), 'les étages');
});

// ---------------- le plan libre ----------------
When(/^je touche « (🔘 Interrupteur|💡 Lampe|⏱️ Horloge) » dans la réserve du plan libre$/, async function (nom) {
  const p = await this.p();
  const avant = await p.evaluate(`${PLAN}.schema.pieces.length`);
  const b = p.locator('.appli .reserve-logique [data-reserve]').filter({ hasText: nom }).first();
  egal(net(await b.textContent()), net(nom), 'le bouton de la réserve');
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await p.waitForTimeout(150);
  egal(await p.evaluate(`${PLAN}.schema.pieces.length`), avant + 1, 'pièces sur le plan');
});
When(/^j'écris « (.*) » comme nom de la nouvelle boîte$/, async function (t) {
  await (await this.p()).locator('.appli input.nom-boite').fill(t);
});
Then(/^l'atelier du labo me répond « (.+) »$/, async function (t) {
  contient(await (await this.p()).locator('.appli .bulle-logique').last().innerText(), t, "la réponse de l'atelier");
});
Then(/^l'interrupteur et la lampe que je viens de poser s'appellent « (\S+) » et « (\S+) »$/, async function (a, s) {
  const noms = await (await this.p()).evaluate(`${PLAN}.schema.pieces.filter((x) => x.type === 'interrupteur' || x.type === 'lampe').map((x) => x.nom)`);
  egal(noms.sort(), [a, s].sort(), 'les lettres données aux pièces');
});

// ---------------- la bibliothèque ----------------
const carte = async (monde, nom) => {
  const l = (await monde.p()).locator('.appli .mes-boites > div').filter({ has: (await monde.p()).locator(`[data-ouvrir-boite="${nom}"]`) });
  egal(await l.count(), 1, `la boîte « ${nom} » dans la bibliothèque affichée`);
  return l;
};
Then(/^la bibliothèque affichée montre la boîte « (.+) » : « (.+) »$/, async function (nom, t) {
  const l = await carte(this, nom);
  contient(await l.innerText(), nom, 'le nom de la boîte');
  contient(await l.innerText(), t, `la carte de la boîte « ${nom} »`);
});
Then(/^la bibliothèque affichée compte (\d+) boîtes?$/, async function (n) {
  egal(await (await this.p()).locator('.appli .mes-boites [data-ouvrir-boite]').count(), +n, 'les boîtes affichées');
});
When(/^je touche « 🔍 Ouvrir » sur la boîte « (.+) » de la bibliothèque affichée$/, async function (nom) {
  const b = (await carte(this, nom)).locator('[data-ouvrir-boite]');
  egal(net(await b.textContent()), '🔍 Ouvrir', 'le bouton');
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await (await this.p()).waitForTimeout(250);
});
Then(/^une fenêtre s'ouvre, titrée « (.+) », et elle dit « (.+) »$/, async function (titre, t) {
  const f = (await this.p()).locator('.fenetre-logique').last();
  egal(net(await f.locator('h3').innerText()), net(titre), 'le titre de la fenêtre');
  contient(await f.locator('.contenu-fenetre').innerText(), t, 'la fenêtre');
});
Then(/^la fenêtre ouverte montre un montage de (\d+) pièces?, qu'on ne peut pas changer$/, async function (n) {
  const f = (await this.p()).locator('.fenetre-logique').last();
  egal(await f.locator('[data-piece]').count(), +n, 'les pièces dessinées dans la fenêtre');
  egal(await f.locator('.reserve-logique [data-reserve]').count(), 0, 'pas de réserve dans la fenêtre');
});
Then(/^la fenêtre ouverte ne montre aucun montage$/, async function () {
  egal(await (await this.p()).locator('.fenetre-logique').last().locator('[data-piece]').count(), 0, 'les pièces dessinées dans la fenêtre');
});
When(/^je ferme la fenêtre avec « ✖ Fermer »$/, async function () {
  const p = await this.p();
  await p.locator('.fenetre-logique').last().getByRole('button', { name: '✖ Fermer' }).click();
  await p.waitForTimeout(150);
  egal(await p.locator('.fenetre-logique').count(), 0, 'les fenêtres encore ouvertes');
});

// ---------------- le mode libre ----------------
Then(/^le bouton pour tout oublier dit maintenant « (.+) »$/, async function (t) {
  const l = (await (await this.p()).locator('.appli button').allTextContents()).map(net);
  verifier(l.includes(net(t)), `pas de bouton « ${t} » (${l.join(' | ')})`);
});
