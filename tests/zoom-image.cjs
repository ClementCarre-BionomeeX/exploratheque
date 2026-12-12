// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie la fenêtre « image agrandie » : on touche une photo, elle s'ouvre avec son crédit ; on retouche, elle se ferme ; Échap aussi.
// usage : node tests/zoom-image.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
const PAGES = [
  'livre.html?l=vivant/metamorphose',
  'livre.html?l=vivant/espece&id=baudroie-abyssale&cle=vivant/espece-baudroie-abyssale',
  'livre.html?l=vivant/descente',
  'livre.html?l=vivant/securite-champignons',
];
(async () => {
  const base = process.argv[2];
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let fautes = 0;
  const ok = (v, m) => { console.log(`  ${v ? '✔' : '✘'} ${m}`); if (!v) fautes++; };
  for (const u of PAGES) {
    await p.goto(`${base}/${u}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const imgs = await p.$$('.appli img, .texte img');
    let img = null;
    for (const i of imgs) { const bb = await i.boundingBox(); if (bb && bb.width > 40 && await i.isVisible() && !(await i.evaluate((x) => !!x.closest('button, a')))) { img = i; break; } }
    console.log(u);
    if (!img) { console.log('  (pas de photo visible sur la première page)'); continue; }
    await img.click();
    await p.waitForTimeout(200);
    ok(await p.isVisible('.zoom-image'), 'la photo s\'ouvre en grand');
    const credit = await p.textContent('.zoom-image').catch(() => '');
    ok(/Photo|CC|Commons|domaine|Public/i.test(credit), `le crédit est affiché (${credit.replace(/\s+/g, ' ').slice(0, 70)}…)`);
    await p.click('.zoom-image-photo');
    await p.waitForTimeout(150);
    ok(!(await p.isVisible('.zoom-image')), 'retoucher la referme');
    await img.click(); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(!(await p.isVisible('.zoom-image')), 'Échap la referme');
  }
  ok(errs.length === 0, `aucune erreur (${errs.join(' | ')})`);
  console.log(fautes ? `${fautes} échec(s)` : 'tout est bon');
  await b.close(); process.exit(fautes ? 1 : 0);
})();
