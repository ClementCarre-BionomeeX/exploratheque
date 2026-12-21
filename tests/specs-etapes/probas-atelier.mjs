// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes de la spec de l'atelier à blocs des dés (specs/probabilites/09-atelier-blocs.feature).
// Les étapes « la ligne de la règle dit », « la lecture dit », « le résumé dit », « la chance de N est », « la règle de dés est chargée : »
// sont celles de tests/specs-etapes/ateliers.mjs (specs/ateliers/des.feature).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, net } from './monde.mjs';
import { texteVisible, attendreTexte, contient } from './probas-outils.mjs';

const M = await imp('rayons/probabilites/moteur/programme-des.js');
const { prends, calc, siAlors, test, preparer, ligne, lire, duel } = M;
const prog = (des, etapes, relances = []) => ({ des: des.map(([n, faces]) => ({ n, faces })), relances, etapes });
/** Des règles nommées par ce qu'elles font (les mêmes lignes que les blocs de l'atelier) */
const REGLES = {
  'un D12 avec deux D6': prog([[2, 6]], [prends('numero', 1), siAlors(test('numero', 2, '≥', 4), [calc('ajouter', 'nombre', 6)])]),
  'un D6 sans résultat': prog([[1, 6]], []),
  '3D6 en relançant les 1': prog([[3, 6]], [prends('somme')], [{ t: 'chaque', op: '=', v: 1, fois: 1 }]),
  '3D6': prog([[3, 6]], [prends('somme')]),
};
const regle = (nom) => { verifier(REGLES[nom], `pas de règle « ${nom} »`); return REGLES[nom]; };

// ---------- le moteur (sans navigateur) ----------
Given(/^la règle de dés « (.+) » donnée au moteur des règles$/, function (nom) { this.v.regle = regle(nom); });
Then(/^le moteur l'écrit « (.+) »$/, function (t) { egal(net(ligne(this.v.regle)), net(t), 'la ligne'); });
Then(/^le moteur la lit « (.+) »$/, function (t) { contient(lire(this.v.regle).join(' '), t, 'la lecture'); });
Then(/^le moteur compte (\d+) cas, de (\d+) à (\d+), chaque résultat ayant (\d+) cas$/, function (total, min, max, k) {
  const r = preparer(this.v.regle).calculer();
  egal([Number(r.total), r.valeurs[0], r.valeurs[r.valeurs.length - 1]], [total, min, max], 'le total et les bornes');
  egal(r.valeurs.length, max - min + 1, 'le nombre de résultats');
  verifier(r.valeurs.every((v) => Number(r.compte(v)) === k), `les cas par résultat : ${r.valeurs.map((v) => r.compte(v)).join(', ')}`);
});
Then(/^le moteur refuse de calculer : « (.+) »$/, function (t) {
  let message = null;
  try { preparer(this.v.regle).calculer(); } catch (e) { message = e.message; }
  egal(net(message), net(t), "le message d'erreur");
});
Then(/^en duel contre 3D6, elle gagne environ ([\d,]+) % du temps$/, function (pc) {
  const d = duel(preparer(this.v.regle).calculer(), preparer(REGLES['3D6']).calculer());
  const part = 100 * Number(d.a.n) / Number(d.a.d);
  verifier(Math.abs(part - Number(String(pc).replace(',', '.'))) < 0.05, `elle gagne ${part.toFixed(2)} % du temps`);
  const tout = [d.a, d.egal, d.b].reduce((s, f) => s + Number(f.n) / Number(f.d), 0);
  verifier(Math.abs(tout - 1) < 1e-9, `gagne + égalité + perd = ${tout}`);
});

// ---------- l'atelier ----------
When(/^la règle de dés « (.+) » est chargée en blocs dans l'atelier$/, async function (nom) {
  const p = await this.p();
  await p.evaluate((x) => window.livre.app.charger(x), regle(nom));
  await p.waitForTimeout(500);
  egal(net(await p.textContent('.atelier-ligne')), net(ligne(regle(nom))), 'la ligne de la règle chargée');
});
Then(/^le tableau des cas de l'atelier montre (\d+) petites grilles de (\d+) cases$/, async function (n, k) {
  const tailles = await (await this.p()).evaluate(() => [...document.querySelectorAll('.atelier-cas .cas-grille')].map((g) => g.querySelectorAll('td').length));
  egal(tailles, Array(n).fill(k), 'les petites grilles');
});
Then(/^la comparaison des deux règles dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.atelier-comparaison', t, 'la comparaison des deux règles'); });
Then('la comparaison des deux règles est refermée', async function () {
  verifier(!(await (await this.p()).locator('.atelier-comparaison').isVisible()), 'la comparaison est encore ouverte');
});
const VOILES = ['.atelier .carte-appli:has(.atelier-resume)', '.atelier .carte-appli:has(.atelier-cas)', '.atelier .simulation'];
const voiles = (p) => p.evaluate((s) => s.map((x) => { const n = document.querySelector(x); return !!(n && n.closest('.proba-voile-res')); }), VOILES);
Then("les chances exactes, le tableau des cas et la simulation de l'atelier sont voilés", async function () { egal(await voiles(await this.p()), [true, true, true], 'les voiles'); });
Then("les chances exactes, le tableau des cas et la simulation de l'atelier ne sont plus voilés", async function () { egal(await voiles(await this.p()), [false, false, false], 'les voiles'); });
Then('mon hypothèse attend une nouvelle prédiction', async function () {
  const p = await this.p();
  await p.locator('.hypothese:visible .hyp-verrou').first().waitFor({ timeout: 10000 });
  egal(await p.locator('.hypothese:visible .hyp-comparaison').count(), 0, 'comparaisons encore affichées');
});
When(/^je déplie « (.+) » dans la page de gauche$/, async function (t) {
  await (await this.p()).locator('.page-gauche .texte details > summary', { hasText: t }).first().click();
});
Then(/^le bandeau de l'atelier dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.atelier-bandeau', t, "le bandeau de l'atelier"); });
