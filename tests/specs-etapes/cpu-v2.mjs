// Étapes du processeur labyrinthe v2 (livre « Le processeur labyrinthe v2 », rayons/robots/livres/processeur-v2.js).
// Moteur : logique/instructions2.js (26 instructions de deux octets), logique/emulateur2.js (l'ordinateur de
// référence v2 et ses 7 programmes d'essai). Navigateur : la bande « 210 + X », le dé, la pile d'assiettes,
// le labyrinthe qu'on casse, le tableau des instructions.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const I2 = await imp('rayons/robots/logique/instructions2.js');
const E2 = await imp('rayons/robots/logique/emulateur2.js');

// ---------------- le moteur ----------------
Then(/^le processeur v2 connaît (\d+) instructions, rangées en (\d+) familles : (.+)$/, function (n, f, noms) {
  egal(I2.INSTRUCTIONS2.length, +n, 'les instructions');
  egal(Object.values(I2.FAMILLES2).map(net), noms.split(/\s*;\s*/).map(net), 'les familles');
  egal(Object.keys(I2.FAMILLES2).length, +f, 'le nombre de familles');
});
Then(/^dans la famille « (.+) » du processeur v2, il y a : (.+)$/, function (fam, noms) {
  const cle = Object.keys(I2.FAMILLES2).find((k) => net(I2.FAMILLES2[k]) === net(fam));
  verifier(cle, `pas de famille « ${fam} »`);
  egal(I2.INSTRUCTIONS2.filter((i) => i.famille === cle).map((i) => i.nom), noms.split(/\s*;\s*/), `la famille ${fam}`);
});
Then(/^pour le processeur v2, les deux octets (\d+) et (\d+) se lisent « (.+) »$/, function (a, b, t) {
  egal(I2.nom2(+a, +b), t, `les octets ${a} ${b}`);
});
Given(/^le programme d'essai « (.+) » du processeur v2$/, function (titre) {
  const p = E2.PROGRAMMES2.find((x) => x.titre === titre);
  verifier(p, `pas de programme d'essai v2 « ${titre} » (${E2.PROGRAMMES2.map((x) => x.titre).join(' | ')})`);
  this.v.prog2 = { octets: p.octets, options: E2.optionsDe2(p) };
});
Given(/^ce programme écrit en instructions du processeur v2 :$/, function (table) {
  const lignes = table.hashes().map((l) => (l.argument === '' || l.argument === undefined ? [l.instruction] : [l.instruction, +l.argument]));
  this.v.prog2 = { octets: I2.assembler2(lignes), options: {}, n: lignes.length };
});
Then(/^ce programme tient en (\d+) instructions, donc (\d+) octets$/, function (n, o) {
  egal(this.v.prog2.n, +n, 'les instructions');
  // (la mémoire a 256 cases : on compte jusqu'au dernier octet du dernier couple écrit)
  egal(this.v.prog2.n * 2, +o, 'les octets');
  const oct = Array.from(this.v.prog2.octets);
  verifier(oct.slice(+o).every((x) => x === 0), 'il y a des octets après la fin annoncée du programme');
});
When("l'ordinateur de référence v2 le fait tourner jusqu'au bout", function () {
  this.v.res2 = E2.executer2(this.v.prog2.octets, 3000, this.v.prog2.options);
});
Then(/^le processeur v2 a affiché ([\d, ]+), puis s'est arrêté après (\d+) instructions et (\d+) tics$/, function (t, n, tics) {
  const o = this.v.res2;
  egal(o.affiches, t.split(/,\s*/).map(Number), "l'écran");
  verifier(o.phase < 0, 'le processeur ne s\'est pas arrêté');
  egal([o.instructions, o.tics], [+n, +tics], 'instructions et tics');
});
Then(/^le processeur v2 s'est arrêté sans rien afficher, après (\d+) instructions et (\d+) tics$/, function (n, tics) {
  const o = this.v.res2;
  egal(o.affiches, [], "l'écran");
  verifier(o.phase < 0, 'le processeur ne s\'est pas arrêté');
  egal([o.instructions, o.tics], [+n, +tics], 'instructions et tics');
});
Then(/^le labyrinthe du processeur v2 a (\d+) murs cassés$/, function (n) { egal(this.v.res2.lab.casses, +n, 'les murs cassés'); });
Then(/^la case (\d+) de la mémoire du processeur v2 contient (\d+)$/, function (k, v) { egal(this.v.res2.mem[+k], +v, `la case ${k}`); });
Then(/^les (\d+) cases du labyrinthe du processeur v2 portent toutes la marque (\d+)$/, function (n, m) {
  const marques = Array.from(this.v.res2.lab.marques);
  egal(marques.length, +n, 'les cases');
  verifier(marques.every((x) => x === +m), `les marques : ${marques.join(',')}`);
});

// ---------------- le navigateur ----------------
Then(/^le tableau des instructions du processeur v2 a (\d+) lignes, de « (.+) » à « (.+) »$/, async function (n, a, b) {
  const noms = await (await this.p()).$$eval('.appli .instr2-table tr td:nth-child(2) b', (l) => l.map((x) => x.textContent));
  egal(noms.length, +n, 'les lignes du tableau');
  egal([noms[0], noms[noms.length - 1]], [a, b], 'la première et la dernière instruction');
});
Then(/^la ligne du code (\d+) du tableau des instructions dit « (.+) » : « (.+) »$/, async function (code, nom, phrase) {
  const l = await (await this.p()).$$eval('.appli .instr2-table tr', (trs, c) => { const tr = trs.find((t) => t.cells[0] && t.cells[0].tagName === 'TD' && t.cells[0].textContent.trim() === c); return tr ? [...tr.cells].map((x) => x.innerText) : null; }, String(code));
  verifier(l, `pas de ligne pour le code ${code}`);
  contient(l[1], nom, `l'instruction du code ${code}`);
  contient(l[2], phrase, `ce que fait le code ${code}`);
});
Then(/^la ligne des cases « (\d+, \d+) » du programme de deux octets se lit « (.+) » et elle est (allumée en vert|sans couleur)$/, async function (cases, nom, q) {
  const l = await (await this.p()).$$eval('.appli tr[data-adresse]', (trs, c) => { const tr = trs.find((t) => t.cells[0].textContent.trim() === c); return tr ? { nom: tr.cells[3].innerText, bon: tr.classList.contains('bon') } : null; }, cases);
  verifier(l, `pas de ligne « ${cases} »`);
  egal(net(l.nom), net(nom), `l'instruction des cases ${cases}`);
  egal(l.bon, q === 'allumée en vert', `la ligne ${cases} allumée`);
});
When(/^je touche le bouton « (\d) » de X, sur la bande des cases 210 à 214$/, async function (k) {
  const p = await this.p();
  await p.locator(`.appli .boutons-x [data-x="${k}"]`).click();
  await p.waitForTimeout(100);
});
Then(/^la case visée sur la bande est la case (\d+), qui contient (\d+)$/, async function (c, v) {
  const t = await (await this.p()).locator('.appli .bande-x .case-x.visee').allInnerTexts();
  egal(t.length, 1, 'les cases visées');
  egal(net(t[0].replace(/\s+/g, ' ')), `case ${c} ${v}`, 'la case visée');
});
Then(/^le dé a noté (\d+) tirages, tous entre 0 et (\d+)$/, async function (n, max) {
  const t = await (await this.p()).locator('.appli .affiches-cpu').first().innerText();
  const m = /Tirages au tic : (.+)$/.exec(net(t));
  verifier(m, `pas de liste de tirages : « ${t} »`);
  const l = m[1].split(/,\s*/).map(Number);
  egal(l.length, +n, `les tirages (${m[1]})`);
  verifier(l.every((x) => Number.isInteger(x) && x >= 0 && x <= +max), `des tirages hors de 0..${max} : ${m[1]}`);
});
Then(/^le dé n'a encore noté aucun tirage$/, async function () {
  contient(await (await this.p()).locator('.appli .affiches-cpu').first().innerText(), 'Tirages au tic : (aucun encore)', 'le dé');
});
Then(/^la pile d'assiettes montre, de bas en haut : (.+)$/, async function (t) {
  egal((await (await this.p()).locator('.appli .pile-assiettes .assiette').allInnerTexts()).map(net), t.split(/\s*;\s*/).map(net), 'les assiettes');
});
Then(/^la pile d'assiettes est vide$/, async function () {
  const p = await this.p();
  egal(await p.locator('.appli .pile-assiettes .assiette').count(), 0, 'les assiettes');
  contient(await p.locator('.appli .pile-assiettes').innerText(), '(la pile est vide)', 'la pile');
});
Then(/^le labyrinthe dessiné du processeur v2 a (\d+) murs cassés$/, async function (n) {
  const k = await (await this.p()).evaluate(() => { const a = window.livre.app; const v = a.cpu || a.vue; const lab = v ? v.ordi.lab : a.plan.sim.peripherique('b'); return lab.casses; });
  egal(k, +n, 'les murs cassés');
});
Then(/^le processeur v2 de la page finit par s'arrêter, et l'écran a affiché ([\d, ]+)$/, async function (t) {
  const p = await this.p();
  await p.waitForFunction(() => { const v = window.livre.app.cpu || window.livre.app.vue; return v && v.etat && v.etat.arret; }, null, { timeout: 90000 });
  contient(net(await p.locator('.appli .affiches-cpu').first().innerText()), t, "l'écran du processeur v2");
});
Then(/^le processeur v2 de la page finit par s'arrêter, sans rien afficher$/, async function () {
  const p = await this.p();
  await p.waitForFunction(() => { const v = window.livre.app.cpu || window.livre.app.vue; return v && v.etat && v.etat.arret; }, null, { timeout: 90000 });
  egal(await p.evaluate(() => (window.livre.app.cpu || window.livre.app.vue).ordi.affiches.length), 0, 'les nombres affichés');
});
Then(/^la mesure de vitesse annonce un nombre d'instructions par seconde, plus petit qu'un milliard$/, async function () {
  const p = await this.p();
  await p.waitForFunction(() => window.livre.app.corps.dataset.mesure, null, { timeout: 30000 });
  const n = +(await p.evaluate(() => window.livre.app.corps.dataset.mesure));
  verifier(n > 0 && n < 1e9, `mesure : ${n}`);
  const fmt = String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  contient(net(await p.locator('.appli .phrase-cpu').first().innerText()), `environ ${fmt} instructions par seconde`, 'la mesure');
});
