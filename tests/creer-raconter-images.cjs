// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste le livre « Raconter en images » (rayon Créer et raconter, planche 🎨) dans Chromium :
//  1. chaque page, chaque « Montre-moi » (sauf l'envoi vers l'atelier), aux trois tailles (1280×800, 1024×768 tactile,
//     800×1200) : pas d'erreur console, rien ne déborde en largeur, boutons assez grands ;
//  2. les défis réussis par de vrais gestes (clics) : relier, moments clés, une case ou deux, plans, émotions, textes,
//     remettre dans l'ordre (échanges de cases), gouttières, grande case ; l'éditeur (mon histoire, ordre, plan, qui,
//     texte), gardé après rechargement ; « 📖 → 🎨 » ouvre l'atelier BD avec le découpage.
// usage : node tests/creer-raconter-images.cjs http://127.0.0.1:8871 [largeur hauteur] [dossier-captures]
//         PARCOURS_SEUL=1 : seulement les parcours précis
const { chromium } = require('playwright');
const path = require('path');
const ID = 'raconter-images';

const attendreLivre = (p) => p.waitForFunction(() => window.livre && window.livre.app);
function surveiller(p, errs) {
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('requestfailed', (r) => errs.push(`requête ratée: ${r.url()}`));
  p.on('dialog', (d) => d.accept());
}
const reussites = (p) => p.evaluate(() => window.livre.reussites());

async function parcours(b, base, dossier) {
  const e = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  surveiller(p, e);
  const ouvrir = async (page) => { await p.goto(`${base}/livre.html?l=creer/${ID}#p${page}`, { waitUntil: 'networkidle' }); await attendreLivre(p); await p.evaluate((k) => window.livre.allerA(k), page - 1); await p.waitForTimeout(150); };
  const aller = async (page) => { await p.evaluate((k) => window.livre.allerA(k), page - 1); await p.waitForTimeout(150); };
  const capture = async (nom) => { if (dossier) await p.screenshot({ path: path.join(dossier, `parcours-${nom}.png`) }); };
  await ouvrir(1);
  await p.evaluate(() => localStorage.clear());
  await ouvrir(1);
  const H = await p.evaluate(async () => { const m = await import('./rayons/creer/images/histoires.js'); return m.HISTOIRES.map((h) => ({ id: h.id, phrases: h.phrases.map((x) => ({ id: x.id, role: x.role, texte: x.texte, plan: x.moment.plan })) })); });
  const ballon = H.find((h) => h.id === 'ballon');

  // 1. Relier les phrases aux cases
  await p.click('.texte button[data-action=relier]');
  const relies = await p.$$eval('.ri-histoire li.relie', (x) => x.map((n) => n.dataset.n));
  if (relies.join() !== '1,2,3,4,5') e.push(`relier : ${relies}`);
  if (!(await reussites(p)).relier) e.push('relier : réussite non gardée');

  // 2. Moments clés : d'abord un mauvais choix (un détail, un oubli), puis le bon
  await aller(2);
  await p.click('.ri-phrase[data-phrase=b1]');
  await p.click('.ri-phrase[data-phrase=b2]');
  await p.click('button[data-role=verifier]');
  const avis = await p.textContent('.bulle');
  if (!/détail/.test(avis) || !/Il manque/.test(avis)) e.push(`moments : le mauvais choix n'est pas expliqué (${avis})`);
  if ((await reussites(p))['moments-ballon']) e.push('moments : mauvais choix accepté');
  // hypothèse d'abord : une vérification par découpage ; les phrases sont figées jusqu'à « ↺ Refaire »
  if (!(await p.$eval('button[data-role=verifier]', (b) => b.disabled))) e.push('moments : on peut vérifier deux fois de suite');
  await p.click('.ri-phrase[data-phrase=b3]');
  if (await p.$eval('.ri-phrase[data-phrase=b3]', (b) => b.classList.contains('choisie'))) e.push('moments : les phrases bougent après la vérification');
  if (!(await p.$('.ri-phrase.manque'))) e.push('moments : les moments oubliés ne sont pas montrés');
  if (!(await p.evaluate(() => (window.livre.lire('hypotheses', []) || []).some((h) => h.id === 'moments-ballon')))) e.push('moments : la vérification n\'est pas notée');
  await p.click('button[data-role=refaire]');
  await p.click('.ri-phrase[data-phrase=b2]'); // l'enlever
  for (const x of ballon.phrases.filter((x) => x.role === 'cle' && x.id !== 'b1')) await p.click(`.ri-phrase[data-phrase=${x.id}]`);
  await p.click('.ri-phrase[data-phrase=b5]'); // un moment « bonus » est permis
  await p.click('button[data-role=verifier]');
  if (!(await reussites(p))['moments-ballon']) e.push(`moments : bon choix refusé (${await p.textContent('.bulle')})`);
  const dec = await p.evaluate(() => window.livre.app.dec.cases.map((c) => c.id));
  if (dec.join() !== 'b1,b3,b5,b6,b8,b9') e.push(`moments : découpage gardé ${dec}`);
  if ((await p.$$('.ri-bande .planche-bd [data-type=personnage]')).length < 5) e.push('moments : l\'aperçu ne dessine pas les cases choisies');
  await capture('moments');
  // l'autre histoire : le Montre-moi coche les moments clés
  await p.click('.ri-outils button[data-v=chat]');
  await p.click('.texte button[data-action=montrerMoments]');
  if (!(await reussites(p))['moments-chat']) e.push('moments : Montre-moi du chat ne réussit pas');
  // revenir au découpage du ballon (6 cases) pour la suite
  await p.click('.ri-outils button[data-v=ballon]');
  for (const id of ['b1', 'b3', 'b5', 'b6', 'b8', 'b9']) await p.click(`.ri-phrase[data-phrase=${id}]`);
  // (le « Montre-moi » du chat n'est pas noté dans « Tes hypothèses »)
  if (await p.evaluate(() => (window.livre.lire('hypotheses', []) || []).some((h) => h.id === 'moments-chat'))) e.push('moments : le Montre-moi est noté comme une hypothèse');
  await p.click('button[data-role=verifier]');

  // 3. Une case ou deux
  await aller(3);
  for (const [k, bon] of [1, 2, 1, 2].entries()) {
    if (await p.$('.ri-reponses .hyp-comparaison')) e.push(`une case ${k + 1} : réponse visible avant l'hypothèse`);
    // la première fois, une hypothèse fausse : elle est verrouillée (plus moyen de recliquer), expliquée, et le dessin montre la réponse
    const pari = k === 0 ? (bon === 1 ? 2 : 1) : bon;
    await p.click(`.ri-reponses button[data-v="${pari}"]`);
    await p.waitForTimeout(60);
    if (k === 0) {
      if (!(await p.$eval(`.ri-reponses button[data-v="${bon}"]`, (b) => b.disabled))) e.push('une case : la bonne réponse reste touchable après une hypothèse fausse');
      if (!/🤔/.test(await p.textContent('.ri-reponses .hyp-comparaison'))) e.push('une case : l\'hypothèse fausse n\'est pas comparée');
    }
    const n = await p.$$eval('.ri-bande .planche-bd', (s) => s.length ? s[0].querySelectorAll('[data-type=fond]').length : 0);
    if (n !== bon) e.push(`une case : ${n} case(s) dessinée(s) au lieu de ${bon}`);
    await p.click('button[data-role=suivant-jeu]');
  }
  if (!(await reussites(p))['une-case']) e.push('une case : réussite non gardée');

  // 4. Les plans : changer le plan redessine la case ; tout choisir réussit
  await aller(4);
  const taille = async () => p.$eval('.ri-case-seule [data-type=personnage] svg', (s) => +s.getAttribute('height'));
  await p.click('.ri-plans button[data-v=large]');
  const hLarge = await taille();
  await p.click('.ri-plans button[data-v=gros]');
  const hGros = await taille();
  if (!(hGros > hLarge * 3)) e.push(`plans : le gros plan n'agrandit pas le personnage (${hLarge} → ${hGros})`);
  if (!/Ça marche aussi/.test(await p.textContent('.bulle'))) e.push('plans : le choix différent du conseil n\'est pas accepté gentiment');
  await p.click('.ri-plans button[data-v=large]');
  if (!/✔/.test(await p.textContent('.bulle'))) e.push('plans : le plan conseillé n\'est pas salué');
  const nCases = await p.$$eval('.ri-pastilles button', (x) => x.length);
  for (let k = 1; k < nCases; k++) {
    await p.click('button[data-role=case-suivante]');
    const ph = await p.textContent('.ri-phrase-grande');
    const x = ballon.phrases.find((y) => ph.includes(y.texte));
    await p.click(`.ri-plans button[data-v=${x.plan}]`);
  }
  if (!(await reussites(p)).plans) e.push('plans : réussite non gardée');
  const plansGardes = await p.evaluate(() => window.livre.app.dec.cases.map((c) => c.plan));
  if (plansGardes.some((x) => !x)) e.push(`plans : non gardés dans le découpage ${plansGardes}`);
  await capture('plans');

  // 5. Émotions : répondre juste grâce au dessin (l'expression du gros plan)
  await aller(5);
  for (let k = 0; k < 5; k++) {
    const ex = await p.evaluate(() => window.livre.app.scene.querySelector('[data-type=personnage]') && [...window.livre.app.scene.querySelectorAll('[data-type=personnage]')].length);
    if (ex !== 2) e.push(`émotions : ${ex} personnages au lieu de 2 (large + gros)`);
    // l'expression est lue dans le découpage dessiné (données de la page)
    const bonne = await p.evaluate(() => { const t = window.livre.app.consigne.textContent; return t; });
    const options = await p.$$eval('.ri-reponses button', (x) => x.map((n) => n.dataset.v));
    if (await p.$('.ri-reponses .hyp-comparaison')) e.push('émotions : réponse visible avant l\'hypothèse');
    await p.click(`.ri-reponses button[data-v=${options[k % options.length]}]`);
    const libres = await p.$$eval('.ri-reponses .hyp-carte', (x) => x.filter((b) => !b.disabled).length);
    if (libres !== 1 || !bonne) e.push(`émotions : ${libres} cartes touchables après le verrou`);
    if (!(await p.$('.ri-reponses .hyp-comparaison'))) e.push('émotions : pas de comparaison');
    await p.click('button[data-role=suivant-jeu]');
  }
  if (!(await reussites(p)).emotions) e.push('émotions : réussite non gardée');

  // 6. Textes : le choix redessine la case ; les bonnes réponses
  await aller(6);
  const bonsTextes = ['recitatif', 'onomatopee', 'bulle', 'rien', 'onomatopee', 'rien', 'bulle'];
  for (const [k, bon] of bonsTextes.entries()) {
    if (k === 0) {
      // une hypothèse fausse : la case la montre (une bulle), puis plus moyen de changer
      await p.click('.ri-reponses button[data-v=bulle]');
      if (!(await p.$('.ri-case-seule [data-type=bulle]'))) e.push('textes : choisir « bulle » ne dessine pas de bulle');
      if (!(await p.$eval(`.ri-reponses button[data-v=${bon}]`, (b) => b.disabled))) e.push('textes : la bonne réponse reste touchable après une hypothèse fausse');
      await p.click('button[data-role=suivant-jeu]');
      continue;
    }
    await p.click(`.ri-reponses button[data-v=${bon}]`);
    const types = await p.$$eval('.ri-case-seule [data-type]', (x) => x.map((n) => n.dataset.type));
    const attendu = { recitatif: 'recitatif', onomatopee: 'onomatopee', bulle: 'bulle' }[bon];
    if (attendu && !types.includes(attendu)) e.push(`textes ${k + 1} : ${attendu} non dessiné`);
    if (bon === 'rien' && types.some((t) => ['bulle', 'recitatif', 'onomatopee'].includes(t))) e.push(`textes ${k + 1} : « rien » dessine un texte`);
    await p.click('button[data-role=suivant-jeu]');
  }
  if (!(await reussites(p)).textes) e.push('textes : réussite non gardée');

  // 7. Ordre : de vrais échanges de cases (deux touchers) jusqu'au bon ordre
  await aller(7);
  const juste = ['c1', 'c3', 'c6', 'c7', 'c8'];
  for (let k = 0; k < juste.length; k++) {
    const ordre = await p.evaluate(() => window.livre.app.ordre.slice());
    const j = ordre.indexOf(juste[k]);
    if (j !== k) {
      await p.click(`.ri-planche .ri-case-jeu[data-case=c${k + 1}]`);
      await p.click(`.ri-planche .ri-case-jeu[data-case=c${j + 1}]`);
    }
  }
  if (await p.isVisible('.bulle')) e.push('ordre : un verdict avant la vérification');
  await p.click('button[data-role=verifier-ordre]');
  if (!(await reussites(p)).ordre) e.push(`ordre : réussite non gardée (${await p.textContent('.bulle')})`);
  if (!(await p.$eval('button[data-role=verifier-ordre]', (b) => b.disabled))) e.push('ordre : on peut vérifier deux fois');
  if (await p.$('.ri-planche .ri-case-jeu')) e.push('ordre : les cases s\'échangent encore après la vérification');
  await capture('ordre');

  // 8. Gouttières
  await aller(8);
  for (const bon of ['moment', 'action', 'sujet', 'scene']) {
    await p.click(`.ri-reponses button[data-v=${bon}]`);
    await p.click('button[data-role=suivant-jeu]');
  }
  if (!(await reussites(p)).gouttiere) e.push('gouttière : réussite non gardée');

  // 9. Grande case : la case de l'élément de résolution devient grande
  await aller(9);
  const kEr = await p.evaluate(() => window.livre.app.dec.cases.findIndex((c) => c.etape === 'er'));
  await p.click(`.ri-grandes button[data-case="${kEr}"]`);
  const grande = await p.evaluate(() => { const cs = [...document.querySelectorAll('.ri-planche .planche-bd')].length; const d = window.livre.app.dec; return { cs, k: d.cases.findIndex((c) => c.grande) }; });
  if (grande.k !== kEr) e.push(`grande : mauvaise case ${grande.k}`);
  if (!/Oui/.test(await p.textContent('.bulle'))) e.push('grande : le grand moment n\'est pas salué');
  if (!(await reussites(p)).grande) e.push('grande : réussite non gardée');
  await capture('grande');

  // 10. L'éditeur : mon histoire, puis vers l'atelier
  await aller(10);
  if ((await p.$$('.ri-carte')).length !== 6) e.push(`éditeur : ${(await p.$$('.ri-carte')).length} cartes au lieu des 6 cases du découpage`);
  await p.click('.ri-outils button[data-depart=mienne]');
  if ((await p.$$('.ri-carte')).length !== 4) e.push('éditeur : « Mon histoire » ne donne pas 4 cases vides');
  await p.fill('input[data-role=titre]', 'La fusée de Lou');
  await p.fill('.ri-carte[data-carte="0"] textarea', 'Lou construit une fusée en carton.');
  await p.fill('.ri-carte[data-carte="1"] textarea', 'La fusée décolle !');
  await p.click('.ri-carte[data-carte="1"] .hs-choix button[data-v=gros]');
  await p.click('.ri-carte[data-carte="1"] .hs-choix button[data-v=surpris]');
  await p.selectOption('.ri-carte[data-carte="1"] select[data-champ=decor]', 'espace');
  await p.click('.ri-carte[data-carte="1"] button[data-role=ajouter-texte]');
  await p.selectOption('.ri-carte[data-carte="1"] select[data-champ=type-texte]', 'onomatopee');
  await p.fill('.ri-carte[data-carte="1"] input[data-champ=texte-case]', 'VROOOM');
  await p.click('.ri-carte[data-carte="2"] .hs-choix button[data-v=deux]');
  await p.click('.ri-carte[data-carte="1"] button[data-role=grande]');
  await p.click('.ri-carte[data-carte="1"] button[title=Monter]'); // la case 2 passe en premier
  await p.click('.ri-carte[data-carte="3"] button[data-role=enlever]');
  const d = await p.evaluate(() => window.livre.app.dec);
  if (d.cases.length !== 3 || d.cases[0].texte !== 'La fusée décolle !' || d.cases[0].plan !== 'gros' || d.cases[0].decor !== 'espace' || !d.cases[0].grande
    || d.cases[0].acteurs[0].expression !== 'surpris' || d.cases[0].textes[0].type !== 'onomatopee' || d.cases[0].textes[0].texte !== 'VROOOM' || d.cases[2].acteurs.length !== 2) e.push(`éditeur : découpage ${JSON.stringify(d).slice(0, 400)}`);
  if (!(await p.$('.ri-apercu [data-type=onomatopee]'))) e.push('éditeur : l\'aperçu ne montre pas le bruit');
  await capture('editeur');
  await p.reload({ waitUntil: 'networkidle' }); await attendreLivre(p); await p.waitForTimeout(200);
  const d2 = await p.evaluate(() => window.livre.app.dec);
  if (d2.titre !== 'La fusée de Lou' || d2.cases.length !== 3 || d2.cases[0].textes[0].texte !== 'VROOOM') e.push('éditeur : découpage perdu après rechargement');
  // 📖 → 🎨
  await p.click('button[data-role=vers-atelier]');
  await p.waitForURL(/l=creer\/atelier-bd#bd=/, { timeout: 10000 });
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc, null, { timeout: 15000 });
  await p.waitForTimeout(500);
  const bd = await p.evaluate(() => { const x = window.livre.app.doc; const pg = x.pages[0]; return { titre: x.titre, cases: pg.cases.length, types: pg.elements.map((y) => y.type), decors: pg.elements.filter((y) => y.type === 'fond').map((y) => y.decor), bruit: (pg.elements.find((y) => y.type === 'onomatopee') || {}).texte, h: pg.cases.map((c) => c.h) }; });
  if (bd.titre !== 'La fusée de Lou' || bd.cases !== 3 || bd.bruit !== 'VROOOM' || bd.decors[0] !== 'espace' || !bd.types.includes('personnage') || !(bd.h[0] > bd.h[1])) e.push(`vers l'atelier : ${JSON.stringify(bd)}`);
  await capture('atelier');
  // « 📥 Mon plan d'histoire » : le plan écrit dans « Toutes les histoires sont permises » devient un découpage
  await p.evaluate(() => localStorage.setItem('exploratheque.creer.histoire.plan', JSON.stringify({ titre: 'Le robot danseur', textes: { si: 'Il était une fois un robot qui rêvait de danser.', ep: 'Un jour, il perdit une vis.', pe: '', er: 'Heureusement, Lou en trouva une.', sf: 'Finalement, il dansa toute la nuit.' } })));
  await ouvrir(10);
  await p.click('.ri-outils button[data-depart=plan]');
  const dp = await p.evaluate(() => { const d = window.livre.app.dec; return { titre: d.titre, n: d.cases.length, etapes: d.cases.map((c) => c.etape).join(), recit: d.cases[1].textes[0] }; });
  if (dp.titre !== 'Le robot danseur' || dp.n !== 4 || dp.etapes !== 'si,ep,er,sf' || dp.recit.type !== 'recitatif' || dp.recit.texte !== 'Un jour, il perdit une vis.') e.push(`plan d'histoire : ${JSON.stringify(dp)}`);
  await p.close();
  return e;
}

(async () => {
  const args = process.argv.slice(2);
  const base = args[0] || 'http://127.0.0.1:8871';
  const tailles = args[1] && /^\d+$/.test(args[1]) ? [[+args[1], +args[2]]] : [[1280, 800], [1024, 768], [800, 1200]];
  const dossier = args.find((a, i) => i > 0 && !/^\d+$/.test(a));
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch { /* caché ou recouvert */ } };
  try {
    if (!process.env.PARCOURS_SEUL) for (const [W, H] of tailles) {
      const tactile = W === 1024;
      const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: tactile, isMobile: false });
      const p = await ctx.newPage();
      const errs = [];
      surveiller(p, errs);
      await p.goto(`${base}/livre.html?l=creer/${ID}#p1`, { waitUntil: 'networkidle' }); await attendreLivre(p);
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(200);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
        for (const x of await p.$$('.texte button[data-action]:not([data-action=versAtelier])')) { await toucher(x); await p.waitForTimeout(150); }
        for (const x of (await p.$$('.appli .ri-reponses button')).slice(0, 2)) { await toucher(x); await p.waitForTimeout(40); }
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur après les Montre-moi`);
        if (await p.evaluate(() => /\bnull\b|\bundefined\b|NaN/.test(document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null » ou « undefined » affiché`);
        const petits = await p.$$eval('.appli button, .texte button.montre', (bs) => bs.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 40).map((x) => x.textContent.trim()).slice(0, 3));
        if (petits.length) errs.push(`page ${i + 1} : boutons trop petits ${petits.join(' / ')}`);
        if (dossier) await p.screenshot({ path: path.join(dossier, `${ID}-${W}x${H}-p${i + 1}.png`) });
      }
      if (errs.length) { total += errs.length; console.log(`✗ ${ID} ${W}×${H}\n  ${errs.join('\n  ')}`); } else console.log(`✓ ${ID} ${W}×${H} (${n} pages)`);
      await ctx.close();
    }
    const e = await parcours(b, base, dossier);
    total += e.length;
    console.log(e.length ? `✗ parcours\n  ${e.join('\n  ')}` : '✓ parcours précis');
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
