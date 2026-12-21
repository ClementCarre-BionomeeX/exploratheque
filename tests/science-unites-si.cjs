// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page du livre « Le Système international » (science/unites-si) : clique chaque « Montre-moi »,
// répond UNE fois à chaque « 🔬 Mon hypothèse » (et vérifie qu'on ne peut plus changer), touche les boutons de l'appli,
// relève les erreurs de la console, le débordement en largeur et les « undefined / NaN » affichés.
// Puis joue les vrais gestes : relier les 7 objets, placer un objet sur la règle, fabriquer le newton, trouver un intrus,
// enchaîner deux conversions et deux formules.
// usage : node tests/science-unites-si.cjs http://127.0.0.1:8871 [largeur hauteur] [dossier-captures]
//         (sans largeur : 1280×800, 1024×768 tactile, 800×1200)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function repondre(p, errs, i) {
  // chaque boîte « Mon hypothèse » encore ouverte : une carte (ou le nombre proposé), une raison, verrouiller
  for (const boite of await p.$$('.texte .hypothese')) {
    if (!(await boite.$('.hyp-verrou'))) continue;
    const carte = await boite.$('.hyp-carte');
    if (carte) await carte.click();
    const raison = await boite.$('.hyp-raison');
    if (raison) await raison.click();
    await (await boite.$('.hyp-verrou')).click();
    await p.waitForTimeout(250);
    if (!(await boite.$('.hyp-comparaison'))) errs.push(`page ${i + 1} : pas de comparaison après le verrou`);
    if (await boite.$('.hyp-verrou')) errs.push(`page ${i + 1} : on peut encore verrouiller une 2e fois`);
    if ((await boite.$$('.hyp-curseur:not([disabled]), .hyp-carte:not([disabled]):not(.choisie)')).length) errs.push(`page ${i + 1} : l'hypothèse se change encore après le verrou`);
  }
}

async function gestes(p) {
  const e = [];
  const aller = async (k) => { await p.evaluate((x) => window.livre.allerA(x), k); await p.waitForTimeout(250); };
  await p.evaluate(() => localStorage.clear());
  // relier : tout juste → réussite
  await aller(4);
  for (const [o, u] of [['eau', 'kg'], ['jour', 's'], ['led', 'A'], ['glace', 'K'], ['carbone', 'mol'], ['bougie', 'cd'], ['terre', 'm']]) await p.click(`.si-ligne-objet[data-objet=${o}] .si-choix-u[data-u=${u}]`);
  await p.click('.appli button:has-text("Je vérifie")');
  if (!(await p.evaluate(() => 'relier' in window.livre.reussites()))) e.push('relier : 7 bonnes réponses non reconnues');
  if (!(await p.locator('.si-choix-u').first().isDisabled())) e.push('relier : on peut encore changer après la vérification');
  // la règle des tailles : le cheveu à 0,1 mm → bon ordre de grandeur
  await aller(9);
  await p.click('.si-puce[data-t=cheveu]');
  await p.evaluate(() => window.livre.app.regle.placer('cheveu', -4));
  await p.waitForTimeout(200);
  if (!/bon ordre de grandeur/.test(await p.textContent('.corps-sci .q-sci'))) e.push('règle : le cheveu à 0,1 mm devrait être au bon ordre de grandeur');
  if ((await p.$$('.si-marque[data-t=cheveu]')).length !== 2) e.push('règle : pari et vraie place du cheveu attendus');
  // Lego : le newton
  await aller(12);
  await p.click('.si-cible[data-c=newton]');
  for (const [k, n] of [['kg', 1], ['m', 1], ['s', -2]]) for (let j = 0; j < Math.abs(n); j++) await p.click(`.si-reglage:has([data-k="${k}"]) button[aria-label^="${n > 0 ? 'plus' : 'moins'}"]`);
  if (!/kg·m\/s²/.test(await p.textContent('.si-formule-lego'))) e.push(`Lego : kg·m/s² attendu, lu ${await p.textContent('.si-formule-lego')}`);
  await p.click('.appli button:has-text("Je vérifie mon unité")');
  if (!/Bien construit/.test(await p.textContent('.corps-sci > .q-sci'))) e.push('Lego : le newton bien construit n\'est pas reconnu');
  // intrus : la première ligne
  await aller(15);
  await p.click('.si-intrus[data-ligne="0"] .hyp-carte[data-v="3 kms"]');
  if (!/Trouvé/.test(await p.textContent('.si-intrus[data-ligne="0"]'))) e.push('intrus : « 3 kms » non reconnu');
  // conversions : deux manches à la suite
  await aller(10);
  await p.fill('.texte .hyp-champ', '1000000'); await p.press('.texte .hyp-champ', 'Enter');
  await p.click('.texte .hyp-verrou'); await p.waitForTimeout(200);
  if (!/Pile|Presque pile/.test(await p.textContent('.texte .hyp-comparaison'))) e.push('conversion 1 km → 1 000 000 mm non reconnue');
  await p.click('.texte .hyp-refaire'); await p.waitForTimeout(300);
  if (!/Conversion 2 sur/.test(await p.textContent('.texte'))) e.push('conversion : la suivante ne vient pas');
  // formules : v × t donne des mètres
  await aller(14);
  await p.click('.texte .hyp-carte[data-v=oui]'); await p.click('.texte .hyp-verrou'); await p.waitForTimeout(200);
  if (!/Des mètres/.test(await p.textContent('.si-calcul'))) e.push('formule v × t : « des mètres » attendu');
  await p.click('.texte .hyp-refaire'); await p.waitForTimeout(300);
  if (!/vitesse ÷ durée/.test(await p.textContent('.texte'))) e.push('formule suivante : vitesse ÷ durée attendue');
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h, false]] : [[1280, 800, false], [1024, 768, true], [800, 1200, false]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert */ } };
  try {
    for (const [W, H, tactile] of tailles) {
      const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: tactile, isMobile: false });
      const p = await ctx.newPage();
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
      p.on('pageerror', (x) => errs.push(`pageerror: ${x.message}`));
      p.on('requestfailed', (r) => errs.push(`requête ratée: ${r.url()}`));
      await p.goto(`${base}/livre.html?l=science/unites-si#p1`, { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear());
      await p.reload({ waitUntil: 'networkidle' });
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(250);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
        const sale = await p.evaluate(() => /\bnull\b|undefined|NaN/.exec(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent));
        if (sale) errs.push(`page ${i + 1} : « ${sale[0]} » affiché`);
        if (dossier) await p.screenshot({ path: path.join(dossier, `${W}x${H}-p${String(i + 1).padStart(2, '0')}-avant.png`) });
        for (const x of await p.$$('.texte button.montre[data-action]')) { await toucher(x); await p.waitForTimeout(300); }
        await repondre(p, errs, i);
        for (const x of (await p.$$('.appli button')).slice(0, 10)) { await toucher(x); await p.waitForTimeout(80); }
        await p.waitForTimeout(300);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur après les clics`);
        if (dossier) await p.screenshot({ path: path.join(dossier, `${W}x${H}-p${String(i + 1).padStart(2, '0')}-apres.png`) });
      }
      // revenir sur une page à hypothèse : la manche est remontrée verrouillée (une seule réponse)
      await p.evaluate(() => window.livre.allerA(1)); await p.waitForTimeout(300);
      if (await p.$('.texte .hyp-verrou')) errs.push('page 2 : l\'hypothèse est redemandée en revenant');
      errs.push(...(await gestes(p)));
      const uniques = [...new Set(errs)];
      total += uniques.length;
      console.log(`${W}×${H}${tactile ? ' tactile' : ''} : ${uniques.length ? uniques.length + ' problème(s)' : 'aucune erreur'}`);
      for (const x of uniques) console.log('   ✗', x);
      await ctx.close();
    }
  } finally { await b.close(); }
  if (dossier && !fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
  process.exit(total ? 1 : 0);
})();
