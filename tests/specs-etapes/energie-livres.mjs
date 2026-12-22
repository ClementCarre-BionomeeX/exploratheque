// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs du rayon ⚡ L'énergie (specs/energie/*.feature), à l'écran : ce que les étapes communes
// (commun-livre.mjs, commun-hypothese.mjs) ne savent pas dire. Tout passe par de vrais gestes (clics) et par ce qui
// est VISIBLE : les grosses valeurs de l'appli (étiquette : valeur), les boutons et curseurs qui attendent
// l'hypothèse (grisés), les dessins floutés, les chaînes de maillons, les graphiques qu'on lit en les touchant,
// la roue du moteur à chaleur, le rangement des huit exemples.
import { Then, When } from '@cucumber/cucumber';
import { verifier, egal, net } from './monde.mjs';

const APPLI = '.page-droite .appli';
/** Un nombre écrit à la française (« 1 634,5 », « −273,15 ») */
export const nbFr = (t) => Number(String(t).replace(/[\s  ]/g, '').replace(',', '.').replace('−', '-'));

// ===================== Les grosses valeurs de l'appli (une étiquette, sa valeur en gras) =====================
/** Les paires [étiquette, valeur] visibles ; les exposants (<sup>) sont lus en chiffres du haut : 10²⁹ */
const VALEURS = (sel) => {
  const HAUT = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const propre = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
  const l = [];
  for (const d of document.querySelectorAll(`${sel} .grands-en > div`)) {
    if (!d.getClientRects().length) continue;
    const b = d.querySelector('b');
    if (!b) continue;
    const c = b.cloneNode(true);
    for (const s of c.querySelectorAll('sup')) s.replaceWith([...s.textContent].map((x) => HAUT[x] ?? x).join(''));
    for (const a of c.querySelectorAll('a.source-en')) a.remove();
    l.push([propre([...d.childNodes].filter((n) => n !== b).map((n) => n.textContent).join(' ')), propre(c.textContent)]);
  }
  return l;
};
async function valeur(monde, etiquette) {
  const l = await (await monde.p()).evaluate(VALEURS, APPLI);
  const x = l.find(([e]) => e === net(etiquette));
  return { v: x ? x[1] : null, l };
}
/** Attendre qu'une valeur satisfasse une condition (les applis animent : on relit) */
async function attendreValeur(monde, etiquette, ok, quoi, ms = 20000) {
  const p = await monde.p();
  const fin = Date.now() + ms;
  for (;;) {
    const { v, l } = await valeur(monde, etiquette);
    if (v !== null && ok(v)) return v;
    if (Date.now() > fin) throw new Error(`l'appli n'affiche pas ${quoi} pour « ${etiquette} » ; on y lit : ${l.map(([e, x]) => `${e} = ${x}`).join(' | ') || 'aucune valeur'}`);
    await p.waitForTimeout(150);
  }
}
Then(/^l'appli de l'énergie affiche « (.+) » : « (.+) »$/, async function (e, v) { await attendreValeur(this, e, (x) => x === net(v), `« ${net(v)} »`); });
Then(/^l'appli de l'énergie n'affiche pas encore « (.+) »$/, async function (e) {
  await (await this.p()).waitForTimeout(250);
  const { v } = await valeur(this, e);
  verifier(v === null, `l'appli affiche déjà « ${e} » : « ${v} »`);
});
Then(/^l'appli de l'énergie affiche pour « (.+) » un nombre entre (-?[\d,  ]+) et (-?[\d,  ]+)$/, async function (e, a, b) {
  await attendreValeur(this, e, (x) => { const n = nbFr(x.match(/-?[\d  ]+(?:,\d+)?/)?.[0]); return n >= nbFr(a) && n <= nbFr(b); }, `un nombre entre ${a} et ${b}`);
});
/** Pour les simulations au hasard : on attend (une minute au plus) que la valeur passe sous ou sur un seuil */
Then(/^l'appli de l'énergie finit par afficher pour « (.+) » un nombre (inférieur|supérieur) à (-?[\d,  ]+)$/, async function (e, sens, s) {
  await attendreValeur(this, e, (x) => { const n = nbFr(x.match(/-?[\d  ]+(?:,\d+)?/)?.[0]); return sens === 'inférieur' ? n < nbFr(s) : n > nbFr(s); }, `un nombre ${sens} à ${s}`, 60000);
});
/** Deux valeurs lues au même instant, qui doivent être voisines (les deux blocs devenus tièdes) */
Then(/^l'appli de l'énergie finit par afficher pour « (.+) » et « (.+) » deux nombres à moins de ([\d,]+) l'un de l'autre$/, async function (e1, e2, ecart) {
  const p = await this.p();
  const lire = (x) => nbFr(x.match(/-?[\d  ]+(?:,\d+)?/)?.[0]);
  const fin = Date.now() + 60000;
  let a, b;
  for (;;) {
    a = (await valeur(this, e1)).v; b = (await valeur(this, e2)).v;
    if (a !== null && b !== null && Math.abs(lire(a) - lire(b)) < nbFr(ecart)) return;
    if (Date.now() > fin) throw new Error(`« ${e1} » = ${a} et « ${e2} » = ${b} : plus de ${ecart} d'écart`);
    await p.waitForTimeout(200);
  }
});
/** Le total d'une ligne de valeurs (« hauteur + mouvement + chaleur ») égale une autre valeur, à une unité d'arrondi près par terme */
Then(/^dans l'appli de l'énergie, « (.+) » font ensemble « (.+) »$/, async function (liste, total) {
  const noms = liste.split(' + ');
  const l = await (await this.p()).evaluate(VALEURS, APPLI);
  const lire = (e) => { const x = l.find(([n]) => n === net(e)); verifier(x, `pas de valeur « ${e} » dans l'appli`); return nbFr(x[1].match(/-?[\d  ]+(?:,\d+)?/)[0]); };
  const somme = noms.reduce((s, e) => s + lire(e), 0);
  verifier(Math.abs(somme - lire(total)) <= noms.length * 0.51, `${noms.join(' + ')} = ${somme}, mais « ${total} » = ${lire(total)}`);
});

// ===================== Ce qui attend l'hypothèse : boutons et curseurs grisés, dessins floutés =====================
const COMMANDE = ([nom, genre]) => {
  const propre = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
  const tous = [...document.querySelectorAll(genre === 'bouton' ? '.page-droite .appli button' : '.page-droite .appli input[type=range]')].filter((x) => x.getClientRects().length && !x.closest('.hypothese'));
  const x = tous.find((b) => (genre === 'bouton' ? propre(b.textContent) === nom : propre(b.getAttribute('aria-label')) === nom));
  return x ? { grise: x.disabled, attend: x.classList.contains('attend-hyp-en'), conseil: x.title } : null;
};
Then(/^(le bouton|le curseur) « (.+) » de l'appli attend mon hypothèse : il est grisé$/, async function (genre, nom) {
  const e = await (await this.p()).evaluate(COMMANDE, [net(nom), genre === 'le bouton' ? 'bouton' : 'curseur']);
  verifier(e, `pas de ${genre.slice(3)} « ${nom} » dans l'appli`);
  verifier(e.grise && e.attend, `${genre} « ${nom} » n'est pas grisé en attendant l'hypothèse`);
  egal(e.conseil, "Verrouille d'abord ton hypothèse (page de gauche)", 'le conseil lu au survol');
});
Then(/^(le bouton|le curseur) « (.+) » de l'appli est libéré$/, async function (genre, nom) {
  const p = await this.p();
  const fin = Date.now() + 10000;
  for (;;) {
    const e = await p.evaluate(COMMANDE, [net(nom), genre === 'le bouton' ? 'bouton' : 'curseur']);
    verifier(e, `pas de ${genre.slice(3)} « ${nom} » dans l'appli`);
    if (!e.grise && !e.attend) return;
    if (Date.now() > fin) throw new Error(`${genre} « ${nom} » est toujours grisé`);
    await p.waitForTimeout(150);
  }
});
/** Les morceaux floutés de l'appli (classe du rayon), vraiment brouillés à l'écran */
const FLOUS = () => [...document.querySelectorAll('.page-droite .appli .flou-hyp-en')].filter((x) => x.getClientRects().length).map((x) => getComputedStyle(x).filter.includes('blur'));
Then("le dessin de l'appli est flouté en attendant mon hypothèse", async function () {
  const l = await (await this.p()).evaluate(FLOUS);
  verifier(l.length > 0, "rien n'est flouté dans l'appli");
  verifier(l.every(Boolean), "un morceau marqué « à flouter » n'est pas brouillé à l'écran");
});
Then("plus rien n'est flouté dans l'appli de l'énergie", async function () {
  const p = await this.p();
  const fin = Date.now() + 10000;
  for (;;) {
    if ((await p.evaluate(FLOUS)).length === 0) return;
    if (Date.now() > fin) throw new Error("un morceau de l'appli est toujours flouté");
    await p.waitForTimeout(150);
  }
});
Then("rien n'est flouté ni grisé dans l'appli de l'énergie", async function () {
  const p = await this.p();
  await p.waitForTimeout(200);
  egal(await p.evaluate(() => document.querySelectorAll('.page-droite .appli .flou-hyp-en, .page-droite .appli .attend-hyp-en').length), 0, "morceaux de l'appli qui attendent une hypothèse");
});

// ===================== « C'est quoi, l'énergie ? » : les scènes, les formes, le rangement =====================
Then(/^la scène « (.+) » est entourée, et aucune autre$/, async function (t) {
  egal(await (await this.p()).locator(`${APPLI} .carte-en.choisie[data-scene] b`).allInnerTexts().then((l) => l.map(net)), [net(t)], 'les scènes entourées');
});
When(/^je touche la forme d'énergie « (.+) »$/, async function (nom) {
  const p = await this.p();
  const b = p.locator(`${APPLI} button[data-forme]`).filter({ has: p.locator('b', { hasText: new RegExp(`^${nom}$`) }) });
  verifier(await b.count() === 1, `pas de forme « ${nom} » à toucher`);
  await b.click();
  await p.waitForTimeout(200);
});
Then(/^les formes d'énergie entourées sont : (.+)$/, async function (liste) {
  egal(await (await this.p()).locator(`${APPLI} button[data-forme].choisie b`).allInnerTexts().then((l) => l.map(net)), liste.split(', '), 'les formes entourées');
});
/** La ligne d'un exemple à ranger, et dans cette ligne le bouton d'une forme (son nom est lu au survol : title) */
const caseRanger = (p, exemple, formeNom) => p.locator(`${APPLI} .ligne-ranger-en`).filter({ has: p.locator('b', { hasText: new RegExp(`^${exemple.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) }).locator(`button[title="${formeNom}"]`);
When(/^je range l'exemple « (.+) » dans la forme « (.+) »$/, async function (exemple, formeNom) {
  const p = await this.p();
  const b = caseRanger(p, exemple, formeNom);
  verifier(await b.count() === 1, `pas de case « ${formeNom} » pour l'exemple « ${exemple} »`);
  await b.click();
  await p.waitForTimeout(120);
});
When("je range les huit exemples ainsi :", async function (table) {
  const p = await this.p();
  for (const [exemple, formeNom] of table.raw()) {
    const b = caseRanger(p, exemple, formeNom);
    verifier(await b.count() === 1, `pas de case « ${formeNom} » pour l'exemple « ${exemple} »`);
    await b.click();
    await p.waitForTimeout(100);
  }
});
Then(/^pour l'exemple « (.+) », la forme entourée en vert est « (.+) »$/, async function (exemple, formeNom) {
  const p = await this.p();
  const l = await p.locator(`${APPLI} .ligne-ranger-en`).filter({ has: p.locator('b', { hasText: new RegExp(`^${exemple.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) }).locator('button.bonne-en').evaluateAll((bs) => bs.map((b) => b.title));
  egal(l, [formeNom], `la bonne forme de « ${exemple} »`);
});
Then("aucune forme n'est encore entourée en vert", async function () {
  egal(await (await this.p()).locator(`${APPLI} .ligne-ranger-en button.bonne-en`).count(), 0, 'formes entourées en vert');
});
Then("je ne peux plus changer mon rangement : toutes les cases sont grisées", async function () {
  const libres = await (await this.p()).locator(`${APPLI} .ligne-ranger-en button`).evaluateAll((bs) => bs.filter((b) => !b.disabled).length);
  egal(libres, 0, 'cases encore touchables');
});

// ===================== Les chaînes : poser des maillons, lire la chaîne =====================
/** Le nom d'un bouton de la palette ou d'un maillon : son texte sans l'icône ni la petite ligne « 💡 → ⚡ » */
const NOMS = (sel) => [...document.querySelectorAll(sel)].filter((x) => x.getClientRects().length).map((x) => ({
  nom: [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim(),
  grise: !!x.disabled, faux: x.classList.contains('faux'),
}));
async function boutonPalette(monde, nom) {
  const p = await monde.p();
  const l = await p.evaluate(NOMS, `${APPLI} .palette-en button`);
  const k = l.findIndex((x) => x.nom === net(nom));
  if (k < 0) throw new Error(`pas de « ${nom} » dans la palette (${l.map((x) => x.nom).join(' | ')})`);
  return p.locator(`${APPLI} .palette-en button:visible`).nth(k);
}
When(/^je pose « (.+) » dans ma chaîne$/, async function (nom) {
  const b = await boutonPalette(this, nom);
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await (await this.p()).waitForTimeout(150);
});
When(/^je pose dans ma chaîne, dans cet ordre : (.+)$/, async function (liste) {
  for (const nom of liste.split(' → ')) {
    const b = await boutonPalette(this, nom);
    await b.scrollIntoViewIfNeeded();
    await b.click();
    await (await this.p()).waitForTimeout(120);
  }
});
When("j'enlève le dernier maillon de ma chaîne", async function () {
  await (await boutonPalette(this, 'enlever')).click();
  await (await this.p()).waitForTimeout(150);
});
Then(/^ma chaîne montre : (.+)$/, async function (liste) {
  const p = await this.p();
  await p.waitForTimeout(150);
  egal((await p.evaluate(NOMS, `${APPLI} .chaine-en .maillon-en`)).map((x) => x.nom), liste.split(' → '), 'les maillons de la chaîne');
});
Then("ma chaîne est encore vide", async function () {
  egal((await (await this.p()).evaluate(NOMS, `${APPLI} .chaine-en .maillon-en`)).length, 0, 'maillons déjà posés');
});
Then(/^dans ma chaîne, les maillons marqués en rouge sont : (.+)$/, async function (liste) {
  egal((await (await this.p()).evaluate(NOMS, `${APPLI} .chaine-en .maillon-en`)).filter((x) => x.faux).map((x) => x.nom), liste.split(' ; '), 'les maillons en rouge');
});
Then("aucun maillon de ma chaîne n'est marqué en rouge", async function () {
  egal((await (await this.p()).evaluate(NOMS, `${APPLI} .chaine-en .maillon-en`)).filter((x) => x.faux).length, 0, 'maillons en rouge');
});
Then(/^dans la palette, « (.+) » (est grisé|peut être touché)$/, async function (nom, etat) {
  const l = await (await this.p()).evaluate(NOMS, `${APPLI} .palette-en button`);
  const x = l.find((y) => y.nom === net(nom));
  verifier(x, `pas de « ${nom} » dans la palette`);
  egal(x.grise, etat === 'est grisé', `« ${nom} » grisé`);
});
Then("toute la palette est grisée : je ne peux plus changer ma chaîne", async function () {
  const l = await (await this.p()).evaluate(NOMS, `${APPLI} .palette-en button`);
  verifier(l.length > 0, 'pas de palette');
  egal(l.filter((x) => !x.grise).map((x) => x.nom), [], 'boutons de la palette encore touchables');
});
Then(/^le bouton « (.+) » de l'appli est grisé$/, async function (nom) {
  const e = await (await this.p()).evaluate(COMMANDE, [net(nom), 'bouton']);
  verifier(e, `pas de bouton « ${nom} » dans l'appli`);
  verifier(e.grise, `le bouton « ${nom} » peut être touché`);
});
Then(/^le bouton « (.+) » de l'appli peut être touché$/, async function (nom) {
  const e = await (await this.p()).evaluate(COMMANDE, [net(nom), 'bouton']);
  verifier(e, `pas de bouton « ${nom} » dans l'appli`);
  verifier(!e.grise, `le bouton « ${nom} » est grisé`);
});

// ===================== Les graphiques qu'on lit en les touchant =====================
/** (les exposants, écrits en petit en haut dans la page, sont rendus par ⁰¹²³… pour se lire comme à l'écran) */
const lecture = async (monde) => net(await (await monde.p()).locator(`${APPLI} .lecture-valeur:visible`).first().evaluate((z) => {
  const haut = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
  const c = z.cloneNode(true);
  for (const x of c.querySelectorAll('sup')) x.replaceWith([...x.textContent].map((k) => haut[k] ?? k).join(''));
  return c.textContent;
}));
Then(/^la zone de lecture du graphique dit « (.+) »$/, async function (t) {
  const p = await this.p();
  const lisse = (x) => net(x).replace(/ ([,.])/g, '$1');
  const fin = Date.now() + 5000;
  let vu;
  for (;;) {
    vu = lisse(await lecture(this));
    if (vu === lisse(t)) return;
    if (Date.now() > fin) throw new Error(`la zone de lecture dit « ${vu} », pas « ${lisse(t)} »`);
    await p.waitForTimeout(150);
  }
});
/** Une barre horizontale, désignée par l'étiquette écrite à sa gauche */
When(/^je touche la barre « (.+) » du graphique$/, async function (nom) {
  const p = await this.p();
  const k = await p.evaluate(([sel, nom]) => {
    const propre = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
    const svg = [...document.querySelectorAll(`${sel} svg.barres-en`)].find((x) => x.getClientRects().length);
    if (!svg) return -2;
    return [...svg.querySelectorAll('text[text-anchor=end]')].map((t) => propre(t.textContent)).indexOf(nom);
  }, [APPLI, net(nom)]);
  verifier(k !== -2, "pas de graphique en barres dans l'appli");
  verifier(k >= 0, `pas de barre « ${nom} »`);
  await p.locator(`${APPLI} svg.barres-en:visible rect.lisible`).nth(k).click();
});
/** Une colonne, désignée par son rang à partir de la gauche (toutes n'ont pas d'étiquette écrite) */
When(/^je touche la (\d+)(?:re|e) colonne du graphique$/, async function (n) {
  const c = (await this.p()).locator(`${APPLI} svg.colonnes-en:visible g.lisible`);
  verifier(await c.count() >= +n, `le graphique n'a que ${await c.count()} colonnes`);
  await c.nth(+n - 1).click({ position: { x: 2, y: 40 } });
});
Then(/^le graphique a (\d+) colonnes$/, async function (n) {
  egal(await (await this.p()).locator(`${APPLI} svg.colonnes-en:visible g.lisible`).count(), +n, 'colonnes');
});
/** Une étiquette d'une règle (règle des énergies, règle du froid) */
When(/^je touche l'étiquette « (.+) » de la règle$/, async function (nom) {
  const p = await this.p();
  const k = await p.evaluate(([sel, nom]) => {
    const propre = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
    return [...document.querySelectorAll(`${sel} svg g.lisible`)].filter((g) => g.getClientRects().length).findIndex((g) => [...g.querySelectorAll('text')].some((t) => propre(t.textContent) === nom));
  }, [APPLI, net(nom)]);
  verifier(k >= 0, `pas d'étiquette « ${nom} » sur la règle`);
  await p.locator(`${APPLI} svg g.lisible:visible`).nth(k).locator('text').first().click();
});
Then(/^la règle montre (\d+) repères, du plus petit au plus grand de bas en haut$/, async function (n) {
  const l = await (await this.p()).evaluate((sel) => [...document.querySelectorAll(`${sel} svg g.lisible circle`)].map((c) => Number(c.getAttribute('cy'))), APPLI);
  egal(l.length, +n, 'repères');
  verifier(l.every((y, i) => i === 0 || y < l[i - 1]), 'les repères ne montent pas tous');
});
Then(/^sur la règle, les valeurs floutées sont celles de : (.+)$/, async function (liste) {
  const l = await (await this.p()).evaluate((sel) => {
    const propre = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
    return [...document.querySelectorAll(`${sel} svg g.lisible`)].filter((g) => g.matches('.flou-hyp-en') || g.querySelector('.flou-hyp-en')).map((g) => propre(g.querySelector('text').textContent));
  }, APPLI);
  egal(l.sort(), liste.split(' ; ').map(net).sort(), 'les repères floutés');
});
/** Le diagramme des flèches d'énergie : la flèche verte (ce qui sert), les rouges (la chaleur), les jaunes (ce qui continue) */
const COULEURS = { verte: '#2e8b57', rouge: '#d0402a' };
When(/^je touche la flèche verte du diagramme$/, async function () {
  await (await this.p()).locator(`${APPLI} svg.sankey-en:visible path.lisible[fill="${COULEURS.verte}"]`).click();
});
When(/^je touche la (\d+)(?:re|e) flèche (rouge|jaune) du diagramme$/, async function (n, c) {
  const sel = c === 'rouge' ? `path.lisible[fill="${COULEURS.rouge}"]` : 'path.lisible[fill="#f0b030"], path.lisible[fill="#f0c050"]';
  const l = (await this.p()).locator(`${APPLI} svg.sankey-en:visible`).locator(sel);
  verifier(await l.count() >= +n, `le diagramme n'a que ${await l.count()} flèches ${c}s`);
  // (une flèche est une forme coudée, parfois très fine : on cherche un point qui tombe vraiment dessus, et on le touche)
  const p = await this.p();
  await l.nth(+n - 1).scrollIntoViewIfNeeded();
  const point = await l.nth(+n - 1).evaluate((f) => {
    const b = f.getBoundingClientRect();
    for (let i = 1; i < 40; i++) for (let j = 1; j < 40; j++) {
      const x = b.left + (b.width * i) / 40, y = b.top + (b.height * j) / 40;
      if (document.elementFromPoint(x, y) === f) return { x, y };
    }
    return null;
  });
  verifier(point, `aucun point de la ${n}e flèche ${c} ne peut être touché`);
  await p.mouse.click(point.x, point.y);
});
Then(/^le diagramme écrit : (.+)$/, async function (liste) {
  const l = await (await this.p()).locator(`${APPLI} svg.sankey-en:visible text`).allTextContents();
  const vus = l.map(net);
  for (const t of liste.split(' ; ')) verifier(vus.includes(net(t)), `le diagramme n'écrit pas « ${t} » ; il écrit : ${vus.join(' | ')}`);
});

// ===================== Le moteur à chaleur : sa roue =====================
/** L'angle de la roue (lu sur le dessin), deux fois de suite */
async function angles(monde, ms = 700) {
  const p = await monde.p();
  const lire = () => p.evaluate((sel) => {
    const roue = [...document.querySelectorAll(`${sel} svg g[transform^="translate"] > g`)].find((g) => g.getClientRects().length);
    if (!roue) return null;
    const m = /rotate\(([-\d.]+)\)/.exec(roue.getAttribute('transform') || '');
    return m ? Number(m[1]) : 0;
  }, APPLI);
  const a = await lire();
  await p.waitForTimeout(ms);
  return [a, await lire()];
}
Then("la roue du moteur à chaleur tourne", async function () {
  const [a, b] = await angles(this);
  verifier(a !== null, "pas de roue dans l'appli");
  verifier(b > a + 5, `la roue ne tourne pas (angle ${a} puis ${b})`);
});
Then("la roue du moteur à chaleur ne tourne pas", async function () {
  const [a, b] = await angles(this);
  verifier(a !== null, "pas de roue dans l'appli");
  egal(b, a, "l'angle de la roue, 0,7 seconde plus tard");
});
Then(/^la roue du moteur à chaleur tourne plus vite à (-?\d+) °C qu'à (-?\d+) °C de source chaude$/, async function (haut, bas) {
  const p = await this.p();
  const regler = async (v) => {
    const c = p.locator(`${APPLI} input[aria-label="Température de la source chaude"]`);
    await c.evaluate((x, v) => { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await p.waitForTimeout(200);
  };
  await regler(+bas); const [a1, b1] = await angles(this, 900);
  await regler(+haut); const [a2, b2] = await angles(this, 900);
  verifier(b2 - a2 > (b1 - a1) * 1.2, `la roue a tourné de ${b1 - a1}° à ${bas} °C et de ${b2 - a2}° à ${haut} °C`);
});

// ===================== Les boîtes de billes =====================
Then(/^la boîte de l'appli contient (\d+) billes$/, async function (n) {
  const p = await this.p();
  const fin = Date.now() + 5000;
  let k;
  for (;;) {
    k = await p.locator(`${APPLI} svg.boite-en:visible circle`).count();
    if (k === +n) return;
    if (Date.now() > fin) throw new Error(`la boîte contient ${k} billes, pas ${n}`);
    await p.waitForTimeout(150);
  }
});
/** Le rapport des vitesses des billes de deux boîtes : dans chaque boîte, le plus long chemin fait par une bille pendant le même court instant (celle qui n'a pas rebondi) */
async function rapportVitesses(monde, chaud, froid) {
  const p = await monde.p();
  const lire = () => p.evaluate((sel) => [...document.querySelectorAll(`${sel} svg.agitation-en`)].map((s) => ({ nom: s.querySelector('text')?.textContent || '', pts: [...s.querySelectorAll('circle')].map((c) => [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]) })), APPLI);
  const rapports = [];
  for (let essai = 0; essai < 5; essai++) {
    const a = await lire();
    await p.waitForTimeout(100);
    const b = await lire();
    const chemin = (nom) => { const i = a.findIndex((x) => x.nom.includes(`${nom} °C`)); verifier(i >= 0, `pas de boîte « eau à ${nom} °C »`); return Math.max(...a[i].pts.map(([x, y], k) => Math.hypot(b[i].pts[k][0] - x, b[i].pts[k][1] - y))); };
    rapports.push(chemin(chaud) / chemin(froid));
  }
  return rapports.sort((x, y) => x - y)[2]; // la médiane de cinq mesures
}
Then(/^les billes de l'eau à (\d+) °C vont plus vite que celles de l'eau à (\d+) °C$/, async function (chaud, froid) {
  const r = await rapportVitesses(this, chaud, froid);
  verifier(r > 1.05, `les billes chaudes ne vont que ${r} fois plus vite`);
});
Then(/^les billes de l'eau à (\d+) °C vont au moins une fois et demie plus vite que celles de l'eau à (\d+) °C$/, async function (chaud, froid) {
  const r = await rapportVitesses(this, chaud, froid);
  verifier(r >= 1.5, `les billes chaudes ne vont que ${r} fois plus vite`);
});
Then(/^les billes de l'appli (bougent|ne bougent presque plus)$/, async function (etat) {
  const p = await this.p();
  const lire = () => p.evaluate((sel) => [...document.querySelectorAll(`${sel} svg.agitation-en circle`)].map((c) => [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]), APPLI);
  const a = await lire();
  await p.waitForTimeout(200);
  const b = await lire();
  verifier(a.length > 0, "pas de billes dans l'appli");
  const moyenne = a.reduce((s, [x, y], k) => s + Math.hypot(b[k][0] - x, b[k][1] - y), 0) / a.length;
  // à 293 K une bille fait environ 30 pixels en 0,2 s ; à 3 ou 5 K, 3 ou 4
  if (etat === 'bougent') verifier(moyenne > 12, `les billes n'avancent que de ${moyenne} pixels`);
  else verifier(moyenne < 8, `les billes avancent encore de ${moyenne} pixels`);
});

// ===================== Les liens vers d'autres livres, et les sources =====================
Then(/^la page de gauche renvoie vers le livre « (.+) » par le lien « (.+) »$/, async function (titre, texte) {
  const p = await this.p();
  const a = p.locator('.page-gauche .texte a', { hasText: texte }).first();
  verifier(await a.count(), `pas de lien « ${texte} » dans la page de gauche`);
  const href = await a.getAttribute('href');
  const { cheminLivre } = await import('./commun-livre.mjs');
  egal(href, `livre.html?l=${cheminLivre(titre)}`, `où mène le lien « ${texte} »`);
});
Then(/^la page de gauche cite (\d+) sources?, toutes vers une révision datée de Wikipédia$/, async function (n) {
  const l = await (await this.p()).locator('.page-gauche .texte a.source-en:visible').evaluateAll((as) => as.map((a) => a.href));
  egal(l.length, +n, 'liens [source] visibles');
  for (const h of l) verifier(/^https:\/\/(en|fr)\.wikipedia\.org\/w\/index\.php\?oldid=\d+$/.test(h), `une source ne mène pas à une révision datée : ${h}`);
});
Then("la fin du livre de l'énergie n'annonce aucun parcours", async function () {
  const p = await this.p();
  const fin = p.locator('.page-gauche .texte .fin-parcours');
  await fin.first().waitFor({ timeout: 30000 });
  const t = net(await fin.first().innerText());
  verifier(!t.includes('Dans le parcours'), `la fin du livre annonce un parcours : « ${t} »`);
});

// ===================== L'atelier « La machine à énergie » =====================
Then(/^le message sous ma chaîne dit « (.+) »$/, async function (t) {
  const p = await this.p();
  await p.waitForTimeout(150);
  egal(net(await p.locator(`${APPLI} .chaine-en + .note-en`).first().textContent()), net(t), 'le message sous la chaîne');
});
When(/^je choisis la source « (.+) » de l'atelier libre$/, async function (nom) {
  const p = await this.p();
  const b = p.locator(`${APPLI} button[data-source]`, { hasText: nom }).first();
  verifier(await b.count(), `pas de source « ${nom} »`);
  await b.click();
  await p.waitForTimeout(150);
});
Then(/^la source choisie de l'atelier libre est « (.+) »$/, async function (nom) {
  const l = await (await this.p()).locator(`${APPLI} button[data-source][aria-pressed="true"]`).allTextContents();
  egal(l.map(net), [net(nom)], 'la source enfoncée');
});
Then(/^les sources de l'atelier libre sont : (.+)$/, async function (liste) {
  egal((await (await this.p()).locator(`${APPLI} button[data-source]`).allTextContents()).map(net), liste.split(' ; ').map(net), 'les sources');
});
Then("je ne peux plus changer de source : les boutons des sources sont grisés", async function () {
  const l = await (await this.p()).locator(`${APPLI} button[data-source]`).evaluateAll((bs) => bs.map((b) => b.disabled));
  verifier(l.length > 0 && l.every(Boolean), `sources encore touchables : ${JSON.stringify(l)}`);
});
Then(/^sous ma chaîne, chaque maillon rappelle ce qu'il garde : (.+)$/, async function (liste) {
  const l = await (await this.p()).locator(`${APPLI} .chaine-en .maillon-en small`).allTextContents();
  egal(l.map(net), liste.split(' ; ').map(net), 'les petites lignes des maillons');
});

// ===================== Les boîtes à deux moitiés (livres de l'entropie) =====================
Then(/^dans la boîte, « à gauche » et « à droite » font ensemble (\d+) billes$/, async function (n) {
  const l = await (await this.p()).evaluate(VALEURS, APPLI);
  const lire = (e) => { const x = l.find(([k]) => k === e); verifier(x, `pas de valeur « ${e} »`); return Number(x[1]); };
  egal(lire('à gauche') + lire('à droite'), +n, 'billes des deux côtés');
});
Then(/^le compteur « (.+) » de l'appli (avance|ne bouge plus)$/, async function (e, etat) {
  const p = await this.p();
  const lire = async () => { const { v } = await valeur(this, e); verifier(v !== null, `pas de compteur « ${e} »`); return nbFr(v.match(/-?[\d\u00a0\u202f ]+(?:,\d+)?/)[0]); };
  if (etat === 'avance') {
    const a = await lire();
    const fin = Date.now() + 15000;
    for (;;) { await p.waitForTimeout(300); if (await lire() > a) return; if (Date.now() > fin) throw new Error(`« ${e} » reste à ${a}`); }
  }
  await p.waitForTimeout(400);
  const a = await lire();
  await p.waitForTimeout(1200);
  egal(await lire(), a, `« ${e} » après une seconde`);
});
Then(/^le choix « (.+) » de l'appli est enfoncé, et lui seul$/, async function (nom) {
  const l = await (await this.p()).locator(`${APPLI} button[aria-pressed="true"]:visible`).allTextContents();
  egal(l.map(net), [net(nom)], 'les boutons enfoncés');
});

// ===================== L'échelle de la qualité (livre « L'énergie de bonne qualité ») =====================
Then(/^la marche « (.+) » de l'échelle de la qualité est mise en avant, les autres pâlies$/, async function (nom) {
  const l = await (await this.p()).evaluate((sel) => {
    const propre = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
    const svg = [...document.querySelectorAll(`${sel} svg`)].find((x) => x.getClientRects().length);
    const rects = [...svg.querySelectorAll('rect')], textes = [...svg.querySelectorAll('text.blanc')];
    return rects.map((r, i) => [propre(textes[i]?.textContent), Number(r.getAttribute('opacity') ?? 1)]);
  }, APPLI);
  egal(l.filter(([, o]) => o === 1).map(([t]) => t), [net(nom)], 'les marches en pleine couleur');
  verifier(l.length === 4 && l.filter(([, o]) => o < 0.5).length === 3, `les autres marches ne sont pas pâlies : ${JSON.stringify(l)}`);
});
/** Un curseur poussé vers une valeur que l'appli peut refuser (on ne vérifie pas ici où il s'arrête : c'est l'objet du « Alors ») */
When(/^le curseur « (.+) » de l'appli est poussé vers (-?\d+)$/, async function (nom, v) {
  const p = await this.p();
  const c = p.locator(`${APPLI} input[type=range][aria-label="${nom}"]`);
  verifier(await c.count(), `pas de curseur « ${nom} »`);
  await c.evaluate((x, v) => { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  await p.waitForTimeout(150);
});
Then(/^le curseur « (.+) » de l'appli s'est arrêté sur (-?\d+)$/, async function (nom, v) {
  egal(Number(await (await this.p()).locator(`${APPLI} input[type=range][aria-label="${nom}"]`).inputValue()), +v, `le curseur « ${nom} »`);
});
