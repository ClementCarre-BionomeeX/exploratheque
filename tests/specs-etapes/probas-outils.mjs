// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes communes aux specs des rayons Probabilités (dés), Cartes et Atomes
// (specs/probabilites/**, specs/cartes/**, specs/atomes/**) : ouvrir un livre par son titre, changer de page,
// lire la page de gauche, l'appli de droite, et l'état de « 🔬 Mon hypothèse ».
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal, contient as contientStrict, net } from './monde.mjs';

/** Comme « contient » du monde, mais sans se soucier d'une espace glissée avant une virgule ou un point (mise en page) */
export function contient(texte, morceau, quoi) { const f = (x) => net(x).replace(/ ([,.])/g, '$1'); return contientStrict(f(texte), f(morceau), quoi); }

const RAYONS = { 'de dés': 'probabilites', 'de cartes': 'cartes', 'des atomes': 'atomes' };
const catalogues = {};
for (const r of Object.values(RAYONS)) catalogues[r] = (await imp(`rayons/${r}/catalogue.js`)).default;

/** Le chemin « rayon/id » d'un livre, d'après le titre affiché sur l'étagère */
export function cheminLivre(rayon, titre) {
  for (const pl of catalogues[rayon].planches) for (const l of pl.livres) if (net(l.titre) === net(titre)) return `${rayon}/${l.id}`;
  throw new Error(`pas de livre « ${titre} » dans le rayon ${rayon}`);
}

/**
 * Le texte VISIBLE d'un morceau de la page (ce qui est caché par .cache ou replié ne compte pas).
 * Les fractions dessinées en hauteur (1 au-dessus de 6) sont lues « 1/6 ».
 */
const LIRE = (s) => {
  const remis = [];
  for (const f of document.querySelectorAll('.fraction')) {
    const [n, d] = f.children;
    if (!n || !d) continue;
    const t = document.createTextNode(`${n.textContent}/${d.textContent}`);
    f.replaceWith(t); remis.push([t, f]);
  }
  const texte = [...document.querySelectorAll(s.replace(/:visible/g, ''))].filter((n) => n.getClientRects().length).map((n) => n.innerText).join(' ');
  for (const [t, f] of remis) t.replaceWith(f);
  return texte.replace(/[\s\u00a0\u202f]+/g, ' ').replace(/ ([,.])/g, '$1').trim();
};
export const texteVisible = async (p, selecteur) => net(await p.evaluate(LIRE, selecteur));
/** Attendre qu'une condition lue dans la page devienne vraie (sinon : message) */
export async function attendreQue(p, fn, arg, message, ms = 30000) {
  try { await p.waitForFunction(fn, arg, { timeout: ms }); } catch (e) { throw new Error(`${message} (attendu ${ms / 1000} s)`); }
}
/** Attendre qu'un texte visible apparaisse dans un morceau de la page */
export async function attendreTexte(p, selecteur, morceau, quoi, ms = 20000) {
  const voulu = net(morceau);
  const fin = Date.now() + ms;
  let texte = '';
  for (;;) {
    texte = await texteVisible(p, selecteur);
    if (texte.includes(voulu)) return;
    if (texte.includes(voulu.replace(/ ([,.])/g, '$1'))) return;
    if (Date.now() > fin) break;
    await p.waitForTimeout(150);
  }
  contient(texte, morceau, quoi);
}

Given(/^le livre (de dés|de cartes|des atomes) « (.+) » ouvert à la page « (.+) »$/, async function (rayon, titre, page) {
  await this.ouvrirLivre(cheminLivre(RAYONS[rayon], titre));
  await this.allerPage(page);
});
When(/^je tourne les pages jusqu'à « (.+) »$/, async function (page) { await this.allerPage(page); });

Then(/^la page de gauche dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.page-gauche .texte', t, 'la page de gauche'); });
Then(/^la page de gauche ne montre pas encore « (.+) »$/, async function (t) {
  const texte = await texteVisible(await this.p(), '.page-gauche .texte');
  verifier(!texte.includes(net(t)), `la page de gauche montre déjà « ${t} »`);
});
Then(/^l'appli de droite dit « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.page-droite .appli', t, "l'appli de droite"); });
Then(/^l'appli de droite ne dit pas « (.+) »$/, async function (t) {
  const texte = await texteVisible(await this.p(), '.page-droite .appli');
  verifier(!texte.includes(net(t)), `l'appli de droite dit « ${t} »`);
});
Then(/^la bulle du livre finit par dire « (.+) »$/, async function (t) { await attendreTexte(await this.p(), '.bulle', t, 'la bulle'); });

// ---------- « 🔬 Mon hypothèse » : ce qui est caché ou bloqué avant le verrou ----------
Then(/^le bouton « (.+) » reste bloqué tant que je n'ai pas verrouillé mon hypothèse$/, async function (t) {
  const b = (await this.p()).locator('.page-gauche .texte button', { hasText: t }).first();
  verifier(await b.count(), `pas de bouton « ${t} » dans le texte`);
  verifier(!(await b.isVisible()) || (await b.isDisabled()), `le bouton « ${t} » est visible et utilisable avant le verrou`);
});
Then(/^le bouton « (.+) » est maintenant utilisable$/, async function (t) {
  const b = (await this.p()).locator('.page-gauche .texte button:visible', { hasText: t }).first();
  verifier(await b.count(), `pas de bouton visible « ${t} »`);
  verifier(await b.isEnabled(), `le bouton « ${t} » est encore bloqué`);
});
Then(/^l'explication de mon hypothèse dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.locator('.hypothese .hyp-comparaison').first().waitFor({ timeout: 30000 });
  contient(await texteVisible(p, '.hypothese .hyp-comparaison'), t, "l'explication de l'hypothèse");
});
Then(/^mon hypothèse demande « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.hypothese'), t, "l'hypothèse"); });
Then(/^mon hypothèse rappelle « (.+) »$/, async function (t) { contient(await texteVisible(await this.p(), '.hypothese'), t, "le rappel de l'hypothèse"); });
Then(/^« 📒 Tes hypothèses » a noté (\d+) hypothèses?$/, async function (n) {
  const k = await (await this.p()).evaluate(() => { const h = window.livre.lire('hypotheses', []); return Array.isArray(h) ? h.length : Object.keys(h || {}).length; });
  egal(k, +n, 'le nombre d\'hypothèses gardées');
});

// ---------- « ❓ Comment lire » (rayons/graphiques/lecture.js) ----------
When(/^je déplie l'aide « (.+) »$/, async function (t) {
  const p = await this.p();
  const s = p.locator('details.aide-lire:visible > summary', { hasText: t }).first();
  verifier(await s.count(), `pas d'aide « ${t} » visible`);
  await s.click();
  await p.waitForTimeout(150);
});
Then(/^l'aide dépliée explique « (.+) »$/, async function (t) {
  contient(await texteVisible(await this.p(), 'details.aide-lire[open]'), t, "l'aide dépliée");
});
Then(/^l'aide « (.+) » est repliée$/, async function (t) {
  const p = await this.p();
  const d = p.locator('details.aide-lire:visible', { has: p.locator('summary', { hasText: t }) }).first();
  verifier(await d.count(), `pas d'aide « ${t} » visible`);
  verifier(!(await d.evaluate((n) => n.open)), `l'aide « ${t} » est déjà dépliée`);
});
