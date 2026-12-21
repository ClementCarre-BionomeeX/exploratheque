// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes communes aux specs des rayons « Le vivant » et « Faire de la science » (specs/vivant/**, specs/science/**) :
// ouvrir un livre par le titre écrit sur l'étagère, lire ce qui est VISIBLE, les photos, les questionnaires à plusieurs
// boîtes « Mon hypothèse ». Les gestes de l'hypothèse elle-même sont dans commun-hypothese.mjs (partagé).
import { Given, When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { imp, verifier, egal, contient, net, RACINE } from './monde.mjs';
import * as monde from './monde.mjs';

const CATALOGUES = {
  'du vivant': (await imp('rayons/vivant/catalogue.js')).default,
  'de science': (await imp('rayons/science/catalogue.js')).default,
};
/** Le titre de l'étagère (« La grande descente ») → le chemin du livre (« vivant/descente ») */
export function cheminLivre(rayon, titre) {
  const c = CATALOGUES[rayon];
  for (const pl of c.planches) for (const l of pl.livres) if (l.titre === titre) return `${c.id}/${l.id}`;
  throw new Error(`pas de livre « ${titre} » dans le rayon ${c.titre} (${c.planches.flatMap((p) => p.livres.map((l) => l.titre)).join(' | ')})`);
}
export const ESPECES = JSON.parse(fs.readFileSync(path.join(RACINE, 'rayons/vivant/donnees/especes.json'), 'utf8'));
export function espece(nom) {
  const e = ESPECES.find((x) => x.nomFr === nom);
  if (!e) throw new Error(`pas d'espèce « ${nom} » dans les fiches`);
  return e;
}
/** Le texte VISIBLE (innerText) de tous les éléments d'un sélecteur */
export const visible = async (m, sel) => (await m.p()).evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText).join(' '), sel);
/** Attendre qu'une condition lue dans la page devienne vraie, sinon dire ce qu'on lit */
export async function jusqua(lire, bon, message, delai = 30000) {
  const fin = Date.now() + delai; let x;
  for (;;) {
    x = await lire();
    if (bon(x)) return x;
    if (Date.now() > fin) throw new Error(message(x));
    await new Promise((ok) => setTimeout(ok, 150));
  }
}
export const lit = (m, sel, t, quoi, delai = 15000) => jusqua(() => visible(m, sel), (x) => net(x).includes(net(t)),
  (x) => `${quoi} ne dit pas « ${net(t)} » ; on y lit : « ${net(x).slice(0, 700)} »`, delai);
/** La boîte « Mon hypothèse » dont la question contient ce texte */
export const boite = (p, question) => p.locator('.hypothese:visible', { hasText: question }).first();

// ===================== Ouvrir un livre =====================
Given(/^le livre (du vivant|de science) « (.+) » ouvert à la page « (.+) »$/, async function (rayon, titre, page) {
  await this.ouvrirLivre(cheminLivre(rayon, titre));
  await this.allerPage(page);
});
Given(/^le livre (du vivant|de science) « ([^»]+) » ouvert$/, async function (rayon, titre) { await this.ouvrirLivre(cheminLivre(rayon, titre)); });
When(/^je tourne jusqu'à la page « (.+) » de ce livre$/, async function (titre) { await this.allerPage(titre); });
Then(/^ce livre a (\d+) pages$/, async function (n) { egal(await (await this.p()).evaluate(() => window.livre.pages.length), +n, 'le nombre de pages'); });

// ===================== Lire l'écran (seulement ce qui est visible) =====================
Then(/^je lis dans la page de gauche du livre : « (.+) »$/, async function (t) { await lit(this, '.page-gauche .texte', t, 'la page de gauche'); });
Then(/^la page de gauche du livre cache encore : « (.+) »$/, async function (t) {
  verifier(!net(await visible(this, '.page-gauche .texte')).includes(net(t)), `la page de gauche montre déjà « ${t} »`);
});
Then(/^je lis dans l'appli du livre : « (.+) »$/, async function (t) { await lit(this, '.page-droite .appli', t, "l'appli"); });
Then(/^l'appli du livre ne montre pas : « (.+) »$/, async function (t) {
  verifier(!net(await visible(this, '.page-droite .appli')).includes(net(t)), `l'appli montre « ${t} »`);
});
Then(/^la bulle du livre dit : « (.+) »$/, async function (t) { await lit(this, '.page-gauche .bulle', t, 'la bulle sous le texte'); });
Then(/^la règle rappelée après mon hypothèse est « (.+) »$/, async function (t) { await lit(this, '.hypothese .hyp-regle', t, 'le rappel de la règle (💡)'); });
Then(/^le rappel « Ce qu'on sait » de mon hypothèse dit « (.+) »$/, async function (t) { await lit(this, '.hypothese .hyp-rappel', t, 'le rappel'); });
Then("le bouton « 🔒 Je verrouille mon hypothèse » a disparu : une seule réponse", async function () {
  egal(await (await this.p()).locator('.hypothese:visible .hyp-verrou').count(), 0, 'boutons « Je verrouille » encore là');
});
Then(/^l'appli des abysses est voilée : (.+) ne se laisse pas toucher$/, async function (_quoi) {
  const p = await this.p();
  const v = p.locator('.appli .aby-voile:visible').first();
  verifier(await v.count(), "rien n'est voilé dans l'appli");
  const b = v.locator('button').first();
  const bloque = await b.click({ timeout: 1500 }).then(() => false).catch(() => true);
  verifier(bloque, 'le bouton voilé s\'est laissé toucher');
});
Then("l'appli des abysses n'est plus voilée", async function () { egal(await (await this.p()).locator('.appli .aby-voile:visible').count(), 0, 'zones voilées'); });
Then("aucune comparaison n'apparaît tant que je n'ai pas fait ce qui est demandé", async function () {
  const p = await this.p();
  await p.waitForTimeout(400);
  egal(await p.locator('.hypothese:visible .hyp-comparaison').count(), 0, 'comparaisons affichées');
});

// ===================== Les boutons =====================
/** Un bouton « Montre-moi » de la page de gauche (le texte du bouton, entier ou son début) */
When(/^je touche le bouton de la page de gauche « (.+) »$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.page-gauche .texte button:visible', { hasText: t }).first();
  verifier(await b.count(), `pas de bouton « ${t} » visible dans la page de gauche`);
  await b.click();
  await p.waitForTimeout(350);
});
When(/^je touche dans l'appli le bouton « (.+) »$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.page-droite .appli button:visible', { hasText: t }).first();
  verifier(await b.count(), `pas de bouton « ${t} » visible dans l'appli`);
  await b.click();
  await p.waitForTimeout(350);
});
When(/^je touche (\d+) fois dans l'appli le bouton « (.+) »$/, async function (n, t) {
  const p = await this.p();
  for (let k = 0; k < +n; k++) { await p.locator('.page-droite .appli button:visible', { hasText: t }).first().click(); await p.waitForTimeout(120); }
});
Then(/^dans l'appli, le bouton « (.+) » est (grisé|utilisable)$/, async function (t, etat) {
  const b = (await this.p()).locator('.page-droite .appli button:visible', { hasText: t }).first();
  verifier(await b.count(), `pas de bouton « ${t} » visible dans l'appli`);
  egal(await b.isDisabled(), etat === 'grisé', `le bouton « ${t} » grisé`);
});
/** Un curseur de l'appli, par son étiquette ; réglé au clavier (Home puis flèches), comme au doigt mais exact */
export async function curseur(m, nom, valeur) {
  const p = await m.p();
  const v = Number(String(valeur).replace(',', '.').replace(/\s/g, ''));
  const k = await p.evaluate((nom) => {
    const net = (s) => String(s || '').replace(/\s+/g, ' ').trim();
    const tous = [...document.querySelectorAll('.appli input[type=range]')].filter((x) => x.getBoundingClientRect().width > 0 && !x.classList.contains('hyp-curseur'));
    let i = tous.findIndex((x) => net(x.getAttribute('aria-label')).includes(nom));
    if (i < 0) i = tous.findIndex((x) => net(x.closest('label')?.textContent).includes(nom) || net(x.parentElement?.textContent).includes(nom));
    return i;
  }, net(nom));
  if (k < 0) throw new Error(`pas de curseur « ${nom} » dans l'appli`);
  const c = p.locator('.appli input[type=range]:visible:not(.hyp-curseur)').nth(k);
  await c.evaluate((x, v) => { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const obtenu = await c.evaluate((x) => Number(x.value));
  verifier(Math.abs(obtenu - v) < 1e-6, `le curseur « ${nom} » est à ${obtenu}, pas à ${v}`);
  await p.waitForTimeout(250);
}
When(/^je glisse le curseur « (.+) » de l'appli jusqu'à (-?[\d,. ]+)$/, async function (nom, v) { await curseur(this, nom, v); });

// ===================== Plusieurs hypothèses sur une page =====================
When(/^pour « (.+) », je choisis « (.+) »$/, async function (q, t) {
  const b = boite(await this.p(), q);
  verifier(await b.count(), `pas de question « ${q} » à l'écran`);
  await b.locator('.hyp-carte', { hasText: t }).first().click();
  await (await this.p()).waitForTimeout(200);
});
When(/^pour « (.+) », je verrouille ma réponse$/, async function (q) { await boite(await this.p(), q).locator('.hyp-verrou').first().click(); });
Then(/^pour « (.+) », la comparaison me dit « (.+) »$/, async function (q, t) {
  const b = boite(await this.p(), q);
  await jusqua(async () => ((await b.locator('.hyp-comparaison').count()) ? b.locator('.hyp-comparaison').first().innerText() : ''), (x) => net(x).includes(net(t)),
    (x) => `la comparaison de « ${q} » ne dit pas « ${net(t)} » ; elle dit : « ${net(x)} »`);
});
Then(/^pour « (.+) », les autres cartes sont grisées$/, async function (q) {
  const b = boite(await this.p(), q);
  const libres = await b.locator('.hyp-carte:not(.choisie)').evaluateAll((l) => l.filter((x) => !x.disabled).length);
  egal(libres, 0, 'cartes encore touchables');
});
Then(/^« 📒 Tes hypothèses » de ce livre a gardé (\d+) hypothèses?$/, async function (n) {
  egal(await (await this.p()).evaluate(() => (window.livre.lire('hypotheses', []) || []).length), +n, 'hypothèses gardées');
});
Then(/^le trophée « (.+) » de ce livre (est gagné|n'est pas gagné)$/, async function (cle, etat) {
  egal(await (await this.p()).evaluate((x) => x in window.livre.reussites(), cle), etat === 'est gagné', `le trophée ${cle}`);
});

// ===================== Les photos =====================
/** Toutes les images visibles d'une zone : chargées ? */
async function photos(m, sel) {
  const p = await m.p();
  await p.evaluate(async (s) => { for (const i of document.querySelectorAll(`${s} img`)) { i.loading = 'eager'; if (!i.complete) await new Promise((ok) => { i.onload = ok; i.onerror = ok; setTimeout(ok, 8000); }); } }, sel);
  return p.evaluate((s) => [...document.querySelectorAll(`${s} img`)].filter((i) => i.offsetWidth > 0).map((i) => ({ alt: i.alt, ok: i.naturalWidth > 0 })), sel);
}
Then(/^la page de gauche montre une vignette, chargée et créditée, pour : (.+)$/, async function (liste) {
  const p = await this.p();
  const noms = [...liste.matchAll(/« ([^»]+) »/g)].map((m) => m[1]);
  verifier(noms.length, 'aucun nom entre « » dans la liste');
  await photos(this, '.page-gauche .texte');
  const vues = await p.evaluate(() => [...document.querySelectorAll('.page-gauche .texte figure.vignette')].filter((f) => f.offsetWidth > 0).map((f) => ({
    nom: f.querySelector('figcaption b')?.textContent || '', ok: f.querySelector('img').naturalWidth > 0, credit: f.querySelector('.credit')?.textContent || '' })));
  for (const n of noms) {
    const v = vues.find((x) => net(x.nom) === net(n));
    verifier(v, `pas de vignette « ${n} » ; vignettes de la page : ${vues.map((x) => x.nom).join(', ')}`);
    verifier(v.ok, `la photo de « ${n} » ne s'est pas chargée`);
    verifier(/📷 \S/.test(v.credit), `la vignette « ${n} » n'a pas de crédit : « ${v.credit} »`);
  }
});
When(/^je touche la vignette « (.+) »$/, async function (n) {
  const p = await this.p();
  await p.locator('.page-gauche .texte figure.vignette', { hasText: n }).first().locator('img').click();
  await p.waitForTimeout(250);
});
Then(/^la photo s'ouvre en grand avec son crédit « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForSelector('.zoom-image', { timeout: 5000 });
  verifier(await p.locator('.zoom-image-photo').evaluate((i) => i.naturalWidth > 0), "l'image agrandie n'est pas chargée");
  contient(await p.locator('.zoom-image').innerText(), t, "la fenêtre de l'image agrandie");
});
When("je touche la photo agrandie", async function () { const p = await this.p(); await p.locator('.zoom-image-photo').click(); await p.waitForTimeout(200); });
Then("la photo agrandie se referme", async function () { egal(await (await this.p()).locator('.zoom-image').count(), 0, 'fenêtres d\'image agrandie'); });
Then(/^l'appli montre (\d+) photos, toutes chargées$/, async function (n) {
  const l = await photos(this, '.page-droite .appli');
  egal(l.length, +n, 'le nombre de photos');
  egal(l.filter((x) => !x.ok).map((x) => x.alt), [], 'photos non chargées');
});
Then("toutes les photos visibles de la page sont chargées", async function () {
  const l = await photos(this, '.double-page');
  verifier(l.length > 0, 'aucune photo sur la page');
  egal(l.filter((x) => !x.ok).map((x) => x.alt), [], 'photos non chargées');
});
Then(/^la page montre au moins (\d+) photos?, toutes chargées$/, async function (n) {
  const l = await photos(this, '.double-page');
  verifier(l.length >= +n, `${l.length} photo(s) seulement`);
  egal(l.filter((x) => !x.ok).map((x) => x.alt), [], 'photos non chargées');
});

// ===================== « 📖 Comment lire » (commun/lire-graphique.js) =====================
const aideLecture = (p, quoi) => p.locator('details.lire-graphique:visible', { hasText: `Comment lire ${quoi}` }).first();
Then(/^l'aide « 📖 Comment lire (.+) » est déjà dépliée et explique en (\d+) points, dont « (.+) »$/, async function (quoi, n, t) {
  const a = aideLecture(await this.p(), quoi);
  verifier(await a.count(), `pas d'aide « 📖 Comment lire ${quoi} » sur la page`);
  verifier(await a.evaluate((d) => d.open), "l'aide n'est pas dépliée");
  egal(await a.locator('li').count(), +n, "le nombre de points de l'aide");
  contient(await a.innerText(), t, "l'aide « Comment lire »");
});
When(/^je replie l'aide « 📖 Comment lire (.+) »$/, async function (quoi) {
  const p = await this.p();
  await aideLecture(p, quoi).locator('summary').click();
  await p.waitForTimeout(200);
});
Then(/^l'aide « 📖 Comment lire (.+) » reste là, repliée$/, async function (quoi) {
  const a = aideLecture(await this.p(), quoi);
  verifier(await a.count(), `l'aide « 📖 Comment lire ${quoi} » a disparu`);
  verifier(!(await a.evaluate((d) => d.open)), "l'aide est encore dépliée");
});
/** Toucher une barre, une case ou un point « lisible » : sa valeur s'écrit en phrase */
When(/^je touche dans l'appli l'élément lisible « (.+) »$/, async function (t) {
  const p = await this.p();
  const e = p.locator('.appli .lisible:visible', { hasText: t }).first();
  verifier(await e.count(), `pas d'élément lisible « ${t} » dans l'appli`);
  await e.click();
  await p.waitForTimeout(200);
});
Then(/^la phrase de lecture dit « (.+) »$/, async function (t) { await lit(this, '.appli .lecture-valeur', t, 'la phrase de lecture (👉)'); });
export { monde };
