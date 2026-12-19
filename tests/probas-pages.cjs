// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page de chaque livre du rayon Probabilités, clique tous les boutons du texte
// et les boutons de lancer, et relève les erreurs de la console.
// usage : node tests/probas-pages.cjs http://127.0.0.1:8791 [largeur hauteur] [dossier-captures]
const { chromium } = require('playwright');
const LIVRES = ['somme-deux-des', 'au-moins', 'meilleur-de-deux', 'attendre-le-6', 'classiques', 'non-transitifs', 'forme-des', 'atelier-blocs'];
(async () => {
  const [base, w = 1280, h = 800, dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const id of LIVRES) {
      const p = await b.newPage({ viewport: { width: +w, height: +h } });
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      await p.goto(`${base}/livre.html?l=probabilites/${id}#p1`, { waitUntil: 'networkidle' });
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(100);
        // hypothèse d'abord (19/12) : on répond d'abord à « 🔬 Mon hypothèse » (la 1re carte, ou le nombre de départ)
        await p.evaluate(async () => {
          for (const x of document.querySelectorAll('.texte .hypothese')) {
            const h = x.hypothese;
            if (!h || h.etat !== 'question') continue;
            const o = h.options;
            await h.parier(o.nombre ? (o.nombre.depart ?? o.nombre.min) : o.choix[0].v, null);
          }
        });
        const boutons = await p.$$('.texte button[data-action]');
        for (const bt of boutons) { if (await bt.isVisible() && await bt.isEnabled()) { await bt.click(); await p.waitForTimeout(150); } }
        // les boutons cachés (apparus après l'hypothèse) : on reprend
        for (const bt of await p.$$('.texte button[data-action]')) { if (await bt.isVisible() && await bt.isEnabled()) { await bt.click(); await p.waitForTimeout(100); } }
        for (const sel of ['.appli .sim-lancer[data-n="1"]', '.appli .sim-lancer[data-n="100"]']) {
          const x = await p.$(sel);
          // une simulation encore floutée (hypothèse pas verrouillée) ne se touche pas
          if (x && await x.isVisible() && !(await x.evaluate((n) => !!n.closest('.proba-voile, .proba-voile-res')))) { await x.click(); await p.waitForTimeout(700); }
        }
        const libre = (x) => x.evaluate((n) => !n.closest('.proba-voile, .proba-voile-res, .proba-voile-exact'));
        const col = await p.$('.appli .sim-col'); if (col && await col.isVisible() && await libre(col)) await col.click();
        const td = await p.$('.appli .grille-table td'); if (td && await td.isVisible() && await libre(td)) await td.click();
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
