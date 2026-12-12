// SPDX-License-Identifier: LGPL-3.0-or-later
// Les vrais gestes de chaque livre des planches Sentir / Cerveau (appelés par tests/robots-cerveau.cjs à 1280×800).
const aller = async (p, k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
const reussi = (p, cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
module.exports = {
  async capteurs(p) {
    const e = [];
    await p.evaluate(() => localStorage.clear());
    await aller(p, 0);
    await p.click('.texte button[data-action=lancer]');
    await p.waitForFunction(() => !document.querySelector('.texte [data-quand=aveugle]').classList.contains('cache'), null, { timeout: 15000 });
    await aller(p, 7);
    for (let k = 0; k < 5; k++) { await p.click('.texte button[data-action=repondre]'); await p.click('.appli button.principal'); }
    if (!(await reussi(p, 'quiz'))) e.push('quiz : 5 bonnes réponses ne réussissent pas');
    return e;
  },
};
