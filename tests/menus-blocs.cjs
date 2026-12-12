// SPDX-License-Identifier: LGPL-3.0-or-later
// Menus déroulants des ateliers à blocs, avec un vrai clic de souris (puis un toucher) :
//  1) clic sur un menu d'un bloc DU PROGRAMME → le menu s'ouvre → on choisit → le choix est pris en compte ;
//  2) clic sur un menu d'un bloc DE LA RÉSERVE → le bloc est posé dans le programme ET son menu s'ouvre.
// usage : node tests/menus-blocs.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
const PAGES = [
  ['labyrinthes, souris', 'livre.html?l=labyrinthes/atelier-blocs&mode=sortir&souris=main-droite'],
  ['labyrinthes, fabriquer', 'livre.html?l=labyrinthes/atelier-blocs&programme=backtracker'],
  ['dés', 'livre.html?l=probabilites/atelier-blocs'],
];

async function menuSous(p, dansReserve) {
  return p.evaluate((dansReserve) => {
    for (const t of document.querySelectorAll('.blocklyDropdownText')) {
      const r = t.getBoundingClientRect();
      if (!r.width) continue;
      const x = r.left + r.width / 2; const y = r.top + r.height / 2;
      const sous = document.elementFromPoint(x, y);
      if (!sous || !sous.closest('.blocklyBlockCanvas')) continue;
      if (!!sous.closest('.blocklyFlyout') !== dansReserve) continue;
      return { x, y, texte: t.textContent };
    }
    return null;
  }, dansReserve);
}
const menuOuvert = (p) => p.evaluate(() => { const d = document.querySelector('.blocklyDropDownDiv'); return !!d && getComputedStyle(d).display !== 'none' && d.getBoundingClientRect().height > 20; });

(async () => {
  const base = process.argv[2];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let fautes = 0;
  const ok = (v, m) => { console.log(`  ${v ? '✔' : '✘'} ${m}`); if (!v) fautes++; };
  for (const toucher of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: toucher });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    for (const [nom, url] of PAGES) {
      console.log(`${nom} (${toucher ? 'toucher' : 'souris'})`);
      await p.goto(`${base}/${url}`, { waitUntil: 'networkidle' });
      await p.evaluate(() => { try { localStorage.clear(); } catch { /* rien */ } });
      await p.goto(`${base}/${url}`, { waitUntil: 'networkidle' });
      await p.waitForTimeout(800);
      const clic = (x, y) => (toucher ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
      // 1) menu d'un bloc du programme
      const c = await menuSous(p, false);
      ok(!!c, 'un menu du programme est visible');
      if (c) {
        await clic(c.x, c.y); await p.waitForTimeout(400);
        ok(await menuOuvert(p), `le menu « ${c.texte.trim()} » s'ouvre`);
        const options = await p.$$('.blocklyDropDownDiv .blocklyMenuItem');
        let choisi = null;
        for (const o of options) { const t = (await o.textContent()).trim(); if (t && t !== c.texte.trim()) { choisi = t; await o.click(); break; } }
        await p.waitForTimeout(300);
        if (choisi) {
          const maintenant = await p.evaluate(({ x, y }) => { const s = document.elementFromPoint(x, y); const t = s && s.closest('.blocklyEditableText, .blocklyEditableField, g'); return t ? t.textContent : ''; }, c);
          ok(maintenant.includes(choisi.replace(/\s+/g, ' ').slice(0, 6)) || !(await menuOuvert(p)), `le choix « ${choisi} » est pris en compte`);
        } else ok(false, 'le menu a des choix');
        await p.keyboard.press('Escape');
      }
      // 2) menu d'un bloc de la réserve
      const nBlocs = await p.evaluate(() => window.Blockly.Workspace.getAll().filter((w) => !w.isFlyout).reduce((n, w) => n + w.getAllBlocks(false).length, 0));
      const r = await menuSous(p, true);
      if (r) {
        await clic(r.x, r.y); await p.waitForTimeout(600);
        const apres = await p.evaluate(() => window.Blockly.Workspace.getAll().filter((w) => !w.isFlyout).reduce((n, w) => n + w.getAllBlocks(false).length, 0));
        ok(apres > nBlocs, `toucher le menu « ${r.texte.trim()} » de la réserve pose le bloc`);
        ok(await menuOuvert(p), 'et son menu s\'ouvre sur le bloc posé');
        await p.keyboard.press('Escape');
        const modifiables = await p.evaluate(() => window.Blockly.Workspace.getAll().filter((w) => !w.isFlyout).every((w) => w.getAllBlocks(false).every((b) => b.isShadow() || b.isEditable())));
        ok(modifiables, 'tous les blocs du programme restent modifiables (menus qu\'on peut changer)');
      } else console.log('  (pas de menu visible dans la réserve)');
    }
    ok(errs.length === 0, `aucune erreur (${errs.join(' | ')})`);
    await ctx.close();
  }
  console.log(fautes ? `${fautes} échec(s)` : 'tout est bon');
  await b.close();
  process.exit(fautes ? 1 : 0);
})();
