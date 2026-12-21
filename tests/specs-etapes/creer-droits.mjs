// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la planche « ©️ Ce que je crée m'appartient » (specs/creer/droits/*.feature).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, net, verifier, egal, contient } from './monde.mjs';

// ---------------- Moteurs (sans navigateur) ----------------
Given(/^un auteur dont la vie s'est arrêtée en (\d+)$/, function (an) { this.v.fin = +an; });
Then(/^son œuvre entre dans le domaine public le 1er janvier (\d+)$/, async function (an) {
  const { anneeDomainePublic } = await imp('rayons/creer/droits/faits.js');
  egal(anneeDomainePublic(this.v.fin), +an, 'année du domaine public');
});

/** « CC BY-SA » → 'by-sa' ; « CC0 » → 'cc0' ; « Tous droits réservés » → 'tous-droits' (noms affichés → clés du moteur) */
async function cleLicence(nom) {
  const { LICENCES } = await imp('rayons/creer/droits/licences.js');
  const k = Object.keys(LICENCES).find((c) => [LICENCES[c].court, LICENCES[c].code].includes(net(nom)));
  if (!k) throw new Error(`licence inconnue : « ${nom} »`);
  return k;
}
When(/^je mélange une œuvre sous « (.+) » et une œuvre sous « (.+) »$/, async function (a, b) {
  const L = await imp('rayons/creer/droits/licences.js');
  this.v.remix = L.licencesPourRemix([await cleLicence(a), await cleLicence(b)]).map((c) => L.LICENCES[c].court);
});
Then(/^le remix peut être partagé sous : (.+)$/, function (liste) {
  const attendu = /^rien/.test(liste) ? [] : liste.split(',').map((x) => net(x));
  egal(this.v.remix, attendu, 'licences possibles du remix');
});

const CLES = { permission: 'permission', 'tout donner': 'toutDonner', changer: 'modifier', pareil: 'pareil', vendre: 'vendre' };
Given(/^mes réponses au questionnaire des licences : (.+)$/, function (texte) {
  const r = {};
  for (const morceau of texte.split(',')) {
    const m = /^(.+) (oui|non)$/.exec(net(morceau));
    if (!m || !CLES[m[1]]) throw new Error(`réponse incomprise : « ${morceau} »`);
    r[CLES[m[1]]] = m[2] === 'oui';
  }
  this.v.reponses = r;
});
Then(/^ma licence est « (.+) »$/, async function (nom) {
  const L = await imp('rayons/creer/droits/licences.js');
  egal(L.LICENCES[L.choisirLicence(this.v.reponses)].code, nom, 'licence choisie');
});
Then(/^le questionnaire pose (\d+) questions? en tout$/, async function (n) {
  const L = await imp('rayons/creer/droits/licences.js');
  egal(L.questionsAPoser(this.v.reponses).length, +n, 'nombre de questions');
});
Then(/^la mention de « (.+) » de « (.+) » en (\d+) sous « (.+) » est « (.+) »$/, async function (titre, auteur, annee, lic, attendu) {
  const L = await imp('rayons/creer/droits/licences.js');
  egal(L.mention({ titre, auteur, annee: +annee, licence: await cleLicence(lic) }), attendu, 'mention');
});

// ---------------- C'est moi qui l'ai créé ! ----------------
When(/^je réponds « (.+) » sur les (\d+) cartes de la page$/, async function (r, n) {
  const p = await this.p();
  const lignes = p.locator('.appli .usage-droits');
  egal(await lignes.count(), +n, 'nombre de cartes');
  for (let k = 0; k < +n; k++) { await lignes.nth(k).locator('.hyp-carte', { hasText: r }).first().click(); await p.waitForTimeout(80); }
});
When('je fais un trait dans le cadre de dessin', async function () {
  const p = await this.p();
  const b = await p.locator('.appli canvas.toile-droits').first().boundingBox();
  await p.mouse.move(b.x + 50, b.y + 50); await p.mouse.down();
  await p.mouse.move(b.x + 150, b.y + 120, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(200);
});
Then(/^le tampon « (.+) » est posé sur mon dessin$/, async function (t) {
  const tampon = (await this.p()).locator('.appli .tampon-droits');
  verifier(await tampon.isVisible(), 'le tampon n\'est pas visible');
  contient(await tampon.innerText(), t, 'le tampon');
});
Then(/^sur la frise, « (.+) » est caché par un « \? » et ne se touche pas$/, async function (nom) {
  const b = (await this.p()).locator(`.appli .frise-auteur[data-auteur="${nom}"]`);
  verifier(await b.isDisabled(), `${nom} se touche déjà sur la frise`);
  contient(await b.innerText(), '?', `la ligne de ${nom}`);
  verifier(!(await b.locator('.libre, .protege').count()), `la frise montre déjà la durée pour ${nom}`);
});

// ---------------- Les licences ----------------
Then('le tableau des licences dit pour chacune ce qu\'on peut faire :', async function (table) {
  const p = await this.p();
  const lu = await p.locator('.appli .tableau-licences tbody tr').evaluateAll((trs) => trs.map((tr) => {
    const c = (k) => tr.querySelector(`[data-colonne="${k}"]`).textContent.trim();
    return { licence: tr.querySelector('th').textContent.trim(), changer: c('modifier'), 'gagner de l\'argent': c('vendre'), 'partager pareil': c('pareil') };
  }));
  egal(lu, table.hashes(), 'tableau des licences');
});
Then('dans la chaîne du partage, les licences du suivant ne se touchent pas encore', async function () {
  const etats = await (await this.p()).locator('.appli button[data-suivant]').evaluateAll((bs) => bs.map((b) => b.disabled));
  verifier(etats.length >= 4 && etats.every(Boolean), `boutons du suivant : ${JSON.stringify(etats)}`);
});
When(/^je règle le mélangeur sur « (.+) » pour le dessin de Sacha et « (.+) » pour l'histoire de Nour$/, async function (a, b) {
  const p = await this.p();
  const s = p.locator('.appli select.choix-remix');
  await s.nth(0).selectOption({ label: a }); await s.nth(1).selectOption({ label: b });
  await p.waitForTimeout(300);
});

// ---------------- Choisis la licence de ton œuvre ----------------
Then(/^le badge gardé pour l'atelier BD porte la licence « (.+) », le titre « (.+) » et le nom « (.+) »$/, async function (lic, titre, nom) {
  const p = await this.p();
  // la clé est rangée dans le coin du joueur actif (commun/profils.js) : on la lit comme l'atelier BD, par le module du site
  const b = await p.evaluate(async () => (await import('./rayons/creer/droits/badge.js')).dernierBadge());
  verifier(b, 'aucun badge gardé');
  egal({ licence: b.licence, titre: b.titre, auteur: b.auteur, type: b.type }, { licence: lic, titre, auteur: nom, type: 'badge' }, 'badge gardé');
});
