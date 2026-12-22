// SPDX-License-Identifier: LGPL-3.0-or-later
// Téléphone (Chrome Android) : glisser le doigt vers le bas en haut d'une page ne doit JAMAIS recharger la page
// (« tirer pour actualiser »), et une appli trop grande défile dans sa moitié (Faire), pas le body.
// Bug vu par Clément le 22/12 : on ne pouvait pas voir les grandes pages, chaque glissement rechargeait.
// usage : node tests/telephone-tirer.cjs http://127.0.0.1:8790
const { chromium, devices } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8790';
const PAGES = [['science/bonne-experience', 1], ['robots/suivre-programme', 1], ['atomes/tableau', 1], ['robots/memoire', 4]];
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--disable-gpu'] });
  const erreurs = [];
  for (const [w, h, sens] of [[360, 740, 'portrait'], [740, 360, 'paysage']]) {
    const ctx = await b.newContext({ ...devices['Pixel 5'], viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erreurs.push(`${sens} : ${e.message}`));
    const cdp = await ctx.newCDPSession(p);
    for (const [id, page] of PAGES) {
      await p.goto(`${base}/livre.html?l=${id}`);
      await p.waitForFunction(() => window.livre && window.livre.pages);
      await p.evaluate((i) => window.livre.allerA(i), page - 1);
      await p.click('[data-tel="onglet-faire"]');
      await p.waitForTimeout(500);
      await p.evaluate(() => { window.__pasRecharge = true; });
      const ou = `${sens} ${id} p${page}`;
      const css = await p.evaluate(() => ({ html: getComputedStyle(document.documentElement).overscrollBehaviorY, body: getComputedStyle(document.body).overscrollBehaviorY, faire: getComputedStyle(document.querySelector('.page-droite')).overscrollBehaviorY }));
      if (css.html !== 'none' || css.body !== 'none') erreurs.push(`${ou} : overscroll-behavior html=${css.html} body=${css.body}`);
      if (css.faire === 'auto') erreurs.push(`${ou} : la moitié Faire laisse filer le défilement (overscroll-behavior auto)`);
      const zone = await p.evaluate(() => { const r = document.querySelector('.page-droite').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 40, h: r.height }; });
      const glisser = async (x, y0, y1) => { const pt = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] }); await pt('touchStart', y0); const pas = y1 > y0 ? 10 : -10; for (let y = y0 + pas; pas > 0 ? y <= y1 : y >= y1; y += pas) await pt('touchMove', y); await pt('touchEnd'); };
      // 1. tirer vers le bas en haut de la page (le geste qui rechargeait)
      await glisser(zone.x, zone.y, zone.y + 300);
      await p.waitForTimeout(800);
      if (!(await p.evaluate(() => window.__pasRecharge === true).catch(() => false))) { erreurs.push(`${ou} : la page s'est rechargée en tirant vers le bas`); continue; }
      // 2. pousser vers le haut : le contenu défile DANS la moitié Faire, le body ne bouge pas
      const avant = await p.evaluate(() => document.querySelector('.page-droite').scrollHeight - document.querySelector('.page-droite').clientHeight);
      if (avant > 2) {
        await glisser(zone.x, zone.y + zone.h * 0.6, zone.y + zone.h * 0.6 - 250);
        await p.waitForTimeout(600);
        const r = await p.evaluate(() => ({ faire: document.querySelector('.page-droite').scrollTop, body: document.scrollingElement.scrollTop }));
        if (r.faire < 20) erreurs.push(`${ou} : la grande appli ne défile pas dans Faire (scrollTop ${r.faire})`);
        if (r.body > 0) erreurs.push(`${ou} : c'est le body qui défile (${r.body} px)`);
        // 3. la barre d'adresse de Chrome Android se cache puis revient (la hauteur change de 56 px) : on reste où on était
        for (const dh of [-56, 0, -56, 0]) {
          await p.setViewportSize({ width: w, height: h + dh });
          await p.waitForTimeout(900);
          const t = await p.evaluate(() => document.querySelector('.page-droite').scrollTop);
          if (Math.abs(t - r.faire) > 4) { erreurs.push(`${ou} : la barre d'adresse (${h + dh} px de haut) ramène le défilement de ${r.faire} à ${t}`); break; }
        }
        await p.setViewportSize({ width: w, height: h });
      }
    }
    // Le grand zoom (atome, p. 1) : la phrase et les boutons ne bougent pas d'un niveau à l'autre, l'appli ne se réajuste pas
    await p.goto(`${base}/livre.html?l=atomes/atome`);
    await p.waitForFunction(() => window.livre && window.livre.pages);
    await p.click('[data-tel="onglet-faire"]');
    await p.waitForTimeout(700);
    let avant = null;
    for (let i = 0; i < 6; i++) {
      const m = await p.evaluate(() => ({ phrase: Math.round(document.querySelector('.atm-voit').getBoundingClientRect().height), boutons: Math.round(document.querySelector('.atm-zoom-boutons').getBoundingClientRect().top), echelle: getComputedStyle(document.querySelector('.page-droite')).getPropertyValue('--tel-echelle'), haut: document.querySelector('.page-droite').scrollTop }));
      if (avant && JSON.stringify(m) !== JSON.stringify(avant)) { erreurs.push(`${sens} atome p1, zoom ${i} : ${JSON.stringify(avant)} → ${JSON.stringify(m)}`); break; }
      avant = m;
      await p.evaluate(() => [...document.querySelectorAll('.page-droite button')].find((x) => x.textContent.includes('Zoomer')).click()); // (sans faire défiler)
      await p.waitForTimeout(900);
    }
    await ctx.close();
  }
  await b.close();
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
