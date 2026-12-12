// SPDX-License-Identifier: LGPL-3.0-or-later
// Menus des blocs SOURIS (atelier à blocs, mode « 🐭 Sortir ») : chaque menu de chaque bloc du programme
// s'ouvre au vrai clic, dans tous les états : programme tout fait, après Lecture puis Pause, à la fin,
// et avec une vieille sauvegarde où les blocs étaient « non modifiables ».
// usage : node tests/menus-souris.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
const URL_SOURIS = (base, prog) => `${base}/livre.html?l=labyrinthes/atelier-blocs&mode=sortir${prog ? `&souris=${prog}` : ''}`;

async function menusDuProgramme(p) {
  return p.evaluate(() => {
    const res = [];
    for (const t of document.querySelectorAll('.blocklyDropdownText')) {
      if (t.closest('.blocklyFlyout')) continue;
      const r = t.getBoundingClientRect();
      if (!r.width) continue;
      const x = r.left + r.width / 2; const y = r.top + r.height / 2;
      const s = document.elementFromPoint(x, y);
      if (s && s.closest('.blocklyBlockCanvas') && !s.closest('.blocklyFlyout')) res.push({ x, y, texte: t.textContent.trim() });
    }
    return res;
  });
}
const ouvert = (p) => p.evaluate(() => { const d = document.querySelector('.blocklyDropDownDiv'); return !!d && getComputedStyle(d).display !== 'none' && d.getBoundingClientRect().height > 20; });

(async () => {
  const base = process.argv[2];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let fautes = 0; let essais = 0;
  const essayer = async (quand) => {
    const menus = await menusDuProgramme(p);
    if (!menus.length) { fautes++; console.log(`  ✘ ${quand} : aucun menu visible`); return; }
    for (const m of menus) {
      await p.mouse.click(m.x, m.y); await p.waitForTimeout(250);
      essais++;
      if (!(await ouvert(p))) { fautes++; console.log(`  ✘ ${quand} : le menu « ${m.texte} » ne s'ouvre pas`); }
      await p.keyboard.press('Escape'); await p.waitForTimeout(120);
    }
    console.log(`  ✔ ${quand} : ${menus.length} menus essayés`);
  };
  for (const prog of ['main-droite', 'pledge', 'tremaux']) {
    await p.goto(URL_SOURIS(base, prog), { waitUntil: 'networkidle' });
    await p.evaluate(() => { try { localStorage.clear(); } catch { /* rien */ } });
    await p.goto(URL_SOURIS(base, prog), { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    console.log(prog);
    await essayer('programme tout fait');
    await p.locator('button.ab-lecture:visible').first().click(); await p.waitForTimeout(600);
    await p.locator('button.ab-lecture:visible').first().click(); await p.waitForTimeout(300); // pause
    await essayer('après Lecture puis Pause');
  }
  // vieille sauvegarde : blocs marqués non modifiables (comme avant la correction)
  await p.goto(URL_SOURIS(base, 'main-droite'), { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  await p.evaluate(() => {
    for (const w of window.Blockly.Workspace.getAll()) if (!w.isFlyout) for (const bl of w.getAllBlocks(false)) (bl.setEditableOrigine || bl.setEditable).call(bl, false);
    const w = window.Blockly.Workspace.getAll().find((x) => !x.isFlyout && x.getAllBlocks(false).some((bl) => bl.type.startsWith('s_')));
    w.getAllBlocks(false)[0].moveBy(3, 3);
  });
  await p.waitForTimeout(1200);
  await p.goto(URL_SOURIS(base), { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  console.log('vieille sauvegarde');
  await essayer('après rechargement');
  console.log(errs.length ? errs : '', `${essais} clics sur des menus, ${fautes} faute(s)`);
  await b.close();
  process.exit(fautes || errs.length ? 1 : 0);
})();
