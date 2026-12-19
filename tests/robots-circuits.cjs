// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « L'électricité » (rayon Les robots) :
// clique chaque « Montre-moi », chaque pari, les boutons de l'appli, et relève les erreurs de la console.
// Puis joue les vrais gestes de chaque livre (allumer, court-circuit, multimètre, défis…).
// usage : node tests/robots-circuits.cjs http://127.0.0.1:8831 [largeur hauteur | -] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200) ; LIVRES=electricite,circuit pour n'en tester que certains
const { chromium } = require('playwright');
const LIVRES = (process.env.LIVRES || 'electricite,circuit,tension-courant,composants,lire-schema,labo-circuits').split(',');
const A_EVITER = ['Tout enlever', 'Recommencer']; // gestes testés à part

async function gestes(p, id) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  // « Hypothèse d'abord » : répondre (carte, puis 🔒 s'il y a un « parce que »), une seule fois
  const hyp = async (h, v) => {
    const sel = `.hypothese[data-hypothese-id="${h}"]`;
    await p.click(`${sel} .hyp-carte[data-v="${v}"]`);
    const verrou = await p.$(`${sel} .hyp-verrou`);
    if (verrou) await verrou.click();
    await p.waitForTimeout(300);
  };
  const compare = (h) => p.evaluate((x) => { const n = document.querySelector(`.hypothese[data-hypothese-id="${x}"]`); return !!n && !!n.querySelector('.hyp-comparaison') && !n.querySelector('.hyp-verrou') && [...n.querySelectorAll('.hyp-carte')].filter((c) => !c.disabled).length <= 1; }, h);
  const verifierHyp = async (h, nom) => { if (!(await compare(h))) e.push(`${nom} : pas de comparaison, ou l'hypothèse n'est pas verrouillée (une seule réponse)`); };
  const bloquee = () => p.evaluate(() => !!document.querySelector('.appli .avant-hyp-elec'));
  if (id === 'electricite') {
    await p.evaluate(() => localStorage.clear());
    await aller(1);
    await p.click('.texte button[data-action=frotter]'); await p.waitForTimeout(900);
    if (!(await p.evaluate(() => 'ballon' in window.livre.reussites()))) e.push('ballon : les papiers ne sautent pas');
    await aller(3);
    if (await p.evaluate(() => !document.querySelector('[data-quand="hypothese-electrons-vitesse"]').classList.contains('cache'))) e.push('électrons lents : la réponse se lit avant l\'hypothèse');
    await hyp('electrons-vitesse', 'vite');
    await verifierHyp('electrons-vitesse', 'électrons lents');
    if (await p.evaluate(() => document.querySelector('[data-quand="hypothese-electrons-vitesse"]').classList.contains('cache'))) e.push('électrons lents : la réponse reste cachée après l\'hypothèse');
    await aller(4);
    for (const o of ['trombone', 'cuivre', 'cle', 'alu', 'regle', 'gomme', 'verre', 'papier']) {
      await p.click(`[data-objet=${o}]`);
      if (o === 'trombone' && !(await p.evaluate(() => [...document.querySelectorAll('.appli svg text')].some((t) => t.textContent === '?')))) e.push('testeur : la lampe se voit avant l\'hypothèse');
      await hyp(`testeur-${o}`, ['regle', 'gomme', 'verre', 'papier'].includes(o) ? 'eteinte' : 'allume');
      if (o === 'trombone') await verifierHyp('testeur-trombone', 'testeur');
    }
    if (!(await p.evaluate(() => 'testeur' in window.livre.reussites()))) e.push('testeur : les 8 objets ne réussissent pas');
    await aller(5);
    if (!(await p.evaluate(() => [...document.querySelectorAll('.appli button')].find((b) => b.textContent.includes('Ajouter')).disabled))) e.push('empiler : on peut empiler avant l\'hypothèse');
    await hyp('empiler', '6');
    await verifierHyp('empiler', 'empiler');
    if (!(await p.evaluate(() => 'empiler' in window.livre.reussites()))) e.push('empiler : 6 V refusé');
  }
  if (id === 'circuit') {
    await p.evaluate(() => localStorage.clear());
    await aller(0);
    if (!(await bloquee())) e.push('allumer : le plan de travail est ouvert avant l\'hypothèse');
    await hyp('boucle', 'reste');
    if (await bloquee()) e.push('allumer : le plan de travail reste bloqué après l\'hypothèse');
    await p.click('.zone-arete[data-arete="3,2|4,2"]', { force: true }); await p.waitForTimeout(400);
    await verifierHyp('boucle', 'allumer');
    if (!(await p.evaluate(() => 'allumer' in window.livre.reussites()))) e.push('allumer : poser le fil manquant n\'allume pas la lampe');
    await aller(3);
    await p.click('.texte button[data-action=court]'); await p.waitForTimeout(200);
    if (!(await p.$('.info-bac.alerte'))) e.push('court-circuit : pas d\'alerte');
    await aller(4);
    await hyp('serie', 'pareil');
    await verifierHyp('serie', 'série');
    await aller(6);
    await hyp('inverseur', 'change');
    for (let k = 0; k < 3; k++) { await p.click('.zone-point[data-point="1,1"]', { force: true }); await p.waitForTimeout(100); }
    if (!(await p.evaluate(() => 'va-et-vient' in window.livre.reussites()))) e.push('va-et-vient : basculer l\'inverseur 3 fois ne réussit pas');
  }
  if (id === 'tension-courant') {
    await p.evaluate(() => localStorage.clear());
    await aller(4);
    await p.fill('.appli .hyp-champ', '9'); await p.press('.appli .hyp-champ', 'Enter');
    await p.click('.appli .hyp-verrou'); await p.waitForTimeout(300);
    await verifierHyp('ohm-defi', 'loi d\'Ohm');
    if (await p.$('.appli .hyp-verrou')) e.push('loi d\'Ohm : on peut répondre une 2e fois');
    if (!(await p.evaluate(() => 'ohm' in window.livre.reussites()))) e.push('loi d\'Ohm : 9 mA refusé');
    await aller(1);
    if (!(await bloquee())) e.push('tension : le multimètre marche avant l\'hypothèse');
    await hyp('tension-fil', 'zero');
    await verifierHyp('tension-fil', 'tension d\'un fil');
    await p.click('.zone-point[data-point="0,1"]', { force: true }); await p.click('.zone-point[data-point="0,2"]', { force: true });
    const v = await p.textContent('.multimetre b');
    if (!/^4,[0-9]+ V$/.test(v)) e.push(`multimètre aux bornes de la pile plate : « ${v} »`);
  }
  if (id === 'composants') {
    await p.evaluate(() => localStorage.clear());
    await aller(0);
    for (const c of await p.$$('.carte-elec')) await c.click();
    if (!(await p.evaluate(() => 'fiches' in window.livre.reussites()))) e.push('fiches : les lire toutes ne réussit pas');
    await aller(2);
    for (let k = 0; k < 5; k++) { await p.evaluate(() => { window.livre.app.anneaux.bonne(); window.livre.app.anneaux.nouvelle(); }); }
    if (!(await p.evaluate(() => 'anneaux' in window.livre.reussites()))) e.push('anneaux : 5 bonnes réponses ne donnent pas la médaille');
    await aller(3);
    await p.click('.texte button[data-action=brancher]'); await p.waitForTimeout(200);
    if (!(await p.evaluate(() => window.livre.app.bac.trouver('led')[0].grillee))) e.push('LED sans résistance sur 9 V : ne grille pas');
    await aller(4);
    await p.click('.texte button[data-action=mesurer]');
    const t = await p.textContent('.multimetre b');
    if (!/^1[0-9](,[0-9])? mA$/.test(t)) e.push(`LED + 470 Ω sur 9 V : courant affiché « ${t} »`);
    await aller(8);
    for (let k = 0; k < 8; k++) await p.evaluate(() => window.livre.app.quiz.repondreJuste());
    if (!(await p.evaluate(() => 'quiz' in window.livre.reussites()))) e.push('quiz : 8 bonnes réponses ne réussissent pas');
  }
  if (id === 'lire-schema') {
    await p.evaluate(() => localStorage.clear());
    await aller(1);
    for (let k = 0; k < 8; k++) await p.evaluate(() => { window.livre.app.symboles.bon(); window.livre.app.symboles.nouveau(); });
    if (!(await p.evaluate(() => 'symboles' in window.livre.reussites()))) e.push('symboles : 8 bonnes réponses sans médaille');
    await aller(3);
    if (!(await bloquee())) e.push('robot qui aime la lumière : l\'ampèremètre marche avant l\'hypothèse');
    if (await p.evaluate(() => !document.querySelector('[data-quand="hypothese-robot-jour"]').classList.contains('cache'))) e.push('robot qui aime la lumière : la réponse se lit avant');
    await hyp('robot-jour', 'tourne');
    await verifierHyp('robot-jour', 'robot qui aime la lumière');
    await aller(2);
    const attendu = { A: 1, B: 0, C: 0, D: 0, E: 1, F: 0 };
    for (const [n, oui] of Object.entries(attendu)) await p.click(`[data-enigme="${n}"] button[data-oui="${oui}"]`);
    if ((await p.$$('.schemas-elec > div.bon')).length !== 6) e.push('énigmes : les réponses attendues (A et E allumées) ne sont pas toutes justes');
    await aller(5);
    await p.evaluate(() => {
      const b = window.livre.app.bac;
      for (const x of [{ type: 'pile', pile: 'neuf', de: [0, 1], vers: [0, 2] }, { type: 'resistance', R: 470, de: [1, 0], vers: [2, 0] }, { type: 'led', couleur: 'rouge', de: [2, 0], vers: [3, 0] }, { type: 'interrupteur', ferme: true, de: [3, 2], vers: [2, 2] }]) b.poser(x);
      for (const [a, c] of [[[0, 1], [0, 0]], [[0, 0], [1, 0]], [[3, 0], [4, 0]], [[4, 0], [4, 1]], [[4, 1], [4, 2]], [[4, 2], [3, 2]], [[2, 2], [1, 2]], [[1, 2], [0, 2]]]) b.poser({ type: 'fil', de: a, vers: c });
    });
    if (!(await p.evaluate(() => 'construire' in window.livre.reussites()))) e.push('construire : le circuit du schéma n\'est pas reconnu');
  }
  if (id === 'labo-circuits') {
    await p.evaluate(() => localStorage.clear());
    await aller(1);
    const reussi = (d) => p.evaluate((x) => x in window.livre.reussites(), d);
    // le plan d'abord : choisir un défi bloque le plan de travail jusqu'à l'hypothèse
    await p.evaluate(() => window.livre.app.labo.choisir('lampe'));
    if (!(await bloquee())) e.push('défis : le plan de travail est ouvert avant le plan');
    await hyp('plan-lampe', 'un');
    if (await bloquee()) e.push('défis : le plan de travail reste bloqué après le plan');
    await verifierHyp('plan-lampe', 'plan du défi lampe');
    // la LED avec sa résistance (plan tout prêt du rayon)
    await p.evaluate(async () => { const { PLANS } = await import('./rayons/robots/circuits/plans.js'); window.livre.app.labo.choisir('led'); const b = window.livre.app.bac; for (const x of PLANS.led) b.poser(x); });
    if (!(await reussi('led'))) e.push('défi LED : LED + 470 Ω sur 9 V non reconnu');
    // le va-et-vient : on pose le plan, puis on touche les inverseurs
    await p.evaluate(async () => { const { PLANS } = await import('./rayons/robots/circuits/plans.js'); window.livre.app.labo.choisir('escalier'); const b = window.livre.app.bac; for (const x of PLANS.vaEtVient) b.poser(x); const [i, j] = b.trouver('inverseur'); b.toucherPiece(i.id); b.toucherPiece(j.id); b.toucherPiece(i.id); });
    if (!(await reussi('escalier'))) e.push('défi va-et-vient : non reconnu');
    // 3 V : deux piles rondes à la file, mesurées à vide
    await p.evaluate(() => { window.livre.app.labo.choisir('trois-volts'); const b = window.livre.app.bac; b.poser({ type: 'pile', pile: 'aa', de: [1, 0], vers: [2, 0] }); b.poser({ type: 'pile', pile: 'aa', de: [2, 0], vers: [3, 0] }); b.mesurerV([1, 0], [3, 0]); });
    if (!(await reussi('trois-volts'))) e.push('défi 3 V : la mesure de deux piles rondes n\'est pas reconnue');
    // deux lampes en série ne doivent PAS réussir « deux lampes qui brillent fort »
    await p.evaluate(async () => { const { PLANS } = await import('./rayons/robots/circuits/plans.js'); window.livre.app.labo.choisir('deux-fort'); const b = window.livre.app.bac; for (const x of PLANS.serie) b.poser(x); });
    if (await reussi('deux-fort')) e.push('défi deux lampes fortes : réussi à tort avec deux lampes en série');
    await p.evaluate(async () => { const { PLANS } = await import('./rayons/robots/circuits/plans.js'); window.livre.app.labo.choisir('deux-fort'); const b = window.livre.app.bac; for (const x of PLANS.parallele) b.poser(x); });
    if (!(await reussi('deux-fort'))) e.push('défi deux lampes fortes : le parallèle n\'est pas reconnu');
  }
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w && w !== '-' ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=robots/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
          const paris = await p.$$('.boite-pari-sci button');
          if (paris.length) { await toucher(paris[0]); await p.waitForTimeout(150); }
          for (const x of (await p.$$('.appli button')).slice(0, 14)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          for (const x of (await p.$$('.appli .zone-arete')).slice(0, 4)) await toucher(x);
          for (const r of await p.$$('.appli input[type=range]')) { try { await r.fill(await r.getAttribute('max')); } catch (e) { /* */ } }
          await p.waitForTimeout(400);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} (après les clics) : « null », « undefined » ou « NaN » affiché`);
          for (const img of await p.$$('.appli img, .texte img')) {
            const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
            if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
          }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (W === 1280) { try { errs.push(...await gestes(p, id)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); } }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
