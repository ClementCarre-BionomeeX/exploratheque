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
  async ultrason(p) {
    const e = [];
    await p.evaluate(() => localStorage.clear());
    await aller(p, 2);
    for (let k = 0; k < 3; k++) { await p.click('.texte button[data-action=repondre]'); await p.click('.appli button.suivant-rob'); }
    if (!(await reussi(p, 'calcul'))) e.push('calcul : les trois bonnes distances ne réussissent pas');
    await aller(p, 4);
    await p.click('.texte button[data-action=biais]');
    if (await p.$eval('.texte [data-quand=perdu]', (n) => n.classList.contains('cache'))) e.push('mur en biais : à 70°, l\'écho devrait être perdu');
    await aller(p, 6);
    await p.evaluate(() => window.livre.app.labo.toutDeSuite());
    const d = await p.evaluate(() => { const r = window.livre.app.labo.robot; return 200 - r.x - 8; });
    if (!(d > 15 && d < 20)) e.push(`freiner : arrêté à ${d} cm du mur`);
    return e;
  },
  async vehicules(p) {
    const e = [];
    await p.evaluate(() => localStorage.clear());
    await aller(p, 4);
    for (let k = 0; k < 4; k++) { await p.click('.texte button[data-action=reponse]'); await p.click('.appli button.suivant-rob'); }
    if (!(await reussi(p, 'mysteres'))) e.push('mystères : 4 bonnes réponses ne réussissent pas');
    await aller(p, 2);
    await p.evaluate(() => window.livre.app.labo.toutDeSuite());
    const d = await p.evaluate(() => { const r = window.livre.app.labo.robot; const l = window.livre.app.labo.monde.lumieres[0]; return Math.min(...r.trace.map(([x, y]) => Math.hypot(x - l.x, y - l.y))); });
    if (d > 20) e.push(`Fonceur : ne va pas jusqu'à la lampe (${d.toFixed(0)} cm au plus près)`);
    return e;
  },
};
