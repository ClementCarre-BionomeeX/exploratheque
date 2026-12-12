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
  async 'suiveur-ligne'(p) {
    const e = [];
    await p.evaluate(() => localStorage.clear());
    await aller(p, 1);
    await p.evaluate(() => window.livre.app.bande.aller(85));
    if (await p.$eval('.texte [data-quand=gris-noir]', (n) => n.classList.contains('cache'))) e.push('seuil : le gris avec seuil 50 n\'est pas dit « noir »');
    await aller(p, 4);
    await p.click('.choix-rob[data-cle=vitesse] button[data-v="25"]');
    await p.click('.choix-rob[data-cle=virage] button[data-v="1"]');
    await p.evaluate(() => window.livre.app.labo.toutDeSuite());
    if (!(await reussi(p, 'tour'))) e.push('réglages : vitesse 25, virage moyen ne fait pas le tour en moins de 40 s');
    await p.click('.choix-rob[data-cle=virage] button[data-v="0.5"]');
    await p.evaluate(() => window.livre.app.labo.toutDeSuite());
    if (await p.$eval('.texte [data-quand=perdu]', (n) => n.classList.contains('cache'))) e.push('réglages : le virage doux ne sort pas de la ligne');
    return e;
  },
};
