// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes partagées par toutes les specs qui ouvrent un livre (livre.html) : ouvrir un livre par le titre lu sur
// l'étagère, tourner les pages, lire la page de gauche, l'appli et la bulle, toucher un bouton, régler un curseur,
// lire les réussites notées par le livre. Une seule phrase par geste, pour tous les rayons.
// Les gestes sont de vrais gestes (clics, clavier) ; quand une étape passe par le programme, sa phrase le dit
// (« le livre est mis à la page… »).
import { Given, When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import { imp, verifier, egal, net } from './monde.mjs';

// ===================== Le catalogue : le titre de l'étagère → le chemin du livre =====================
const { rayons } = await imp('rayons/catalogue.js');
const LIVRES = new Map();
for (const r of rayons) for (const pl of r.planches) for (const l of pl.livres) {
  const t = net(l.titre);
  if (!LIVRES.has(t)) LIVRES.set(t, []);
  LIVRES.get(t).push(`${r.id}/${l.id}`);
}
/** Le titre lu sur l'étagère (« Le fil d'Ariane ») → le chemin du livre (« labyrinthes/backtracker ») */
export function cheminLivre(titre) {
  const l = LIVRES.get(net(titre));
  if (!l) throw new Error(`pas de livre « ${titre} » sur l'étagère`);
  if (l.length > 1) throw new Error(`plusieurs livres s'appellent « ${titre} » : ${l.join(', ')} (il faut alors nommer le rayon)`);
  return l[0];
}

/** Ce qu'une tranche veut faire juste après l'ouverture d'un livre (la planche CPU y prépare la bibliothèque du labo) */
export const apresOuverture = [];

const NET = String.raw`(s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim()`;
/** Le numéro de la page qui porte exactement ce titre */
async function numeroPage(monde, titre) {
  const p = await monde.p();
  const { k, titres } = await p.evaluate(`((t) => { const net = ${NET}; const titres = window.livre.pages.map((x) => net(x.titre)); return { k: titres.indexOf(t), titres }; })(${JSON.stringify(net(titre))})`);
  if (k >= 0) return k;
  throw new Error(`pas de page « ${titre} » dans le livre ${monde.v.livre} (${titres.join(' | ')})`);
}
/** Met le livre à une page, par le programme (titre exact) */
export async function allerPage(monde, titre) {
  const p = await monde.p();
  const k = await numeroPage(monde, titre);
  await p.evaluate((i) => window.livre.allerA(i), k);
  await p.waitForTimeout(300);
  return k;
}
/** Ouvre un livre par son titre, puis le met à une page */
export async function ouvrir(monde, titre, page = null) {
  const p = await monde.ouvrirLivre(cheminLivre(titre));
  for (const f of apresOuverture) await f(monde, p);
  if (page !== null) await allerPage(monde, page);
  return p;
}
/** Tourne les pages comme un lecteur : avec « Suivant » ou « Précédent », une page à la fois */
export async function tourner(monde, titre) {
  const p = await monde.p();
  const but = await numeroPage(monde, titre);
  const ici = await p.evaluate(() => window.livre.page);
  const bouton = p.locator(but > ici ? '.nav-pages button.principal' : '.nav-pages button:not(.principal)').first();
  for (let k = 0; k < Math.abs(but - ici); k++) { await bouton.click({ timeout: 10000 }); await p.waitForTimeout(250); }
  verifier(await p.evaluate(() => window.livre.page) === but, `je ne suis pas arrivé à la page « ${titre} »`);
  await p.waitForTimeout(150);
}

Given(/^le livre « (.+) » ouvert à la page « (.+) »$/, async function (titre, page) { await ouvrir(this, titre, page); });
Given(/^le livre « (.+) » ouvert$/, async function (titre) { await ouvrir(this, titre); });
When(/^j'ouvre le livre « (.+) » à la page « (.+) »$/, async function (titre, page) { await ouvrir(this, titre, page); });
/** Rouvrir un livre : la mémoire du navigateur est gardée */
When(/^je rouvre le livre « (.+) » à la page « (.+) »$/, async function (titre, page) {
  await (await this.p()).goto('about:blank');
  await ouvrir(this, titre, page);
});
When(/^je tourne les pages jusqu'à « (.+) »$/, async function (titre) { await tourner(this, titre); });
When(/^le livre est mis à la page « (.+) »$/, async function (titre) { await allerPage(this, titre); });
When('je recharge la page', async function () {
  const p = await this.p();
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app);
  await p.waitForTimeout(400);
});

// ===================== Lire l'écran (seulement ce qui est VISIBLE) =====================
/** Le texte visible d'un morceau de la page ; les fractions dessinées en hauteur (1 au-dessus de 6) sont lues « 1/6 » */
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
const brut = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s.replace(/:visible/g, ''))].filter((n) => n.getClientRects().length).map((n) => n.innerText).join(' '), sel);
/** Sans se soucier d'une espace glissée avant une virgule ou un point (mise en page) */
const lisse = (x) => net(x).replace(/ ([,.])/g, '$1');
/** Les lectures d'une zone : le texte visible, et le même avec les fractions écrites « 1/6 » */
async function lectures(p, sel, { cache = false } = {}) {
  const l = [lisse(await brut(p, sel)), lisse(await texteVisible(p, sel))];
  if (cache) l.push(lisse(await p.evaluate((s) => [...document.querySelectorAll(s.replace(/:visible/g, ''))].map((n) => n.textContent).join(' '), sel)));
  return l;
}
/** Attendre qu'une zone dise un texte (les applis animent : on relit) */
export async function lit(monde, sel, morceau, quoi, { ms = 60000, cache = false } = {}) {
  const p = await monde.p();
  const voulu = lisse(morceau);
  const fin = Date.now() + ms;
  let l;
  for (;;) {
    l = await lectures(p, sel, { cache });
    if (l.some((t) => t.includes(voulu))) return;
    if (Date.now() > fin) throw new Error(`${quoi} ne dit pas « ${voulu} » ; on y lit : « ${l[0].slice(0, 900)} »`);
    await p.waitForTimeout(150);
  }
}
export async function neLitPas(monde, sel, morceau, quoi) {
  const p = await monde.p();
  await p.waitForTimeout(250);
  const l = await lectures(p, sel);
  verifier(!l.some((t) => t.includes(lisse(morceau))), `${quoi} dit déjà « ${net(morceau)} »`);
}
const GAUCHE = '.page-gauche .texte', APPLI = '.page-droite .appli';
Then(/^je lis « (.+) » dans la page de gauche$/, async function (t) { await lit(this, GAUCHE, t, 'la page de gauche'); });
Then(/^je ne lis pas « (.+) » dans la page de gauche$/, async function (t) { await neLitPas(this, GAUCHE, t, 'la page de gauche'); });
/** Écrit dans la page, mais pas encore montré (un morceau qui attend l'hypothèse ou un signal de l'appli) */
Then(/^la page de gauche cache encore « (.+) »$/, async function (t) {
  const p = await this.p();
  const tout = lisse(await p.locator(GAUCHE).first().textContent());
  verifier(tout.includes(lisse(t)), `« ${t} » n'est écrit nulle part dans la page, même caché`);
  await neLitPas(this, GAUCHE, t, 'la page de gauche');
});
Then(/^je lis « (.+) » dans l'appli$/, async function (t) { await lit(this, APPLI, t, "l'appli"); });
Then(/^je ne lis pas « (.+) » dans l'appli$/, async function (t) { await neLitPas(this, APPLI, t, "l'appli"); });
/** La bulle sous le texte de gauche (elle arrive parfois après une animation) */
Then(/^la bulle du livre dit « (.+) »$/, async function (t) { await lit(this, '.page-gauche .bulle', t, 'la bulle du livre', { cache: true }); });

// ===================== Toucher un bouton, par son nom exact =====================
const ZONES = { page: 'button', gauche: '.page-gauche .texte button', appli: '.page-droite .appli button' };
const NOM_ZONE = { page: 'la page', gauche: 'la page de gauche', appli: "l'appli" };
/** Les boutons visibles d'une zone, dans l'ordre de la page, avec leur nom */
// (on garde les boutons eux-mêmes, pas leur rang : un bouton qui apparaît entre-temps décalerait les rangs)
async function boutons(p, sel) {
  const l = await p.locator(sel).locator('visible=true').elementHandles();
  return { l, noms: (await Promise.all(l.map((b) => b.evaluate((x) => x.textContent)))).map(net) };
}
/** Le bouton visible qui porte exactement ce nom (ou dont le nom commence ainsi) */
export async function bouton(monde, nom, { zone = 'page', debut = false } = {}) {
  const p = await monde.p();
  const n = net(nom);
  const { l, noms } = await boutons(p, ZONES[zone]);
  const k = noms.findIndex((x) => (debut ? x.startsWith(n) : x === n));
  if (k < 0) throw new Error(`pas de bouton visible nommé « ${n} » dans ${NOM_ZONE[zone]} (${noms.filter(Boolean).slice(0, 40).join(' | ')})`);
  return l[k];
}
export async function toucher(monde, nom, o = {}) {
  const p = await monde.p();
  const b = await bouton(monde, nom, o);
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await p.waitForTimeout(o.pause ?? 350);
}
const zoneDe = (z) => (z === 'de la page de gauche' ? 'gauche' : z === "de l'appli" ? 'appli' : 'page');
When(/^je touche le bouton « (.+) »(?: (de la page de gauche|de l'appli))?$/, async function (t, z) { await toucher(this, t, { zone: zoneDe(z) }); });
When(/^je touche le bouton dont le nom commence par « (.+) »(?: (de la page de gauche|de l'appli))?$/, async function (t, z) { await toucher(this, t, { zone: zoneDe(z), debut: true }); });
When(/^je touche (\d+) fois le bouton (dont le nom commence par )?« (.+) »(?: (de la page de gauche|de l'appli))?$/, async function (n, d, t, z) {
  for (let k = 0; k < +n; k++) await toucher(this, t, { zone: zoneDe(z), debut: !!d, pause: 150 });
});

// ===================== Régler un curseur de l'appli (au clavier, cran par cran, comme un doigt qui glisse) =====================
/** Un <input type=range> visible de l'appli, repéré par son nom (aria-label, sinon l'étiquette qui l'entoure) */
export async function reglerCurseur(monde, nom, valeur) {
  const p = await monde.p();
  const v = Number(String(valeur).replace(',', '.').replace(/\s/g, ''));
  const k = await p.evaluate((nom) => {
    const net = (s) => String(s || '').replace(/\s+/g, ' ').trim();
    const tous = [...document.querySelectorAll('.appli input[type=range]')].filter((x) => x.getBoundingClientRect().width > 0 && !x.classList.contains('hyp-curseur'));
    const i = tous.findIndex((x) => net(x.getAttribute('aria-label')).includes(nom));
    return i >= 0 ? i : tous.findIndex((x) => net(x.closest('label')?.textContent).includes(nom) || net(x.parentElement?.textContent).includes(nom));
  }, net(nom));
  if (k < 0) throw new Error(`pas de curseur « ${nom} » dans l'appli`);
  const c = p.locator('.appli input[type=range]:visible:not(.hyp-curseur)').nth(k);
  const { ici, pas } = await c.evaluate((x) => ({ ici: Number(x.value), pas: Number(x.step) || 1 }));
  const n = Math.round((v - ici) / pas);
  await c.focus();
  if (Math.abs(n) <= 200) for (let i = 0; i < Math.abs(n); i++) await c.press(n > 0 ? 'ArrowRight' : 'ArrowLeft');
  // (trop de crans pour le clavier : la valeur est posée d'un coup, avec les mêmes signaux qu'un glissement)
  else await c.evaluate((x, v) => { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const obtenu = await c.evaluate((x) => Number(x.value));
  verifier(Math.abs(obtenu - v) < 1e-6, `le curseur « ${nom} » est à ${obtenu}, pas à ${v}`);
  await p.waitForTimeout(250);
}
When(/^je règle le curseur « (.+) » de l'appli sur (-?[\d,. ]+)$/, async function (nom, v) { await reglerCurseur(this, nom, v); });

// ===================== Ce que le livre a noté (sa mémoire, pas une coche à l'écran) =====================
/** Les réussites notées par le livre (livre.reussir) : elles n'ont pas de nom affiché, on les désigne par leur clé */
export const reussites = async (monde) => (await monde.p()).evaluate(() => Object.keys(window.livre.reussites() || {}));
Then(/^la réussite « (.+) » (est notée|n'est pas notée) dans le livre$/, async function (cle, etat) {
  egal((await reussites(this)).includes(cle), etat === 'est notée', `la réussite « ${cle} » notée dans le livre`);
});
