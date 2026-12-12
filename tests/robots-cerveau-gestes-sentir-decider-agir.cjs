// SPDX-License-Identifier: LGPL-3.0-or-later
// Gestes de « Sentir, décider, agir » : le tri robot / pas robot, et la boucle fermée (le mur qui bouge).
const aller = async (p, k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
module.exports = async (p) => {
  const e = [];
  await p.evaluate(() => localStorage.clear());
  await aller(p, 1);
  const n = await p.evaluate(() => document.querySelectorAll('.appli .q-rob').length && 6);
  for (let k = 0; k < n; k++) { await p.click('.texte button[data-action=repondre]'); await p.click('.appli button.suivant-rob'); }
  if (!(await p.evaluate(() => 'robot-ou-pas' in window.livre.reussites()))) e.push('robot ou pas : 6 bonnes réponses ne réussissent pas');
  await aller(p, 4);
  await p.evaluate(() => { window.livre.app.lancer('une'); window.livre.app.labo.toutDeSuite(); });
  if (!(await p.evaluate(() => window.livre.app.labo.robot.cogne > 0))) e.push('boucle ouverte : le robot qui ne mesure qu\'une fois devrait se cogner');
  await p.evaluate(() => { window.livre.app.lancer('toujours'); window.livre.app.labo.toutDeSuite(); });
  if (await p.evaluate(() => window.livre.app.labo.robot.cogne > 0)) e.push('boucle fermée : le robot qui écoute tout le temps se cogne');
  await aller(p, 0);
  await p.click('.texte button[data-action=heure]');
  const T = await p.evaluate(() => window.livre.app.thermo.etat.T);
  if (!(T > 19 && T < 21.5)) e.push(`thermostat : après une heure, ${T} °C (attendu près de 20)`);
  return e;
};
