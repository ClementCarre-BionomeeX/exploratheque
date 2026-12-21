// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs des livres de dés (specs/probabilites/*.feature) : la grille de tous les cas (moteur/grille.js),
// le graphique des lancers (moteur/simulation.js), les voiles de l'hypothèse (moteur/hypothese-des.js).
import { When, Then } from '@cucumber/cucumber';
import { verifier, egal, net } from './monde.mjs';
import { texteVisible, attendreTexte, attendreQue, contient } from './probas-outils.mjs';

/** Attendre la fin d'une série de lancers (le graphique n'est plus « occupé ») */
export async function finLancers(p) {
  await attendreQue(p, () => !document.querySelector('.simulation.occupe'), null, 'les lancers ne finissent pas');
}

// ---------- la grille de deux dés ----------
When(/^je touche, dans la grille des deux dés, la case de la ligne (\d+) et de la colonne (\d+)$/, async function (a, b) {
  const p = await this.p();
  const td = p.locator('.grille-table:visible').first().locator('tr').nth(+a).locator('td').nth(+b - 1);
  await td.click();
  await p.waitForTimeout(150);
});
Then(/^(\d+) cases? de la grille des deux dés (?:est|sont) entourées?$/, async function (n) {
  const p = await this.p();
  await attendreQue(p, (k) => document.querySelectorAll('.grille-table td.surligne').length === k, +n,
    `cases entourées : ${await p.locator('.grille-table td.surligne').count()}, attendu ${n}`, 5000);
});
Then(/^la grille des deux dés a (\d+) cases$/, async function (n) { egal(await (await this.p()).locator('.grille-table:visible td').count(), +n, 'les cases de la grille'); });
When(/^je règle le « (.+) » sur « (D\d+) »$/, async function (etiquette, de) {
  const p = await this.p();
  const rangee = p.locator('.choix-des:visible', { hasText: etiquette }).first();
  verifier(await rangee.count(), `pas de réglage « ${etiquette} »`);
  await rangee.locator('button.choix-de', { hasText: new RegExp(`^${de}$`) }).click();
  await p.waitForTimeout(200);
});

// ---------- le graphique des lancers ----------
Then('les contours pointillés du graphique des lancers sont voilés', async function () {
  verifier(await (await this.p()).locator('.simulation.proba-voile-exact').count(), 'le graphique des lancers n\'est pas voilé');
});
Then('les contours pointillés du graphique des lancers ne sont plus voilés', async function () {
  egal(await (await this.p()).locator('.simulation.proba-voile-exact').count(), 0, 'graphiques encore voilés');
});
Then(/^le compteur des lancers indique « (.+) »$/, async function (t) {
  const p = await this.p();
  await finLancers(p);
  await attendreTexte(p, '.sim-compteur', t, 'le compteur des lancers');
  egal(net(await p.locator('.sim-compteur').first().innerText()), net(t), 'le compteur des lancers');
});
Then(/^l'écart du graphique des lancers indique « (.+) »$/, async function (t) {
  egal(net(await (await this.p()).locator('.sim-ecart').first().innerText()), net(t), "l'écart");
});
Then(/^le graphique des lancers montre (\d+) courses?$/, async function (n) { egal(await (await this.p()).locator('.sim-course').count(), +n, 'les courses'); });
Then('une seule colonne du graphique des lancers a une barre pleine', async function () {
  const n = await (await this.p()).evaluate(() => [...window.livre.app.sim.courses()[0].comptes.values()].filter((x) => x > 0).length);
  egal(n, 1, 'les colonnes qui ont une barre');
  const hautes = await (await this.p()).evaluate(() => [...document.querySelectorAll('.sim-course .sim-obs')].filter((b) => b.getBoundingClientRect().height > 1).length);
  egal(hautes, 1, 'les barres pleines dessinées');
});
When(/^je touche la colonne (.+) du graphique des lancers$/, async function (v) {
  const p = await this.p();
  await p.locator(`.sim-col[data-v="${v}"]`).first().click();
  await p.waitForTimeout(150);
});
Then(/^la phrase sous le graphique des lancers dit « (.+) »$/, async function (t) {
  contient(await texteVisible(await this.p(), '.simulation .lecture-phrase'), t, 'la phrase de lecture');
});
When(/^je lance (\d[\d  ]*) fois avec le bouton « 🎲 » du graphique$/, async function (n) {
  const p = await this.p();
  await p.locator(`.sim-lancer[data-n="${n.replace(/\D/g, '')}"]:visible`).first().click();
  await finLancers(p);
});
Then(/^chaque barre pleine du graphique des lancers est à moins de (\d+) points? de pourcentage de son contour pointillé$/, async function (pts) {
  const p = await this.p();
  await finLancers(p);
  const pire = await p.evaluate(() => {
    const s = window.livre.app.sim, src = s.source;
    let pire = 0;
    for (const c of s.courses()) for (const v of src.valeurs) pire = Math.max(pire, Math.abs((c.comptes.get(v) || 0) / c.lancers - (src.proba(v) || 0)));
    return pire * 100;
  });
  verifier(pire < +pts, `la barre la plus éloignée est à ${pire.toFixed(2)} points de son contour`);
});

// ---------- « 🔬 Mon hypothèse » ----------
Then(/^la règle rappelée sous ma comparaison dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator('.hypothese .hyp-regle').first().waitFor({ timeout: 30000 });
  contient(await p.locator('.hypothese .hyp-regle').first().innerText(), t, 'la règle rappelée');
});
Then(/^mon hypothèse reste verrouillée sur « (.+) », sans rien de modifiable$/, async function (t) {
  const p = await this.p();
  contient(await texteVisible(p, '.hypothese .hyp-verrouillee'), `Hypothèse verrouillée : ${t}`, "l'hypothèse verrouillée");
  egal(await p.locator('.hypothese:visible .hyp-verrou').count(), 0, 'boutons « Je verrouille » restants');
  const libres = await p.evaluate(() => [...document.querySelectorAll('.hypothese .hyp-champ, .hypothese .hyp-curseur, .hypothese .hyp-pm, .hypothese .hyp-carte:not(.choisie)')].filter((n) => n.offsetParent && !n.disabled).length);
  egal(libres, 0, 'commandes encore utilisables');
});

Then('la comparaison de mon hypothèse me trouve proche du résultat', async function () {
  const p = await this.p();
  const c = p.locator('.hypothese .hyp-comparaison').first();
  await c.waitFor({ timeout: 30000 });
  verifier(await c.evaluate((n) => n.classList.contains('proche')), `la comparaison ne me trouve pas proche : « ${net(await c.innerText())} »`);
});

// ---------- l'escalier des chances (livre « Faire au moins… ») ----------
When(/^je touche la marche « (\d+) » de l'escalier des chances$/, async function (v) {
  const p = await this.p();
  await p.locator(`.escalier .marche[data-v="${v}"]`).click();
  await p.waitForTimeout(150);
});
Then(/^le résultat de l'escalier dit « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.proba-resultat'), t, "le résultat de l'escalier"); });
Then(/^la phrase sous l'escalier dit « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.escalier ~ .lecture-phrase'), t, "la phrase sous l'escalier"); });
When(/^je glisse le curseur « Au moins » de l'escalier sur (\d+)$/, async function (v) {
  const p = await this.p();
  await p.locator('.curseur-seuil input[type=range]').fill(String(v));
  await p.waitForTimeout(150);
});
Then("l'escalier des chances est voilé", async function () {
  verifier(await (await this.p()).evaluate(() => !!document.querySelector('.escalier').closest('.proba-voile')), "l'escalier n'est pas voilé");
});
Then("l'escalier des chances n'est plus voilé", async function () {
  verifier(await (await this.p()).evaluate(() => !document.querySelector('.escalier').closest('.proba-voile')), "l'escalier est encore voilé");
});
Then(/^les colonnes ([\d, ]+) du graphique des lancers sont en vert$/, async function (liste) {
  const voulu = liste.split(',').map((x) => x.trim());
  const p = await this.p();
  await finLancers(p);
  const vertes = await p.evaluate(() => [...document.querySelectorAll('.sim-course:first-child .sim-col.surligne, .sim-course:first-child .sim-col.vert')].map((c) => c.dataset.v));
  egal(vertes, voulu, 'les colonnes en vert');
});
Then(/^le bilan sous le graphique des lancers dit « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.sim-bilan'), t, 'le bilan'); });
Then(/^la part des lancers qui font au moins (\d+) est entre (\d+) % et (\d+) %$/, async function (s, a, b) {
  const part = await (await this.p()).evaluate((seuil) => {
    const c = window.livre.app.sim.courses()[0];
    let n = 0; for (const [v, k] of c.comptes) if (v >= seuil) n += k;
    return 100 * n / c.lancers;
  }, +s);
  verifier(part > +a && part < +b, `la part observée est ${part.toFixed(1)} %`);
});

// ---------- le meilleur de deux dés ----------
Then(/^le tableau « les trois côte à côte » dit « (.+) »$/, async function (t) {
  contient(await texteVisible(await this.p(), '.proba-app .carte-appli:has(.titre-appli)'), t, 'le tableau des trois côte à côte');
});
When(/^je choisis « (.+) » pour « (.+) »$/, async function (choix, etiquette) {
  const p = await this.p();
  const rangee = p.locator('.choix-boutons:visible', { hasText: etiquette }).first();
  verifier(await rangee.count(), `pas de réglage « ${etiquette} »`);
  await rangee.locator('button', { hasText: choix }).first().click();
  await p.waitForTimeout(200);
});

// ---------- attendre le 6 ----------
When('je touche « 🎲 Lancer le dé » jusqu\'à ce que la partie finisse', async function () {
  const p = await this.p();
  let n = 0;
  for (; n < 400; n++) {
    await p.locator('button:visible', { hasText: 'Lancer le dé' }).click();
    if ((await texteVisible(p, '.page-droite .appli')).includes('🎉')) break;
  }
  this.v.lancers = n + 1;
  await p.waitForTimeout(200);
});
Then("la partie montre autant de dés que de lancers, et seul le dernier est un 6", async function () {
  const p = await this.p();
  const des = await p.evaluate(() => [...document.querySelectorAll('.partie-lancers .de-dessin b')].map((b) => b.textContent));
  egal(des.length, this.v.lancers, 'le nombre de dés dessinés');
  egal(des.filter((x) => x === '6').length, 1, 'le nombre de 6');
  egal(des[des.length - 1], '6', 'le dernier dé');
  contient(await texteVisible(p, '.page-droite .appli'), `Un 6 en ${this.v.lancers} lancer`, "l'appli");
  contient(await texteVisible(p, '.bulle'), `Partie finie en ${this.v.lancers} lancer`, 'la bulle');
});
Then(/^la moyenne de nos parties est entre ([\d,]+) et ([\d,]+)$/, async function (a, b) {
  const p = await this.p();
  await finLancers(p);
  const m = await p.evaluate(() => { const c = window.livre.app.sim.courses()[0]; return c.somme / c.lancers; });
  const f = (x) => Number(x.replace(',', '.'));
  verifier(m > f(a) && m < f(b), `la moyenne observée est ${m.toFixed(3)}`);
  const ecrit = (await texteVisible(p, '.sim-moyenne')).match(/Moyenne de nos parties : ([\d,]+)/);
  verifier(ecrit && Math.abs(f(ecrit[1]) - m) < 0.006, `la moyenne écrite (${ecrit && ecrit[1]}) n'est pas la moyenne des parties (${m.toFixed(3)})`);
});

// ---------- le comparateur (livre des classiques) ----------
When(/^je touche la colonne (\d+) du comparateur$/, async function (v) {
  const p = await this.p();
  await p.locator(`.comparateur .cmp-col[title="${v}"]`).first().click();
  await p.waitForTimeout(150);
});
Then(/^la phrase sous le comparateur dit « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.comparateur ~ .lecture-phrase'), t, 'la phrase sous le comparateur'); });
When(/^je choisis le duel « (.+) » du livre des classiques$/, async function (t) {
  const p = await this.p();
  await p.locator('.duels button', { hasText: t }).click();
  await p.waitForTimeout(200);
});
When(/^je simule la recette « (.+) » avec son bouton « 🎲 Simuler »$/, async function (nom) {
  const p = await this.p();
  const ligne = p.locator('.recette-ligne').filter({ has: p.locator('.recette-texte b', { hasText: new RegExp(`^${nom}$`) }) });
  await ligne.locator('button[data-simuler]').click();
  await p.waitForTimeout(200);
});
When(/^je touche le lien « 🧩 Atelier » de la recette « (.+) »$/, async function (nom) {
  const p = await this.p();
  const ligne = p.locator('.recette-ligne').filter({ has: p.locator('.recette-texte b', { hasText: new RegExp(`^${nom}$`) }) });
  await Promise.all([p.waitForURL(/atelier-blocs/, { timeout: 30000 }), ligne.locator('a.ouvrir-atelier').click()]);
});
Then(/^l'atelier à blocs des dés s'ouvre avec la règle « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForFunction(() => window.livre && window.livre.app && document.querySelector('.atelier-ligne'), null, { timeout: 60000 });
  await attendreTexte(p, '.atelier-ligne', t, "la ligne de la règle de l'atelier");
});
Then('le comparateur du livre des classiques est voilé', async function () {
  verifier(await (await this.p()).evaluate(() => !!document.querySelector('.comparateur').closest('.proba-voile')), "le comparateur n'est pas voilé");
});
Then("le comparateur du livre des classiques n'est plus voilé", async function () {
  verifier(await (await this.p()).evaluate(() => !document.querySelector('.comparateur').closest('.proba-voile')), 'le comparateur est encore voilé');
});
Then(/^le tableau des chances du comparateur donne, pour « (.+) » :$/, async function (titre, table) {
  const p = await this.p();
  const lu = await p.evaluate(() => {
    const t = document.querySelector('.tableau-chances');
    const lire = (c) => { const f = c.querySelector('.fraction'); const reste = c.cloneNode(true); for (const x of reste.querySelectorAll('.fraction')) x.remove(); return ((f ? `${f.children[0].textContent}/${f.children[1].textContent}` : '') + reste.textContent).replace(/[\s\u00a0\u202f]+/g, ' ').trim(); };
    return [...t.rows].map((r) => [...r.cells].map(lire));
  });
  egal(lu[0][1], titre, 'le titre de la colonne');
  egal(lu.slice(1).map((r) => [r[0], r[1]]), table.raw().map((r) => r.map(net)), 'le tableau des chances');
});

// ---------- les dés qui tournent en rond ----------
Then(/^la grille des duels montre (\d+) ✔ et (\d+) ✘$/, async function (g, pd) {
  const lu = await (await this.p()).evaluate(() => { const t = [...document.querySelectorAll('.grille-table td')].map((c) => c.textContent); return [t.filter((x) => x === '✔').length, t.filter((x) => x === '✘').length]; });
  egal(lu, [g, pd], 'les ✔ et les ✘');
});
When(/^je prends le dé « (.+) » parmi les dés spéciaux$/, async function (nom) {
  const p = await this.p();
  await p.locator('.des-speciaux button.de-special', { hasText: nom }).click();
  await p.waitForTimeout(200);
});
Then(/^le dessin « Qui bat qui \? » montre (\d+) flèches « (.+) »$/, async function (n, t) {
  const textes = await (await this.p()).evaluate(() => [...document.querySelectorAll('svg.cercle-des text')].map((x) => x.textContent.trim()));
  egal(textes.filter((x) => x === t).length, n, `les flèches « ${t} » (${textes.join(' | ')})`);
  egal(await (await this.p()).locator('svg.cercle-des line').count(), n, 'les flèches dessinées');
});
