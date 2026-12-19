// SPDX-License-Identifier: LGPL-3.0-or-later
// Gestes du livre « Le bras qui attrape » (appelé par tests/robots-cerveau.cjs à 1280×800).
// Hypothèse d'abord : les curseurs attendent les deux paris ; le dessin à toucher attend l'hypothèse de la page.
module.exports = async (p) => {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  await p.evaluate(() => localStorage.clear());
  // les paris : épaule 90°, coude 0° → la main tout en haut ; curseurs bloqués jusqu'au 2e pari
  await aller(2);
  if (!(await p.$('.appli .br-commande.rob-attente'))) e.push('paris : les curseurs marchent avant les paris');
  await p.click('.boite-pari-rob .hyp-carte[data-v=haut]');
  await p.click('.boite-pari-rob .hyp-verrou');
  await p.waitForTimeout(1200);
  const m = await p.evaluate(() => window.livre.app.bras.main());
  if (Math.abs(m[0]) > 0.05 || Math.abs(m[1] - 18) > 0.05) e.push(`pari : main en ${m} au lieu de (0, 18)`);
  if (!(await p.$('.boite-pari-rob .hyp-comparaison'))) e.push('pari : pas de comparaison');
  await p.waitForSelector('[data-hypothese-id=bras-2]');
  await p.click('[data-hypothese-id=bras-2] .hyp-carte[data-v=b]');
  await p.click('[data-hypothese-id=bras-2] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=bras-2] .hyp-comparaison', { timeout: 5000 });
  await p.waitForTimeout(1200);
  if (await p.$('.appli .rob-attente')) e.push('paris : les curseurs restent bloqués après les deux paris');
  // je veux la main ICI : l'hypothèse (combien de façons), puis un vrai toucher sur le dessin
  await aller(3);
  if (!(await p.$('.appli .br-cible-boite.rob-attente'))) e.push('viser : le dessin marche avant l\'hypothèse');
  await p.click('[data-hypothese-id=facons] .hyp-carte[data-v="1"]');
  await p.click('[data-hypothese-id=facons] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=facons] .hyp-comparaison');
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.livre.app.bras.regler(60, 45));
  const box = await p.$eval('.br-scene', (s) => { const r = s.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  // viewBox -20 -20 40 29 (garde les proportions) : le point (10, 8) du bras
  const k = Math.min(box.w / 40, box.h / 29), ox = box.x + (box.w - 40 * k) / 2, oy = box.y + (box.h - 29 * k) / 2;
  await p.mouse.click(ox + (10 + 20) * k, oy + (-8 + 20) * k);
  await p.waitForTimeout(1500);
  const m2 = await p.evaluate(() => window.livre.app.bras.main());
  if (Math.hypot(m2[0] - 10, m2[1] - 8) > 0.4) e.push(`viser : main en ${m2.map((x) => x.toFixed(2))} au lieu de (10, 8)`);
  // trop loin
  await aller(4);
  await p.click('.texte button[data-action=loin]');
  if (await p.$eval('.texte [data-quand=loin]', (n) => n.classList.contains('cache'))) e.push('trop loin : pas signalé');
  // le jeu
  await aller(5);
  await p.click('.texte button[data-action=solution]');
  await p.waitForTimeout(4000);
  if (!(await p.evaluate(() => 'gobelet' in window.livre.reussites()))) e.push('jeu : la solution ne met pas la balle dans le gobelet');
  return e;
};
