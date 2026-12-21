// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs « 🪲 Insectes et scarabées » (specs/vivant/insectes/*.feature).
// Les gestes généraux (ouvrir un livre, toucher un bouton, les hypothèses) sont dans vivant-commun.mjs et commun-hypothese.mjs.
import { When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { imp, verifier, egal, net, RACINE } from './monde.mjs';
import { jusqua, visible } from './vivant-commun.mjs';

const CLE = JSON.parse(fs.readFileSync(path.join(RACINE, 'rayons/vivant/insectes/donnees/cle.json'), 'utf8'));
const O = await imp('rayons/vivant/insectes/optique.js');
const sansBalises = (s) => net(String(s).replace(/<[^>]+>/g, ''));
const nb = (s) => Number(String(s).replace(/\s/g, '').replace(',', '.'));

// ===================== Les photos des livres d'insectes (figure.photo-ins) =====================
Then(/^chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence \(au moins (\d+) photos?\)$/, async function (n) {
  const p = await this.p();
  await p.evaluate(async () => { for (const i of document.querySelectorAll('.double-page figure.photo-ins img')) { i.loading = 'eager'; if (!i.complete) await new Promise((ok) => { i.onload = ok; i.onerror = ok; setTimeout(ok, 8000); }); } });
  const l = await p.evaluate(() => [...document.querySelectorAll('.double-page figure.photo-ins')].filter((f) => f.offsetWidth > 0).map((f) => ({
    alt: f.querySelector('img')?.alt || '', ok: f.querySelector('img')?.naturalWidth > 0, credit: f.querySelector('small')?.textContent || '', lien: f.querySelector('small a')?.href || '' })));
  verifier(l.length >= +n, `${l.length} photo(s) seulement sur la page`);
  for (const x of l) {
    verifier(x.ok, `la photo « ${x.alt} » ne s'est pas chargée`);
    verifier(/^Photo : .+\((CC|Public domain|Domaine public|PD)[^)]*\)$/i.test(net(x.credit)), `crédit incomplet pour « ${x.alt} » : « ${x.credit} »`);
    verifier(/^https:\/\//.test(x.lien), `pas de lien vers la source de la photo « ${x.alt} »`);
  }
});

// ===================== La clé de détermination =====================
const beteMystere = async (m) => {
  const id = await (await m.p()).evaluate(() => window.livre.app.derniere);
  verifier(CLE.animaux[id], `pas de bête mystère connue (${id})`);
  return { id, ...CLE.animaux[id] };
};
/** La question posée en ce moment par la clé → sa vraie réponse pour la bête (données du livre : cle.json) */
async function questionPosee(m) {
  const p = await m.p();
  const t = net(await p.locator('.appli .question-ins .q').first().innerText());
  const k = Object.keys(CLE.questions).find((q) => sansBalises(CLE.questions[q].q) === t);
  return { t, k };
}
When("je donne comme hypothèse le vrai groupe de la bête mystère", async function () {
  const p = await this.p();
  const b = await beteMystere(this);
  this.v.bete = b;
  await p.locator('.appli .hypothese .hyp-carte', { hasText: CLE.groupes[b.groupe].nom }).first().click();
  await p.waitForTimeout(300);
});
When("je donne comme hypothèse un autre groupe que celui de la bête mystère", async function () {
  const p = await this.p();
  const b = await beteMystere(this);
  this.v.bete = b;
  const cartes = await p.locator('.appli .hypothese .hyp-carte').allInnerTexts();
  const k = cartes.findIndex((c) => !net(c).includes(CLE.groupes[b.groupe].nom));
  verifier(k >= 0, 'pas d\'autre groupe proposé');
  egal(cartes.length, 4, 'groupes proposés');
  await p.locator('.appli .hypothese .hyp-carte').nth(k).click();
  await p.waitForTimeout(300);
});
When("je réponds à chaque question de la clé par ce que montre la photo \\(la vraie réponse, lue dans les données du livre)", async function () {
  const p = await this.p();
  const b = this.v.bete || await beteMystere(this);
  let n = 0;
  for (; n < 12; n++) {
    if (!(await p.locator('.appli .question-ins button').count())) break;
    const q = await questionPosee(this);
    verifier(q.k, `question inconnue : « ${q.t} »`);
    await p.locator('.appli .question-ins button', { hasText: b.r[q.k] ? 'Oui' : 'Non' }).first().click();
    await p.waitForTimeout(200);
  }
  verifier(n > 0, 'la clé n\'a posé aucune question');
  this.v.questions = n;
});
When("je me trompe exprès à la première question de la clé, puis je réponds « Non » à toutes les autres", async function () {
  const p = await this.p();
  const b = this.v.bete || await beteMystere(this);
  const q = await questionPosee(this);
  await p.locator('.appli .question-ins button', { hasText: b.r[q.k] ? 'Non' : 'Oui' }).first().click();
  for (let n = 0; n < 12 && await p.locator('.appli .question-ins button').count(); n++) {
    await p.locator('.appli .question-ins button', { hasText: 'Non' }).first().click();
    await p.waitForTimeout(200);
  }
});
Then("la clé arrive au vrai groupe de la bête, et la bulle la nomme avec le nombre de questions posées", async function () {
  const b = this.v.bete;
  const a = net(await visible(this, '.appli .question-ins'));
  verifier(a.includes(`Tu es arrivé à : ${CLE.groupes[b.groupe].nom}`), `l'appli dit : « ${a.slice(0, 200)} »`);
  const bulle = net(await visible(this, '.page-gauche .bulle'));
  verifier(bulle.includes(`Bravo ! C'était bien ${b.nom}`) && bulle.includes(`en ${this.v.questions} questions`), `la bulle dit : « ${bulle} »`);
});
Then("la bulle me dit quelle bête c'était, son vrai groupe, et quelle question regarder encore sur la photo", async function () {
  const b = this.v.bete;
  const bulle = net(await visible(this, '.page-gauche .bulle'));
  verifier(bulle.includes(`Hmm… c'était ${b.nom}, qui fait partie des ${CLE.groupes[b.groupe].nom}.`), `la bulle dit : « ${bulle} »`);
  verifier(bulle.includes('Regarde encore la photo pour la question «'), `la bulle ne désigne pas la question : « ${bulle} »`);
});
Then(/^la clé dessinée compte (\d+) questions? et (\d+) cases? au bout des branches$/, async function (nq, nf) {
  const p = await this.p();
  const r = await p.evaluate(() => {
    const c = window.livre.app.cle.racine();
    const f = (n) => (n.question ? f(n.oui) + f(n.non) : 1), q = (n) => (n.question ? 1 + q(n.oui) + q(n.non) : 0);
    return { q: q(c), f: f(c) };
  });
  egal(r, { q: +nq, f: +nf }, 'la clé fabriquée');
});
Then(/^la grande clé du livre mène à (\d+) groupes, dont « (.+) » et « (.+) »$/, async function (n, a, b) {
  const groupes = (nom) => (nom.startsWith('@') ? [nom.slice(1)] : [...groupes(CLE.cle[nom].oui), ...groupes(CLE.cle[nom].non)]);
  const g = groupes('racine').map((x) => CLE.groupes[x].nom);
  egal(g.length, +n, 'groupes au bout de la clé');
  const t = net(await (await this.p()).locator('.appli svg.arbre-ins').first().evaluate((x) => x.textContent));
  for (const x of g) verifier(t.includes(x), `le dessin de la clé ne montre pas « ${x} »`);
  verifier(g.includes(a) && g.includes(b), `groupes : ${g.join(', ')}`);
});

// ===================== Le scarabée à la loupe =====================
const PARTIES = { 'antenne (lamelles)': 'antennes', mandibules: 'mandibules', 'œil composé': 'yeux', tête: 'tete', pronotum: 'pronotum', écusson: 'ecusson', élytre: 'elytres', 'tarses + griffes': 'tarses', patte: 'pattes' };
When(/^je touche sur le schéma du scarabée la partie « (.+) »$/, async function (nom) {
  const p = await this.p();
  verifier(PARTIES[nom], `pas de partie « ${nom} » (${Object.keys(PARTIES).join(', ')})`);
  contient_(net(await p.locator('.appli svg').first().evaluate((x) => [...x.querySelectorAll('text')].map((t) => t.textContent).join(' | '))), nom);
  await p.locator(`.appli svg [data-partie=${PARTIES[nom]}]`).first().click({ force: true });
  await p.waitForTimeout(300);
});
function contient_(t, x) { verifier(t.includes(net(x)), `le schéma n'écrit pas « ${x} »`); }

// ===================== Compter : capture, marquage, recapture =====================
Then(/^l'appli annonce combien des (\d+) attrapés portent une tache jaune$/, async function (n) {
  const t = await jusqua(() => visible(this, '.page-droite .appli'), (x) => /Sur les \d+ attrapés, \d+ ont une tache jaune/.test(net(x)), (x) => `pas d'annonce : « ${net(x).slice(0, 300)} »`);
  const m = net(t).match(/Sur les (\d+) attrapés, (\d+) ont une tache jaune/);
  egal(+m[1], +n, 'scarabées repris');
  this.v.repris = +n; this.v.marquesRepris = +m[2];
  verifier(this.v.marquesRepris >= 0 && this.v.marquesRepris <= +n, 'nombre de marqués repris impossible');
});
Then(/^l'appli révèle le vrai nombre, et l'estimation de la règle vaut bien (\d+) × (\d+) ÷ les marqués repris$/, async function (a, b) {
  const t = net(await jusqua(() => visible(this, '.page-droite .appli'), (x) => /En vrai, il y en avait/.test(x), (x) => `pas de révélation : « ${net(x).slice(0, 300)} »`));
  const m = t.match(/En vrai, il y en avait ([\d\s]+)\. L'estimation de la règle : ([\d\s]+)\. Écart : (\d+) %/);
  verifier(m, `phrase de révélation inattendue : « ${t.slice(0, 300)} »`);
  const vrai = nb(m[1]), est = nb(m[2]);
  egal(est, Math.round((+a * +b) / this.v.marquesRepris), "l'estimation de la règle");
  egal(+m[3], Math.round((Math.abs(est - vrai) / vrai) * 100), "l'écart affiché");
});

// ===================== Les couleurs sans peinture (moteur : insectes/optique.js) =====================
const spectre = (d, angle, couches = 1) => (l) => O.reflexion(l, d, 1.33, angle, couches);
Then(/^une couche de (\d+) nm vue sous (\d+)° renvoie surtout la couleur vers (\d+) nm, à 2 nm près$/, function (d, a, attendu) {
  verifier(Math.abs(O.pic(spectre(+d, +a)) - +attendu) <= 2, `couleur la plus renvoyée : ${O.pic(spectre(+d, +a))} nm`);
});
Then(/^pour une couche de (\d+) nm, la couleur la plus renvoyée de biais \((\d+)°\) a une longueur d'onde plus petite que de face$/, function (d, a) {
  verifier(O.pic(spectre(+d, +a)) < O.pic(spectre(+d, 0)), `${O.pic(spectre(+d, +a))} nm de biais, ${O.pic(spectre(+d, 0))} nm de face`);
});
Then(/^avec (\d+) couches de (\d+) nm, la bosse autour de la couleur renvoyée est plus étroite qu'avec une seule couche$/, function (n, d) {
  const largeur = (f) => { let k = 0; for (let l = 380; l <= 720; l++) if (f(l) >= 0.5) k++; return k; };
  const une = largeur(spectre(+d, 0, 1)), plusieurs = largeur(spectre(+d, 0, +n));
  verifier(plusieurs < une, `largeur à mi-hauteur : ${plusieurs} nm avec ${n} couches, ${une} nm avec une seule`);
});
Then("la lumière renvoyée par une couche est toujours une part entre 0 et 1", function () {
  for (const d of [100, 250, 330, 450, 700]) for (const a of [0, 30, 60]) for (const c of [1, 5, 10]) for (let l = 380; l <= 720; l += 20) {
    const r = O.reflexion(l, d, 1.33, a, c);
    verifier(r >= -1e-9 && r <= 1 + 1e-9, `réflexion ${r} pour ${d} nm, ${a}°, ${c} couches, ${l} nm`);
  }
});
