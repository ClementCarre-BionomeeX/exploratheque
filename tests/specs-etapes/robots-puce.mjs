// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs de la planche « 🔬 Dans la puce » du rayon Les robots (specs/robots/semi-conducteurs, dopage,
// jonction-pn, transistor, atelier-puce, fabriquer-puce).
// Les règles sans navigateur importent le banc d'essai (rayons/robots/puce/composant.js) et le jeu de la
// photolithographie (puce/litho.js) ; dans le navigateur, on touche les vraies cases et les vrais atomes du dessin.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, net } from './monde.mjs';
import { jusqua } from './robots-commun.mjs';

const C = await imp('rayons/robots/puce/composant.js');
const L = await imp('rayons/robots/puce/litho.js');
const { TRANSISTOR_LIVRE } = await imp('rayons/robots/puce/transistor.js');

const nb = (x) => Number(String(x).replace(',', '.').replace('−', '-'));
const MATERIAUX = { silicium: 'silicium', GaAsP: 'rouge', InGaN: 'bleu', rouge: 'rouge', bleu: 'bleu' };

// ---------------- Le banc d'essai, sans navigateur ----------------
Given(/^une barre « ([NPnp·]{10}) » en (silicium|GaAsP|InGaN)$/, function (barre, materiau) {
  const cases = [...barre].map((c) => (c === '·' ? 'i' : c.toLowerCase()));
  this.v.A = C.analyser(cases, MATERIAUX[materiau]);
});
Then(/^l'atelier y reconnaît « (.+) »$/, function (nom) { egal(C.NOMS_SORTES[this.v.A.sorte], nom, 'ce que la barre est devenue'); });
Then(/^sous 2 V il y passe ([\d,]+) mA, et autant dans l'autre sens sous −2 V$/, function (mA) {
  const I = C.courant(this.v.A, 2) * 1000, J = C.courant(this.v.A, -2) * 1000;
  verifier(Math.abs(I - nb(mA)) < Math.max(1e-6, nb(mA) * 0.01), `sous 2 V : ${I} mA`);
  verifier(Math.abs(I + J) < 1e-9, `sous −2 V : ${J} mA`);
});
Then(/^sous 2 V il y passe entre (\d+) et (\d+) mA de gauche à droite$/, function (a, b) {
  const I = C.courant(this.v.A, 2) * 1000;
  verifier(I > +a && I < +b, `courant : ${I} mA`);
});
Then(/^sous −2 V il n'y passe presque rien$/, function () {
  const I = C.courant(this.v.A, -2);
  verifier(Math.abs(I) < 1e-6, `courant : ${I} A`);
});
Then(/^sous (−?[\d,]+) V elle (brille|ne brille pas)$/, function (V, quoi) {
  const I = C.courant(this.v.A, nb(V));
  egal(C.brille(this.v.A, I), quoi === 'brille', `sous ${V} V (courant ${I} A), la LED brille`);
});
function defi(titre) {
  const d = C.DEFIS.find((x) => x.titre === titre);
  if (!d) throw new Error(`pas de défi « ${titre} » (${C.DEFIS.map((x) => x.titre).join(' | ')})`);
  return d;
}
Then(/^le défi « (.+) » (est|n'est pas) validé après un essai à l'endroit (seulement|et un à l'envers)$/, function (titre, oui, combien) {
  const essais = combien === 'seulement' ? { plus: 1 } : { plus: 1, moins: 1 };
  egal(!!defi(titre).verifier({ A: this.v.A, essais, base: {} }), oui === 'est', `le défi « ${titre} »`);
});
Given(/^une jonction en « (silicium|rouge|bleu) » sans résistance en série$/, function (m) { this.v.Is = C.courantSaturation(C.MATERIAUX[m].seuil); });
Then(/^à ([\d,]+) V dans le bon sens il passe 1 mA$/, function (V) {
  const I = C.courantDiode(nb(V), this.v.Is, 0, 1);
  verifier(Math.abs(I - 1e-3) < 1e-6, `courant au seuil : ${I} A`);
});
Then(/^à 4,5 V à l'envers il passe moins d'un millionième d'ampère$/, function () {
  const I = C.courantDiode(-4.5, this.v.Is, 0, 1);
  verifier(Math.abs(I) < 1e-6, `courant à l'envers : ${I} A`);
});
Given("le transistor NPN du livre \\(N, une base P d'une case, N)", function () {
  this.v.A = TRANSISTOR_LIVRE;
  egal(this.v.A.sorte, 'npn', 'le transistor du livre'); egal(this.v.A.largeurBase, 1, 'sa base');
});
Then(/^avec (\d+) µA dans la base il passe ([\d,]+) mA dans le collecteur$/, function (uA, mA) {
  const Ic = C.courantCollecteur(this.v.A, +uA * 1e-6) * 1000;
  verifier(Math.abs(Ic - nb(mA)) < 0.005, `courant du collecteur : ${Ic} mA`);
});

// ---------------- La photolithographie, sans navigateur ----------------
const etape = (t) => { const e = L.ETAPES.find((x) => x.t === t); if (!e) throw new Error(`pas d'étape « ${t} »`); return e.id; };
const masque = (nom) => { const k = Object.keys(L.MASQUES).find((x) => L.MASQUES[x].nom === nom); if (!k) throw new Error(`pas de masque « ${nom} »`); return k; };
Given('une galette neuve, dopée P', function () { this.v.galette = L.nouvelle(); egal(this.v.galette.dope.join(''), 'p'.repeat(L.COLONNES), 'la galette neuve'); });
When(/^l'usine fait l'étape « (.+) » avec le masque « (.+) »$/, function (t, m) { this.v.retour = L.appliquer(this.v.galette, etape(t), masque(m)); });
Then(/^l'étape est refusée : « (.+) »$/, function (message) {
  egal(this.v.retour.ok, false, "l'étape est acceptée");
  egal(this.v.retour.message, message, 'le message');
});
When(/^l'usine fait les cinq étapes dans l'ordre avec le masque « (.+) »$/, function (m) {
  for (const e of L.ETAPES) { const r = L.appliquer(this.v.galette, e.id, masque(m)); verifier(r.ok, `l'étape ${e.t} est refusée : ${r.message}`); }
});
Then(/^la galette, vue en coupe, se lit « ([NP]+) »$/, function (coupe) { egal(this.v.galette.dope.join('').toUpperCase(), coupe, 'la coupe de la galette'); });
Then(/^la galette (a bien|n'a pas) deux zones N séparées par du P$/, function (oui) { egal(L.reussi(this.v.galette), oui === 'a bien', 'la galette est réussie'); });
Then(/^la galette de l'appli, vue en coupe, se lit « ([NP]+) »$/, async function (coupe) {
  const p = await this.p();
  // les lettres écrites dans les douze colonnes du dessin
  const lire = () => p.evaluate(() => [...document.querySelectorAll('.appli svg.litho-puce text.etiquette')].map((t) => t.textContent).filter((t) => /^[NP]$/.test(t)).join(''));
  await jusqua(lire, (t) => t === coupe, (t) => `la galette se lit « ${t} » au lieu de « ${coupe} »`, 12000);
});
Then(/^(\d+) secondes plus tard, la galette de l'appli se lit toujours « ([NP]+) »$/, async function (s, coupe) {
  const p = await this.p();
  await p.waitForTimeout(+s * 1000);
  const t = await p.evaluate(() => [...document.querySelectorAll('.appli svg.litho-puce text.etiquette')].map((x) => x.textContent).filter((x) => /^[NP]$/.test(x)).join(''));
  egal(t, coupe, 'la coupe de la galette');
});

// ---------------- Le cristal (semi-conducteurs, dopage) ----------------
async function compteurs(p) {
  const t = net(await p.locator('.appli .compteurs-puce').first().innerText());
  const m = /électrons libres : (\d+) trous : (\d+) courant \(charges passées\) : (\d+)/.exec(t);
  if (!m) throw new Error(`compteurs illisibles : « ${t} »`);
  return { electrons: +m[1], trous: +m[2], courant: +m[3] };
}
Then(/^les compteurs du cristal affichent (\d+) électrons? libres?, (\d+) trous? et un courant de (\d+)$/, async function (e, t, c) {
  const p = await this.p();
  await jusqua(() => compteurs(p), (x) => x.electrons === +e && x.trous === +t && x.courant === +c, (x) => `compteurs : ${JSON.stringify(x)}`, 6000);
});
Then('les compteurs du cristal finissent par compter des électrons libres, des trous et du courant', async function () {
  const p = await this.p();
  await jusqua(() => compteurs(p), (x) => x.electrons > 0 && x.trous > 0 && x.courant > 0, (x) => `compteurs : ${JSON.stringify(x)}`, 20000);
});
Then('les compteurs du cristal finissent par compter du courant', async function () {
  const p = await this.p();
  await jusqua(() => compteurs(p), (x) => x.courant > 0, (x) => `compteurs : ${JSON.stringify(x)}`, 20000);
});
When(/^je touche l'atome \((\d+), (\d+)\) du cristal$/, async function (c, l) {
  const p = await this.p();
  await p.locator(`.appli [data-atome="${+c - 1},${+l - 1}"]`).first().click();
  await p.waitForTimeout(200);
});
Then(/^le curseur « (.+) » de l'appli est bloqué$/, async function (nom) {
  const p = await this.p();
  const etats = await p.evaluate((nom) => {
    const net = (s) => String(s || '').replace(/\s+/g, ' ').trim();
    return [...document.querySelectorAll('.appli input[type=range]')].filter((x) => net(x.getAttribute('aria-label')).includes(nom)).map((x) => x.disabled || !!x.closest('[inert]') || getComputedStyle(x).pointerEvents === 'none');
  }, net(nom));
  verifier(etats.length > 0, `pas de curseur « ${nom} »`);
  verifier(etats.every(Boolean), `le curseur « ${nom} » répond déjà`);
});
When(/^je touche la barre « (.+) » du graphique des mobilités$/, async function (nom) {
  const p = await this.p();
  await p.locator(`.appli svg [data-barre="${nom}"]`).click();
});

// ---------------- L'atelier « Construis tes composants » ----------------
When(/^je dope les cases (\d+) à (\d+) de la barre$/, async function (a, b) {
  const p = await this.p();
  for (let k = +a; k <= +b; k++) await p.locator(`.appli svg.barre-puce [data-case="${k - 1}"]`).click();
  await p.waitForTimeout(150);
});
