// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page de chaque livre du rayon Villes : verrouille les hypothèses, clique les boutons du texte (« Montre-moi »…),
// avance les films, touche des villes et des fils, fait glisser un point, essaie les boutons de l'appli,
// et relève les erreurs de la console.
// usage : node tests/villes-pages.cjs http://127.0.0.1:8803 [largeur hauteur] [dossier-captures]
const { chromium } = require('playwright');
const LIVRES = ['relier', 'moins-de-fil', 'panne', 'chemin-court', 'grand-tour', 'carrefour', 'sans-lever', 'atelier'];
const A_EVITER = ['Recommencer', 'Enlever', 'hasard', 'Tout enlever'];
(async () => {
  const [base, w = 1280, h = 800, dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const cliquer = async (p, sel) => { for (const x of await p.$$(sel)) { if (await x.isVisible()) { await x.click(); await p.waitForTimeout(80); } } };
  const toucher = async (p, x) => { try { await x.click({ timeout: 800 }); } catch (e) { /* élément caché ou recouvert : on passe */ } };
  try {
    for (const id of LIVRES) {
      const p = await b.newPage({ viewport: { width: +w, height: +h } });
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      await p.goto(`${base}/livre.html?l=villes/${id}#p1`, { waitUntil: 'networkidle' });
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(80);
        // « Hypothèse d'abord » : on verrouille chaque hypothèse de la page (1re carte, ou le nombre proposé)
        for (const boite of await p.$$('.texte .hypothese')) {
          const carte = await boite.$('.hyp-carte:not([disabled])'); if (carte) await toucher(p, carte);
          const verrou = await boite.$('.hyp-verrou:not([disabled])'); if (verrou) await toucher(p, verrou);
          await p.waitForTimeout(120);
        }
        // quelques gestes sur la carte : des villes (pose un fil, avance…), un fil
        const villes = await p.$$('.carte-svg .ville');
        for (const k of [0, 1, 2, 1]) if (villes[k]) { await toucher(p, villes[k]); await p.waitForTimeout(40); }
        const fil = await p.$('.carte-svg .fil'); if (fil) await toucher(p, fil);
        // glisser un point déplaçable
        const dep = await p.$('.carte-svg .ville.deplacable');
        if (dep) {
          const bb = await dep.boundingBox();
          if (bb) { await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.mouse.move(bb.x + 40, bb.y + 25, { steps: 5 }); await p.mouse.up(); }
        }
        await cliquer(p, '.texte button[data-action]');
        await cliquer(p, '.texte button[data-action]'); // ceux apparus après un pari
        for (let k = 0; k < 3; k++) { const s = await p.$('.film-villes button.principal'); if (s && await s.isVisible() && await s.isEnabled()) { await s.click(); await p.waitForTimeout(40); } }
        const fin = await p.$('.film-villes button.petit:last-child'); if (fin && await fin.isVisible() && await fin.isEnabled()) await fin.click();
        // les boutons de l'appli (sauf ceux qui effacent ou changent la carte)
        for (const x of await p.$$('.outils-villes button')) {
          const t = await x.textContent();
          if (A_EVITER.some((m) => t.includes(m))) continue;
          if (await x.isVisible()) { await x.click(); await p.waitForTimeout(60); }
          const v = await p.$$('.carte-svg .ville');
          for (const k of [0, 2]) if (v[k]) await toucher(p, v[k]);
        }
        await p.waitForTimeout(300);
        if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${w}x${h}.png` });
      }
      console.log(`${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
