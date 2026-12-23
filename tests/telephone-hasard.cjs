// SPDX-License-Identifier: LGPL-3.0-or-later
// Téléphone : une appli tirée au hasard tient à l'écran quel que soit le tirage (le pire cas : les cartes les plus hautes).
// Vu au @complet du 23/12 : le duel des atomes, p. 1 en 915×412, avait un bandeau « tablette » une fois sur deux selon
// les cartes tirées. Chaque essai recharge la page (nouveau tirage), aux quatre écrans.
// usage : node tests/telephone-hasard.cjs http://127.0.0.1:8790 [tirages par écran, 8 par défaut]
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8790';
const TIRAGES = Number(process.argv[3]) || 8;
const CAS = [['atomes/duel', 1], ['vivant/duel-especes', 1]];
const ECRANS = [[360, 740], [740, 360], [412, 915], [915, 412]];
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  const erreurs = [];
  for (const [livre, page] of CAS) {
    for (const [w, h] of ECRANS) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => erreurs.push(`${livre} ${w}×${h} : ${e.message}`));
      let pire = 0;
      const vus = new Set();
      // (chaque tirage a sa graine : Math.random est remplacé par un générateur fixe, pour rejouer un échec)
      let graine = 1;
      await p.addInitScript(() => { let g = Number(sessionStorage.getItem('graine-essai') || 1); Math.random = () => { g = (g * 16807) % 2147483647; return (g - 1) / 2147483646; }; });
      for (let t = 0; t < TIRAGES; t++) {
        graine = 1 + t * 7919 + w;
        await p.goto(`${base}/credits.html`); await p.evaluate((g) => sessionStorage.setItem('graine-essai', String(g)), graine);
        await p.goto(`${base}/livre.html?l=${livre}#p${page}`, { waitUntil: 'networkidle' });
        await p.waitForTimeout(300);
        await p.click('[data-tel="onglet-faire"]');
        await p.waitForTimeout(1200);
        const r = await p.evaluate(() => {
          const d = document.querySelector('.page-droite'), bd = document.querySelector('[data-tel="bandeau-tablette"]');
          return { defile: Math.max(0, d.scrollHeight - d.clientHeight - 1), bandeau: !!bd && !bd.hidden, texte: (document.querySelector('.appli :is(.at-carte .nom, .vv-carte .haut b)') || document.querySelector('.appli')).textContent.slice(0, 40).replace(/\s+/g, ' ') };
        });
        pire = Math.max(pire, r.defile); vus.add(r.texte);
        if (r.bandeau || r.defile) erreurs.push(`${livre} p${page} ${w}×${h}, tirage ${t + 1} (graine ${graine}) : ${r.bandeau ? 'bandeau « tablette »' : `« Faire » défile de ${r.defile} px`} (${r.texte}…)`);
      }
      console.log(`${livre} p${page} ${w}×${h} : ${TIRAGES} tirages (${vus.size} cartes différentes), pire débordement ${pire} px`);
      if (TIRAGES > 1 && vus.size < 2) erreurs.push(`${livre} ${w}×${h} : le tirage ne change pas (graine sans effet ?)`);
      await ctx.close();
    }
  }
  await b.close();
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
