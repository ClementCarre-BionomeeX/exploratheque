// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs des livres de cartes (specs/cartes/*.feature) : la grille 4 × 13, la fraction vivante,
// le simulateur, l'arbre (rayons/cartes/widgets.js).
import { When, Then } from '@cucumber/cucumber';
import { verifier, egal, net } from './monde.mjs';
import { texteVisible, attendreTexte, attendreQue, contient } from './probas-outils.mjs';

// ---------- la grille 4 × 13 ----------
const G = '.grille-cartes';
Then('la grille montre 52 cartes, 4 en-têtes de ligne et 13 en-têtes de colonne', async function () {
  const p = await this.p();
  egal([await p.locator(`${G} button.carte`).count(), await p.locator(`${G} button.entete.ligne`).count(), await p.locator(`${G} button.entete.col`).count()], [52, 4, 13], 'la grille');
});
When(/^je touche l'en-tête « (.+) » de la grille des cartes$/, async function (titre) {
  const p = await this.p();
  await p.locator(`${G} button.entete[title="${titre}"]`).click();
  await p.waitForTimeout(100);
});
When(/^je touche la carte « (.+) » de la grille$/, async function (nom) {
  const p = await this.p();
  await p.locator(`${G} button.carte[aria-label="${nom}"]`).click();
  await p.waitForTimeout(100);
});
Then(/^(\d+) cartes? (?:est|sont) choisies? dans la grille$/, async function (n) {
  const p = await this.p();
  await attendreQue(p, (k) => document.querySelectorAll('.grille-cartes .carte.choisie').length === k, n, `cartes choisies : ${await p.locator(`${G} .carte.choisie`).count()}, attendu ${n}`, 5000);
});
Then(/^(\d+) cartes? de la grille (?:a|ont) un fond orange$/, async function (n) { egal(await (await this.p()).locator(`${G} .carte.marque-b`).count(), n, 'cartes marquées'); });
Then(/^(\d+) cartes? de la grille (?:est grisée|sont grisées)$/, async function (n) { egal(await (await this.p()).locator(`${G} .carte.grisee`).count(), n, 'cartes grisées'); });
Then(/^la fraction sous la grille dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.fraction-vivante', t, 'la fraction sous la grille', 5000); });
Then('la fraction sous la grille est cachée', async function () { verifier(!(await (await this.p()).locator('.fraction-vivante').first().isVisible()), 'la fraction est visible'); });
Then(/^la consigne de la grille des cartes dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.consigne', t, 'la consigne', 5000); });
Then('une seule carte de la grille est marquée comme tirée, et la consigne la nomme', async function () {
  const p = await this.p();
  const noms = await p.evaluate(() => [...document.querySelectorAll('.grille-cartes .carte.tiree')].map((b) => b.getAttribute('aria-label')));
  egal(noms.length, 1, 'cartes tirées');
  contient(await texteVisible(p, '.consigne'), `Le hasard a choisi : ${noms[0]}.`, 'la consigne');
});

// ---------- le simulateur ----------
Then(/^la simulation des cartes est fermée par « (.+) »$/, async function (t) {
  const p = await this.p();
  contient(await texteVisible(p, '.simulateur .sim-verrou'), t, 'le verrou de la simulation');
  egal(await p.locator('.simulateur:visible .boutons-sim button:enabled').count(), 0, 'boutons utilisables');
});
Then('la simulation des cartes est ouverte', async function () {
  const p = await this.p();
  verifier(!(await p.locator('.simulateur:visible .sim-verrou').isVisible()), 'le verrou est encore là');
  egal(await p.locator('.simulateur:visible .boutons-sim button:disabled').count(), 0, 'boutons bloqués');
});
const serie = (p, nom) => p.locator('.simulateur:visible .serie').filter({ has: p.locator('.nom-serie', { hasText: nom }) }).first();
Then(/^la série « (.+) » de la simulation compte ([\d  ]+) (?:essais?|parties?)$/, async function (nom, n) {
  const p = await this.p();
  const s = serie(p, nom);
  verifier(await s.count(), `pas de série « ${nom} »`);
  const t = net(await s.locator('.chiffres').first().innerText());
  const m = t.match(/sur ([\d ]+) essai|^([\d ]+) partie/);
  verifier(m, `pas de compte dans « ${t} »`);
  egal(Number((m[1] || m[2]).replace(/\D/g, '')), Number(String(n).replace(/\D/g, '')), `les essais de « ${nom} »`);
});
Then(/^la part réussie de la série « (.+) » est entre ([\d,]+) % et ([\d,]+) %$/, async function (nom, a, b) {
  const p = await this.p();
  const t = net(await serie(p, nom).locator('.chiffres').first().innerText());
  const m = t.match(/([\d ]+) réussites? sur ([\d ]+) essai/);
  verifier(m, `pas de compte dans « ${t} »`);
  const part = 100 * Number(m[1].replace(/\D/g, '')) / Number(m[2].replace(/\D/g, ''));
  const f = (x) => Number(String(x).replace(',', '.'));
  verifier(part > f(a) && part < f(b), `la part réussie est ${part.toFixed(2)} % (${t})`);
});
When(/^je lance « × ([\d  ]+) » dans la simulation des cartes$/, async function (n) {
  const p = await this.p();
  const k = [1, 10, 100, 10000].indexOf(Number(String(n).replace(/\D/g, '')));
  verifier(k >= 0, `pas de bouton × ${n}`);
  await p.locator('.simulateur:visible .boutons-sim button').nth(k).click();
  await p.waitForTimeout(200);
});
When('je touche « ↺ Recommencer » dans la simulation des cartes', async function () {
  await (await this.p()).locator('.simulateur:visible .boutons-sim button', { hasText: 'Recommencer' }).click();
});
When(/^je touche la jauge de la série « (.+) »$/, async function (nom) { await serie(await this.p(), nom).click(); });
Then(/^la phrase sous la simulation des cartes dit « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.simulateur .lecture-phrase'), t, 'la phrase sous la simulation'); });
Then(/^la simulation des cartes dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.simulateur', t, 'la simulation', 5000); });

// ---------- « Et, ou, sauf » ----------
Then(/^(\d+) cartes de la grille sont encadrées et (\d+) ont un fond orange$/, async function (a, b) {
  const p = await this.p();
  egal([await p.locator(`${G} .carte.marque-a`).count(), await p.locator(`${G} .carte.marque-b`).count()], [a, b], 'les cartes de A et de B');
});
Then(/^le bilan des deux conditions dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.bilan', t, 'le bilan', 5000); });
Then(/^(\d+) cartes de la grille portent la pastille « (.+) »$/, async function (n, t) {
  const lues = await (await this.p()).evaluate(() => [...document.querySelectorAll('.grille-cartes .carte .pastille:not(.cache)')].map((x) => x.textContent));
  egal(lues.filter((x) => x === String(t)).length, n, `les pastilles « ${t} »`);
});
When(/^je choisis « (.+) » comme condition (A|B) du laboratoire$/, async function (nom, cle) {
  const p = await this.p();
  await p.locator(`.choix-conditions.${cle.toLowerCase()} button`, { hasText: new RegExp(`^${nom}$`) }).click();
  await p.waitForTimeout(200);
});
When(/^je choisis l'opération « (.+) » du laboratoire$/, async function (nom) {
  const p = await this.p();
  await p.locator('.choix-conditions button[data-op]', { hasText: new RegExp(`^${nom}$`) }).click();
  await p.waitForTimeout(200);
});
Then('le choix de la condition B du laboratoire est caché', async function () { verifier(!(await (await this.p()).locator('.choix-conditions.b').isVisible()), 'le choix de B est visible'); });
Then('les deux séries de la simulation des cartes ont le même nombre de réussites', async function () {
  const lus = await (await this.p()).evaluate(() => [...document.querySelectorAll('.simulateur .serie .chiffres')].filter((n) => n.getClientRects().length).map((n) => (n.innerText.match(/([\d\s\u202f\u00a0]+) réussite/) || [])[1]?.replace(/\D/g, '')));
  egal(lus.length, 2, 'le nombre de séries'); verifier(lus[0] && lus[0] === lus[1], `réussites : ${lus.join(' et ')}`);
});

// ---------- « Je sais déjà quelque chose » ----------
const INDICES = '.choix-conditions:has(button[data-indice])';
When(/^je pose l'indice « (.+) »$/, async function (nom) {
  const p = await this.p();
  await p.locator(`${INDICES} button`, { hasText: new RegExp(`^${nom}$`) }).click();
  await p.waitForTimeout(150);
});
const panneauIndices = (p) => p.evaluate((s) => { const n = document.querySelector(s).closest('.panneau-cartes'); return { attend: n.classList.contains('attend-hypothese'), clics: getComputedStyle(n).pointerEvents }; }, INDICES);
Then('le choix des indices attend mes réponses', async function () {
  const e = await panneauIndices(await this.p());
  verifier(e.attend && e.clics === 'none', `le choix des indices est utilisable (${JSON.stringify(e)})`);
});
Then('le choix des indices est ouvert', async function () {
  const e = await panneauIndices(await this.p());
  verifier(!e.attend && e.clics !== 'none', `le choix des indices est encore fermé (${JSON.stringify(e)})`);
});
/** Une ligne de questionnaire (hypothèse compacte) retrouvée par sa question */
const ligneQuestion = (p, question) => p.locator('.hypothese.hyp-compacte:visible').filter({ has: p.locator('.hyp-question', { hasText: question }) }).first();
When(/^je réponds « (.+) » à la question « (.+) »$/, async function (reponse, question) {
  const p = await this.p();
  const l = ligneQuestion(p, question);
  verifier(await l.count(), `pas de question « ${question} »`);
  await l.locator('.hyp-carte', { hasText: reponse }).first().click();
  await p.waitForTimeout(200);
});
Then(/^la réponse à la question « (.+) » dit « (.+) »$/, async function (question, t) {
  const p = await this.p();
  const c = ligneQuestion(p, question).locator('.hyp-comparaison');
  await c.waitFor({ timeout: 15000 });
  // la comparaison, puis le rappel de la règle (retour sur la raison choisie) quand il y en a un
  const regle = ligneQuestion(p, question).locator('.hyp-regle');
  const tout = `${await c.innerText()} ${(await regle.count()) ? await regle.first().innerText() : ''}`;
  contient(tout, t, `la réponse à « ${question} »`);
});
When('je demande tous les indices de « Devine la carte »', async function () {
  const p = await this.p();
  const b = p.locator('button:visible', { hasText: 'Un indice de plus' });
  for (let k = 0; k < 10 && (await b.isEnabled()); k++) await b.click();
});
Then(/^la liste montre (\d+) indices et le bouton « Un indice de plus » est grisé$/, async function (n) {
  const p = await this.p();
  egal(await p.locator('.panneau-cartes:visible ul li').count(), n, 'les indices montrés');
  verifier(await p.locator('button:visible', { hasText: 'Un indice de plus' }).isDisabled(), 'le bouton marche encore');
});
When('je propose une carte encore possible', async function () {
  const p = await this.p();
  this.v.possibles = await p.locator(`${G} .carte:not(.grisee)`).count();
  const c = p.locator(`${G} .carte:not(.grisee)`).first();
  this.v.proposee = await c.getAttribute('aria-label');
  await c.click();
  await p.waitForTimeout(200);
});
Then("la bulle annonce la carte secrète et ma chance, d'après les cartes qui restaient", async function () {
  const p = await this.p();
  const n = this.v.possibles;
  const bulle = await texteVisible(p, '.bulle');
  contient(bulle, `Avec 5 indices, il restait ${n} carte${n > 1 ? 's' : ''} possible${n > 1 ? 's' : ''} : ta chance était 1/${n}`, 'la bulle');
  const secrete = await p.locator(`${G} .carte.tiree`).first().getAttribute('aria-label');
  if (secrete === this.v.proposee) contient(bulle, `Trouvé : c'était bien ${secrete} !`, 'la bulle');
  else { contient(bulle, `Ta proposition : ${this.v.proposee}.`, 'la bulle'); contient(bulle, `La carte secrète : ${secrete} (elle clignote).`, 'la bulle'); }
});
Then('la carte secrète est marquée dans la grille', async function () {
  const p = await this.p();
  egal(await p.locator(`${G} .carte.tiree`).count(), 1, 'cartes marquées');
  egal(await p.locator(`${G} .carte.tiree.grisee`).count(), 0, 'la carte secrète grisée');
});
Then(/^la série « (.+) » a jeté entre ([\d  ]+) et ([\d  ]+) cartes$/, async function (nom, a, b) {
  const p = await this.p();
  const t = net(await serie(p, nom).innerText());
  const m = t.match(/([\d ]+) cartes jetées/);
  verifier(m, `pas de « cartes jetées » dans « ${t} »`);
  const n = Number(m[1].replace(/\D/g, '')), f = (x) => Number(String(x).replace(/\D/g, ''));
  verifier(n > f(a) && n < f(b), `${n} cartes jetées`);
});

Then(/^la carte grisée « (.+) » ne reçoit pas mes touchers$/, async function (nom) {
  const p = await this.p();
  const c = p.locator(`${G} .carte[aria-label="${nom}"]`);
  verifier(await c.count(), `pas de carte « ${nom} »`);
  verifier(await c.evaluate((b) => b.classList.contains('grisee')), `« ${nom} » n'est pas grisée`);
  // un vrai toucher au centre de la carte : il traverse la carte grisée (pointer-events: none)
  const avant = await p.locator(`${G} .carte.choisie`).count();
  const r = await c.boundingBox();
  await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  await p.waitForTimeout(200);
  verifier(!(await c.evaluate((b) => b.classList.contains('choisie'))), `« ${nom} » a été choisie alors qu'elle est grisée`);
  egal(await p.locator(`${G} .carte.choisie`).count(), avant, 'le nombre de cartes choisies');
});

// ---------- Deux cartes de suite : la table et l'arbre des chances ----------
const fractionsDe = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((n) => n.getClientRects().length).map((n) => {
  const f = n.querySelector('.fraction') || (n.classList.contains('fraction') ? n : null);
  return f ? `${f.children[0].textContent}/${f.children[1].textContent}` : n.textContent;
}).join(', ').replace(/[\u00a0\u202f]/g, ' '), sel);
When(/^je mets la table des deux cartes en mode « (.+) »$/, async function (mode) {
  const p = await this.p();
  await p.locator('.table-tirage').locator('xpath=..').locator('[data-mode]', { hasText: mode }).first().click();
  await p.waitForTimeout(200);
});
Then("l'arbre des chances montre seulement « Départ »", async function () {
  const p = await this.p();
  egal(net(await p.locator('.arbre-dessin').innerText()), 'Départ', "l'arbre");
});
Then(/^l'arbre des chances montre les branches « (.+) »$/, async function (t) { egal(await fractionsDe(await this.p(), '.arbre-dessin .chance-branche'), t, 'les branches'); });
Then(/^l'arbre des chances montre les résultats « (.+) »$/, async function (t) { egal(await fractionsDe(await this.p(), '.arbre-dessin .produit'), t, 'les résultats'); });
Then("l'arbre des chances ne montre aucun résultat", async function () { egal(await (await this.p()).locator('.arbre-dessin .produit').count(), 0, 'résultats'); });
Then("un seul résultat de l'arbre est vert", async function () { egal(await (await this.p()).locator('.arbre-dessin .produit.gagne').count(), 1, 'résultats verts'); });
Then(/^(\d+) résultats de l'arbre sont éclairés$/, async function (n) { egal(await (await this.p()).locator('.arbre-dessin .produit.eclaire').count(), n, 'résultats éclairés'); });
Then(/^le calcul sous l'arbre dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.arbre-calcul', t, "le calcul sous l'arbre", 8000); });
When("je touche le résultat vert de l'arbre", async function () {
  const p = await this.p();
  await p.locator('.arbre-dessin .produit.gagne').first().click();
  await p.waitForTimeout(200);
});
When(/^je choisis « (.+) » pour l'arbre des chances$/, async function (nom) {
  const p = await this.p();
  await p.locator('.choix-conditions [data-evt]', { hasText: nom }).first().click();
  await p.waitForTimeout(200);
});
When(/^je mets l'arbre des chances en mode « (.+) »$/, async function (mode) {
  const p = await this.p();
  await p.locator('.arbre-proba').locator('xpath=..').locator('[data-mode]', { hasText: mode }).first().click();
  await p.waitForTimeout(200);
});
const attend = (p, sel) => p.evaluate((sel) => { const n = document.querySelector(sel); const z = n && n.closest('.attend-hypothese'); return !!z && getComputedStyle(z).pointerEvents === 'none'; }, sel);
const attendMode = (p) => p.evaluate(() => { const n = [...document.querySelectorAll('[data-mode]')].find((b) => b.getClientRects().length); const z = n && n.closest('.attend-hypothese'); return !!z && getComputedStyle(z).pointerEvents === 'none'; });
async function patienter(p, fn, message, ms = 10000) {
  const fin = Date.now() + ms;
  for (;;) { if (await fn()) return; if (Date.now() > fin) throw new Error(message); await p.waitForTimeout(150); }
}
Then("le mode de l'arbre attend ma prédiction", async function () { verifier(await attendMode(await this.p()), "le mode de l'arbre est déjà ouvert"); });
Then("le mode de l'arbre est ouvert", async function () {
  const p = await this.p();
  await patienter(p, async () => !(await attendMode(p)), "le mode de l'arbre reste fermé");
});
Then("l'arbre des chances attend mes prédictions", async function () { verifier(await attend(await this.p(), '.arbre-proba'), "l'arbre est déjà ouvert"); });
Then("l'arbre des chances est ouvert", async function () {
  const p = await this.p();
  await patienter(p, async () => !(await attend(p, '.arbre-proba')), "l'arbre reste fermé");
});
When("mes deux prédictions sur l'arbre sont faites", async function () {
  const p = await this.p();
  await p.locator('.hyp-compacte', { hasText: 'Défi 2' }).locator('.hyp-carte', { hasText: 'moins que 1 sur 4' }).first().click();
  await p.locator('.hyp-compacte', { hasText: 'Défi 3' }).locator('.hyp-carte', { hasText: 'avec remise' }).first().click();
  await patienter(p, async () => !(await attend(p, '.arbre-proba')), "l'arbre reste fermé après les deux prédictions");
});

// ---------- Combien de façons ? ----------
async function ecrireEtVerrouiller(p, question, valeur, raison) {
  const l = ligneQuestion(p, question);
  verifier(await l.count(), `pas de question « ${question} »`);
  await l.locator('.hyp-champ').fill(String(valeur));
  await l.locator('.hyp-champ').dispatchEvent('change');
  if (raison) await l.locator('.hyp-carte, .hyp-raison, button', { hasText: raison }).first().click();
  await l.locator('.hyp-verrou').click();
  await p.waitForTimeout(200);
}
When(/^j'écris « (-?\d+) » et je verrouille à la question « ([^»]+) »$/, async function (v, q) { await ecrireEtVerrouiller(await this.p(), q, v); });
When(/^j'écris « (-?\d+) » et je verrouille à la question « ([^»]+) » avec la raison « (.+) »$/, async function (v, q, r) { await ecrireEtVerrouiller(await this.p(), q, v, r); });
Then('la liste des rangements est vide', async function () { egal(await (await this.p()).locator('.liste-ordres .ordre:visible').count(), 0, 'rangements listés'); });
Then(/^la liste des rangements montre (\d+) façons$/, async function (n) {
  const p = await this.p();
  await patienter(p, async () => (await p.locator('.liste-ordres .ordre:visible').count()) === n, `la liste montre ${await p.locator('.liste-ordres .ordre:visible').count()} rangements, attendu ${n}`, 15000);
});
Then(/^les cases à remplir finissent par dire « (.+) », « (.+) » et « (.+) »$/, async function (a, b, c) {
  const p = await this.p();
  await attendreTexte(p, '.emplacements', c, 'les cases', 10000);
  const t = await texteVisible(p, '.emplacements');
  for (const m of [a, b, c]) contient(t, m, 'les cases');
});
const MACHINE = '.page-droite input[type=range][aria-label="nombre de cartes"]';
Then(/^la machine à factorielles dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await attendreTexte(p, '.page-droite .appli', t, 'la machine à factorielles', 8000);
});
Then(/^le curseur de la machine à factorielles est (bloqué|libre)$/, async function (etat) {
  const p = await this.p();
  await patienter(p, async () => (await p.locator(MACHINE).isDisabled()) === (etat === 'bloqué'), `le curseur de la machine n'est pas ${etat}`);
});
When(/^je règle la machine à factorielles sur (\d+) cartes$/, async function (n) {
  const p = await this.p();
  await p.locator(MACHINE).fill(String(n));
  await p.waitForTimeout(200);
});

// ---------- Est-ce un jeu juste ? ----------
Then(/^le bilan de la partie parfaite finit par dire « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.bilan', t, 'le bilan de la partie parfaite', 20000); });
const PRIX = '.page-droite input[type=range][aria-label="jetons reçus"]';
Then('le réglage du prix attend mes prédictions', async function () { verifier(await attend(await this.p(), PRIX), 'le réglage du prix est déjà ouvert'); });
Then('le réglage du prix est ouvert', async function () {
  const p = await this.p();
  await patienter(p, async () => !(await attend(p, PRIX)), 'le réglage du prix reste fermé');
});
When(/^je règle le prix du jeu sur (\d+) jetons$/, async function (n) {
  const p = await this.p();
  await p.locator(PRIX).fill(String(n));
  await p.waitForTimeout(200);
});
Then(/^le bilan simulé de la série « (.+) » est entre (-?\d+) et (-?\d+) jetons$/, async function (nom, a, b) {
  const p = await this.p();
  const t = net(await serie(p, nom).innerText());
  const m = /bilan : ([-−+]?[\d  ]+) jeton/.exec(t.replace(/[\u00a0\u202f]/g, ' '));
  verifier(m, `pas de bilan lisible dans « ${t} »`);
  const v = Number(m[1].replace('−', '-').replace(/\s/g, ''));
  verifier(v >= Number(a) && v <= Number(b), `le bilan simulé est ${v} jetons, attendu entre ${a} et ${b}`);
});

// ---------- Les pièges du hasard ----------
const SAC = '.recto-verso ~ .rangee';
Then('le tirage dans le sac attend mon pari', async function () { verifier(await attend(await this.p(), '.page-droite .recto-verso ~ .rangee button'), 'le tirage du sac est déjà ouvert'); });
Then('le tirage dans le sac est ouvert', async function () {
  const p = await this.p();
  await patienter(p, async () => !(await attend(p, '.page-droite .recto-verso ~ .rangee button')), 'le tirage du sac reste fermé');
});
Then(/^(\d+) faces rouges sont éclairées, dont (\d+) ont du rouge dessous$/, async function (a, b) {
  const p = await this.p();
  await patienter(p, async () => (await p.locator('.recto-verso .face.eclaire').count()) === a && (await p.locator('.recto-verso .face.gagne').count()) === b,
    `faces éclairées : ${await p.locator('.recto-verso .face.eclaire').count()}, dont rouge dessous : ${await p.locator('.recto-verso .face.gagne').count()} (attendu ${a} et ${b})`, 5000);
});
const messageSac = (p) => texteVisible(p, '.recto-verso ~ .consigne');
Then('le message du sac annonce la couleur du dessus', async function () {
  const t = await messageSac(await this.p());
  verifier(t.includes("On voit du rouge. Et de l'autre côté ?") || t.includes("On voit du blanc : ce tirage ne nous intéresse pas (on veut voir du rouge). Tire encore."), `message inattendu : « ${t} »`);
});
Then(/^le message du sac dit « (.+) »$/, async function (t) { contient(await messageSac(await this.p()), t, 'le message du sac'); });
const GL = '.page-droite .appli';
const messageGL = async (p) => net(await p.locator('button.grosse').first().locator('xpath=../following-sibling::div[contains(@class,"consigne")][1]').innerText());
Then(/^le message du gros lot dit « (.+) »$/, async function (t) { contient(await messageGL(await this.p()), t, 'le message du gros lot'); });
When(/^je choisis la carte cachée n° (\d+) du gros lot$/, async function (n) {
  const p = await this.p();
  await p.locator(`${GL} button.grosse[aria-label="carte ${n}"]`).click();
  await p.waitForTimeout(200);
});
const retournees = (p) => p.evaluate(() => [...document.querySelectorAll('.page-droite button.grosse')].filter((b) => b.getClientRects().length && !b.querySelector('.dos')).length);
Then(/^(?:les )?(\d+) cartes? du gros lot (?:est retournée|sont retournées)$/, async function (n) { egal(await retournees(await this.p()), n, 'cartes retournées'); });
Then(/^le message du gros lot annonce « Gagné » ou « Perdu », « (en changeant|en gardant) »$/, async function (comment) {
  const t = await messageGL(await this.p());
  verifier(t === `🎉 Gagné, ${comment} !` || t === `Perdu, ${comment}…`, `message inattendu : « ${t} »`);
});
Then(/^le score du gros lot dit « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.page-droite .bilan'), t, 'le score du gros lot'); });
Then(/^le score du gros lot compte (\d+) partie en changeant$/, async function (n) {
  const t = await texteVisible(await this.p(), '.page-droite .bilan');
  verifier(new RegExp(`en changeant, gagné [01] fois sur ${n}\\b`).test(t), `score inattendu : « ${t} »`);
});
Then('le calendrier des anniversaires a 365 jours', async function () { egal(await (await this.p()).locator('.calendrier .jour').count(), 365, 'jours du calendrier'); });
Then(/^le calendrier colorie (\d+) anniversaires et le message dit s'il y en a un en commun$/, async function (n) {
  const p = await this.p();
  const r = await p.evaluate(() => ({ n1: document.querySelectorAll('.calendrier .jour.n1').length, n2: document.querySelectorAll('.calendrier .jour.n2').length }));
  const t = await texteVisible(p, '.calendrier');
  const m = net(await p.locator('.calendrier').locator('xpath=preceding-sibling::div[contains(@class,"consigne")][1]').innerText());
  verifier(r.n1 + r.n2 > 0 && r.n1 + 2 * r.n2 <= n, `jours coloriés : ${r.n1} + ${r.n2} pour ${n} personnes`);
  if (r.n2 > 0) verifier(m.startsWith('✔ Anniversaire en commun :') && /personnes nées le/.test(m), `message inattendu avec un jour en commun : « ${m} »`);
  else { egal(m, "✘ Cette fois, personne n'a le même anniversaire.", 'le message'); egal(r.n1, n, 'jours avec un seul anniversaire'); }
  void t;
});
