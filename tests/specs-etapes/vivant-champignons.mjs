// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes des specs « 🍄 Les champignons » (specs/vivant/champignons/*.feature).
// Les gestes généraux (ouvrir un livre, toucher un bouton, les hypothèses) sont dans vivant-commun.mjs et commun-hypothese.mjs.
import { Given, When, Then } from '@cucumber/cucumber';
import fs from 'node:fs';
import path from 'node:path';
import { imp, verifier, egal, net, RACINE } from './monde.mjs';
import { visible, cheminLivre } from './vivant-commun.mjs';

const M = await imp('rayons/vivant/champignons/modeles.js');
const CATALOGUE = (await imp('rayons/vivant/catalogue.js')).default;
const PLANCHE = CATALOGUE.planches.find((p) => p.titre.includes('champignons'));
const nb = (s) => Number(String(s).replace(/\s/g, '').replace(',', '.'));
const SECURITE = 'On ne goûte jamais un champignon cueilli, on ne le touche pas avec la bouche.';

// ===================== Les calculs (moteur : champignons/modeles.js, dans Node) =====================
Then(/^un rond de ([\d\s,]+) cm de rayon dont le bord avance de (\d+) cm par an a environ ([\d\s]+) ans$/, function (r, v, ans) {
  egal(Math.round(M.ageRond(nb(r), +v)), nb(ans), "l'âge du rond");
});
Then(/^([\d\s,]+) spores qui ont chacune 1 chance sur ([\d\s]+) de germer donnent en moyenne ([\d\s,]+) champignons?$/, function (n, c, m) {
  verifier(Math.abs(M.attendus(nb(n), 1 / nb(c)) - nb(m)) < 1e-6, `moyenne : ${M.attendus(nb(n), 1 / nb(c))}`);
});
Then(/^un tirage de ([\d\s]+) spores à 1 chance sur ([\d\s]+) donne un nombre entier de champignons, entre ([\d\s]+) et ([\d\s]+)$/, function (n, c, a, b) {
  for (let g = 1; g <= 20; g++) {
    const x = M.tirerGermes(nb(n), 1 / nb(c), M.hasardGraine(g));
    verifier(Number.isInteger(x) && x >= nb(a) && x <= nb(b), `tirage ${g} : ${x}`);
  }
});
Then(/^de (\d+) kg de bois dont la demi-vie est de (\d+) ans, il reste (\d+) kg après (\d+) ans$/, function (m0, d, reste, ans) {
  verifier(Math.abs(M.masseRestante(+m0, +ans, +d) - +reste) < 1e-9, `reste : ${M.masseRestante(+m0, +ans, +d)}`);
});
Then(/^sans personne pour le manger, il reste toujours les (\d+) kg, même après (\d+) ans$/, function (m0, ans) {
  egal(M.masseRestante(+m0, +ans, Infinity), +m0, 'la masse restante');
});
Then(/^une demi-vie de (\d+) ans devient environ (\d+) ans avec (\d+) °C de plus$/, function (d, attendu, dt) {
  egal(Math.round(M.demiVieChaleur(+d, +dt)), +attendu, 'la demi-vie au chaud');
});
const DEFI = { depart: { x: 24, y: 15 }, cibles: [{ x: 7, y: 6 }, { x: 41, y: 6 }, { x: 37, y: 25 }, { x: 10, y: 24 }, { x: 25, y: 4 }] };
Then(/^le plus court réseau de lignes droites entre la spore, les 3 arbres et les 2 tas de feuilles du défi mesure (\d+) cases$/, function (n) {
  egal(M.longueurArbreCouvrant([DEFI.depart, ...DEFI.cibles], 'chebyshev'), +n, 'le meilleur réseau');
});
Then("un réseau en étoile \\(un filament droit de la spore vers chaque arbre et chaque tas) relie tout, mais il est plus long que le meilleur", function () {
  const cases = new Set();
  for (const c of DEFI.cibles) for (const s of M.segment(DEFI.depart, c)) cases.add(`${s.x},${s.y}`);
  verifier(M.tousRelies(cases, [DEFI.depart, ...DEFI.cibles]), 'tout n\'est pas relié');
  const comp = M.composante(cases, DEFI.depart);
  verifier(comp.size - 1 > M.longueurArbreCouvrant([DEFI.depart, ...DEFI.cibles], 'chebyshev'), `étoile : ${comp.size - 1} cases`);
  this.v.etoile = comp.size - 1;
});
Then("un filament qui ne touche pas la spore ne relie rien", function () {
  const cases = new Set(M.segment({ x: 7, y: 6 }, { x: 10, y: 6 }).map((s) => `${s.x},${s.y}`));
  verifier(!M.tousRelies(cases, [DEFI.depart, { x: 7, y: 6 }]), 'le bout de filament isolé compte comme relié');
});

// ===================== La règle d'or, partout =====================
Then("le bandeau « 🖐️ On ne goûte jamais un champignon cueilli » est affiché en haut de l'appli, avec « centre antipoison ou 15 »", async function () {
  const t = net(await visible(this, '.page-droite .appli'));
  verifier(t.includes(SECURITE), `pas de bandeau de sécurité dans l'appli : « ${t.slice(0, 200)} »`);
  verifier(t.indexOf(SECURITE) < 20, 'le bandeau n\'est pas en haut de l\'appli');
  verifier(t.includes('centre antipoison ou 15 (112 partout en Europe)'), 'le bandeau ne donne pas les numéros');
});
Then(/^« (.+) » est le premier livre de la planche des champignons$/, function (titre) { egal(PLANCHE.livres[0].titre, titre, 'le premier livre de la planche'); });
Then(/^la planche des champignons compte (\d+) livres$/, function (n) { egal(PLANCHE.livres.length, +n, 'livres de la planche'); });
/** Les cartes à choisir et les boutons de tous les livres de la planche, lus dans leurs textes sources */
Then("aucun livre de la planche des champignons ne propose de carte ou de bouton « comestible », « mortel », « ça se mange » à choisir", function () {
  for (const l of PLANCHE.livres) {
    const src = fs.readFileSync(path.join(RACINE, 'rayons/vivant/livres', `${l.id}.js`), 'utf8');
    const cartes = [...src.matchAll(/\bt: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]).concat([...src.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]));
    verifier(cartes.length > 0 || l.id === 'securite-champignons', `aucune carte trouvée dans ${l.id}`);
    for (const c of cartes) verifier(!/comestible|mortel|se mange|bon à manger|toxique ou/i.test(c), `« ${l.titre} » propose de choisir : « ${c} »`);
  }
});
Then("sur chaque page de chaque livre de la planche des champignons, l'appli montre le bandeau « 🖐️ On ne goûte jamais un champignon cueilli »", async function () {
  let pages = 0;
  for (const l of PLANCHE.livres) {
    await this.ouvrirLivre(`vivant/${l.id}`);
    const p = await this.p();
    const n = await p.evaluate(() => window.livre.pages.length);
    for (let k = 0; k < n; k++) {
      await p.evaluate((i) => window.livre.allerA(i), k);
      await p.waitForTimeout(250);
      const t = net(await visible(this, '.page-droite .appli'));
      verifier(t.includes(SECURITE), `« ${l.titre} », page ${k + 1} : pas de bandeau de sécurité dans l'appli`);
      pages++;
    }
  }
  verifier(pages >= 40, `${pages} pages seulement parcourues`);
});

// ===================== Ni plante ni animal : le tableau =====================
When(/^dans la colonne 🍄 Champignon, je réponds « (oui|non) » pour « (.+) »$/, async function (rep, caractere) {
  const p = await this.p();
  const b = p.locator('.appli table tr', { hasText: caractere }).first().locator('button').first();
  verifier(await b.count(), `pas de ligne « ${caractere} » avec une case à remplir`);
  for (let k = 0; k < 4 && net(await b.innerText()) !== rep; k++) { await b.click(); await p.waitForTimeout(120); }
  egal(net(await b.innerText()), rep, `la case « ${caractere} »`);
});

// ===================== Le réseau sous la forêt =====================
When("un réseau en étoile est tracé dans l'appli : un filament droit de la spore vers chaque arbre et chaque tas de feuilles", async function () {
  const p = await this.p();
  const a = await p.evaluate(() => { const R = window.livre.app.R; for (const c of R.cibles()) R.tracer([R.depart, c]); return R.analyser(); });
  verifier(a.tout, `le réseau tracé ne relie pas tout : ${JSON.stringify(a)}`);
  await p.waitForTimeout(300);
});
export { cheminLivre, Given };
