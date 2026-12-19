// SPDX-License-Identifier: LGPL-3.0-or-later
// Gestes de « Sentir, décider, agir » : le tri robot / pas robot, et la boucle fermée (le mur qui bouge).
const aller = async (p, k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
module.exports = async (p) => {
  const e = [];
  await p.evaluate(() => localStorage.clear());
  await aller(p, 1);
  // une hypothèse par machine : toucher une carte verrouille ; le « Montre-moi » montre sans compter
  await p.click('.texte button[data-action=repondre]');
  if (!(await p.$('.questionnaire-rob .hyp-comparaison.montree'))) e.push('robot ou pas : « Montre-moi » ne montre pas la réponse');
  await p.click('.appli button.suivant-rob');
  for (let k = 1; k < 6; k++) { await p.evaluate(() => { const q = window.livre.app.quiz; return q.parier(q.bonne()); }); await p.click('.appli button.suivant-rob'); }
  if (await p.evaluate(() => 'robot-ou-pas' in window.livre.reussites())) e.push('robot ou pas : une réponse montrée compte comme trouvée');
  await p.click('.appli .questionnaire-rob button');
  for (let k = 0; k < 6; k++) { await p.evaluate(() => { const q = window.livre.app.quiz; return q.parier(q.bonne()); }); await p.click('.appli button.suivant-rob'); }
  if (!(await p.evaluate(() => 'robot-ou-pas' in window.livre.reussites()))) e.push('robot ou pas : 6 bonnes réponses ne réussissent pas');
  // boucle fermée : les deux cerveaux bloqués avant l'hypothèse
  await aller(p, 4);
  if (!(await p.$('.appli .rob-attente'))) e.push('boucle fermée : on peut lancer avant l\'hypothèse');
  await p.click('[data-hypothese-id=cogne] .hyp-carte[data-v=deux]');
  await p.click('[data-hypothese-id=cogne] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=cogne] .hyp-comparaison');
  if (!/mesure une fois/.test(await p.textContent('[data-hypothese-id=cogne] .hyp-comparaison'))) e.push('boucle fermée : la comparaison ne nomme pas le robot qui se cogne');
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
