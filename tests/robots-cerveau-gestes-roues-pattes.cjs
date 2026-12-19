// SPDX-License-Identifier: LGPL-3.0-or-later
// Gestes du livre « Roues, chenilles ou pattes ? » (hypothèse d'abord : les boutons des roues attendent le verrou).
const aller = async (p, k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
const reussi = (p, cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
module.exports = async (p) => {
  const e = [];
  await p.evaluate(() => localStorage.clear());
  await aller(p, 0);
  if (!(await p.$('.appli .roues-rob.rob-attente'))) e.push('deux roues : les vitesses marchent avant le pari');
  await p.click('.boite-pari-rob .hyp-carte[data-v=gauche]');
  await p.click('.boite-pari-rob .hyp-verrou');
  await p.waitForSelector('.boite-pari-rob .hyp-comparaison');
  if (await p.$('.boite-pari-rob .hyp-carte:not([disabled]):not(.choisie)')) e.push('deux roues : on peut parier une 2e fois');
  await p.evaluate(() => window.livre.app.labo.toutDeSuite());
  const r = await p.evaluate(() => { const b = window.livre.app.labo.robot; return { y: b.y, cap: b.cap }; });
  if (!(r.y > 60)) e.push(`deux roues : +10/+20 ne tourne pas à gauche (${JSON.stringify(r)})`);
  // le cercle : une hypothèse sur trois paires de vitesses, puis la paire choisie roule
  await aller(p, 1);
  await p.click('[data-hypothese-id=cercle] .hyp-carte[data-v="10-30"]');
  await p.click('[data-hypothese-id=cercle] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=cercle] .hyp-comparaison');
  if (!/\+20 et \+30/.test(await p.textContent('[data-hypothese-id=cercle] .hyp-comparaison'))) e.push('cercle : la comparaison ne donne pas +20 et +30');
  if (await reussi(p, 'cercle')) e.push('cercle : réussi avec +10 et +30');
  await p.click('.texte button[data-action=exemple]');
  await p.evaluate(() => window.livre.app.labo.toutDeSuite());
  if (!(await reussi(p, 'cercle'))) e.push('cercle : +20/+30 ne réussit pas le défi');
  // chenilles : l'explication écrite n'apparaît qu'après le pari
  await aller(p, 2);
  if (await p.isVisible('.texte [data-quand="hypothese-chenilles"]')) e.push('chenilles : l\'explication se lit avant le pari');
  await aller(p, 5);
  for (let k = 0; k < 6; k++) { await p.evaluate(() => { const q = window.livre.app.quiz; return q.parier(q.bonne()); }); await p.click('.appli button.suivant-rob'); }
  if (!(await reussi(p, 'terrains'))) e.push('jeu des terrains : 6 bonnes réponses ne réussissent pas');
  return e;
};
