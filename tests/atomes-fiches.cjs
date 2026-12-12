// SPDX-License-Identifier: LGPL-3.0-or-later
// Ouvre les 118 fiches d'éléments dans un seul navigateur et signale les erreurs console.
// usage : node tests/atomes-fiches.cjs http://127.0.0.1:8793
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:8793';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  let errs = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  let total = 0;
  for (let z = 1; z <= 118; z++) {
    errs = [];
    await p.goto(`${base}/livre.html?l=atomes/element&z=${z}&cle=atomes/element-${z}`, { waitUntil: 'load' });
    await p.waitForFunction(() => window.livre, null, { timeout: 10000 });
    // parcourt les 9 pages de gauche
    await p.evaluate(() => { for (let i = 0; i < window.livre.pages.length; i++) window.livre.allerA(i); });
    const texte = await p.textContent('body');
    if (/undefined|NaN|null|\[object/.test(texte)) errs.push('texte suspect : ' + (texte.match(/.{30}(undefined|NaN|null|\[object).{30}/) || [''])[0]);
    if (errs.length) { total++; console.log(z, errs.join(' | ')); }
  }
  console.log(total ? `${total} fiche(s) en erreur` : 'aucune erreur');
  await b.close();
  process.exit(total ? 1 : 0);
})();
