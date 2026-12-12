// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt un livre du rayon cartes page par page : clique chaque « Montre-moi », un pari,
// les boutons du simulateur, et quelques cartes ; relève les erreurs console ; capture chaque page.
// usage : node tests/cartes-parcours.cjs <adresse du livre> <dossier captures> [largeur hauteur]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [url, dossier, w = 1280, h = 800] = process.argv.slice(2);
  fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const errs = [];
  try {
    const p = await b.newPage({ viewport: { width: +w, height: +h } });
    p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
    await p.goto(url.replace(/#.*$/, '') + '#p1', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const nb = await p.evaluate(() => window.livre.pages.length);
    for (let i = 0; i < nb; i++) {
      await p.evaluate((k) => window.livre.allerA(k), i);
      await p.waitForTimeout(150);
      // un pari, s'il y en a un visible
      const pari = await p.$('.appli .pari .choix button:not([disabled]):visible');
      if (pari) { await pari.click(); await p.waitForTimeout(100); }
      // chaque bouton Montre-moi visible (on les relit à chaque fois : le texte peut changer)
      for (let k = 0; k < 12; k++) {
        const boutons = await p.$$('.texte button.montre:visible');
        if (k >= boutons.length) break;
        await boutons[k].click();
        await p.waitForTimeout(120);
      }
      // simulateur
      for (const t of ['× 1', '× 10', '× 10 000']) {
        const s = await p.$(`.appli .simulateur:visible button:has-text("${t}")`);
        if (s) { await s.click(); await p.waitForTimeout(80); }
      }
      // quelques cartes de la grille
      const cartes = await p.$$('.appli .grille-cartes:visible .carte:not(.grisee)');
      for (const c of cartes.slice(0, 3)) { await c.click(); await p.waitForTimeout(40); }
      // boutons propres à l'appli (marqués data-essai) : on les touche aussi
      const autres = await p.$$('.appli [data-essai]:visible');
      for (const a of autres.slice(0, 6)) { try { await a.click({ timeout: 500 }); } catch {} await p.waitForTimeout(60); }
      await p.waitForTimeout(250);
      await p.screenshot({ path: `${dossier}/p${String(i + 1).padStart(2, '0')}.png` });
    }
    console.log(`${nb} pages parcourues`);
  } finally {
    await b.close();
  }
  console.log(errs.length ? errs.join('\n') : 'aucune erreur');
  process.exit(errs.length ? 1 : 0);
})();
