// SPDX-License-Identifier: LGPL-3.0-or-later
// Les vrais gestes de chaque livre des planches Sentir / Cerveau (appelés par tests/robots-cerveau.cjs à 1280×800).
const aller = async (p, k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
const reussi = (p, cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
module.exports = {
  async capteurs(p) {
    const e = [];
    await p.evaluate(() => localStorage.clear());
    await aller(p, 0);
    // hypothèse d'abord : le labo est flouté et bloqué tant que l'hypothèse n'est pas verrouillée
    if (!(await p.$('.appli .labo-rob.rob-attente'))) e.push('sans capteur : le labo n\'est pas bloqué avant l\'hypothèse');
    await p.click('[data-hypothese-id=aveugle] .hyp-carte[data-v=arrete]');
    await p.click('[data-hypothese-id=aveugle] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id=aveugle] .hyp-comparaison');
    if (!/pousse le mur/.test(await p.textContent('[data-hypothese-id=aveugle] .hyp-comparaison'))) e.push('sans capteur : la comparaison ne dit pas la réponse');
    if (await p.$('[data-hypothese-id=aveugle] .hyp-carte:not([disabled]):not(.choisie)')) e.push('sans capteur : on peut répondre une 2e fois');
    if (await p.$('.appli .rob-attente')) e.push('sans capteur : le labo reste bloqué après le verrou');
    await p.waitForFunction(() => !document.querySelector('.texte [data-quand=aveugle]').classList.contains('cache'), null, { timeout: 15000 });
    await aller(p, 7);
    for (let k = 0; k < 5; k++) {
      await p.evaluate(() => { const q = window.livre.app.quiz; return q.parier(q.bonne()); });
      if (k === 0 && await p.$('.questionnaire-rob .hyp-carte:not([disabled]):not(.choisie)')) e.push('quiz : on peut répondre une 2e fois');
      await p.click('.appli button.suivant-rob');
    }
    if (!(await reussi(p, 'quiz'))) e.push('quiz : 5 bonnes réponses ne réussissent pas');
    // le « Montre-moi » montre la réponse sans la compter
    await p.click('.appli .questionnaire-rob button'); // ↻ Rejouer
    await p.click('.texte button[data-action=repondre]');
    if (!(await p.$('.questionnaire-rob .hyp-comparaison.montree'))) e.push('quiz : « Montre-moi » ne montre pas la réponse');
    return e;
  },
  async 'suiveur-ligne'(p) {
    const e = [];
    await p.evaluate(() => localStorage.clear());
    await aller(p, 1);
    await p.evaluate(() => window.livre.app.bande.aller(85));
    if (await p.$eval('.texte [data-quand=gris-noir]', (n) => n.classList.contains('cache'))) e.push('seuil : le gris avec seuil 50 n\'est pas dit « noir »');
    // deux capteurs : le terrain et le tableau des quatre cas sont floutés avant le pari
    await aller(p, 3);
    if (!(await p.$('.appli .deux-capteurs-rob.rob-attente'))) e.push('deux capteurs : le tableau des cas se voit avant le pari');
    await p.click('.boite-pari-rob .hyp-carte[data-v=droite]');
    await p.click('.boite-pari-rob .hyp-verrou');
    await p.waitForSelector('.boite-pari-rob .hyp-comparaison');
    if (!/tourner à gauche/.test(await p.textContent('.boite-pari-rob .hyp-comparaison'))) e.push('deux capteurs : la comparaison ne dit pas « tourner à gauche »');
    if (await p.$('.appli .rob-attente')) e.push('deux capteurs : le terrain reste flouté après le pari');
    // réglages : d'abord l'hypothèse du virage, puis les trois essais, puis les réglages libres
    await aller(p, 4);
    if (!(await p.$('.appli .reglages-rob.rob-attente'))) e.push('réglages : les boutons marchent avant l\'hypothèse');
    await p.click('[data-hypothese-id=virage] .hyp-carte[data-v="2"]');
    await p.click('[data-hypothese-id=virage] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id=virage] .hyp-comparaison');
    const essais = await p.textContent('.essais-virage-rob');
    if (!/sort/.test(essais) || !/fait le tour/.test(essais) || !/tremble/.test(essais)) e.push(`réglages : les trois essais ne sont pas montrés (${essais})`);
    if (!/moyen/.test(await p.textContent('[data-hypothese-id=virage] .hyp-comparaison'))) e.push('réglages : la comparaison ne dit pas « moyen »');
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
    // un « Montre-moi » montre sans compter ; puis une seule réponse par écho, verrouillée
    await p.click('.texte button[data-action=repondre]');
    if (!(await p.$('.appli .hyp-comparaison'))) e.push('calcul : « Montre-moi » ne montre pas la réponse');
    await p.click('.appli button.suivant-rob');
    await p.fill('.appli .hyp-champ', '170'); await p.press('.appli .hyp-champ', 'Enter');
    await p.click('.appli .hyp-verrou');
    await p.waitForSelector('.appli .hyp-comparaison');
    if (!/diviser par 2|÷ 2/.test(await p.textContent('.appli .hypothese'))) e.push('calcul : l\'écart (oubli du ÷ 2) n\'est pas expliqué');
    if (await p.$('.appli .hyp-verrou')) e.push('calcul : on peut répondre une 2e fois');
    await p.click('.appli button.suivant-rob');
    await p.evaluate(() => window.livre.app.calcul.parier()); await p.click('.appli button.suivant-rob');
    if (await reussi(p, 'calcul')) e.push('calcul : réussi alors qu\'une distance était fausse ou montrée');
    await p.click('.appli button:has-text("Rejouer")');
    for (let k = 0; k < 3; k++) { await p.evaluate(() => window.livre.app.calcul.parier()); await p.click('.appli button.suivant-rob'); }
    if (!(await reussi(p, 'calcul'))) e.push('calcul : les trois bonnes distances ne réussissent pas');
    await aller(p, 4);
    if (await p.isVisible('.texte [data-quand="hypothese-biais"]')) e.push('mur en biais : la réponse écrite se voit avant l\'hypothèse');
    await p.click('.texte button[data-action=biais]');
    if (await p.$eval('.texte [data-quand=perdu]', (n) => n.classList.contains('cache'))) e.push('mur en biais : à 80°, l\'écho devrait être perdu');
    await aller(p, 6);
    await p.fill('[data-hypothese-id=arret] .hyp-champ', '20'); await p.press('[data-hypothese-id=arret] .hyp-champ', 'Enter');
    await p.click('[data-hypothese-id=arret] .hyp-raison >> nth=0');
    await p.click('[data-hypothese-id=arret] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id=arret] .hyp-comparaison');
    if (!/roule encore/.test(await p.textContent('[data-hypothese-id=arret]'))) e.push('freiner : la comparaison n\'explique pas l\'écart');
    await p.evaluate(() => window.livre.app.labo.toutDeSuite());
    const d = await p.evaluate(() => { const r = window.livre.app.labo.robot; return 200 - r.x - 8; });
    if (!(d > 15 && d < 20)) e.push(`freiner : arrêté à ${d} cm du mur`);
    return e;
  },
  async vehicules(p) {
    const e = [];
    await p.evaluate(() => localStorage.clear());
    await aller(p, 4);
    for (let k = 0; k < 4; k++) {
      await p.evaluate(() => { const q = window.livre.app.quiz; return q.parier(q.bonne()); });
      if (k === 0 && await p.$('.questionnaire-rob .hyp-carte:not([disabled]):not(.choisie)')) e.push('mystères : on peut répondre une 2e fois');
      await p.click('.appli button.suivant-rob');
    }
    if (!(await reussi(p, 'mysteres'))) e.push('mystères : 4 bonnes réponses ne réussissent pas');
    // un fil du même côté : le terrain est bloqué jusqu'au pari, puis la comparaison explique
    await aller(p, 1);
    if (!(await p.$('.appli .labo-rob.rob-attente'))) e.push('peureux : le terrain marche avant le pari');
    await p.click('.boite-pari-rob .hyp-carte[data-v=vers]');
    await p.click('.boite-pari-rob .hyp-verrou');
    await p.waitForSelector('.boite-pari-rob .hyp-comparaison');
    if (!/loin de la lampe/.test(await p.textContent('.boite-pari-rob .hyp-comparaison'))) e.push('peureux : la comparaison ne dit pas « loin de la lampe »');
    await aller(p, 2);
    await p.evaluate(() => window.livre.app.labo.toutDeSuite());
    const d = await p.evaluate(() => { const r = window.livre.app.labo.robot; const l = window.livre.app.labo.monde.lumieres[0]; return Math.min(...r.trace.map(([x, y]) => Math.hypot(x - l.x, y - l.y))); });
    if (d > 20) e.push(`Fonceur : ne va pas jusqu'à la lampe (${d.toFixed(0)} cm au plus près)`);
    return e;
  },
};
