// SPDX-License-Identifier: LGPL-3.0-or-later
// Gestes du livre « Roues, chenilles ou pattes ? ».
const aller = async (p, k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
const reussi = (p, cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
module.exports = async (p) => {
  const e = [];
  await p.evaluate(() => localStorage.clear());
  await aller(p, 0);
  await p.click('.boite-pari-rob button[data-pari=gauche]');
  await p.evaluate(() => window.livre.app.labo.toutDeSuite());
  const r = await p.evaluate(() => { const b = window.livre.app.labo.robot; return { y: b.y, cap: b.cap }; });
  if (!(r.y > 60)) e.push(`deux roues : +10/+20 ne tourne pas à gauche (${JSON.stringify(r)})`);
  await aller(p, 1);
  await p.click('.texte button[data-action=exemple]');
  await p.evaluate(() => window.livre.app.labo.toutDeSuite());
  if (!(await reussi(p, 'cercle'))) e.push('cercle : +20/+30 ne réussit pas le défi');
  await aller(p, 5);
  for (let k = 0; k < 6; k++) { await p.click('.texte button[data-action=repondre]'); await p.click('.appli button.suivant-rob'); }
  if (!(await reussi(p, 'terrains'))) e.push('jeu des terrains : 6 bonnes réponses ne réussissent pas');
  return e;
};
