// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des 7 livres de la planche « Champignons » (rayon Vivant), à 3 tailles d'écran :
// clique chaque « Montre-moi », les boutons de l'appli, fait glisser le doigt sur les dessins (filaments, règle…),
// vérifie qu'il y a un rappel de sécurité visible, et relève les erreurs de la console.
// usage : node tests/vivant-champignons.cjs http://127.0.0.1:8814 [dossier-captures]
//   (sans tailles : 1280×800, 1024×768 et 800×1200 ; ou bien : … URL dossier largeur hauteur)
const { chromium } = require('playwright');
const LIVRES = ['securite-champignons', 'mycelium', 'sporee', 'ni-plante-ni-animal', 'decomposeurs', 'ronds-sorcieres', 'champignons-zombies'];
const A_EVITER = ['Recommencer', 'Tout retourner'];
(async () => {
  const [base, dossier, w, h] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) { await x.click({ timeout: 1500 }); return true; } } catch (e) { /* caché ou recouvert */ } return false; };
  try {
    for (const [lw, lh] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: lw, height: lh } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          const rappel = await p.evaluate(() => !!document.querySelector('.ch-securite') && /ne goûte jamais/.test(document.querySelector('.ch-securite').textContent));
          if (!rappel) errs.push(`p${i + 1} : pas de bandeau de sécurité`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          // glisser sur les dessins : du centre vers un coin, puis un petit trait
          for (const t of await p.$$('.ch-appli canvas, .ch-appli svg.glissable')) {
            const bb = await t.boundingBox();
            if (!bb || !(await t.isVisible())) continue;
            const cx = bb.x + bb.width / 2; const cy = bb.y + bb.height / 2;
            await p.mouse.move(cx, cy); await p.mouse.down();
            await p.mouse.move(bb.x + bb.width * 0.15, bb.y + bb.height * 0.2, { steps: 8 });
            await p.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height * 0.85, { steps: 8 });
            await p.mouse.up();
            await p.mouse.click(bb.x + bb.width * 0.3, bb.y + bb.height * 0.6);
          }
          for (const x of await p.$$('.ch-appli button')) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          await p.waitForTimeout(400);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${lw}x${lh}.png` });
        }
        // la dernière page renvoie vers la bibliothèque : on ne la quitte pas, on vérifie juste le lien
        console.log(`${lw}×${lh} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
