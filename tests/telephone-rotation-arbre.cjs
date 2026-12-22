// SPDX-License-Identifier: LGPL-3.0-or-later
// Téléphone : l'arbre du vivant est redessiné quand on tourne l'appareil, avec des étiquettes d'espèce de 44 px au moins
// dans les deux sens (commun/telephone.js surEcran, rayons/vivant/commun/dessin-arbre.js).
// usage : nice -n 19 ionice -c3 node tests/telephone-rotation-arbre.cjs http://127.0.0.1:PORT
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:8790';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  let echecs = 0;
  const ok = (c, m) => { console.log(`  ${c ? '✔' : '✘'} ${m}`); if (!c) echecs++; };
  try {
    const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const p = await ctx.newPage();
    const erreurs = [];
    p.on('pageerror', (e) => erreurs.push(e.message));
    await p.goto(`${base}/livre.html?l=vivant/arbre-du-vivant#p1`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    await p.locator('[data-tel="onglet-faire"]').tap();
    await p.waitForTimeout(400);
    const etat = () => p.evaluate(() => {
      const svg = document.querySelector('.page-droite .vv-arbre-svg');
      if (!svg) return null;
      if (!svg.dataset.marque) svg.dataset.marque = String(Math.random());
      const hauteurs = [...svg.querySelectorAll('g.espece')].map((g) => g.getBoundingClientRect().height);
      return { marque: svg.dataset.marque, n: hauteurs.length, min: Math.min(...hauteurs), largeur: Math.round(svg.getBoundingClientRect().width) };
    });
    const a = await etat();
    ok(a && a.n > 10, `debout : l'arbre est dessiné (${a && a.n} espèces)`);
    ok(a && a.min >= 43.5, `debout : étiquettes d'au moins 44 px (la plus petite : ${a && Math.round(a.min)} px)`);
    await p.setViewportSize({ width: 740, height: 360 });
    await p.waitForTimeout(700);
    const c = await etat();
    ok(c && c.marque !== a.marque, 'couché : l\'arbre a été redessiné');
    ok(c && c.min >= 43.5, `couché : étiquettes d'au moins 44 px (la plus petite : ${c && Math.round(c.min)} px)`);
    await p.setViewportSize({ width: 360, height: 740 });
    await p.waitForTimeout(700);
    const d = await etat();
    ok(d && d.marque !== c.marque && d.min >= 43.5, 'debout à nouveau : redessiné, étiquettes de 44 px');
    ok(!erreurs.length, `aucune erreur (${erreurs.join(' | ')})`);
    await ctx.close();
  } finally { await b.close(); }
  console.log(echecs ? `${echecs} échec(s)` : 'aucune erreur');
  process.exit(echecs ? 1 : 0);
})();
