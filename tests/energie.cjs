// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres du rayon ⚡ L'énergie, aux trois tailles (1280×800, 1024×768 au doigt, 800×1200) :
// relève les erreurs de la console et ce qui déborde, répond UNE fois à chaque « 🔬 Mon hypothèse » (réponse cachée avant,
// verrou, comparaison après, plus moyen de changer), touche chaque « Montre-moi », puis quelques boutons de l'appli.
// Puis joue quelques vrais gestes (rampe sans frottement, boîte de l'entropie, Carnot, défi de l'atelier…).
// usage : node tests/energie.cjs http://127.0.0.1:8861 [dossier-captures] [livre…]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const catalogue = fs.readFileSync(path.join(__dirname, '../rayons/energie/catalogue.js'), 'utf8');
const TOUS = [...catalogue.matchAll(/\{ id: '([a-z0-9-]+)'([^}]*)\}/g)].filter((m) => !/bientot: true/.test(m[2])).map((m) => m[1]);
const A_EVITER = ['Imprimer'];

/** Chaque « Mon hypothèse » de la page (texte ou appli) : réponse cachée avant, une seule réponse, comparaison après */
async function hypotheses(p) {
  const e = [];
  const ids = await p.$$eval('[data-hypothese-id]', (l) => l.map((x) => x.dataset.hypotheseId));
  for (const hid of ids) {
    const s = `[data-hypothese-id="${hid}"]`;
    const cachee = await p.$$eval(`.texte [data-quand="hypothese-${hid}"]`, (l) => l.every((x) => x.classList.contains('cache')));
    if (!cachee) e.push(`hypothèse ${hid} : la réponse écrite se voit avant le verrou`);
    if (await p.$(`${s} .hyp-comparaison`)) { e.push(`hypothèse ${hid} : déjà répondue en arrivant`); continue; }
    const carte = await p.$(`${s} .hyp-carte`);
    if (carte) await carte.click();
    const raison = await p.$(`${s} button.hyp-raison`);
    if (raison) await raison.click().catch(() => {});
    const verrou = await p.$(`${s} .hyp-verrou`);
    if (verrou) await verrou.click();
    await p.waitForSelector(`${s} .hyp-comparaison`, { timeout: 6000 }).catch(() => e.push(`hypothèse ${hid} : pas de comparaison après le verrou`));
    if (await p.$(`${s} .hyp-verrou`)) e.push(`hypothèse ${hid} : encore un bouton de verrou après la réponse`);
    const libres = await p.$$eval(`${s} .hyp-carte:not([disabled])`, (l) => l.length);
    if (libres > 1) e.push(`hypothèse ${hid} : on peut encore choisir une autre carte`);
    const montree = await p.$$eval(`.texte [data-quand="hypothese-${hid}"]`, (l) => l.every((x) => !x.classList.contains('cache')));
    if (!montree) e.push(`hypothèse ${hid} : la réponse écrite ne se montre pas après le verrou`);
    if (await p.$('.appli .attend-hyp-en, .appli .flou-hyp-en')) e.push(`hypothèse ${hid} : l'appli reste bloquée après le verrou`);
  }
  return e;
}

/** Les gestes propres à chaque livre (à 1280×800) */
async function gestes(p, id) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(300); };
  const page = (re) => p.evaluate((r) => window.livre.pages.findIndex((x) => new RegExp(r, 'i').test(x.titre)), re);
  await p.evaluate(() => localStorage.clear());
  const parier = (hid, v) => p.evaluate(([h, x]) => window.livre.app.hyps[h].parier(x), [hid, v]);
  if (id === 'c-est-quoi') {
    await aller(await page('Chimique'));
    const bloque = await p.$eval('.appli button.principal', (b) => b.disabled);
    if (!bloque) e.push('ranger : on peut vérifier avant d\'avoir tout rangé');
    for (const o of ['biscuit', 'essence', 'fil', 'barrage', 'coureur', 'rayon', 'radiateur', 'uranium']) await p.click(`.appli [data-objet=${o}][data-forme=chimique]`);
    await p.click('.appli button.principal'); await p.waitForTimeout(200);
    const t = await p.$eval('.appli .bilan-en', (x) => x.textContent);
    if (!/2 sur 8/.test(t)) e.push(`ranger : tout « chimique » devrait donner 2 sur 8 (${t.slice(0, 60)})`);
    if (!(await p.$eval('.appli [data-objet=fil]', (b) => b.disabled))) e.push('ranger : on peut changer après la vérification');
  }
  if (id === 'transformations') {
    const k = await page('rampe');
    await aller(k);
    await parier('rampe', 'meme');
    await p.waitForTimeout(3500);
    const r = await p.evaluate(() => window.livre.app.rampe.etat());
    if (Math.abs(r.total - r.hauteur - r.mouvement) > 0.01 * r.total) e.push(`rampe sans frottement : l'énergie n'est pas conservée (${JSON.stringify(r)})`);
    if (r.hmax < 0.97 * r.h0) e.push(`rampe sans frottement : elle ne remonte pas à sa hauteur (${r.hmax} contre ${r.h0})`);
  }
  if (id === 'entropie') {
    const k = await page('reviendront');
    await aller(k);
    await parier('retour', 'rarement');
    await p.waitForTimeout(600);
    const n = await p.evaluate(() => window.livre.app.boite.boite.pas);
    if (!(n > 0)) e.push('boîte : rien ne bouge après le verrou');
  }
  if (id === 'moteur-thermique') {
    const k = await page('Carnot dit');
    await aller(k);
    await parier('carnot', 50);
    await p.waitForTimeout(300);
    const t = await p.$eval('.appli', (x) => x.textContent);
    if (!/62,5/.test(t)) e.push('Carnot : 527 °C et 27 °C devraient donner 62,5 %');
  }
  if (id === 'machine') {
    const t = await p.evaluate(() => window.livre.app.machine.testerSolution());
    if (t !== true) e.push(`atelier : la solution du défi 1 ne marche pas (${t})`);
  }
  return e;
}

(async () => {
  const [base = 'http://127.0.0.1:8861', dossier, ...seuls] = process.argv.slice(2);
  const LIVRES = seuls.length ? seuls : TOUS;
  if (dossier) fs.mkdirSync(dossier, { recursive: true });
  const tailles = [[1280, 800, false], [1024, 768, true], [800, 1200, false]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  let clics = 0, nhyp = 0;
  for (const [lw, lh, doigt] of tailles) {
    for (const id of LIVRES) {
      const ctx = await b.newContext({ viewport: { width: lw, height: lh }, hasTouch: doigt });
      const p = await ctx.newPage();
      await p.addInitScript(() => { window.print = () => {}; });
      const errs = [];
      p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
      p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      await p.goto(`${base}/livre.html?l=energie/${id}`, { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear());
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let k = 0; k < n; k++) {
        await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250);
        if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push(`page ${k + 1} : la page déborde en largeur`);
        if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${k + 1}-${lw}.png` });
        await p.evaluate(() => window.livre.app?.machine?.poserSolution?.()); // l'atelier : une chaîne juste avant l'hypothèse
        nhyp += await p.$$eval('[data-hypothese-id]', (l) => l.length);
        for (const x of await hypotheses(p)) errs.push(`page ${k + 1} : ${x}`);
        const nb = await p.$$eval('.texte button[data-action]', (l) => l.length);
        for (let j = 0; j < nb; j++) { const bt = (await p.$$('.texte button[data-action]'))[j]; if (bt && await bt.isVisible()) { await bt.click(); clics++; await p.waitForTimeout(150); } }
        if (dossier && nb) await p.screenshot({ path: `${dossier}/${id}-p${k + 1}-${lw}-montre.png` });
        const boutons = await p.$$('.appli button:not([disabled])');
        for (const bt of boutons.slice(0, 10)) {
          const t = (await bt.textContent()) || '';
          if (A_EVITER.some((a) => t.includes(a))) continue;
          if (await bt.isVisible()) { await bt.click({ timeout: 2000 }).catch(() => {}); clics++; await p.waitForTimeout(80); }
        }
        if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push(`page ${k + 1} (après les clics) : la page déborde en largeur`);
      }
      if (lw === 1280) for (const x of await gestes(p, id)) errs.push(x);
      for (const x of errs) erreurs.push(`${id} ${lw}×${lh} : ${x}`);
      await ctx.close();
    }
  }
  await b.close();
  console.log(`${LIVRES.length} livres (${LIVRES.join(', ')}), ${nhyp} hypothèses répondues, ${clics} clics`);
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
