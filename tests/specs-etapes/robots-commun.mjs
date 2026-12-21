// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes partagées par les specs du rayon « Les robots » (specs/robots/**), hors planche « Comment pense un ordinateur ».
// Les livres sont nommés par leur titre sur l'étagère (rayons/robots/catalogue.js) ; les gestes sont de vrais gestes
// (clics, touches du clavier pour les curseurs) ; les « Alors » lisent ce que l'enfant voit à l'écran.
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, contient, net } from './monde.mjs';

const CATALOGUE = (await imp('rayons/robots/catalogue.js')).default;
const IDS = new Map();
for (const pl of CATALOGUE.planches) for (const l of pl.livres) IDS.set(net(l.titre), l.id);
export function idLivre(titre) {
  const id = IDS.get(net(titre));
  if (!id) throw new Error(`pas de livre « ${titre} » sur l'étagère des robots (${[...IDS.keys()].join(' | ')})`);
  return id;
}

/** Attend qu'une lecture de l'écran satisfasse le test (les applis animent : on relit jusqu'à 10 s) */
export async function jusqua(lire, test, message, ms = 10000) {
  const fin = Date.now() + ms;
  let vu;
  for (;;) {
    vu = await lire();
    if (test(vu)) return vu;
    if (Date.now() > fin) throw new Error(message(vu));
    await new Promise((ok) => setTimeout(ok, 150));
  }
}
const texteDe = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].map((n) => n.innerText).join(' '), sel);
export async function lit(monde, sel, morceau, quoi) {
  const p = await monde.p();
  await jusqua(() => texteDe(p, sel), (t) => net(t).includes(net(morceau)),
    (t) => `${quoi} ne dit pas « ${net(morceau)} » ; on y lit : « ${net(t).slice(0, 900)} »`);
}
export async function neLitPas(monde, sel, morceau, quoi) {
  const p = await monde.p();
  await p.waitForTimeout(250);
  const t = await texteDe(p, sel);
  verifier(!net(t).includes(net(morceau)), `${quoi} dit déjà « ${net(morceau)} »`);
}

// ---------------- Ouvrir un livre, tourner les pages ----------------
Given(/^le livre des robots « (.+) » ouvert à la page « (.+) »$/, async function (titre, page) {
  await this.ouvrirLivre(`robots/${idLivre(titre)}`);
  await this.allerPage(page);
});
When(/^je tourne les pages du livre des robots jusqu'à « (.+) »$/, async function (titre) {
  const p = await this.p();
  const { ici, but } = await p.evaluate((t) => ({ ici: window.livre.page, but: window.livre.pages.findIndex((x) => x.titre === t) }), titre);
  if (but < 0) throw new Error(`pas de page « ${titre} » dans ce livre`);
  const bouton = p.locator(but > ici ? '.nav-pages button.principal' : '.nav-pages button:not(.principal)').first();
  for (let k = 0; k < Math.abs(but - ici); k++) { await bouton.click(); await p.waitForTimeout(250); }
  verifier(await p.evaluate(() => window.livre.page) === but, `je ne suis pas arrivé à la page « ${titre} »`);
});

// ---------------- Lire l'écran ----------------
Then(/^je lis « (.+) » dans la page de gauche$/, async function (t) { await lit(this, '.page-gauche .texte', t, 'la page de gauche'); });
Then(/^je ne lis pas encore « (.+) » dans la page de gauche$/, async function (t) { await neLitPas(this, '.page-gauche .texte', t, 'la page de gauche'); });
Then(/^je lis « (.+) » dans l'appli$/, async function (t) { await lit(this, '.page-droite .appli', t, "l'appli"); });
Then(/^je ne lis pas « (.+) » dans l'appli$/, async function (t) { await neLitPas(this, '.page-droite .appli', t, "l'appli"); });
Then(/^la bulle sous le texte dit « (.+) »$/, async function (t) { await lit(this, '.page-gauche .bulle', t, 'la bulle sous le texte'); });

// ---------------- Les boutons ----------------
export function boutonVisible(p, texte) { return p.locator('.appli button:visible, .texte button:visible', { hasText: texte }).first(); }
/** Un bouton qui ne répond pas : grisé, dans une zone inerte, ou rendu insensible au doigt (pointer-events: none) */
export const bloque = (b) => b.evaluate((n) => n.disabled || !!n.closest('[inert]') || getComputedStyle(n).pointerEvents === 'none');
When(/^je touche, dans l'appli, le bouton nommé exactement « (.+) »$/, async function (t) {
  const p = await this.p();
  const k = await p.evaluate((t) => {
    const net = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
    return [...document.querySelectorAll('.appli button')].findIndex((b) => b.getBoundingClientRect().width > 0 && net(b.textContent) === t);
  }, net(t));
  if (k < 0) throw new Error(`pas de bouton « ${t} » dans l'appli`);
  const b = p.locator('.appli button').nth(k);
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await p.waitForTimeout(150);
});
Then(/^je ne peux pas encore toucher « (.+) »$/, async function (t) {
  const b = boutonVisible(await this.p(), t);
  verifier(await b.count(), `pas de bouton visible « ${t} »`);
  verifier(await bloque(b), `le bouton « ${t} » répond déjà`);
});
Then(/^je peux maintenant toucher « (.+) »$/, async function (t) {
  const p = await this.p();
  const b = boutonVisible(p, t);
  await jusqua(async () => (await b.count()) && !(await bloque(b)), (ok) => ok, () => `le bouton « ${t} » est toujours bloqué (ou absent)`);
});
Then("l'appli reste bloquée tant que mon hypothèse n'est pas verrouillée", async function () {
  const p = await this.p();
  const n = await p.evaluate(() => [...document.querySelectorAll('.appli [inert], .appli [data-attente]')].filter((x) => x.inert).length);
  verifier(n > 0, "rien n'est bloqué dans l'appli");
});
Then("l'appli s'est ouverte", async function () {
  const p = await this.p();
  await jusqua(() => p.evaluate(() => [...document.querySelectorAll('.appli [inert], .appli [data-attente]')].filter((x) => x.inert).length), (n) => n === 0, () => "l'appli est toujours bloquée");
});

// ---------------- Les curseurs (au clavier, cran par cran depuis leur position) ----------------
/** Règle un <input type=range> visible, repéré par son nom (aria-label ou étiquette qui l'entoure) */
export async function reglerCurseur(monde, nom, valeur) {
  const p = await monde.p();
  const v = Number(String(valeur).replace(',', '.'));
  const k = await p.evaluate((nom) => {
    const net = (s) => String(s || '').replace(/\s+/g, ' ').trim();
    const tous = [...document.querySelectorAll('.appli input[type=range]')].filter((x) => x.getBoundingClientRect().width > 0 && !x.classList.contains('hyp-curseur'));
    return tous.findIndex((x) => net(x.getAttribute('aria-label')).includes(nom) || net(x.closest('label')?.textContent).includes(nom) || net(x.parentElement?.textContent).includes(nom));
  }, net(nom));
  if (k < 0) throw new Error(`pas de curseur « ${nom} » dans l'appli`);
  const c = p.locator('.appli input[type=range]:visible:not(.hyp-curseur)').nth(k);
  // comme un doigt qui glisse : on part de la valeur actuelle et on avance cran par cran (flèches du clavier)
  const { ici, pas } = await c.evaluate((x) => ({ ici: Number(x.value), pas: Number(x.step) || 1 }));
  const n = Math.round((v - ici) / pas);
  await c.focus();
  if (Math.abs(n) <= 200) for (let i = 0; i < Math.abs(n); i++) await c.press(n > 0 ? 'ArrowRight' : 'ArrowLeft');
  else await c.evaluate((x, v) => { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const obtenu = await c.evaluate((x) => Number(x.value));
  verifier(Math.abs(obtenu - v) < 1e-9, `le curseur « ${nom} » est à ${obtenu}, pas à ${v}`);
  await p.waitForTimeout(150);
}
When(/^je règle le curseur « (.+) » de l'appli sur (-?[\d,.]+)$/, async function (nom, v) { await reglerCurseur(this, nom, v); });

// ---------------- « Mon hypothèse » : ce que les étapes partagées ne lisent pas ----------------
Then(/^le rappel de la règle dit « (.+) »$/, async function (t) { await lit(this, '.hypothese .hyp-regle', t, 'le rappel de la règle (💡)'); });
Then("aucune comparaison n'est encore montrée", async function () {
  const p = await this.p();
  await p.waitForTimeout(300);
  verifier(await p.locator('.hypothese .hyp-comparaison').count() === 0, 'une comparaison est déjà affichée');
});
Then(/^la réponse montrée sans hypothèse dit « (.+) »$/, async function (t) {
  const p = await this.p();
  const c = p.locator('.hypothese .hyp-comparaison').first();
  await c.waitFor({ timeout: 15000 });
  const txt = await c.textContent();
  contient(txt, '👀 La réponse', 'la réponse montrée');
  contient(txt, t, 'la réponse montrée');
});
/** Dans une page à plusieurs boîtes « Mon hypothèse » : celle dont la question contient ce texte */
export function boiteHypothese(p, question) { return p.locator('.hypothese:visible', { hasText: question }).first(); }
When(/^à la question « (.+) », je choisis la carte « (.+) »$/, async function (q, t) {
  const b = boiteHypothese(await this.p(), q);
  verifier(await b.count(), `pas de question « ${q} » à l'écran`);
  await b.locator('.hyp-carte', { hasText: t }).first().click();
});
When(/^à la question « (.+) », je verrouille$/, async function (q) {
  await boiteHypothese(await this.p(), q).locator('.hyp-verrou').first().click();
});
Then(/^à la question « (.+) », la comparaison dit « (.+) »$/, async function (q, t) {
  const p = await this.p();
  const b = boiteHypothese(p, q);
  await jusqua(async () => ((await b.locator('.hyp-comparaison').count()) ? b.locator('.hyp-comparaison').first().textContent() : ''), (x) => net(x).includes(net(t)),
    (x) => `la comparaison de « ${q} » ne dit pas « ${net(t)} » ; elle dit : « ${net(x)} »`, 30000);
});

// ---------------- Rouvrir un livre (la mémoire du navigateur est gardée) ----------------
When(/^je rouvre le livre des robots « (.+) » à la page « (.+) »$/, async function (titre, page) {
  await (await this.p()).goto('about:blank');
  await this.ouvrirLivre(`robots/${idLivre(titre)}`);
  await this.allerPage(page);
});
