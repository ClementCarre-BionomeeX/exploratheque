// SPDX-License-Identifier: LGPL-3.0-or-later
// Gestes de l'atelier du robot : chaque mission réussit avec son programme exemple (Montre-moi), un programme vide
// ne réussit pas, et toucher un bloc de la réserve le pose dans le programme.
module.exports = async (p) => {
  const e = [];
  await p.evaluate(() => localStorage.clear());
  const n = await p.evaluate(() => window.livre.pages.length);
  for (let i = 0; i < n - 1; i++) {
    await p.evaluate((k) => window.livre.allerA(k), i);
    await p.waitForTimeout(300);
    const id = await p.evaluate(() => window.livre.app.id);
    await p.click('.texte button[data-action=exemple]');
    await p.evaluate(() => window.livre.app.toutDeSuite());
    const ok = await p.evaluate((c) => c in window.livre.reussites(), id);
    if (!ok) e.push(`mission ${id} : le programme exemple ne réussit pas (${await p.textContent('.at-verdict')})`);
  }
  // hypothèse d'abord : ▶ Lancer demande d'abord une prédiction ; le robot ne roule qu'après le verrou,
  // puis la prédiction est comparée à ce qu'a fait le programme
  await p.evaluate(() => { localStorage.clear(); window.livre.allerA(0); });
  await p.waitForTimeout(300);
  await p.click('.texte button[data-action=exemple]');
  await p.click('.ab-commandes .ab-lecture');
  await p.waitForTimeout(200);
  if (!(await p.$('.at-prediction .hyp-carte'))) e.push('prédiction : ▶ Lancer ne demande pas de prédiction');
  if (await p.evaluate(() => !!window.livre.app.ex)) e.push('prédiction : le robot part avant la prédiction');
  await p.click('.at-prediction .hyp-carte[data-v=avant]');
  await p.waitForTimeout(200);
  if (!(await p.evaluate(() => !!window.livre.app.ex))) e.push('prédiction : le robot ne part pas après le verrou');
  if (await p.$('.at-prediction .hyp-carte:not([disabled]):not(.choisie)')) e.push('prédiction : on peut changer sa prédiction');
  await p.evaluate(() => window.livre.app.toutDeSuite());
  await p.waitForSelector('.at-prediction .hyp-comparaison', { timeout: 5000 });
  const cmp = await p.textContent('.at-prediction .hyp-comparaison');
  if (!/dans le cercle/.test(cmp) || !/relis ton programme/.test(cmp)) e.push(`prédiction : la comparaison n'explique pas l'écart (${cmp})`);
  // un programme vide ne réussit pas (le travail ouvert est gardé en mémoire par 💾 Mes projets : on vide aussi l'espace)
  await p.evaluate(() => { localStorage.clear(); window.livre.allerA(0); window.livre.app.charger({ blocks: { languageVersion: 0, blocks: [{ type: 'r_quand_lancer', x: 20, y: 20 }] } }); });
  await p.waitForTimeout(300);
  await p.evaluate(() => window.livre.app.toutDeSuite());
  if (await p.evaluate(() => 'drapeau' in window.livre.reussites())) e.push('mission drapeau : un programme vide réussit');
  // toucher un bloc de la réserve le pose
  const avant = await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length);
  const r = await p.evaluate(() => { const t = [...document.querySelectorAll('.blocklyFlyout .blocklyDraggable')].find((g) => /avancer/.test(g.textContent)); const b = t && t.getBoundingClientRect(); return b ? { x: b.left + 12, y: b.top + b.height / 2 } : null; });
  if (!r) e.push('réserve : bloc « avancer » introuvable');
  else { await p.mouse.click(r.x, r.y); await p.waitForTimeout(400); }
  const apres = await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length);
  if (apres !== avant + 1) e.push(`réserve : toucher « avancer » ne pose pas le bloc (${avant} → ${apres})`);
  // un VRAI clic de souris sur le menu d'un bloc du programme l'ouvre, et le choix est pris en compte
  await p.evaluate(() => { localStorage.clear(); window.livre.allerA(0); });
  await p.waitForTimeout(300);
  await p.click('.texte button[data-action=exemple]');
  await p.waitForTimeout(400);
  const menuSous = (dansReserve) => p.evaluate((dansReserve) => {
    for (const t of document.querySelectorAll('.blocklyDropdownText')) {
      const r = t.getBoundingClientRect();
      if (!r.width) continue;
      const x = r.left + r.width / 2; const y = r.top + r.height / 2;
      const sous = document.elementFromPoint(x, y);
      if (!sous || !sous.closest('.blocklyBlockCanvas')) continue;
      if (!!sous.closest('.blocklyFlyout') !== dansReserve) continue;
      return { x, y, texte: t.textContent.trim() };
    }
    return null;
  }, dansReserve);
  const menuOuvert = () => p.evaluate(() => { const d = document.querySelector('.blocklyDropDownDiv'); return !!d && getComputedStyle(d).display !== 'none' && d.getBoundingClientRect().height > 20; });
  const c = await menuSous(false);
  if (!c) e.push('menu : aucun menu visible dans le programme');
  else {
    await p.mouse.click(c.x, c.y); await p.waitForTimeout(400);
    if (!(await menuOuvert())) e.push(`menu : le clic sur « ${c.texte} » ne l'ouvre pas`);
    else {
      const avant = JSON.stringify(await p.evaluate(() => window.Blockly.serialization.workspaces.save(window.livre.app.ws)));
      const options = await p.$$('.blocklyDropDownDiv .blocklyMenuItem');
      for (const o of options) { const t = (await o.textContent()).trim(); if (t && t !== c.texte.replace(/\s*▾$/, '')) { await o.click(); break; } }
      await p.waitForTimeout(300);
      const apres = JSON.stringify(await p.evaluate(() => window.Blockly.serialization.workspaces.save(window.livre.app.ws)));
      if (avant === apres) e.push('menu : le choix n\'est pas pris en compte');
    }
    await p.keyboard.press('Escape');
  }
  // un vrai clic sur le menu d'un bloc de la RÉSERVE pose le bloc et ouvre son menu
  const r2 = await menuSous(true);
  if (r2) {
    const n0 = await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length);
    await p.mouse.click(r2.x, r2.y); await p.waitForTimeout(600);
    const n1 = await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length);
    if (n1 !== n0 + 1) e.push('réserve : le clic sur un menu ne pose pas le bloc');
    if (!(await menuOuvert())) e.push('réserve : le menu ne s\'ouvre pas sur le bloc posé');
    await p.keyboard.press('Escape');
    if (!(await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).every((b) => b.isEditable())))) e.push('des blocs du programme ne sont pas modifiables');
  } else e.push('réserve : aucun menu visible');
  return e;
};
