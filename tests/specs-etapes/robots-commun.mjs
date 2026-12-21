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

// ---------------- Lire l'écran ----------------

// ---------------- Les boutons ----------------
export function boutonVisible(p, texte) { return p.locator('.appli button:visible, .texte button:visible', { hasText: texte }).first(); }
/** Un bouton qui ne répond pas : grisé, dans une zone inerte, ou rendu insensible au doigt (pointer-events: none) */
export const bloque = (b) => b.evaluate((n) => n.disabled || !!n.closest('[inert]') || getComputedStyle(n).pointerEvents === 'none');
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

// ---------------- « Mon hypothèse » : ce que les étapes partagées ne lisent pas ----------------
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

// ---------------- Rouvrir un livre (la mémoire du navigateur est gardée) ----------------
