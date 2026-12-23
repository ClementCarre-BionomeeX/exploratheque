// SPDX-License-Identifier: LGPL-3.0-or-later
// Téléphone : scan de tous les livres, aux quatre écrans, toutes les pages, « Lire » et « Faire » :
//   1. aucun défilement horizontal, ni de la page, ni dans un élément (une boîte qui glisse de côté au doigt) ;
//   2. aucun nom coupé : onglet, bouton de bande ou de panneau, ou tout texte à « … » (text-overflow) qui déborde.
// (« Faire » qui défile de haut en bas, les cibles, les pages coupées : c'est la spec 21.)
// usage : node tests/telephone-scan.cjs http://127.0.0.1:8790 [livre…]   (sans livre : tout le catalogue)
const { chromium } = require('playwright');
const path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8790';
// (ECRANS=412x915,915x412 pour n'en scanner que certains)
const ECRANS = (process.env.ECRANS || '360x740,740x360,412x915,915x412').split(',').map((e) => e.split('x').map(Number));
const MESURE = () => {
  const vu = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true }));
  const nom = (e) => `${e.tagName.toLowerCase()}${e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''}`;
  const out = { large: [], coupes: [] };
  const L = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth;
  if (L > 1) out.large.push(`la page (${L} px)`);
  for (const e of document.querySelectorAll('.page-droite *, .page-gauche *, [data-tel] *, [data-tel]')) {
    if (e instanceof SVGElement || e.matches('input, textarea, select, option, .injectionDiv, .injectionDiv *')) continue;
    const cs = getComputedStyle(e);
    if (/(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth && vu(e)) out.large.push(`${nom(e)} (${e.scrollWidth - e.clientWidth} px)`);
    const onglet = e.matches('[role="tab"], .tel-panneaux button, .tel-barre-nav button');
    if ((onglet || cs.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 1 && e.clientWidth && vu(e)) out.coupes.push(`${nom(e)} « ${(e.textContent || '').trim().slice(0, 30)} »`);
  }
  return out;
};
(async () => {
  let livres = process.argv.slice(3);
  if (!livres.length) {
    const { rayons } = await import(path.resolve(__dirname, '../rayons/catalogue.js'));
    livres = rayons.flatMap((r) => r.planches.flatMap((pl) => pl.livres.filter((l) => !l.url).map((l) => `${r.id}/${l.id}`)));
  }
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  const erreurs = [];
  for (const [w, h] of ECRANS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const p = await ctx.newPage();
    for (const livre of livres) {
      try {
        await p.goto(`${base}/livre.html?l=${livre}#p1`, { waitUntil: 'networkidle' });
        await p.waitForFunction(() => window.livre && window.livre.tel, null, { timeout: 15000 });
        const n = await p.evaluate(() => window.livre.pages.length) || 1;
        const vus = new Set();
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.pages.length && window.livre.allerA(k), i);
          for (const onglet of ['lire', 'faire']) {
            await p.evaluate((o) => { const t = document.querySelector(`[data-tel="onglet-${o}"]`); if (t) t.click(); }, onglet);
            await p.waitForTimeout(onglet === 'faire' ? 700 : 250);
            const m = await p.evaluate(MESURE);
            for (const x of m.large) { const k = `${onglet} large ${x.replace(/\(\d+ px\)/, '')}`; if (!vus.has(k)) { vus.add(k); erreurs.push(`${livre} ${w}×${h} p${i + 1} ${onglet} : défile de côté — ${x}`); console.log(erreurs[erreurs.length - 1]); } }
            for (const x of m.coupes) { const k = `${onglet} coupé ${x}`; if (!vus.has(k)) { vus.add(k); erreurs.push(`${livre} ${w}×${h} p${i + 1} ${onglet} : nom coupé — ${x}`); console.log(erreurs[erreurs.length - 1]); } }
          }
        }
      } catch (e) { erreurs.push(`${livre} ${w}×${h} : ${e.message.split('\n')[0]}`); console.log(erreurs[erreurs.length - 1]); }
    }
    console.log(`${w}×${h} : ${livres.length} livres scannés, ${erreurs.length} défaut(s) en tout`);
    await ctx.close();
  }
  await b.close();
  console.log(erreurs.length ? `${erreurs.length} défaut(s)` : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
