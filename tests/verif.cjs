// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie une page dans Chromium : erreurs console + capture.
// usage : node tests/verif.cjs <adresse> [capture.png] [largeur hauteur]
// CLIC='sélecteur1|sélecteur2' clique dans l'ordre avant la capture.
const { chromium } = require('playwright');
(async () => {
  const [url, png, w = 1280, h = 800] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  const errs = [];
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  if (process.env.CLIC) for (const s of process.env.CLIC.split('|')) { await p.click(s); await p.waitForTimeout(300); }
  if (png) await p.screenshot({ path: png });
  console.log(errs.length ? errs.join('\n') : 'aucune erreur');
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
