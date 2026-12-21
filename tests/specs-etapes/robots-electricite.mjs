// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs de la planche « ⚡ L'électricité » du rayon Les robots (specs/robots/electricite, circuit,
// tension-courant, composants, lire-schema ; la suite de specs/ateliers/labo-circuits.feature).
// Le plan de travail (rayons/robots/circuits/bac.js) : on y touche de vrais traits et de vrais points du dessin ;
// l'état des lampes est lu dans le bilan que le calculateur donne au dessin (app.bac.bilan()).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';
import { jusqua, lit, boutonVisible } from './robots-commun.mjs';

const { TEINTES_ANNEAUX } = await imp('rayons/robots/circuits/symboles.js');
const { ohms } = await imp('rayons/robots/circuits/pieces.js');

const cle = (i, j) => `${i - 1},${j - 1}`;
const cleArete = (a, b) => [a, b].sort().join('|');
/** Le dessin du plan de travail en cours (le dernier de l'appli : une page peut montrer un modèle figé au-dessus) */
const SVG_BAC = 'window.livre.app.bac.S';
async function zone(monde, selecteur) {
  const p = await monde.p();
  const h = await p.evaluateHandle(`${SVG_BAC}.querySelector(${JSON.stringify(selecteur)})`);
  const e = h.asElement();
  if (!e) throw new Error(`rien à toucher ici sur le plan de travail (${selecteur})`);
  return e;
}
When(/^je touche, sur le plan de travail, le trait entre le point \((\d+), (\d+)\) et le point \((\d+), (\d+)\)$/, async function (a, b, c, d) {
  const e = await zone(this, `.zone-arete[data-arete="${cleArete(cle(+a, +b), cle(+c, +d))}"]`);
  await e.scrollIntoViewIfNeeded();
  await e.click();
  await (await this.p()).waitForTimeout(200);
});
When(/^je touche, sur le plan de travail, le point \((\d+), (\d+)\)$/, async function (a, b) {
  const e = await zone(this, `.zone-point[data-point="${cle(+a, +b)}"]`);
  await e.scrollIntoViewIfNeeded();
  await e.click();
  await (await this.p()).waitForTimeout(200);
});

const bilan = (p) => p.evaluate(() => window.livre.app.bac.bilan());
const allumees = (d, type) => d.pieces.filter((x) => x.type === type && x.allume > 0.05).length;
Then(/^(\d+) lampes? du plan de travail (?:est allumée|sont allumées)$/, async function (n) {
  const p = await this.p();
  await jusqua(() => bilan(p), (d) => allumees(d, 'lampe') === +n, (d) => `${allumees(d, 'lampe')} lampe(s) allumée(s) au lieu de ${n}`, 6000);
});
Then("aucune lampe du plan de travail n'est allumée", async function () {
  const p = await this.p();
  await jusqua(() => bilan(p), (d) => d.pieces.some((x) => x.type === 'lampe') && allumees(d, 'lampe') === 0, (d) => `${allumees(d, 'lampe')} lampe(s) allumée(s)`, 6000);
});
Then(/^la LED du plan de travail (brille|est éteinte|a grillé)$/, async function (quoi) {
  const p = await this.p();
  await jusqua(() => bilan(p), (d) => {
    const l = d.pieces.find((x) => x.type === 'led');
    if (!l) return false;
    return quoi === 'brille' ? l.allume > 0.05 && !l.grillee : quoi === 'a grillé' ? l.grillee : l.allume <= 0.05;
  }, (d) => `la LED : ${JSON.stringify(d.pieces.find((x) => x.type === 'led'))}`, 6000);
});
Then(/^la LED du plan de travail brille à peine \(moins de (\d+) % de son éclat\)$/, async function (n) {
  const p = await this.p();
  await jusqua(() => bilan(p), (d) => { const l = d.pieces.find((x) => x.type === 'led'); return l && l.allume < +n / 100 && !l.grillee; }, (d) => `la LED : ${JSON.stringify(d.pieces.find((x) => x.type === 'led'))}`, 6000);
});
Then(/^je lis « (.+) » sur le multimètre$/, async function (t) { await lit(this, '.appli .multimetre', t, 'le multimètre'); });
Then(/^je lis « (.+) » sur le bandeau d'attente de l'appli$/, async function (t) {
  const p = await this.p();
  contient(await p.evaluate(() => [...document.querySelectorAll('.appli [data-attente]')].map((n) => n.dataset.attente).join(' ')), t, "le bandeau d'attente");
});
Then(/^le plan de travail est montré en (schéma|dessin)$/, async function (vue) {
  const p = await this.p();
  egal(await p.evaluate(() => window.livre.app.bac.etat.vue), vue === 'schéma' ? 'schema' : 'dessin', 'la vue du plan de travail');
});

// ---------------- « C'est quoi, l'électricité ? » ----------------
When(/^je teste les huit objets du testeur en pariant chaque fois « (.+) »$/, async function (carte) {
  const p = await this.p();
  const objets = await p.locator('.appli .choix-elec button').allTextContents();
  egal(objets.length, 8, "le nombre d'objets du testeur");
  for (const o of objets) {
    await p.locator('.appli .choix-elec button', { hasText: net(o) }).first().click();
    await p.locator('.appli .hypothese .hyp-carte', { hasText: carte }).first().click();
    await p.locator('.appli .hypothese .hyp-comparaison').first().waitFor({ timeout: 10000 });
  }
});
Then(/^les barres de l'appli montrent « (.+) », « (.+) », « (.+) » et « (.+) »$/, async function (a, b, c, d) {
  const p = await this.p();
  const t = (await p.locator('.appli svg.graphe-sci text').allTextContents()).map(net);
  for (const x of [a, b, c, d]) verifier(t.includes(net(x)), `pas de barre « ${x} » (${t.join(' | ')})`);
});

// ---------------- « La boîte des composants » ----------------
/** Les anneaux dessinés → la valeur (comme l'enfant : 1er chiffre, 2e chiffre, nombre de zéros) */
async function valeurDessinee(p) {
  const fills = await p.locator('.appli .anneaux-jeu svg rect').evaluateAll((rs) => rs.map((r) => r.getAttribute('fill')));
  const [a, b, z] = fills.slice(1, 4).map((f) => TEINTES_ANNEAUX.indexOf(f));
  verifier(a >= 0 && b >= 0 && z >= 0, `anneaux illisibles : ${fills.join(', ')}`);
  return (10 * a + b) * 10 ** z;
}
When(/^je lis les anneaux de la résistance dessinée et je touche (la valeur qu'ils donnent|une autre valeur)$/, async function (quoi) {
  const p = await this.p();
  const bonne = net(ohms(await valeurDessinee(p)));
  const cartes = p.locator('.appli .hyp-anneaux .hyp-carte');
  const textes = (await cartes.allTextContents()).map(net);
  const k = quoi.startsWith('la valeur') ? textes.indexOf(bonne) : textes.findIndex((t) => t !== bonne);
  verifier(k >= 0, `la valeur lue (${bonne}) n'est pas parmi les cartes ${textes.join(' | ')}`);
  this.v.valeurLue = bonne; this.v.valeurTouchee = textes[k];
  await cartes.nth(k).click();
  await p.waitForTimeout(150);
});
Then('la comparaison du jeu des anneaux donne la lecture couleur par couleur de cette valeur', async function () {
  const p = await this.p();
  const t = net(await p.locator('.appli .hyp-anneaux .hyp-comparaison').first().textContent());
  verifier(/ = \d, .+ = \d, puis .+ = \d zéros? : \d+ Ω = /.test(t), `pas de lecture des anneaux dans « ${t} »`);
  verifier(t.endsWith(`= ${this.v.valeurLue}.`), `la lecture ne finit pas par ${this.v.valeurLue} : « ${t} »`);
});
Then(/^la comparaison du jeu des anneaux dit « (.+) »$/, async function (t) {
  const p = await this.p();
  contient(await p.locator('.appli .hyp-anneaux .hyp-comparaison').first().textContent(), t.replace('<valeur lue>', this.v.valeurLue).replace('<valeur touchée>', this.v.valeurTouchee), 'la comparaison des anneaux');
});
Then('les cartes du jeu des anneaux ne répondent plus', async function () {
  const p = await this.p();
  const libres = await p.locator('.appli .hyp-anneaux .hyp-carte:not([disabled]):not(.choisie)').count();
  egal(libres, 0, 'cartes encore libres');
});
When(/^je choisis « (.+) » dans la liste « (.+) » de l'appli$/, async function (option, liste) {
  const p = await this.p();
  await p.locator(`.appli select[aria-label="${liste}"]`).selectOption({ label: option });
  await p.waitForTimeout(150);
});
When('je réponds au quiz de la boîte comme dans ce tableau :', async function (table) {
  const p = await this.p();
  const T = table.rows(); // la question, ma réponse, l'explication donnée
  const exact = (t) => new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
  for (let k = 0; k < T.length; k++) {
    const q = net(await p.locator('.appli .hyp-quiz-elec .hyp-question').textContent());
    const ligne = T.find((x) => net(x[0]) === q);
    verifier(ligne, `le tableau n'a pas la question posée : « ${q} »`);
    const carte = p.locator('.appli .hyp-quiz-elec .hyp-carte', { hasText: exact(ligne[1]) }).first();
    verifier(await carte.count(), `pas de réponse « ${ligne[1]} » à la question « ${q} »`);
    await carte.click();
    contient(await p.locator('.appli .hyp-quiz-elec .hyp-comparaison').textContent(), ligne[2], `l'explication de « ${q} »`);
    await boutonVisible(p, 'Question suivante ▶').click();
  }
});

// ---------------- « Lire un schéma » ----------------
Then(/^le schéma « (.+) » de l'appli est marqué (comme prévu|comme une surprise)$/, async function (nom, quoi) {
  const p = await this.p();
  const c = await p.locator(`.appli [data-enigme="${nom}"]`).getAttribute('class');
  verifier((c || '').split(' ').includes(quoi === 'comme prévu' ? 'bon' : 'surprise'), `le schéma ${nom} a les classes « ${c} »`);
});
/** Le nom du symbole géant, lu sur le dessin (son étiquette « symbole : … ») */
async function symboleDessine(p) {
  const a = await p.locator('.appli .symbole-geant svg').first().getAttribute('aria-label');
  return net(String(a).replace(/^symbole\s*:\s*/, ''));
}
async function toucherSymbole(monde, bon) {
  const p = await monde.p();
  const nom = await symboleDessine(p);
  const cartes = p.locator('.appli .hypothese .hyp-carte');
  const textes = (await cartes.allTextContents()).map(net);
  const k = bon ? textes.indexOf(nom) : textes.findIndex((t) => t !== nom);
  verifier(k >= 0, `le symbole dessiné (${nom}) n'est pas parmi les cartes ${textes.join(' | ')}`);
  monde.v.symbole = nom;
  await cartes.nth(k).click();
  await p.locator('.appli .hypothese .hyp-comparaison').first().waitFor({ timeout: 10000 });
}
When('je touche, au jeu des symboles, le nom du symbole dessiné', async function () { await toucherSymbole(this, true); });
When('je touche, au jeu des symboles, un autre nom que celui du symbole dessiné', async function () { await toucherSymbole(this, false); });
Then("la comparaison du jeu des symboles donne le vrai nom après « C'est : »", async function () {
  const p = await this.p();
  contient(await p.locator('.appli .hypothese .hyp-comparaison').first().textContent(), `C'est : ${this.v.symbole}. Une surprise`, 'la comparaison des symboles');
});
When('je reconnais huit symboles de suite au jeu des symboles', async function () {
  const p = await this.p();
  for (let k = 0; k < 8; k++) {
    await toucherSymbole(this, true);
    if (k < 7) await boutonVisible(p, '🎲 Un autre symbole').click();
  }
});
const caseEnigme = (p, nom) => p.locator(`.appli [data-enigme="${nom}"]`);
When(/^je fais l'hypothèse « (.+) » pour le schéma « (.+) »$/, async function (pari, nom) {
  const p = await this.p();
  const c = caseEnigme(p, nom).locator('.hyp-carte', { hasText: pari }).first();
  await c.scrollIntoViewIfNeeded();
  await c.click();
});
Then(/^la comparaison du schéma « (.+) » dit « (.+) »$/, async function (nom, t) {
  const p = await this.p();
  const c = caseEnigme(p, nom).locator('.hyp-comparaison').first();
  await c.waitFor({ timeout: 10000 });
  contient(await c.textContent(), t, `la comparaison du schéma ${nom}`);
});

// ---------------- « Pousser et couler » ----------------
const TC = await imp('rayons/robots/livres/tension-courant.js');
const COMPOSANTS = await imp('rayons/robots/livres/composants.js');
Given(/^une résistance de (\d+) Ω branchée sur des piles rondes à la file$/, function (R) { this.v.R = +R; });
Then(/^avec (\d+) piles le courant est le double de celui avec (\d+) piles, à 1 % près$/, function (a, b) {
  const x = TC.courantOhm(+a, this.v.R), y = TC.courantOhm(+b, this.v.R);
  verifier(Math.abs(x / y - 2) < 0.02, `rapport des courants : ${x / y}`);
});
Then(/^avec (\d+) piles le courant arrondi vaut (\d+) mA, un peu moins que 9 ÷ 1 000 ampère$/, function (n, mA) {
  const I = TC.courantOhm(+n, this.v.R);
  egal(Math.round(I * 1000), +mA, 'le courant arrondi');
  egal(TC.REPONSE_DEFI, +mA, 'la réponse du défi du livre');
  verifier(I < 9 / 1000 && I > 0.0089, `courant ${I}`);
});
Then(/^le graphique de la loi d'Ohm montre (\d+) points$/, async function (n) {
  const p = await this.p();
  await jusqua(() => p.locator('.appli svg circle.point-sien, .appli svg circle.point-gris, .appli svg circle.point-vrai').count(), (k) => k === +n, (k) => `${k} points sur le graphique au lieu de ${n}`, 8000);
});
Then('le plan de travail montre les électrons', async function () {
  egal(await (await this.p()).evaluate(() => window.livre.app.bac.etat.electrons), true, 'la vue « électrons »');
});

// ---------------- « La boîte des composants » : les règles sans navigateur ----------------
Then(/^les anneaux d'une résistance de (\d+) Ω sont « (.+) »$/, function (R, couleurs) {
  const a = COMPOSANTS.anneaux(+R);
  egal(a.map((k) => COMPOSANTS.NOMS_COULEURS[k]).join(', '), couleurs, `les anneaux de ${R} Ω`);
  egal(COMPOSANTS.valeurAnneaux(a), +R, 'la valeur relue');
});
Then(/^pour une pile de ([\d,]+) V, un seuil de ([\d,]+) V et (\d+) mA, le calcul donne (\d+) Ω et la boîte (\d+) Ω$/, function (E, s, mA, calcul, boite) {
  const n = (x) => Number(String(x).replace(',', '.'));
  const r = COMPOSANTS.resistanceLED(n(E), n(s), +mA / 1000);
  verifier(Math.abs(r.R - +calcul) < 1e-6, `calcul : ${r.R} Ω`);
  egal(r.boite, +boite, 'la valeur de la boîte');
});
When('je lis juste cinq résistances de suite au jeu des anneaux', async function () {
  const p = await this.p();
  for (let k = 0; k < 5; k++) {
    const bonne = net(ohms(await valeurDessinee(p)));
    const cartes = p.locator('.appli .hyp-anneaux .hyp-carte');
    const i = (await cartes.allTextContents()).map(net).indexOf(bonne);
    verifier(i >= 0, `la valeur lue (${bonne}) n'est pas proposée`);
    await cartes.nth(i).click();
    await p.locator('.appli .hyp-anneaux .hyp-comparaison').first().waitFor({ timeout: 10000 });
    if (k < 4) await boutonVisible(p, '🎲 Une autre résistance').click();
  }
});
