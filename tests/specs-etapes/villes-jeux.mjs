// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs du rayon Villes (specs/villes/**) : les gestes sur la carte (rayons/villes/carte.js) —
// toucher une ville, un fil, un point de la grille, faire glisser un carrefour — et ce que la carte répond
// (les pastilles au-dessus de la carte, les fils dessinés). Tout passe par de vrais gestes de souris :
// la carte écoute « pointerdown » sur le dessin, comme sous le doigt de l'enfant.
import { When, Then } from '@cucumber/cucumber';
import { verifier, egal, contient, net } from './monde.mjs';

const CARTE = '.appli-villes .carte-svg';

/** Les noms des villes de la carte affichée (la lettre écrite dans le rond) → leur numéro */
async function numeros(p, noms) {
  const r = await p.evaluate((liste) => {
    const V = window.livre.app.carte.scene.villes;
    const nom = (i) => V[i].nom || String.fromCharCode(65 + i);
    return liste.map((n) => V.findIndex((_, i) => nom(i) === n));
  }, noms);
  r.forEach((i, k) => verifier(i >= 0, `pas de ville « ${noms[k]} » sur la carte`));
  return r;
}
async function toucherVille(p, i) {
  const v = p.locator(`${CARTE} [data-ville="${i}"]`);
  await v.scrollIntoViewIfNeeded();
  await v.click({ force: true });
  await p.waitForTimeout(60);
}
const liste = (t) => t.split(/\s*(?:,|→)\s*/).map((x) => x.trim()).filter(Boolean);
const paires = (t) => liste(t).map((x) => x.split(/\s*[–-]\s*/));

/** Un point de la carte (en km, comme la grille) → l'endroit de l'écran */
async function ecran(p, x, y) {
  await p.locator(CARTE).scrollIntoViewIfNeeded();
  return p.evaluate(([sel, a, b]) => {
    const svg = document.querySelector(sel); const q = svg.createSVGPoint(); q.x = a; q.y = b;
    const r = q.matrixTransform(svg.getScreenCTM()); return { x: r.x, y: r.y };
  }, [CARTE, x, y]);
}
const nombre = (t) => Number(String(t).replace(',', '.'));
const infoCarte = async (p) => net(await p.textContent('.appli-villes .info-villes'));

// ---------------- Ce que la carte affiche ----------------
Then('la carte des villes attend mon hypothèse : « D\'abord ton hypothèse »', async function () {
  contient(await infoCarte(await this.p()), 'D\'abord ton hypothèse, sur la page de gauche', 'au-dessus de la carte');
});
Then(/^les pastilles de la carte disent « (.+) »$/, async function (t) { contient(await infoCarte(await this.p()), net(t), 'au-dessus de la carte'); });
Then(/^les pastilles de la carte ne disent pas « (.+) »$/, async function (t) {
  const i = await infoCarte(await this.p());
  verifier(!i.includes(net(t)), `au-dessus de la carte, on lit « ${t} » : ${i}`);
});
Then(/^la carte montre (\d+) villes?$/, async function (n) { egal(await (await this.p()).locator(`${CARTE} [data-ville]`).count(), +n, 'villes sur la carte'); });
Then(/^la carte montre (\d+) fils?$/, async function (n) { egal(await (await this.p()).locator(`${CARTE} [data-fil]`).count(), +n, 'fils sur la carte'); });
Then(/^la carte montre (\d+) fils?, dont (\d+) en rouge$/, async function (n, r) {
  const p = await this.p();
  egal(await p.locator(`${CARTE} [data-fil]`).count(), +n, 'fils sur la carte');
  egal(await p.locator(`${CARTE} .fil.erreur`).count(), +r, 'fils en rouge');
});
Then(/^la carte montre (\d+) fils? en orange \(indispensables?\)$/, async function (n) { egal(await (await this.p()).locator(`${CARTE} .fil.attention`).count(), +n, 'fils en orange'); });
Then(/^la carte montre (\d+) routes? déjà tracées?$/, async function (n) { egal(await (await this.p()).locator(`${CARTE} .fil.trace`).count(), +n, 'routes tracées'); });
Then(/^la carte montre (\d+) villes? en gris, coupées? du reste$/, async function (n) { egal(await (await this.p()).locator(`${CARTE} .ville.pale`).count(), +n, 'villes grises'); });
Then(/^la ville « (.+) » de la carte porte le nombre « (.+) »$/, async function (v, t) {
  const p = await this.p(); const [i] = await numeros(p, [v]);
  egal(net(await p.locator(`${CARTE} [data-ville="${i}"] .badge`).textContent()), t, `le nombre de ${v}`);
});
Then(/^l'outil « (.+) » sous la carte (est|n'est pas) proposé$/, async function (t, q) {
  const n = await (await this.p()).locator('.appli-villes .outils-villes button:visible', { hasText: t }).count();
  verifier(q === 'est' ? n > 0 : n === 0, `outil « ${t} » : ${n} bouton(s) visible(s)`);
});

// ---------------- Les gestes ----------------
When(/^je touche l'outil « (.+) » sous la carte$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.appli-villes .outils-villes button:visible', { hasText: t }).first();
  verifier(await b.count(), `pas d'outil « ${t} » sous la carte`);
  await b.scrollIntoViewIfNeeded(); await b.click(); await p.waitForTimeout(150);
});
When(/^je touche sur la carte, dans l'ordre, les villes « (.+) »$/, async function (t) {
  const p = await this.p();
  for (const n of liste(t)) { const [i] = await numeros(p, [n]); await toucherVille(p, i); }
});
When(/^je touche sur la carte la ville « ([^»]+) »$/, async function (n) { const p = await this.p(); const [i] = await numeros(p, [n]); await toucherVille(p, i); });
When(/^je relie sur la carte les villes « (.+) »$/, async function (t) {
  const p = await this.p();
  for (const [a, b] of paires(t)) { const [i, j] = await numeros(p, [a, b]); await toucherVille(p, i); await toucherVille(p, j); }
});
/** Toucher un fil posé : le fil entre deux villes, par leurs noms */
async function toucherFil(p, a, b) {
  const [i, j] = await numeros(p, [a, b]);
  const k = await p.evaluate(([x, y]) => window.livre.app.carte.scene.fils.findIndex((f) => (f.a === x && f.b === y) || (f.a === y && f.b === x)), [i, j]);
  verifier(k >= 0, `pas de fil ${a}–${b} sur la carte`);
  const f = p.locator(`${CARTE} [data-fil="${k}"] .zone-toucher`);
  await f.scrollIntoViewIfNeeded();
  // un point du fil, à un tiers du chemin : sur le trait, loin des ronds des villes et de l'étiquette du milieu
  const pt = await p.evaluate(([x, y]) => { const V = window.livre.app.carte.scene.villes; return { x: V[x].x + (V[y].x - V[x].x) * 0.3, y: V[x].y + (V[y].y - V[x].y) * 0.3 }; }, [i, j]);
  const e = await ecran(p, pt.x, pt.y);
  await p.mouse.click(e.x, e.y);
  await p.waitForTimeout(80);
}
When(/^je touche sur la carte le fil « (.+)[–-](.+) »$/, async function (a, b) { await toucherFil(await this.p(), a.trim(), b.trim()); });
When(/^je touche le point \((\d+) ; (\d+)\) de la grille de la carte$/, async function (x, y) {
  const p = await this.p(); const e = await ecran(p, +x, +y);
  await p.mouse.click(e.x, e.y); await p.waitForTimeout(80);
});
When(/^je fais glisser le carrefour jusqu'au point \(([\d,]+) ; ([\d,]+)\) de la carte$/, async function (x, y) {
  const p = await this.p();
  const c = p.locator(`${CARTE} .ville.carrefour.deplacable`).first();
  verifier(await c.count(), 'le carrefour ne se laisse pas déplacer');
  await c.scrollIntoViewIfNeeded();
  const b = await c.locator('.rond').boundingBox();
  const a = await ecran(p, nombre(x), nombre(y));
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down();
  await p.mouse.move(a.x, a.y, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(100);
});
Then('le carrefour de la carte ne se laisse pas encore déplacer', async function () {
  const p = await this.p();
  egal(await p.locator(`${CARTE} .ville.carrefour`).count(), 1, 'carrefours sur la carte');
  egal(await p.locator(`${CARTE} .ville.carrefour.deplacable`).count(), 0, 'carrefours déplaçables');
});

// ---------------- Le moins de fil : les échanges ----------------
When('je fais chaque échange que le livre propose, jusqu\'à ce qu\'il n\'en propose plus', async function () {
  const p = await this.p();
  const outil = (t) => p.locator('.appli-villes .outils-villes button:visible', { hasText: t }).first();
  this.v.echanges = 0;
  for (let k = 0; k < 12; k++) {
    await outil('Est-ce le plus court').click(); await p.waitForTimeout(150);
    const bulle = net(await p.textContent('.bulle'));
    if (bulle.includes('Bravo')) return;
    contient(bulle, 'Un échange pour raccourcir', 'la bulle');
    await outil('Faire l\'échange').click(); await p.waitForTimeout(150);
    this.v.echanges++;
  }
  throw new Error('après 12 échanges, le livre en propose encore');
});
Then(/^il a fallu (\d+) échanges?$/, function (n) { egal(this.v.echanges, +n, 'échanges faits'); });

// ---------------- Le chemin le plus court : « sois l'onde » ----------------
/** Les villes qui ont un nombre au crayon, lues sur la carte */
async function auCrayon(p) {
  return p.evaluate((sel) => [...document.querySelectorAll(`${sel} [data-ville]`)].flatMap((g) => {
    const b = g.querySelector('.badge.crayon');
    return b ? [{ i: Number(g.dataset.ville), d: Number(b.textContent.trim().replace(',', '.')) }] : [];
  }), CARTE);
}
When(/^je touche, à chaque étape, la ville qui a le plus petit nombre au crayon, (\d+) fois$/, async function (n) {
  const p = await this.p();
  for (let k = 0; k < +n; k++) {
    const c = await auCrayon(p);
    if (!c.length) { verifier(k === 0, 'plus aucun nombre au crayon'); const [a] = await numeros(p, ['A']); await toucherVille(p, a); continue; }
    c.sort((u, v) => u.d - v.d);
    await toucherVille(p, c[0].i);
  }
});
When('je touche la ville qui a le plus grand nombre au crayon', async function () {
  const p = await this.p();
  const c = await auCrayon(p);
  verifier(c.length > 1, 'il faut au moins deux nombres au crayon');
  c.sort((u, v) => v.d - u.d);
  verifier(c[0].d > c[c.length - 1].d, 'tous les nombres au crayon sont égaux');
  await toucherVille(p, c[0].i);
});

// ---------------- Le film d'une méthode, sous la carte ----------------
When(/^je touche « (.+) » dans le film de la carte$/, async function (t) {
  const p = await this.p();
  const b = p.locator('.appli-villes .film-villes:not(.cache) button', { hasText: t }).first();
  verifier(await b.count(), `pas de bouton « ${t} » dans le film`);
  await b.scrollIntoViewIfNeeded(); await b.click(); await p.waitForTimeout(120);
});
Then(/^le compteur du film de la carte affiche « (.+) »$/, async function (t) {
  egal(net(await (await this.p()).textContent('.appli-villes .film-villes:not(.cache) .film-compte')), t, 'le compteur du film');
});
Then('aucun film n\'est lancé sous la carte', async function () {
  egal(await (await this.p()).locator('.appli-villes .film-villes:not(.cache)').count(), 0, 'films affichés');
});

// ---------------- L'hypothèse dont le résultat sort de mon essai ----------------
Then('mon hypothèse est verrouillée et attend la fin de mon essai : « On regarde… »', async function () {
  const p = await this.p();
  const h = p.locator('.hypothese:visible').first();
  contient(net(await h.locator('.hyp-attente').first().textContent()), 'On regarde…', 'sous mon hypothèse');
  egal(await h.locator('.hyp-comparaison').count(), 0, 'comparaisons déjà affichées');
});
