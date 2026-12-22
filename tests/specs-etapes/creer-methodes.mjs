// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la planche « 🛠️ Les méthodes des écrivains » (specs/creer/methodes/*.feature).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, net, verifier, egal, contient } from './monde.mjs';
import { visible, attendre } from './creer-base.mjs';

const M = (f) => imp(`rayons/creer/methodes/${f}`);

// ---------------- Jardinier ou architecte ? ----------------
When(/^je réponds aux 7 questions du quiz des écrivains (toujours comme un jardinier|toujours comme un architecte|toujours avec la réponse du milieu)$/, async function (comment) {
  const Q = await M('quiz.js');
  egal(Q.QUESTIONS.length, 7, 'questions du quiz');
  const choisir = (q) => (/jardinier/.test(comment) ? Math.min(...q.reponses.map((r) => r.p)) : /architecte/.test(comment) ? Math.max(...q.reponses.map((r) => r.p)) : 0);
  this.v.reponses = Q.QUESTIONS.map(choisir);
});
Then(/^ma place sur le curseur est (\d+) sur 100$/, async function (n) { egal((await M('quiz.js')).position(this.v.reponses), +n, 'place sur le curseur'); });
Then(/^mon profil est « (.+) »$/, async function (t) { egal((await M('quiz.js')).profil(this.v.reponses).titre, t, 'profil'); });
Then('aucun des trois profils du quiz ne contient les mots « mauvais », « nul » ou « raté »', async function () {
  const Q = await M('quiz.js');
  egal(Q.PROFILS.length, 3, 'profils');
  for (const p of Q.PROFILS) verifier(!/mauvais|nul|raté/i.test(`${p.titre} ${p.texte}`), `le profil ${p.titre} juge`);
});
When(/^je pousse le curseur jardinier-architecte à (\d+) sur 100$/, async function (n) {
  const c = (await this.p()).locator('.appli .em-curseur').first();
  await c.fill(String(n)); await c.dispatchEvent('input'); await c.dispatchEvent('change');
});
When(/^je choisis (\d+) fois la première réponse du quiz des écrivains$/, async function (n) {
  const p = await this.p();
  for (let k = 0; k < +n; k++) { await p.locator('.appli .em-quiz .em-reponse').first().click(); await p.waitForTimeout(150); }
});

// ---------------- Partir de la fin ----------------
Given(/^un fil d'histoire qui finit par « ([^»]+) »(?:, où compte « (.+) »)?$/, async function (fin, element) {
  const C = await M('chaine.js');
  this.v.fil = C.nouveauFil(fin, element ? [element] : []);
});
When(/^j'ajoute avant « (.+) »$/, async function (t) { (await M('chaine.js')).ajouterAvant(this.v.fil, t); });
Then(/^lu dans l'ordre, le fil (commence|finit) par « (.+) »$/, async function (ou, t) {
  const o = (await M('chaine.js')).dansLOrdre(this.v.fil).map((e) => e.texte);
  egal(ou === 'commence' ? o[0] : o.at(-1), t, `le fil ${ou}`);
});
Then(/^il manque « (.+) » dans le fil$/, async function (t) { egal((await M('chaine.js')).manquants(this.v.fil), [t], 'éléments jamais montrés avant la fin'); });
Then('il ne manque plus rien dans le fil', async function () { egal((await M('chaine.js')).manquants(this.v.fil), [], 'éléments manquants'); });
Then(/^chaque fil d'exemple a au moins (\d+) étapes et rien ne lui manque$/, async function (n) {
  const C = await M('chaine.js');
  egal(C.EXEMPLES.length, 2, 'fils d\'exemple');
  for (const ex of C.EXEMPLES) { const f = C.depuisExemple(ex); verifier(f.etapes.length >= +n && !C.manquants(f).length, `l'exemple « ${ex.fin} » est incomplet`); }
});
Then(/^le fil de l'atelier a (\d+) étapes? avant la fin$/, async function (n) {
  const p = await this.p();
  egal(await p.locator('.appli .em-fil .em-etape:not(.fin)').count(), +n, 'étapes du fil');
  egal(await p.locator('.appli .em-fil .em-etape:not(.fin) textarea').first().inputValue(), 'Le dragon apprend à lire.', 'texte de l\'étape');
});

// ---------------- Partir du début ----------------
Then(/^l'histoire de l'atelier finit par avoir (\d+) scènes?, marquée par une face du dé des surprises$/, async function (n) {
  const p = await this.p();
  const D = await M('depart.js');
  await attendre(async () => (await p.locator('.appli .em-scene-carte').count()) === +n, 'la scène du dé n\'est pas arrivée');
  const badge = net(await p.locator('.appli .em-scene-carte .em-badge').last().innerText());
  const faces = D.SURPRISES.map((s) => net(`${s.emoji} ${s.titre}`));
  verifier(faces.includes(badge), `« ${badge} » n'est pas une face du dé (${faces.join(' | ')})`);
});
Then('la bulle donne une des astuces du livre contre la panne', async function () {
  const D = await M('depart.js');
  const b = net(await (await this.p()).locator('.bulle').innerText());
  verifier(D.ASTUCES.some((a) => b === `💡 ${net(a)}`), `la bulle dit « ${b} »`);
  this.v.astuce = b;
});
Then('la bulle donne une autre astuce', async function () {
  const D = await M('depart.js');
  const b = net(await (await this.p()).locator('.bulle').innerText());
  verifier(D.ASTUCES.some((a) => b === `💡 ${net(a)}`) && b !== this.v.astuce, `la bulle dit « ${b} » (avant : « ${this.v.astuce} »)`);
});

// ---------------- Le flocon ----------------
const CONSEILS = { 'moins de 15 mots': 0, 'pas de prénom': 1 };
When(/^j'écris la phrase du flocon « (.+) »$/, async function (t) {
  const F = await M('flocon.js');
  this.v.flocon ||= F.nouveauFlocon();
  this.v.flocon.phrase = t;
});
Then(/^le conseil « (.+) » est (respecté|à revoir)$/, async function (c, etat) {
  const F = await M('flocon.js');
  egal(F.conseilsPhrase(this.v.flocon.phrase)[CONSEILS[c]].ok, etat === 'respecté', `conseil « ${c} »`);
});
Given('un flocon tout neuf', async function () { this.v.flocon = (await M('flocon.js')).nouveauFlocon(); });
Then(/^le flocon a (\d+) étapes? finies? sur 5$/, async function (n) {
  const F = await M('flocon.js');
  egal(F.ETAPES.length, 5, 'étapes du flocon');
  egal(F.etapesFaites(this.v.flocon), +n, 'étapes finies');
});
When('je remplis les cinq phrases du paragraphe du flocon', function () { this.v.flocon.paragraphe = ['Au début…', 'Mais…', 'Alors…', 'Enfin…', 'Depuis…']; });
const PARTIES = { début: 'debut', milieu: 'milieu', fin: 'fin' };
When(/^j'ajoute la scène « (.+) » au début, « (.+) » au milieu et « (.+) » à la fin$/, async function (a, b, c) {
  const F = await M('flocon.js');
  F.ajouterScene(this.v.flocon, a, 'debut'); F.ajouterScene(this.v.flocon, b, 'milieu'); F.ajouterScene(this.v.flocon, c, 'fin');
});
When(/^je déplace la scène « (.+) » au (début|milieu)$/, async function (t, ou) {
  const F = await M('flocon.js');
  F.deplacerScene(this.v.flocon, this.v.flocon.scenes.find((s) => s.texte === t).id, PARTIES[ou]);
});
Then(/^les scènes sont rangées ainsi : (.+)$/, async function (liste) {
  const F = await M('flocon.js');
  egal(F.scenesTriees(this.v.flocon).map((s) => s.partie), liste.split(',').map((x) => PARTIES[net(x)]), 'parties des scènes');
});
Then(/^la BD tirée du flocon a (\d+) cases, et l'atelier de bande dessinée l'accepte$/, async function (n) {
  const F = await M('flocon.js'); const B = await M('bd-squelette.js');
  const sq = this.v.squelette = B.squeletteBD(this.v.flocon, F.scenesTriees);
  egal(sq.pages.flatMap((p) => p.cases).length, +n, 'cases');
  egal(B.problemes(sq), [], 'défauts du format');
});
Then(/^le récitatif de sa première case est « (.+) »$/, function (t) { egal(this.v.squelette.pages[0].elements[0].texte, t, 'récitatif'); });
Then(/^une BD tirée de (\d+) scènes tient sur (\d+) pages$/, async function (n, pages) {
  const B = await M('bd-squelette.js');
  const sq = B.squeletteDepuisScenes('Essai', Array.from({ length: +n }, (_, i) => `scène ${i + 1}`));
  egal(sq.pages.length, +pages, 'pages'); egal(B.problemes(sq), [], 'défauts du format');
});
Then(/^le flocon d'exemple a (\d+) étapes finies sur 5$/, async function (n) { const F = await M('flocon.js'); egal(F.etapesFaites(F.floconExemple()), +n, 'étapes de l\'exemple'); });
When(/^j'ajoute la carte de scène « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator('.appli input[aria-label="Nouvelle scène"]').fill(t);
  await p.locator('.appli .em-ligne button', { hasText: '+ Ajouter' }).first().click();
  await p.waitForTimeout(150);
  const textes = await p.locator('.appli .em-carte-scene textarea').evaluateAll((a) => a.map((x) => x.value));
  verifier(textes.includes(t), `la carte « ${t} » n'est pas posée (${textes.join(' | ')})`);
});

// ---------------- Les contraintes ----------------
Then(/^le texte « (.+) » contient (\d+) fois la lettre interdite « (.) »$/, async function (t, n, l) { egal((await M('lipogramme.js')).fautes(t, l).length, +n, 'lettres interdites'); });
Then(/^le défi sans « (.) » en (\d+) mots (est|n'est pas) réussi avec « (.+) »$/, async function (l, n, etat, t) { egal((await M('lipogramme.js')).reussi(t, l, +n), etat === 'est', 'défi réussi'); });
Then(/^avec la seule voyelle « (.) », le texte « (.+) » a (\d+) voyelle\(s\) de trop$/, async function (l, t, n) { egal((await M('lipogramme.js')).fautesVoyelleUnique(t, l).length, +n, 'voyelles de trop'); });
When(/^les quatre joueurs écrivent « (.+) », « (.+) », « (.+) » et « (.+) » en pliant chaque fois$/, async function (a, b, c, d) {
  const p = await this.p();
  let k = 0;
  for (const t of [a, b, c, d]) {
    k++;
    contient(await visible(p, '.page-droite .appli'), `Joueur ${k} · morceau ${k} sur 4`, 'le tour du joueur');
    await p.locator('.appli textarea:visible').fill(t);
    await p.locator('.appli button:visible', { hasText: 'Plier et passer' }).click();
    await p.waitForTimeout(150);
    if (k < 4) {
      // la feuille est pliée : ce que le joueur d'avant a écrit ne se voit plus
      const vu = await visible(p, '.page-droite .appli');
      contient(vu, 'Feuille pliée ! Passe la tablette au joueur suivant.', 'la feuille pliée');
      verifier(!vu.includes(t), `on voit encore « ${t} » après le pliage`);
      await p.locator('.appli button:visible', { hasText: `Je suis le joueur ${k + 1}, je suis prêt !` }).click();
      await p.waitForTimeout(150);
    }
  }
});
Then(/^la phrase dépliée est « (.+) »$/, async function (t) {
  const p = await this.p();
  contient(await visible(p, '.appli .em-revele'), `🎉 Votre cadavre exquis : ${t}`, 'la feuille dépliée');
});
Then(/^l'appli montre (\d+) dés à histoires, tous tirés$/, async function (n) {
  const p = await this.p();
  const L = await M('lipogramme.js');
  await p.waitForTimeout(900);
  const faces = (await p.locator('.appli .em-des .em-face').allInnerTexts()).map(net);
  egal(faces.length, +n, 'dés');
  egal(L.DES.length, +n, 'dés du livre');
  faces.forEach((f, k) => verifier(L.DES[k].map(net).includes(f), `le dé n° ${k + 1} montre « ${f} », qui n'est pas une de ses faces`));
});

// ---------------- Le carnet ----------------
Given('un carnet d\'écrivain vide', async function () { this.v.carnet = (await M('carnet.js')).carnetVide(); });
When(/^j'y range l'idée « (.+) »$/, async function (t) { (await M('carnet.js')).ajouter(this.v.carnet, 'idees', { texte: t }); });
Then(/^le carnet a (\d+) idées?$/, function (n) { egal(this.v.carnet.idees.length, +n, 'idées du carnet'); });
Then(/^ma recette d'écrivain est, dans l'ordre : (.+)$/, async function (liste) {
  // chaque ingrédient est entre « … » ; l'un d'eux contient lui-même des guillemets (« Et si… ? »)
  const attendus = net(liste).replace(/^« /, '').replace(/ »$/, '').split(' », « ').map(net);
  const vus = (await (await this.p()).locator('.appli .em-recette li span').allInnerTexts()).map(net);
  egal(vus, attendus, 'la recette');
});
