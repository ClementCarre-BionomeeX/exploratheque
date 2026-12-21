// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes communes aux specs des rayons Labyrinthes et Villes (specs/labyrinthes/**, specs/villes/**,
// specs/ateliers/labyrinthes-blocs.feature) : ouvrir un livre par le titre que l'enfant lit sur l'étagère,
// et regarder ce que la page de gauche cache tant que l'hypothèse n'est pas verrouillée.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient, net } from './monde.mjs';

const CATALOGUES = {
  labyrinthes: (await imp('rayons/labyrinthes/catalogue.js')).default,
  villes: (await imp('rayons/villes/catalogue.js')).default,
};
/** Le titre lu sur l'étagère (« Le fil d'Ariane ») → le chemin du livre (labyrinthes/backtracker) */
export function cheminLivre(rayon, titre) {
  for (const pl of CATALOGUES[rayon].planches) for (const l of pl.livres) if (l.titre === titre) return `${rayon}/${l.id}`;
  throw new Error(`pas de livre « ${titre} » au rayon ${rayon}`);
}
Given(/^le livre des (labyrinthes|villes) « (.+) » ouvert à la page « (.+) »$/, async function (rayon, titre, page) {
  await this.ouvrirLivre(cheminLivre(rayon, titre));
  await this.allerPage(page);
});
Given(/^le livre des (labyrinthes|villes) « ([^»]+) » ouvert$/, async function (rayon, titre) { await this.ouvrirLivre(cheminLivre(rayon, titre)); });
When(/^je tourne jusqu'à la page « (.+) » du livre$/, async function (page) { await this.allerPage(page); });

/** Un morceau du texte de gauche (bouton ou phrase) : est-il affiché ? */
async function morceauVisible(monde, quoi, texte) {
  const p = await monde.p();
  const sel = quoi === 'bouton' ? '.texte button' : '.texte [data-quand]';
  const tous = p.locator(sel, { hasText: texte });
  const n = await tous.count();
  verifier(n > 0, `la page de gauche n'a pas de ${quoi === 'bouton' ? 'bouton' : 'suite'} « ${texte} »`);
  for (let k = 0; k < n; k++) if (await tous.nth(k).isVisible()) return true;
  return false;
}
Then(/^le bouton « (.+) » du texte est encore caché$/, async function (t) { verifier(!(await morceauVisible(this, 'bouton', t)), `le bouton « ${t} » est déjà visible`); });
Then(/^le bouton « (.+) » du texte est maintenant visible$/, async function (t) {
  const p = await this.p();
  await p.locator('.texte button:visible', { hasText: t }).first().waitFor({ timeout: 30000 });
});
Then(/^la suite du texte « (.+) » est encore cachée$/, async function (t) { verifier(!(await morceauVisible(this, 'suite', t)), `la suite « ${t} » est déjà visible`); });
Then(/^la suite du texte « (.+) » est maintenant visible$/, async function (t) {
  const p = await this.p();
  await p.locator('.texte [data-quand]:visible', { hasText: t }).first().waitFor({ timeout: 30000 });
});
/** La bulle sous le texte, quand elle arrive après une animation */
Then(/^la bulle finit par dire « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForFunction((m) => (document.querySelector('.bulle')?.textContent || '').replace(/[\s  ]+/g, ' ').includes(m), net(t), { timeout: 60000 })
    .catch(async () => { contient(await p.textContent('.bulle'), t, 'la bulle'); });
});
Then(/^mon hypothèse est verrouillée sur « (.+) »$/, async function (t) {
  const p = await this.p();
  contient(await p.locator('.hypothese:visible .hyp-verrouillee').first().textContent(), t, 'l\'hypothèse verrouillée');
});
Then('aucune erreur ne s\'est produite dans la page', function () { egal(this.erreurs, [], 'les erreurs de la page'); });

// ---------------- Une page avec deux hypothèses : on les désigne par leur rang ----------------
const hyp = (p, n) => p.locator('.hypothese:visible').nth(+n - 1);
Then(/^l'hypothèse n° (\d+) me demande « (.+) »$/, async function (n, t) { contient(await hyp(await this.p(), n).locator('.hyp-question').textContent(), t, 'la question'); });
When(/^je choisis la carte « (.+) » de l'hypothèse n° (\d+)$/, async function (t, n) { await hyp(await this.p(), n).locator('.hyp-carte', { hasText: t }).first().click(); });
When(/^je verrouille l'hypothèse n° (\d+)$/, async function (n) { await hyp(await this.p(), n).locator('.hyp-verrou').click(); });
Then(/^la comparaison de l'hypothèse n° (\d+) dit « (.+) »$/, async function (n, t) {
  const c = hyp(await this.p(), n).locator('.hyp-comparaison');
  await c.waitFor({ timeout: 30000 });
  contient(await c.textContent(), t, 'la comparaison');
});

// ---------------- Le lecteur pas à pas des livres « Sortir du labyrinthe » (chemins/vue.js) ----------------
Then('le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints', async function () {
  const p = await this.p();
  const l = p.locator('.appli .ch-lecteur');
  verifier(await l.evaluate((e) => e.classList.contains('ch-bloque')), 'le lecteur n\'est pas bloqué');
  egal(await l.getAttribute('title'), '🔒 Le film attend ton hypothèse : verrouille-la d\'abord.', 'le message du lecteur');
  verifier(await l.locator('button', { hasText: 'Étape ▶' }).isDisabled(), 'le bouton « Étape ▶ » marche déjà');
  verifier(await l.locator('button', { hasText: 'Tout seul' }).isDisabled(), 'le bouton « ⏵ Tout seul » marche déjà');
});
Then('le lecteur pas à pas est débloqué : ses boutons marchent', async function () {
  const p = await this.p();
  const l = p.locator('.appli .ch-lecteur');
  await p.waitForFunction(() => !document.querySelector('.appli .ch-lecteur').classList.contains('ch-bloque'), null, { timeout: 30000 });
  verifier(await l.locator('button', { hasText: 'Tout seul' }).isEnabled(), 'le bouton « ⏵ Tout seul » est encore éteint');
});

Then("une nouvelle manche de mon hypothèse est ouverte : plus de comparaison, les cartes se laissent choisir", async function () {
  const p = await this.p();
  egal(await p.locator('.hypothese:visible .hyp-comparaison').count(), 0, 'les comparaisons encore montrées');
  verifier(await p.locator('.hypothese:visible .hyp-verrou').first().isVisible(), 'pas de bouton « 🔒 Je verrouille mon hypothèse »');
  const saisie = p.locator('.hypothese:visible .hyp-carte, .hypothese:visible .hyp-champ').first();
  verifier(await saisie.isEnabled(), 'la saisie de l\'hypothèse est encore bloquée');
});
