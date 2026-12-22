// SPDX-License-Identifier: LGPL-3.0-or-later
// Les étapes des specs téléphone (specs/telephone/*.feature). Elles mesurent de vraies choses à l'écran :
// la place des barres, ce qui défile, la taille des cibles, le nombre de touchers. Ce qu'elles cherchent dans la page
// est écrit dans specs/telephone/CONTRAT.md (et recopié dans telephone-mesures.mjs : C).
import { Given, When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { ecran, ecranNomme, toucher, duContrat, absent, boite, glisser, mesureDuLivre, C, ECRANS, verifier, egal, net, contient, imp, RACINE, base } from './telephone-monde.mjs';
import { installer, QUATRE_ECRANS, CIBLE_MIN, ENTREES_MENU } from './telephone-mesures.mjs';

const NOMS_ECRANS = Object.keys(ECRANS).join('|');
const px = (x) => `${Math.round(x)} px`;
const TAILLE = { 'petit téléphone en portrait': '360×740', 'petit téléphone en paysage': '740×360', 'grand téléphone en portrait': '412×915', 'grand téléphone en paysage': '915×412' };

// =====================================================================================================
// Les écrans
// =====================================================================================================
Given(new RegExp(`^(?:un|une) (${NOMS_ECRANS})$`), async function (nom) { await ecranNomme(this, nom); });
Given(/^un écran de (\d+) × (\d+), (tactile|à la souris)(?:, dans un navigateur qui se présente comme un (iPhone|ordinateur de bureau))?$/, async function (l, h, doigt, ua) {
  await ecran(this, { l: +l, h: +h, tactile: doigt === 'tactile', ua: ua || null });
});
When("je tourne l'appareil", async function () {
  const p = await this.p();
  const { l, h } = this.v.ecran;
  await p.setViewportSize({ width: h, height: l });
  this.v.ecran = { ...this.v.ecran, l: h, h: l };
  await p.waitForTimeout(400);
});
Given("l'étagère ouverte", async function () {
  const p = await this.p();
  await p.goto(`${base()}/index.html`, { waitUntil: 'networkidle' });
  await p.waitForSelector('#meuble .rayon');
  const qj = p.locator('.qui-joue .joueur-choisir').first();
  if (await qj.count()) { await qj.click(); await p.waitForTimeout(400); await p.waitForLoadState('networkidle').catch(() => {}); }
  this.v.touchers = 0;
});
Given(/^la page « (Parcours|Crédits) » ouverte$/, async function (nom) {
  const p = await this.p();
  await p.goto(`${base()}/${nom === 'Parcours' ? 'parcours.html' : 'credits.html'}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(300);
  this.v.touchers = 0;
});
Given('je compte mes touchers à partir de maintenant', function () { this.v.touchers = 0; });
Then(/^il m'a fallu (\d+) touchers? au plus$/, function (n) { verifier(this.v.touchers <= +n, `il a fallu ${this.v.touchers} touchers (au plus ${n} attendus)`); });

// =====================================================================================================
// La détection
// =====================================================================================================
const estTelephone = (p) => p.evaluate(() => document.documentElement.dataset.ecran === 'telephone');
Then(/^le site prend la mise en page (téléphone|habituelle)$/, async function (laquelle) {
  const p = await this.p();
  const tel = await estTelephone(p);
  if (laquelle === 'téléphone') {
    verifier(tel, `contrat téléphone : <html> ne porte pas data-ecran="telephone" à ${this.v.ecran.l}×${this.v.ecran.h} (${this.v.ecran.tactile ? 'tactile' : 'souris'})`);
    await duContrat(this, C.navigation, 'la barre de navigation');
    await duContrat(this, C.barrePages, 'la barre des pages');
  } else {
    verifier(!tel, `<html> porte data-ecran="telephone" à ${this.v.ecran.l}×${this.v.ecran.h} (${this.v.ecran.tactile ? 'tactile' : 'souris'}) : ce n'est pas un téléphone`);
    await absent(this, `${C.navigation}, ${C.barrePages}`, 'une barre de téléphone');
    verifier(await p.locator('.barre-livre').isVisible(), "la barre du haut habituelle n'est plus à l'écran");
  }
});
Then('la règle de détection est la même dans la feuille de style et dans le programme', function () {
  const lire = (f) => { const c = path.join(RACINE, f); verifier(fs.existsSync(c), `contrat téléphone : ${f} n'existe pas`); return fs.readFileSync(c, 'utf8'); };
  const REGLE = '(max-width: 600px), (max-height: 500px) and (pointer: coarse)';
  const sansEspaces = (s) => s.replace(/\s+/g, '');
  verifier(sansEspaces(lire('commun/style.css')).includes(sansEspaces(`@media ${REGLE}`)), `commun/style.css n'a pas de bloc « @media ${REGLE} »`);
  verifier(sansEspaces(lire('commun/telephone.js')).includes(sansEspaces(REGLE)), `commun/telephone.js ne contient pas la règle « ${REGLE} »`);
});
Then("le programme du site ne lit jamais le nom du navigateur", function () {
  const fautifs = [];
  const voir = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const c = path.join(d, f.name); if (f.isDirectory()) voir(c); else if (/\.(js|mjs|html)$/.test(f.name) && /navigator\.(userAgent|platform|vendor|userAgentData)|maxTouchPoints/.test(fs.readFileSync(c, 'utf8'))) fautifs.push(path.relative(RACINE, c)); } };
  voir(path.join(RACINE, 'commun'));
  for (const f of ['index.html', 'livre.html', 'parcours.html']) if (/navigator\.(userAgent|platform|vendor|userAgentData)/.test(fs.readFileSync(path.join(RACINE, f), 'utf8'))) fautifs.push(f);
  egal(fautifs, [], 'fichiers qui lisent le nom du navigateur');
});

// =====================================================================================================
// La mise en page habituelle (tablette, ordinateur) : rien ne doit bouger
// =====================================================================================================
Then(/^le texte et l'appli sont (côte à côte|l'un au-dessus de l'autre)$/, async function (comment) {
  const p = await this.p();
  const g = await boite(p.locator(C.lire)), d = await boite(p.locator(C.faire));
  verifier(g.l > 50 && d.l > 50 && g.h > 50 && d.h > 50, 'le texte ou l\'appli n\'est pas à l\'écran');
  if (comment === 'côte à côte') verifier(g.droite <= d.x + 2 && Math.abs(g.y - d.y) < 4, `le texte (${px(g.x)}–${px(g.droite)}) et l'appli (${px(d.x)}–${px(d.droite)}) ne sont pas côte à côte`);
  else verifier(g.bas <= d.y + 2 && Math.abs(g.x - d.x) < 4, `le texte (haut ${px(g.y)}, bas ${px(g.bas)}) n'est pas au-dessus de l'appli (haut ${px(d.y)})`);
});
Then(/^la barre du haut habituelle montre (.+)$/, async function (liste) {
  const p = await this.p();
  const texte = net(await p.locator('.barre-livre').innerText());
  for (const m of liste.matchAll(/« ([^»]+) »/g)) verifier(texte.includes(net(m[1])), `la barre du haut ne montre pas « ${m[1]} » ; elle montre « ${texte} »`);
});
Then(/^sous le texte, je trouve (.+)$/, async function (liste) {
  const p = await this.p();
  const nav = p.locator('.page-gauche .nav-pages');
  verifier(await nav.isVisible(), 'la navigation sous le texte n\'est pas à l\'écran');
  const texte = net(await nav.innerText());
  for (const m of liste.matchAll(/« ([^»]+) »/g)) verifier(texte.includes(net(m[1])), `sous le texte, pas de « ${m[1]} » ; on lit « ${texte} »`);
});
Then(/^le bouton « (▲ Replier|⤢ Agrandir) » est à l'écran$/, async function (nom) {
  verifier(await (await this.p()).locator(nom.includes('Replier') ? '.page-gauche .rabat' : '.barre-livre button', { hasText: nom }).first().isVisible(), `le bouton « ${nom} » n'est pas à l'écran`);
});
Then("aucune barre de téléphone n'est à l'écran", async function () {
  await absent(this, `${C.navigation}, ${C.barrePages}, ${C.ongletLire}, ${C.ongletFaire}, ${C.menu}`, 'une barre de téléphone');
});
Then('rien ne dépasse en largeur', async function () {
  const d = await (await this.p()).evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);
  verifier(d <= 0, `la page dépasse de ${d} px en largeur`);
});

// =====================================================================================================
// Les barres
// =====================================================================================================
const BARRES = { 'de navigation': [C.navigation, 'la barre de navigation'], 'des pages': [C.barrePages, 'la barre des pages'] };
Then(/^la barre (de navigation|des pages) est (en haut|en bas|à gauche)(?:, sur toute la (?:largeur|hauteur))?$/, async function (laquelle, ou) {
  const p = await this.p();
  const [sel, quoi] = BARRES[laquelle];
  const b = await boite(await duContrat(this, sel, quoi));
  const { l, h } = this.v.ecran;
  if (ou === 'en haut') verifier(b.y <= 1 && b.x <= 1 && b.l >= l - 2, `${quoi} n'est pas en haut sur toute la largeur (x ${px(b.x)}, y ${px(b.y)}, large de ${px(b.l)} sur ${l})`);
  if (ou === 'en bas') verifier(b.bas >= h - 1 && b.bas <= h + 1 && b.x <= 1 && b.l >= l - 2, `${quoi} n'est pas en bas sur toute la largeur (bas ${px(b.bas)} sur ${h}, large de ${px(b.l)} sur ${l})`);
  if (ou === 'à gauche') {
    const bas = await boite(await duContrat(this, C.barrePages, 'la barre des pages'));
    verifier(b.x <= 1 && b.y <= 1 && b.bas >= bas.y - 2 && b.l < l / 4, `${quoi} n'est pas une gouttière à gauche (x ${px(b.x)}, y ${px(b.y)}, bas ${px(b.bas)}, large de ${px(b.l)})`);
  }
});
Then(/^la barre (de navigation|des pages) fait au plus (\d+) px de (haut|large)$/, async function (laquelle, n, sens) {
  const [sel, quoi] = BARRES[laquelle];
  const b = await boite(await duContrat(this, sel, quoi));
  const v = sens === 'haut' ? b.h : b.l;
  verifier(v <= +n + 0.5, `${quoi} fait ${px(v)} de ${sens} (au plus ${n})`);
});
const BOUTONS_NAV = { 'Bibliothèque': C.bibliotheque, 'Lire': C.ongletLire, 'Faire': C.ongletFaire, 'Menu': C.menu };
Then(/^la barre de navigation montre, (de gauche à droite|de haut en bas) : (.+)$/, async function (sens, liste) {
  const p = await this.p();
  await duContrat(this, C.navigation, 'la barre de navigation');
  const noms = [...liste.matchAll(/« ([^»]+) »/g)].map((m) => m[1]);
  const places = [];
  for (const n of noms) {
    verifier(BOUTONS_NAV[n], `bouton de barre inconnu : « ${n} »`);
    const loc = await duContrat(this, `${C.navigation} ${BOUTONS_NAV[n]}`, `« ${n} » dans la barre de navigation`);
    const nomDit = net(await loc.evaluate((e) => `${e.getAttribute('aria-label') || ''} ${e.textContent}`));
    verifier(nomDit.includes(n), `le bouton ${BOUTONS_NAV[n]} ne dit pas « ${n} » (il dit « ${nomDit} »)`);
    const b = await boite(loc);
    places.push(sens === 'de gauche à droite' ? b.x : b.y);
  }
  verifier(places.every((v, i) => i === 0 || v > places[i - 1]), `les boutons ne sont pas rangés ${sens} dans l'ordre ${noms.join(', ')} (positions ${places.map(Math.round).join(', ')})`);
});
Then(/^la barre des pages dit « (.+) »$/, async function (t) {
  egal(net(await (await duContrat(this, `${C.barrePages} ${C.numero}`, 'le numéro de page')).innerText()), net(t), 'le numéro de page');
});
Then(/^la barre des pages montre « ◀ », le numéro, les points et « ▶ »$/, async function () {
  for (const [s, q] of [[C.precedent, '« ◀ »'], [C.numero, 'le numéro de page'], [C.points, 'les points de progression'], [C.suivant, '« ▶ »']]) await duContrat(this, `${C.barrePages} ${s}`, `${q} dans la barre des pages`);
  const texte = net(await (await this.p()).locator(`${C.barrePages} ${C.numero}`).innerText());
  verifier(/^Page \d+\/\d+( · \d+\/\d+)?$/.test(texte), `le numéro de page s'écrit « Page 3/12 » ou « Page 3/12 · 1/2 » ; on lit « ${texte} »`);
});
Then(/^les points de progression montrent (\d+) pages, dont la page (\d+) allumée$/, async function (n, k) {
  const loc = await duContrat(this, `${C.barrePages} ${C.points}`, 'les points de progression');
  const l = await loc.evaluate((e) => [...e.children].map((i) => i.classList.contains('ici')));
  egal([l.length, l.indexOf(true) + 1, l.filter(Boolean).length], [+n, +k, 1], 'les points (nombre, page allumée, nombre de points allumés)');
});
const DISPARUS = {
  'le bouton « ⤢ Agrandir »': '.barre-livre button.petit', 'le bouton « ▲ Replier »': '.page-gauche .rabat', 'le 📚 flottant': '.page-droite .vers-bibliotheque',
  'la barre du haut habituelle': '.barre-livre', 'les onglets de chapitre': '.page-gauche nav.chapitres button', 'les boutons « ◀ Précédent » et « Suivant ▶ » sous le texte': '.page-gauche .nav-pages',
  'le bouton « 💾 Mes projets » de la barre': '.barre-livre .projets-bouton', 'le bouton du joueur': '.barre-livre .profil-bouton', 'le bandeau « plus confortable sur tablette »': C.bandeauTablette,
};
Then(new RegExp(`^(${Object.keys(DISPARUS).join('|')}) (?:n'est|ne sont) (?:pas|plus) à l'écran$`), async function (quoi) {
  verifier(await estTelephone(await this.p()), 'contrat téléphone : <html> ne porte pas data-ecran="telephone" (la mise en page téléphone n\'existe pas encore)');
  await absent(this, DISPARUS[quoi], quoi);
});
Then(/^le bouton « (◀|▶) » est (grisé|actif)$/, async function (b, etat) {
  const loc = await duContrat(this, b === '◀' ? C.precedent : C.suivant, `« ${b} »`);
  egal(await loc.isDisabled(), etat === 'grisé', `« ${b} » grisé`);
});
Then(/^le bouton « ▶ » dit « (.+) »$/, async function (t) {
  const loc = await duContrat(this, C.suivant, '« ▶ »');
  contient(await loc.evaluate((e) => `${e.getAttribute('aria-label') || ''} ${e.textContent}`), t, 'le bouton « ▶ »');
});

// =====================================================================================================
// Toucher les barres
// =====================================================================================================
When(/^je touche l'onglet « (Lire|Faire) »$/, async function (n) { await toucher(this, n === 'Lire' ? C.ongletLire : C.ongletFaire, `l'onglet « ${n} »`); });
When(/^je touche (◀|▶|☰|📚) dans les barres$/, async function (b) {
  await toucher(this, { '◀': C.precedent, '▶': C.suivant, '☰': C.menu, '📚': C.bibliotheque }[b], `« ${b} »`);
});
When(/^je touche (\d+) fois ▶ dans les barres$/, async function (n) { for (let k = 0; k < +n; k++) await toucher(this, C.suivant, '« ▶ »'); });
When(/^je glisse le doigt vers la (gauche|droite) sur (le texte|l'appli)$/, async function (sens, zone) { await glisser(this, zone === 'le texte' ? `${C.lire} .texte` : C.faire, sens); });
When(/^je touche le premier « Montre-moi » de la page$/, async function () {
  await toucher(this, (await this.p()).locator(`${C.lire} .texte button[data-action]`).first(), 'le premier « Montre-moi »');
});
When(/^j'avance avec ▶ jusqu'au premier « Montre-moi » de la page, sans défiler, et je le touche$/, async function () {
  // Le texte d'avant peut être long : le bouton est alors sur une sous-page suivante (même page du livre).
  const p = await this.p();
  const bouton = p.locator(`${C.lire} .texte button[data-action]`).first();
  if (!await bouton.count()) throw new Error('aucun « Montre-moi » sur cette page');
  const numero = async () => ((await p.locator(C.numero).first().textContent().catch(() => '')) || '').match(/\d+/)?.[0];
  const pageAvant = await numero();
  const aLEcran = async () => {
    if (!await bouton.isVisible()) return false;
    const b = await bouton.boundingBox(); const v = p.viewportSize();
    return !!b && b.y >= 0 && b.y + b.height <= v.height && b.x >= 0 && b.x + b.width <= v.width;
  };
  for (let k = 0; k < 8 && !await aLEcran(); k++) await toucher(this, C.suivant, 'le bouton ▶');
  if (!await aLEcran()) throw new Error('le premier « Montre-moi » reste hors de l\'écran après 8 ▶');
  if (pageAvant !== undefined && (await numero()) !== pageAvant) throw new Error(`▶ a changé de page (${pageAvant} → ${await numero()}) au lieu de passer à la sous-page suivante`);
  const avant = await p.evaluate(() => [document.scrollingElement.scrollTop, ...[...document.querySelectorAll('.texte')].map((e) => e.scrollTop)].join(','));
  await toucher(this, bouton, 'le premier « Montre-moi »');
  if (avant.split(',').some((x) => +x > 0)) throw new Error(`la page a défilé pour montrer le bouton (${avant})`);
});
When(/^le livre dit « (.+) » dans sa bulle$/, async function (t) { await (await this.p()).evaluate((x) => window.livre.dire(x, 'bon'), t); });
When(/^l'appli envoie le signal « (.+) » au livre$/, async function (s) { await (await this.p()).evaluate((x) => window.livre.signaler(x), s); await (await this.p()).waitForTimeout(200); });

// =====================================================================================================
// Les onglets Lire / Faire
// =====================================================================================================
/** Quelle part de l'écran (entre les barres) une zone occupe-t-elle, et est-elle touchable ? */
async function etatZone(monde, sel) {
  const p = await monde.p();
  return p.evaluate((s) => {
    const e = document.querySelector(s); if (!e) return null;
    const r = e.getBoundingClientRect();
    const l = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
    return { part: l * h / (innerWidth * innerHeight), inerte: !!e.closest('[inert]'), x: r.left, y: r.top, droite: r.right, bas: r.bottom };
  }, sel);
}
Then(/^l'onglet « (Lire|Faire) » est ouvert$/, async function (n) {
  const p = await this.p();
  const onglet = await duContrat(this, n === 'Lire' ? C.ongletLire : C.ongletFaire, `l'onglet « ${n} »`);
  const fin = Date.now() + 3000;
  for (;;) {
    const sel = await onglet.getAttribute('aria-selected');
    const marque = await p.locator(C.double).getAttribute('data-onglet');
    const ici = await etatZone(this, n === 'Lire' ? C.lire : C.faire), autre = await etatZone(this, n === 'Lire' ? C.faire : C.lire);
    const ok = sel === 'true' && marque === (n === 'Lire' ? 'lire' : 'faire') && ici.part > 0.5 && !ici.inerte && (autre.part < 0.02 || autre.inerte);
    if (ok) return;
    if (Date.now() > fin) throw new Error(`l'onglet « ${n} » n'est pas ouvert : aria-selected=${sel}, data-onglet=${marque}, sa moitié occupe ${Math.round(ici.part * 100)} % de l'écran${ici.inerte ? ' (inerte)' : ''}, l'autre ${Math.round(autre.part * 100)} %${autre.inerte ? ' (inerte)' : ''}`);
    await p.waitForTimeout(100);
  }
});
Then(/^(le texte|l'appli) occupe tout l'écran entre les barres$/, async function (zone) {
  const z = await etatZone(this, zone === 'le texte' ? C.lire : C.faire);
  const nav = await boite(await duContrat(this, C.navigation, 'la barre de navigation')), bas = await boite(await duContrat(this, C.barrePages, 'la barre des pages'));
  const { l } = this.v.ecran;
  const portrait = this.v.ecran.h > l;
  const gauche = portrait ? 0 : nav.droite, haut = portrait ? nav.bas : 0;
  verifier(Math.abs(z.x - gauche) <= 2 && Math.abs(z.y - haut) <= 2 && Math.abs(z.droite - l) <= 2 && z.bas <= bas.y + 2 && z.bas >= bas.y - 120,
    `${zone} va de (${px(z.x)}, ${px(z.y)}) à (${px(z.droite)}, ${px(z.bas)}) ; attendu de (${px(gauche)}, ${px(haut)}) à (${l} px, juste au-dessus de la barre des pages à ${px(bas.y)}, la bulle du livre peut se glisser entre les deux)`);
});
Then(/^l'onglet « Lire » (porte|ne porte pas|ne porte plus) le point ●$/, async function (etat) {
  const p = await this.p();
  await duContrat(this, C.ongletLire, 'l\'onglet « Lire »');
  const fin = Date.now() + 3000;
  for (;;) {
    const vu = await p.locator(C.pastille).evaluateAll((l) => l.some((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return !e.hidden && r.width > 0 && cs.visibility === 'visible' && cs.display !== 'none'; }));
    if (vu === (etat === 'porte')) return;
    if (Date.now() > fin) throw new Error(etat === 'porte' ? `contrat téléphone : pas de point ● visible sur l'onglet « Lire » (${C.pastille})` : 'le point ● est toujours sur l\'onglet « Lire »');
    await p.waitForTimeout(100);
  }
});
Then(/^la bulle du livre est à l'écran, juste au-dessus de la barre des pages$/, async function () {
  const p = await this.p();
  const b = await boite(p.locator('.bulle').first()), bas = await boite(await duContrat(this, C.barrePages, 'la barre des pages'));
  verifier(b.h > 0 && b.y >= 0 && b.bas <= bas.y + 1 && bas.y - b.bas < 8 && b.x >= 0 && b.droite <= this.v.ecran.l + 1, `la bulle (haut ${px(b.y)}, bas ${px(b.bas)}) n'est pas juste au-dessus de la barre des pages (haut ${px(bas.y)})`);
});

// =====================================================================================================
// Les sous-pages
// =====================================================================================================
async function ouJeSuis(monde) {
  const loc = await duContrat(monde, `${C.barrePages} ${C.numero}`, 'le numéro de page');
  const d = await loc.evaluate((e) => ({ page: e.dataset.page, pages: e.dataset.pages, sous: e.dataset.sousPage, total: e.dataset.sousPages, texte: e.textContent }));
  verifier(d.page && d.pages && d.sous && d.total, `contrat téléphone : ${C.numero} doit porter data-page, data-pages, data-sous-page et data-sous-pages (on lit ${JSON.stringify(d)})`);
  return { page: +d.page, pages: +d.pages, sous: +d.sous, total: +d.total, texte: net(d.texte) };
}
Then(/^la page est découpée en plusieurs sous-pages$/, async function () { const o = await ouJeSuis(this); verifier(o.total > 1, `la page ${o.page} n'a qu'une sous-page`); });
Then(/^la page tient en une seule sous-page$/, async function () { const o = await ouJeSuis(this); egal(o.total, 1, 'le nombre de sous-pages'); verifier(!o.texte.includes('·'), `le numéro ne devrait pas parler de sous-page : « ${o.texte} »`); });
Then(/^je suis à la page (\d+), (première|dernière) sous-page$/, async function (n, laquelle) {
  const o = await ouJeSuis(this);
  egal([o.page, o.sous], [+n, laquelle === 'première' ? 1 : o.total], `la page et la sous-page (sur ${o.total})`);
  egal(await (await this.p()).evaluate(() => window.livre.page + 1), +n, 'la page du livre');
});
Then(/^je suis (?:toujours )?à la page (\d+)$/, async function (n) { egal(await (await this.p()).evaluate(() => window.livre.page + 1), +n, 'la page du livre'); });
Then(/^le numéro de la barre des pages compte les sous-pages : « Page n\/N · a\/b »$/, async function () {
  const o = await ouJeSuis(this);
  egal(o.texte, `Page ${o.page}/${o.pages} · ${o.sous}/${o.total}`, 'le numéro de page');
});
When(/^je touche ▶ jusqu'à la dernière sous-page$/, async function () {
  let o = await ouJeSuis(this);
  const page = o.page;
  for (let k = 0; k < 20 && o.sous < o.total; k++) { await toucher(this, C.suivant, '« ▶ »'); o = await ouJeSuis(this); egal(o.page, page, 'la page (on ne doit pas changer de page avant la dernière sous-page)'); }
  egal(o.sous, o.total, 'la sous-page');
});
/** À la sous-page courante : le texte défile-t-il, et un bloc insécable est-il coupé par le bord ? */
const SOUS_PAGE = () => {
  const t = document.querySelector('.page-gauche .texte'); const c = t.getBoundingClientRect();
  const haut = Math.max(0, c.top), bas = Math.min(innerHeight, c.bottom), gauche = Math.max(0, c.left), droite = Math.min(innerWidth, c.right);
  const coupes = [];
  for (const e of t.querySelectorAll('.hypothese, figure, img, svg, table, button, h2, h3')) {
    if (e.closest('.cache') || (e.tagName !== 'FIGURE' && e.closest('figure, button, table')) && !e.matches('figure, table, button')) continue;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const dedansH = Math.min(r.bottom, bas) - Math.max(r.top, haut), dedansL = Math.min(r.right, droite) - Math.max(r.left, gauche);
    const vu = dedansH > 1 && dedansL > 1;
    const entier = r.top >= haut - 1 && r.bottom <= bas + 1 && r.left >= gauche - 1 && r.right <= droite + 1;
    if (vu && !entier) coupes.push((e.className && typeof e.className === 'string' ? `.${e.className.split(' ')[0]}` : e.tagName.toLowerCase()) + ` « ${e.textContent.trim().slice(0, 30)} »`);
  }
  return { defile: Math.max(0, t.scrollHeight - t.clientHeight), coupes, titre: (() => { const h = t.querySelector('h2'); if (!h) return true; const r = h.getBoundingClientRect(); return r.top >= haut - 1 && r.bottom <= bas + 1 && r.left >= gauche - 1 && r.right <= droite + 1; })() };
};
Then(/^chaque sous-page de la page tient à l'écran sans défiler, et rien n'y est coupé en deux \(boîte d'hypothèse, image, tableau, bouton, titre\)$/, async function () {
  const p = await this.p();
  let o = await ouJeSuis(this);
  verifier(o.sous === 1, 'il faut partir de la première sous-page');
  const soucis = [];
  for (let k = 1; k <= o.total; k++) {
    const s = await p.evaluate(SOUS_PAGE);
    if (s.defile > 2) soucis.push(`sous-page ${k}/${o.total} : le texte défile de ${s.defile} px`);
    if (s.coupes.length) soucis.push(`sous-page ${k}/${o.total} : coupé en deux : ${s.coupes.slice(0, 3).join(', ')}`);
    if (k === 1 && !s.titre) soucis.push('le titre de la page n\'est pas sur la première sous-page');
    if (k < o.total) { await toucher(this, C.suivant, '« ▶ »'); o = await ouJeSuis(this); }
  }
  egal(soucis, [], 'les sous-pages');
});
Then(/^je lis « (.+) » à l'écran, dans le texte$/, async function (t) {
  const p = await this.p();
  const vu = await p.evaluate((x) => {
    const net = (s) => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
    const z = document.querySelector('.page-gauche .texte'); const c = z.getBoundingClientRect();
    for (const e of z.querySelectorAll('p, li, h2, h3, div')) { if (!net(e.textContent).includes(x) || [...e.children].some((f) => net(f.textContent).includes(x))) continue; const r = e.getBoundingClientRect(); if (r.width > 0 && r.top >= Math.max(0, c.top) - 1 && r.bottom <= Math.min(innerHeight, c.bottom) + 1 && r.left >= -1 && r.right <= innerWidth + 1 && !e.closest('[inert]')) return true; }
    return false;
  }, net(t));
  verifier(vu, `« ${t} » n'est pas lisible à l'écran sans défiler`);
});

// =====================================================================================================
// Le menu ☰
// =====================================================================================================
Then(/^le menu est (ouvert|fermé)$/, async function (etat) {
  const p = await this.p();
  const b = await duContrat(this, C.menu, 'le bouton ☰');
  await p.waitForTimeout(150);
  const vu = await p.locator(C.panneauMenu).first().isVisible().catch(() => false);
  egal([await b.getAttribute('aria-expanded'), vu], [String(etat === 'ouvert'), etat === 'ouvert'], 'le menu (aria-expanded du bouton ☰, panneau visible)');
});
Then(/^le menu rappelle le titre du livre : « (.+) »$/, async function (t) { contient(await (await duContrat(this, C.panneauMenu, 'le panneau du menu')).innerText(), t, 'le menu'); });
Then(/^le menu propose, de haut en bas : (.+)$/, async function (liste) {
  const loc = await duContrat(this, C.panneauMenu, 'le panneau du menu');
  const attendu = [...liste.matchAll(/« ([^»]+) »/g)].map((m) => { verifier(ENTREES_MENU[m[1]], `entrée de menu inconnue : « ${m[1]} »`); return ENTREES_MENU[m[1]]; });
  const vues = await loc.evaluate((e) => [...e.querySelectorAll('[data-tel-menu]')].filter((x) => x.getBoundingClientRect().height > 0).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((x) => x.dataset.telMenu));
  egal(vues, attendu, 'les entrées du menu (data-tel-menu)');
});
Then(/^le menu tient à l'écran sans défiler$/, async function () {
  const loc = await duContrat(this, C.panneauMenu, 'le panneau du menu');
  const m = await loc.evaluate((e) => { const r = e.getBoundingClientRect(); return { d: e.scrollHeight - e.clientHeight, dedans: r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1 }; });
  verifier(m.d <= 2 && m.dedans, `le menu défile de ${m.d} px ou sort de l'écran`);
});
When(/^je touche « (.+) » dans le menu$/, async function (nom) {
  if (nom === '✖ Fermer') return toucher(this, C.fermerMenu, '« ✖ Fermer » du menu');
  verifier(ENTREES_MENU[nom], `entrée de menu inconnue : « ${nom} »`);
  return toucher(this, `${C.panneauMenu} [data-tel-menu="${ENTREES_MENU[nom]}"]`, `« ${nom} » dans le menu`);
});
Then(/^l'entrée « Mes projets » du menu dit le projet ouvert : « (.+) »$/, async function (t) {
  contient(await (await duContrat(this, `${C.panneauMenu} [data-tel-menu="mes-projets"]`, '« Mes projets » dans le menu')).innerText(), t, 'l\'entrée « Mes projets »');
});
When(/^je touche à côté du menu$/, async function () {
  const p = await this.p();
  const b = await boite(await duContrat(this, C.panneauMenu, 'le panneau du menu'));
  const { l, h } = this.v.ecran;
  const pt = b.x > 40 ? [b.x / 2, h / 2] : b.droite < l - 40 ? [(b.droite + l) / 2, h / 2] : b.bas < h - 40 ? [l / 2, (b.bas + h) / 2] : null;
  verifier(pt, 'le menu couvre tout l\'écran : il n\'y a pas d\'« à côté » où toucher');
  await p.touchscreen.tap(pt[0], pt[1]); this.v.touchers++;
  await p.waitForTimeout(250);
});
const OUVERTS = {
  'le sommaire': C.sommaire, 'l\'écran « Qui joue ? »': '.qui-joue[role="dialog"]', 'la galerie « Mes projets »': '.projets-fenetre', 'le carnet « 📒 Tes hypothèses »': '.hyp-historique',
};
Then(new RegExp(`^(${Object.keys(OUVERTS).map((k) => k.replace(/[?]/g, '\\?')).join('|')}) est à l'écran$`), async function (quoi) {
  const p = await this.p();
  await p.locator(OUVERTS[quoi]).first().waitFor({ state: 'visible', timeout: 4000 }).catch(() => { throw new Error(`${quoi} n'est pas à l'écran (${OUVERTS[quoi]})`); });
  const d = await p.locator(OUVERTS[quoi]).first().evaluate((e) => { const r = e.getBoundingClientRect(); return Math.max(0, -r.left, r.right - innerWidth); });
  verifier(d <= 1, `${quoi} dépasse de l'écran de ${px(d)} en largeur`);
});
Then(/^je suis sur la page des parcours$/, async function () {
  const p = await this.p();
  await p.waitForURL(/parcours\.html/, { timeout: 5000 }).catch(() => { throw new Error(`je ne suis pas sur parcours.html mais sur ${p.url()}`); });
});
Then(/^je suis sur l'étagère$/, async function () {
  const p = await this.p();
  await p.waitForSelector('#meuble .rayon', { timeout: 5000 }).catch(() => { throw new Error(`je ne suis pas sur l'étagère mais sur ${p.url()}`); });
});
Then(/^le sommaire liste les chapitres : (.+)$/, async function (liste) {
  const loc = await duContrat(this, C.sommaire, 'le sommaire');
  const vus = (await loc.locator('[data-page]').allInnerTexts()).map(net);
  const attendus = [...liste.matchAll(/« ([^»]+) »/g)].map((m) => m[1]);
  for (const a of attendus) verifier(vus.some((v) => v.includes(a)), `le sommaire n'a pas de chapitre « ${a} » (${vus.join(' | ')})`);
});
When(/^je touche le chapitre « (.+) » dans le sommaire$/, async function (t) {
  await toucher(this, (await this.p()).locator(`${C.sommaire} [data-page]`, { hasText: t }).first(), `le chapitre « ${t} » du sommaire`);
});

// =====================================================================================================
// Ce qui se mesure à l'écran courant
// =====================================================================================================
Then(/^(le texte|l'appli) ne défile pas$/, async function (zone) {
  const p = await this.p();
  await installer(p);
  const m = await p.evaluate((z) => (z === 'le texte' ? window.__tel.lire() : window.__tel.faire()), zone);
  verifier(m.visible, `${zone} n'est pas à l'écran`);
  verifier(m.defile <= 0 && m.depasse <= 0, `${zone} défile : ${Math.max(m.defile, m.depasse)} px de trop${m.qui ? ` (${m.qui})` : ''}`);
});
Then(/^toutes les cibles à l'écran font au moins 44 px$/, async function () {
  const p = await this.p();
  await installer(p);
  const m = await p.evaluate(() => window.__tel.accueil());
  verifier(m.cibles.total > 0, 'aucune cible à l\'écran');
  verifier(m.cibles.petites.length === 0, `${m.cibles.petites.length} cibles sur ${m.cibles.total} font moins de ${CIBLE_MIN} px : ${m.cibles.petites.slice(0, 8).join(' ; ')}`);
});
Then(/^toutes les cibles (de la barre de navigation|de la barre des pages|du menu|du tiroir) font au moins 44 px$/, async function (ou) {
  const sel = { 'de la barre de navigation': C.navigation, 'de la barre des pages': C.barrePages, 'du menu': C.panneauMenu, 'du tiroir': C.tiroir }[ou];
  const loc = await duContrat(this, sel, ou.replace(/^d[eu] /, ''));
  const petites = await loc.evaluate((e, min) => [...e.querySelectorAll('a[href], button, [role="tab"], [role="menuitem"], [role="button"], input, select')].filter((x) => x.getBoundingClientRect().width > 0)
    .map((x) => { const r = x.getBoundingClientRect(); return r.width < min - 0.5 || r.height < min - 0.5 ? `${(x.getAttribute('aria-label') || x.textContent).trim().slice(0, 20)} ${Math.round(r.width)}×${Math.round(r.height)}` : null; }).filter(Boolean), CIBLE_MIN);
  egal(petites, [], `cibles de moins de ${CIBLE_MIN} px`);
});

// =====================================================================================================
// Les tiroirs (réserve de blocs, palettes des labos) et « toucher pour choisir, toucher pour poser »
// =====================================================================================================
Then(/^le tiroir est (ouvert|fermé)$/, async function (etat) {
  const p = await this.p();
  const b = await duContrat(this, `${C.faire} ${C.tiroirBouton}`, 'le bouton du tiroir');
  await p.waitForTimeout(200);
  const vu = await p.locator(`${C.faire} ${C.tiroir}`).first().isVisible().catch(() => false);
  egal([await b.getAttribute('aria-expanded'), vu], [String(etat === 'ouvert'), etat === 'ouvert'], 'le tiroir (aria-expanded de son bouton, tiroir visible)');
});
Then(/^le bouton du tiroir dit « (.+) »$/, async function (t) { contient(await (await duContrat(this, `${C.faire} ${C.tiroirBouton}`, 'le bouton du tiroir')).evaluate((e) => `${e.getAttribute('aria-label') || ''} ${e.textContent}`), t, 'le bouton du tiroir'); });
When(/^je touche le bouton du tiroir$/, async function () { await toucher(this, `${C.faire} ${C.tiroirBouton}`, 'le bouton du tiroir'); });
/** Les blocs du programme (hors réserve) : leur nombre et la place du dernier */
const BLOCS = () => {
  const l = [...document.querySelectorAll('.page-droite .blocklySvg .blocklyBlockCanvas .blocklyDraggable')].filter((g) => !g.closest('.blocklyFlyout') && !g.closest('[data-tel="tiroir"]') && g.getBoundingClientRect().width > 0);
  const d = l[l.length - 1]; const r = d ? d.getBoundingClientRect() : null;
  const c = document.querySelector('.page-droite .blocklySvg:not(.blocklyFlyout) .blocklyBlockCanvas');
  const m = c && /scale\(([\d.]+)\)/.exec(c.getAttribute('transform') || '');
  return { n: l.length, dernier: r ? { x: r.left + Math.min(20, r.width / 2), y: r.top + Math.min(12, r.height / 2) } : null, echelle: m ? +m[1] : null };
};
const PLAN = () => { const e = document.querySelector('.page-droite [data-tel="plan"]'); return e ? { n: Number(e.dataset.pieces), ok: e.dataset.pieces !== undefined } : null; };
async function compte(monde, quoi) {
  const p = await monde.p();
  if (quoi === 'programme') return (await p.evaluate(BLOCS)).n;
  const pl = await p.evaluate(PLAN);
  verifier(pl && pl.ok, 'contrat téléphone : le plan de travail doit porter data-tel="plan" et data-pieces (le nombre de pièces posées)');
  return pl.n;
}
When(/^je touche (le premier bloc|la première pièce) du tiroir$/, async function (quoi) {
  const p = await this.p();
  const programme = quoi === 'le premier bloc';
  this.v.avant = await compte(this, programme ? 'programme' : 'plan');
  await duContrat(this, `${C.faire} ${C.tiroir}`, 'le tiroir');
  const loc = p.locator(programme ? `${C.faire} ${C.tiroir} .blocklyDraggable` : `${C.faire} ${C.tiroir} button`).first();
  if (!programme) { await toucher(this, loc, `${quoi} du tiroir`); return; }
  // Un bloc se touche par son bord, comme le ferait un doigt : son centre peut être la « bouche » vide d'un bloc en C.
  if (!await loc.count() || !await loc.isVisible()) throw new Error('contrat téléphone : le premier bloc du tiroir n\'est pas à l\'écran');
  // Le premier point (en partant du coin haut-gauche) où le doigt tombe vraiment sur le bloc.
  const pt = await loc.evaluate((bloc) => {
    const r = bloc.getBoundingClientRect();
    for (let y = 4; y < r.height; y += 4) for (let x = 4; x < r.width; x += 4) {
      const e = document.elementFromPoint(r.x + x, r.y + y);
      if (e && bloc.contains(e)) return { x: r.x + x, y: r.y + y };
    }
    return null;
  });
  if (!pt) throw new Error('le premier bloc du tiroir ne se laisse pas toucher : aucun point du bloc n\'est au-dessus');
  await p.touchscreen.tap(pt.x, pt.y);
  this.v.touchers = (this.v.touchers || 0) + 1;
  await p.waitForTimeout(250);
});
Then(/^(?:le bloc que j'ai choisi|la pièce que j'ai choisie) est « en main »$/, async function () { await duContrat(this, C.enMain, 'le rappel de ce que j\'ai « en main »'); });
Then(/^je n'ai plus rien « en main »$/, async function () { await absent(this, C.enMain, 'le rappel « en main »'); });
When(/^je touche « ✖ » à côté de ce que j'ai en main$/, async function () { await toucher(this, C.enMainAnnuler, '« ✖ » du rappel « en main »'); });
When(/^je touche un endroit libre (du programme|du plan de travail)$/, async function (ou) {
  const p = await this.p();
  const sel = ou === 'du programme' ? `${C.faire} .blocklySvg` : `${C.faire} [data-tel="plan"]`;
  const b = await boite(await duContrat(this, sel, ou === 'du programme' ? 'le programme' : 'le plan de travail'));
  await p.touchscreen.tap(b.x + b.l * 0.6, b.y + b.h * 0.7); this.v.touchers++;
  await p.waitForTimeout(400);
});
Then(/^(le programme|le plan de travail) a (un bloc|une pièce) de (plus|moins)$/, async function (ou, _q, sens) {
  const n = await compte(this, ou === 'le programme' ? 'programme' : 'plan');
  egal(n, this.v.avant + (sens === 'plus' ? 1 : -1), ou === 'le programme' ? 'le nombre de blocs du programme' : 'le nombre de pièces du plan de travail');
  this.v.apres = n;
});
Then(/^le programme a toujours ce bloc de plus$/, async function () { egal(await compte(this, 'programme'), this.v.apres, 'le nombre de blocs du programme après rechargement'); });
Then(/^le programme occupe au moins (\d+) % de la largeur de l'appli$/, async function (pc) {
  const p = await this.p();
  const m = await p.evaluate(() => {
    const s = document.querySelector('.page-droite .blocklySvg'); if (!s) return null;
    const r = s.getBoundingClientRect(); let reserve = 0;
    for (const f of document.querySelectorAll('.page-droite .blocklyFlyout, .page-droite .blocklyToolboxDiv')) { const q = f.getBoundingClientRect(); const cs = getComputedStyle(f); if (q.width > 0 && cs.display !== 'none' && cs.visibility === 'visible' && q.right > r.left && q.left < r.right) reserve += Math.min(q.right, r.right) - Math.max(q.left, r.left); }
    return { libre: Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0) - reserve), appli: Math.min(document.querySelector('.page-droite').getBoundingClientRect().width, innerWidth) };
  });
  verifier(m, 'pas d\'espace de blocs dans l\'appli');
  verifier(m.libre >= m.appli * pc / 100, `le programme n'a que ${px(m.libre)} de large sur ${px(m.appli)} (${Math.round(100 * m.libre / m.appli)} %, au moins ${pc} % attendus)`);
});
When(/^je touche le dernier bloc du programme, puis « 🗑 »$/, async function () {
  const p = await this.p();
  const b = await p.evaluate(BLOCS);
  verifier(b.dernier, 'le programme n\'a aucun bloc');
  this.v.avant = b.n;
  await p.touchscreen.tap(b.dernier.x, b.dernier.y); this.v.touchers++;
  await p.waitForTimeout(250);
  await toucher(this, `${C.faire} ${C.supprimer}`, '« 🗑 »');
});
Then(/^les boutons « \+ » et « − » du zoom sont à l'écran, et font au moins 44 px$/, async function () {
  for (const [s, q] of [[C.zoomPlus, '« + » du zoom'], [C.zoomMoins, '« − » du zoom']]) {
    const b = await boite(await duContrat(this, `${C.faire} ${s}`, q));
    verifier(b.l >= CIBLE_MIN - 0.5 && b.h >= CIBLE_MIN - 0.5, `${q} fait ${Math.round(b.l)}×${Math.round(b.h)} px`);
  }
});
When(/^je touche « (\+|−) » du zoom$/, async function (s) {
  const p = await this.p();
  this.v.echelle = (await p.evaluate(BLOCS)).echelle;
  await toucher(this, `${C.faire} ${s === '+' ? C.zoomPlus : C.zoomMoins}`, `« ${s} » du zoom`);
});
Then(/^les blocs du programme sont plus (gros|petits)$/, async function (sens) {
  const e = (await (await this.p()).evaluate(BLOCS)).echelle;
  verifier(e !== null && this.v.echelle !== null, 'je ne sais pas lire le zoom du programme');
  verifier(sens === 'gros' ? e > this.v.echelle : e < this.v.echelle, `le zoom est passé de ${this.v.echelle} à ${e}`);
});

// =====================================================================================================
// Les variantes d'atelier, le bandeau « tablette », l'interrupteur
// =====================================================================================================
Then(/^l'appli montre sa variante pour téléphone$/, async function () { await duContrat(this, C.variante, 'la variante « téléphone » de l\'appli'); });
Then(/^la variante range l'appli en au moins (\d+) panneaux, un seul à la fois$/, async function (n) {
  const loc = await duContrat(this, C.variante, 'la variante « téléphone » de l\'appli');
  const l = await loc.evaluate((e) => [...e.querySelectorAll('[role="tab"]')].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.getAttribute('aria-selected')));
  verifier(l.length >= +n, `la variante a ${l.length} panneaux (au moins ${n} attendus : des [role="tab"] dans ${C.variante})`);
  egal(l.filter((x) => x === 'true').length, 1, 'le nombre de panneaux ouverts');
});
Then(/^chaque panneau de la variante s'ouvre en un toucher, et l'appli ne défile dans aucun$/, async function () {
  const p = await this.p();
  await installer(p);
  const onglets = p.locator(`${C.variante} [role="tab"]`);
  const n = await onglets.count();
  verifier(n >= 2, `contrat téléphone : pas de panneaux ([role="tab"]) dans ${C.variante}`);
  const soucis = [];
  for (let k = 0; k < n; k++) {
    const o = onglets.nth(k);
    if (!await o.isVisible()) continue;
    const nom = net(await o.innerText());
    await toucher(this, o, `le panneau « ${nom} »`);
    if (await o.getAttribute('aria-selected') !== 'true') soucis.push(`« ${nom} » ne s'ouvre pas en un toucher`);
    const m = await p.evaluate(() => window.__tel.faire());
    if (m.defile > 0 || m.depasse > 0) soucis.push(`« ${nom} » : l'appli défile de ${Math.max(m.defile, m.depasse)} px${m.qui ? ` (${m.qui})` : ''}`);
    if (m.cibles.petites.length) soucis.push(`« ${nom} » : ${m.cibles.petites.length} cibles de moins de 44 px (${m.cibles.petites.slice(0, 3).join(' ; ')})`);
  }
  egal(soucis, [], 'les panneaux de la variante');
});
Then(/^la galerie des fiches se feuillette : « suivantes ▶ » montre d'autres fiches, sans défiler$/, async function () {
  const p = await this.p();
  await installer(p);
  const premiere = () => p.evaluate(() => { const e = [...document.querySelectorAll('.page-droite .vv-galerie > *')].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight; }); return e ? e.textContent.trim().slice(0, 40) : null; });
  const avant = await premiere();
  verifier(avant, 'aucune fiche entière à l\'écran');
  await toucher(this, `${C.faire} [data-tel="galerie-suivante"]`, '« suivantes ▶ » de la galerie');
  const apres = await premiere();
  verifier(apres && apres !== avant, `la galerie montre toujours « ${avant} » en premier`);
  const m = await p.evaluate(() => window.__tel.faire());
  verifier(m.defile <= 0 && m.depasse <= 0, `la galerie défile de ${Math.max(m.defile, m.depasse)} px`);
});
Then(/^un bandeau dit « (.+) »$/, async function (t) { contient(await (await duContrat(this, C.bandeauTablette, 'le bandeau « tablette »')).innerText(), t, 'le bandeau'); });
Then(/^le bandeau prend au plus (\d+) px de haut, et ne recouvre pas l'atelier$/, async function (n) {
  const p = await this.p();
  const b = await boite(await duContrat(this, C.bandeauTablette, 'le bandeau « tablette »'));
  verifier(b.h <= +n + 0.5, `le bandeau fait ${px(b.h)} de haut`);
  const dessous = await p.evaluate(() => { const z = document.querySelector('.page-droite .appli').getBoundingClientRect(); const e = document.elementFromPoint(Math.min(innerWidth - 2, z.left + z.width / 2), Math.min(innerHeight - 70, z.top + z.height / 2)); return !!e && !e.closest('[data-tel="bandeau-tablette"]') && !!e.closest('.page-droite'); });
  verifier(dessous, 'le milieu de l\'atelier est recouvert');
});
When(/^je ferme le bandeau$/, async function () { await toucher(this, C.bandeauFermer, '« ✖ » du bandeau'); });
Then(/^le bandeau a disparu$/, async function () { await absent(this, C.bandeauTablette, 'le bandeau « tablette »'); });
Then(/^l'appli a un interrupteur « (.+) »$/, async function (t) {
  const loc = await duContrat(this, C.interrupteur, 'l\'interrupteur (role="switch") de l\'appli');
  contient(await loc.evaluate((e) => `${e.getAttribute('aria-label') || ''} ${e.textContent} ${e.closest('label') ? e.closest('label').textContent : ''}`), t, 'l\'interrupteur');
  const b = await loc.evaluate((e) => { const r = (e.closest('label') || e).getBoundingClientRect(); return [r.width, r.height]; });
  verifier(b[0] >= CIBLE_MIN - 0.5 && b[1] >= CIBLE_MIN - 0.5, `l'interrupteur fait ${Math.round(b[0])}×${Math.round(b[1])} px`);
});
When(/^je touche l'interrupteur$/, async function () { await toucher(this, C.interrupteur, 'l\'interrupteur de l\'appli'); });
Then(/^l'interrupteur est sur (marche|arrêt)$/, async function (etat) {
  egal(await (await duContrat(this, C.interrupteur, 'l\'interrupteur de l\'appli')).getAttribute('aria-checked'), String(etat === 'marche'), 'aria-checked de l\'interrupteur');
});
Then(/^le moteur (tourne|ne tourne plus), sans que je garde le doigt sur l'écran$/, async function (etat) {
  const p = await this.p();
  await p.waitForTimeout(700);
  egal(await p.locator('.page-droite .gros-bouton-rob').first().evaluate((e) => e.classList.contains('appuye')), etat === 'tourne', 'le bouton « ⚡ Appuie » tenu enfoncé (classe « appuye »)');
});

// =====================================================================================================
// L'étagère sur téléphone
// =====================================================================================================
Then(/^une rangée de raccourcis montre les (\d+) rayons, sans défiler de haut en bas$/, async function (n) {
  const loc = await duContrat(this, '[data-tel="raccourcis-rayons"]', 'la rangée de raccourcis des rayons');
  const m = await loc.evaluate((e) => { const r = e.getBoundingClientRect(); return { n: e.querySelectorAll('a[href^="#"]').length, dedans: r.top >= 0 && r.bottom <= innerHeight }; });
  egal(m.n, +n, 'le nombre de raccourcis');
  verifier(m.dedans, 'la rangée de raccourcis n\'est pas visible à l\'arrivée');
});
When(/^je touche le raccourci du rayon « (.+) »$/, async function (t) {
  const { rayons } = await imp('rayons/catalogue.js');
  const r = rayons.find((x) => net(x.titre) === net(t));
  verifier(r, `pas de rayon « ${t} »`);
  this.v.rayon = r.id;
  await toucher(this, `[data-tel="raccourcis-rayons"] a[href="#${r.id}"]`, `le raccourci du rayon « ${t} »`);
  await (await this.p()).waitForTimeout(700);
});
Then(/^le titre de ce rayon est à l'écran$/, async function () {
  const b = await boite((await this.p()).locator(`#${this.v.rayon} .rayon-titre`).first());
  verifier(b.y >= 0 && b.bas <= this.v.ecran.h, `le titre du rayon est à ${px(b.y)} du haut de l'écran (écran de ${this.v.ecran.h} px)`);
});

// =====================================================================================================
// Les invariants, livre par livre, aux quatre écrans (les nombres de l'audit)
// =====================================================================================================
const lesLivres = async () => { const { rayons } = await imp('rayons/catalogue.js'); return rayons.flatMap((r) => r.planches.flatMap((pl) => pl.livres.filter((l) => !l.url).map((l) => `${r.id}/${l.id}`))); };
Given(/^le livre ([a-z0-9-]+\/[a-z0-9-]+) mesuré aux quatre écrans de téléphone$/, async function (chemin) { this.v.mesure = await mesureDuLivre(this, chemin); });
const parEcran = (m, f) => QUATRE_ECRANS.map((e) => f(m[e], TAILLE[e])).filter(Boolean);
Then(/^« Lire » ne défile à aucune page, à aucun des quatre écrans$/, function () {
  const s = parEcran(this.v.mesure, (m, t) => m.lireDefile && `${t} : ${m.lireDefile} pages sur ${m.pages} (texte jusqu'à ${String(m.lireEcransMax).replace('.', ',')} écrans ; ${m.exemples.lire[0] || ''})`);
  verifier(!s.length, `« Lire » défile — ${s.join(' — ')}`);
});
Then(/^« Faire » ne défile à aucune page, à aucun des quatre écrans \(sauf bandeau « tablette » en attendant la variante\)$/, function () {
  const s = parEcran(this.v.mesure, (m, t) => m.faireDefile && !m.bandeau && `${t} : ${m.faireDefile} pages sur ${Math.max(m.pages, 1)} (${m.exemples.faire[0] || ''})`);
  verifier(!s.length, `« Faire » défile — ${s.join(' — ')}`);
});
Then(/^chaque « Montre-moi » et chaque « 🔒 Je verrouille » se voit sans défiler, sur sa sous-page$/, function () {
  const s = parEcran(this.v.mesure, (m, t) => m.montreHorsVue && `${t} : ${m.montreHorsVue} sur ${m.montre} hors de vue (${m.exemples.montre[0] || ''})`);
  verifier(!s.length, `boutons hors de vue — ${s.join(' — ')}`);
});
Then(/^toutes les cibles font au moins 44 px, à toutes les pages$/, function () {
  const s = parEcran(this.v.mesure, (m, t) => m.petites && `${t} : ${m.petites} sur ${m.cibles} (${m.exemples.petites.slice(0, 3).join(' ; ')})`);
  verifier(!s.length, `cibles de moins de ${CIBLE_MIN} px — ${s.join(' — ')}`);
});
Then(/^rien ne dépasse en largeur, à aucune page$/, function () {
  const s = parEcran(this.v.mesure, (m, t) => m.largeur && `${t} : ${m.largeur} px`);
  verifier(!s.length, `la page dépasse en largeur — ${s.join(' — ')}`);
});
/** La liste d'exemples d'une feature = le catalogue : un livre ajouté à l'étagère doit être ajouté à la feature */
Then(/^la feature « (.+) » mesure tous les livres du catalogue qui s'ouvrent dans la double page$/, async function (fichier) {
  const texte = fs.readFileSync(path.join(RACINE, 'specs/telephone', fichier), 'utf8');
  const dans = new Set([...texte.matchAll(/^\s*\|\s*([a-z0-9-]+\/[a-z0-9-]+)\s*\|/gm)].map((m) => m[1]));
  const tous = await lesLivres();
  egal({ manquent: tous.filter((l) => !dans.has(l)), enTrop: [...dans].filter((l) => !tous.includes(l)) }, { manquent: [], enTrop: [] }, `les livres de ${fichier}`);
});
Then(/^la feature « (.+) » mesure au moins un livre de chaque rayon$/, async function (fichier) {
  const texte = fs.readFileSync(path.join(RACINE, 'specs/telephone', fichier), 'utf8');
  const dans = new Set([...texte.matchAll(/^\s*\|\s*([a-z0-9-]+)\/[a-z0-9-]+\s*\|/gm)].map((m) => m[1]));
  const { rayons } = await imp('rayons/catalogue.js');
  egal(rayons.map((r) => r.id).filter((r) => !dans.has(r)), [], 'rayons sans livre mesuré');
});

// =====================================================================================================
// Compléments : sous-page de l'hypothèse, questionnaire, bulles, « autant qu'avant », garde-fous
// =====================================================================================================
When(/^je touche ▶ jusqu'à la sous-page de ma boîte d'hypothèse$/, async function () {
  const p = await this.p();
  const vue = () => p.evaluate(() => {
    const z = document.querySelector('.page-gauche .texte'); const c = z.getBoundingClientRect();
    return [...z.querySelectorAll('.hypothese .hyp-carte, .hypothese .hyp-verrou, .hypothese .hyp-champ')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.closest('[inert]') && r.top >= Math.max(0, c.top) - 1 && r.bottom <= Math.min(innerHeight, c.bottom) + 1 && r.left >= -1 && r.right <= innerWidth + 1; });
  });
  let o = await ouJeSuis(this);
  const page = o.page;
  for (let k = 0; k < 20; k++) {
    if (await vue()) return;
    verifier(o.sous < o.total, `aucune sous-page de la page ${page} ne montre la boîte « Mon hypothèse » en entier`);
    await toucher(this, C.suivant, '« ▶ »');
    o = await ouJeSuis(this);
    egal(o.page, page, 'la page');
  }
});
When(/^je réponds à la première ligne du questionnaire de l'appli$/, async function () {
  await toucher(this, (await this.p()).locator(`${C.faire} .hyp-compacte .hyp-carte`).first(), 'la première carte du questionnaire');
});
Then(/^la bulle à l'écran dit « (.+) »$/, async function (t) {
  const p = await this.p();
  const textes = await p.locator('.bulle').evaluateAll((l) => l.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('[inert]') && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }).map((e) => e.textContent));
  verifier(textes.some((x) => net(x).includes(net(t))), `aucune bulle à l'écran ne dit « ${t} » (bulles à l'écran : ${JSON.stringify(textes.map(net))})`);
});
Then(/^la petite bulle du mot tient dans l'écran$/, async function () {
  const b = await boite((await this.p()).locator('.infobulle').first());
  const { l, h } = this.v.ecran;
  verifier(b.x >= 0 && b.y >= 0 && b.droite <= l + 0.5 && b.bas <= h + 0.5, `la bulle du mot va de (${px(b.x)}, ${px(b.y)}) à (${px(b.droite)}, ${px(b.bas)}) sur un écran de ${l}×${h}`);
});
Then(/^(le programme|le plan de travail) a autant de (?:blocs|pièces) qu'avant$/, async function (ou) {
  egal(await compte(this, ou === 'le programme' ? 'programme' : 'plan'), this.v.avant, ou === 'le programme' ? 'le nombre de blocs du programme' : 'le nombre de pièces du plan de travail');
});
Then(/^aucun bandeau « tablette » n'est dans la page$/, async function () { await absent(this, C.bandeauTablette, 'le bandeau « tablette »'); });
Then(/^aucune rangée de raccourcis de rayons n'est à l'écran$/, async function () { await absent(this, '[data-tel="raccourcis-rayons"]', 'la rangée de raccourcis des rayons'); });

// ----- La référence de la mise en page habituelle (specs/telephone/reference-mise-en-page.json) -----
const REFERENCE = path.join(RACINE, 'specs/telephone/reference-mise-en-page.json');
const BOITES = () => {
  const b = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  return { barre: b('.barre-livre'), double: b('main.double-page'), texte: b('.page-gauche'), appli: b('.page-droite'), pages: b('.page-gauche .nav-pages'),
    boutonsBarre: [...document.querySelectorAll('.barre-livre > a, .barre-livre > button')].filter((e) => e.getBoundingClientRect().width > 0).length };
};
Then(/^les boîtes de la double page sont celles de la référence « (.+) »$/, async function (cle) {
  const p = await this.p();
  await p.waitForTimeout(500); // « 🧭 Parcours » arrive dans la barre après l'ouverture
  const vu = await p.evaluate(BOITES);
  const ref = fs.existsSync(REFERENCE) ? JSON.parse(fs.readFileSync(REFERENCE, 'utf8')) : {};
  if (process.env.REFERENCE === 'ecrire') { ref[cle] = vu; fs.writeFileSync(REFERENCE, `${JSON.stringify(Object.fromEntries(Object.entries(ref).sort()), null, 1)}\n`); return; }
  verifier(ref[cle], `pas de référence « ${cle} » dans specs/telephone/reference-mise-en-page.json (l'écrire avec REFERENCE=ecrire, sur la branche d'avant le chantier)`);
  const ecarts = [];
  for (const [k, a] of Object.entries(ref[cle])) {
    const o = vu[k];
    if (Array.isArray(a)) { if (!o || a.some((x, i) => Math.abs(x - o[i]) > 2)) ecarts.push(`${k} : [${o}] au lieu de [${a}] (gauche, haut, largeur, hauteur)`); } else if (a !== o) ecarts.push(`${k} : ${o} au lieu de ${a}`);
  }
  egal(ecarts, [], `la mise en page de ${cle}`);
});
