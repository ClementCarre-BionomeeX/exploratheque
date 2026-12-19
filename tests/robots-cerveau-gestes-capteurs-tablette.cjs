// SPDX-License-Identifier: LGPL-3.0-or-later
// Gestes du livre « Les capteurs cachés de ta tablette » (sans vrais capteurs : la tablette simulée).
const aller = async (p, k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
const reussi = (p, cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
const cache = (p, q) => p.$eval(`.texte [data-quand=${q}]`, (n) => n.classList.contains('cache'));
module.exports = async (p) => {
  const e = [];
  await p.evaluate(() => localStorage.clear());
  await aller(p, 0);
  if (!/Simulation/.test(await p.textContent('.tab-source'))) e.push('sans capteurs, le livre ne dit pas « Simulation »');
  if (!(await p.$('.appli .tableau-rob.rob-attente'))) e.push('à plat : les trois nombres se voient avant l\'hypothèse');
  await p.click('[data-hypothese-id=plat] .hyp-carte[data-v=y]');
  await p.click('[data-hypothese-id=plat] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=plat] .hyp-comparaison');
  if (!/z \(à travers/.test(await p.textContent('[data-hypothese-id=plat] .hyp-comparaison'))) e.push('à plat : la comparaison ne dit pas « z »');
  if (await p.$('.appli .rob-attente')) e.push('à plat : les nombres restent floutés après le verrou');
  await p.click('.texte button[data-action=plat]');
  const z = await p.evaluate(() => window.livre.app.capt.troisNombres().z);
  if (Math.abs(z - 9.81) > 0.01) e.push(`à plat, z = ${z}`);
  // un vrai capteur (événement simulé) remplace la simulation
  await p.evaluate(() => window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: 10, beta: 0, gamma: 0 })));
  await p.waitForTimeout(100);
  if (!/Vrais capteurs/.test(await p.textContent('.tab-source'))) e.push('un événement deviceorientation ne passe pas en « Vrais capteurs »');
  await p.evaluate(() => { window.livre.app.capt.vrai = false; });
  // niveau : bulle au centre 2 s
  await aller(p, 1);
  await p.evaluate(() => { const c = window.livre.app.capt; c.beta = 0; c.gamma = 0; c.prevenir(); });
  await p.waitForTimeout(2600);
  if (!(await reussi(p, 'niveau'))) e.push('niveau : la bulle au centre 2 s ne réussit pas');
  // bille
  await aller(p, 2);
  await p.click('.texte button[data-action=trou]');
  await p.waitForTimeout(3000);
  if (!(await reussi(p, 'bille'))) e.push('bille : « Montre-moi » ne met pas la bille dans le trou');
  await aller(p, 3);
  if (await p.isVisible('.texte [data-quand="hypothese-vol"]')) e.push('chute libre : « il mesure zéro » se lit avant l\'hypothèse');
  await p.click('.texte button[data-action=vol]');
  if (!/chute libre/.test(await p.textContent('.lecture-phrase'))) e.push('graphique : le morceau du vol ne dit pas « chute libre »');
  await aller(p, 5);
  await p.click('.texte button[data-action=faible]');
  await p.waitForTimeout(4600);
  if (await cache(p, 'couche')) e.push('balancier : la correction faible devrait coucher le robot');
  return e;
};
