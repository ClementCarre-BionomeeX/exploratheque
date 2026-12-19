// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt toutes les pages des livres du rayon Labyrinthes, clique sur chaque « Montre-moi »,
// et relève les erreurs console. Captures dans le dossier donné.
// usage : node tests/lab-pages.cjs <base http://127.0.0.1:8792> <dossier captures> [ids séparés par des virgules]
const { chromium } = require('playwright');
const fs = require('fs');
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
(async () => {
  const [base, dossier, liste] = process.argv.slice(2);
  const ids = (liste || 'secret,arbre-binaire,sidewinder,aldous-broder,backtracker,chasse-et-tue,atelier-libre,atelier-blocs').split(',');
  fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const id of ids) {
      for (const [w, h] of TAILLES) {
        const ctx = await b.newContext({ viewport: { width: w, height: h } });
        const p = await ctx.newPage();
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=labyrinthes/${id}`, { waitUntil: 'networkidle' });
        await p.waitForTimeout(300);
        const n = await p.evaluate(() => window.livre ? window.livre.pages.length || 1 : 0);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          // hypothèse d'abord (19/12) : on verrouille chaque « Mon hypothèse » de la page (1re carte ou nombre proposé),
          // ce qui montre les « Montre-moi » rangés sous la réponse et débloque le film
          for (const boite of await p.$$('.texte .hypothese')) {
            if (await boite.$('.hyp-comparaison')) continue;
            const carte = await boite.$('.hyp-carte:not([disabled])');
            if (carte) await carte.click();
            const verrou = await boite.$('.hyp-verrou');
            if (verrou) await verrou.click();
            try { await boite.waitForSelector('.hyp-comparaison', { timeout: 10000 }); } catch { errs.push(`p${i + 1} : pas de comparaison après le verrou`); }
          }
          const boutons = await p.$$('.texte button.montre');
          for (const bt of boutons) { if (!(await bt.isVisible())) continue; await bt.click(); await p.waitForTimeout(250); }
          // le film : quelques étapes
          if (await p.isVisible('.vue-film:not(.cache) .film')) {
            for (let k = 0; k < 4; k++) {
              const suiv = p.locator('.vue-film:not(.cache) .etabli-barre button.principal');
              if (await suiv.isEnabled()) await suiv.click();
            }
          }
          await p.waitForTimeout(400);
          await p.screenshot({ path: `${dossier}/${id}-${w}x${h}-p${i + 1}.png` });
        }
        console.log(`${id} ${w}x${h} : ${n} pages, ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await ctx.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
