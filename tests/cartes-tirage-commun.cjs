// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie que les lignes du simulateur regardent la MÊME carte (bug signalé le 09/12 : 5♠ compté comme figure).
// usage : node tests/cartes-tirage-commun.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2];
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let fautes = 0, total = 0;
  for (const [livre, pages] of [['compter', 12], ['et-ou-sauf', 12], ['je-sais-deja', 12]]) {
    await p.goto(`${base}/livre.html?l=cartes/${livre}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear());
    for (let i = 1; i <= pages; i++) {
      await p.evaluate((i) => window.livre.allerA(i - 1), i);
      await p.waitForTimeout(80);
      const sim = await p.$('.simulateur:not(.mode-gain) .boutons-sim button.principal');
      if (!sim || !(await sim.isVisible())) continue;
      // hypothèse d'abord : la prédiction verrouillée ouvre le simulateur
      const verrou = await p.$('.texte .hyp-verrou');
      if (verrou) { await verrou.click(); await p.waitForSelector('.texte .hyp-comparaison'); }
      if (await sim.isDisabled()) { fautes++; console.log(livre, 'page', i, 'simulateur encore bloqué après la prédiction'); continue; }
      for (let k = 0; k < 60; k++) {
        await sim.click();
        const r = await p.evaluate(() => {
          const s = window.livre.app.sim; const d = document.querySelector('.dernier-tirage');
          return { n: s.series.length, commun: !!s.tirer && s.series.every((o) => o.test), verdicts: [...d.querySelectorAll('.verdict')].length };
        });
        total++;
        if (r.n > 1 && (!r.commun || r.verdicts !== r.n)) { fautes++; console.log(livre, 'page', i, r); break; }
      }
    }
  }
  console.log(`${total} tirages, ${fautes} faute(s)`, errs.length ? errs : 'aucune erreur');
  await b.close(); process.exit(fautes || errs.length ? 1 : 0);
})();
