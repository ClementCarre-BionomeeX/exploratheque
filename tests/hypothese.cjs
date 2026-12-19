// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste le composant « 🔬 Mon hypothèse » (commun/hypothese.js), monté dans un vrai livre :
//   - une seule réponse : verrouillée avant de voir, impossible à changer ensuite ;
//   - le résultat vient du livre (reveler), puis la comparaison sans jugement (« fois plus », « proche ») ;
//   - le « parce que » choisi est rappelé, la règle qui aide est dite ;
//   - l'historique « 📒 Tes hypothèses » est gardé (livre.garder) et survit au rechargement ;
//   - version nombre (curseur, ×10, champ), version choix, version compacte ;
//   - trois tailles d'écran, pas de débordement, aucune erreur console.
// usage : node tests/hypothese.cjs http://127.0.0.1:8872 [dossier-captures]
const { chromium } = require('playwright');
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];

(async () => {
  const [base, dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  for (const [w, h] of TAILLES) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w === 1024 });
    const e = [];
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') e.push(`console ${m.type()} : ${m.text()}`); });
    p.on('pageerror', (x) => e.push(`pageerror : ${x.message}`));
    await p.goto(`${base}/livre.html?l=atomes/tableau#p1`, { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear());
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app);
    // --- 1. un nombre, en ordres de grandeur ---
    await p.evaluate(async () => {
      const m = await import('/commun/hypothese.js');
      window.revele = 0;
      window.H1 = m.hypothese({
        livre: window.livre, id: 'test-nombre', question: 'Un cheveu fait combien d\'atomes de large ?',
        rappel: ['Un atome : environ 100 picomètres.', 'Un cheveu : environ 0,1 mm.'],
        nombre: { min: 10, max: 1e12, echelle: 'log', depart: 1000, unite: 'atomes', reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }] },
        pourquoi: [{ v: 'diviser', t: 'On divise la largeur par la taille d\'un atome', juste: true }, { v: 'gros', t: 'Un cheveu, c\'est gros' }],
        reponse: 1e6, reveler: async () => { window.revele += 1; },
      });
      document.querySelector('.texte').append(window.H1.el);
    });
    const H = '.texte .hypothese[data-hypothese-id=test-nombre]';
    if (!(await p.isVisible(`${H} .hyp-rappel`))) e.push('le rappel « ce qu\'on sait » manque');
    if (await p.locator(`${H} .hyp-comparaison`).count()) e.push('la comparaison est visible avant le verrou');
    await p.click(`${H} .hyp-pm >> text=×10`);
    const v1 = await p.textContent(`${H} .hyp-valeur`);
    if (!/10\s000/.test(v1)) e.push(`×10 depuis 1 000 devrait donner 10 000, lu « ${v1} »`);
    await p.fill(`${H} .hyp-champ`, '2 000');
    await p.press(`${H} .hyp-champ`, 'Enter');
    if (!/2\s000/.test(await p.textContent(`${H} .hyp-valeur`))) e.push('le champ tapé n\'est pas pris');
    await p.click(`${H} .hyp-raison >> text=Un cheveu`);
    await p.click(`${H} .hyp-verrou`);
    await p.waitForSelector(`${H} .hyp-comparaison`);
    const comp = await p.textContent(`${H} .hyp-comparaison`);
    if (!/500 fois plus grand/.test(comp)) e.push(`comparaison attendue « 500 fois plus grand », lu « ${comp} »`);
    if (/faux|réessaie|perdu/i.test(comp)) e.push('la comparaison juge (« faux », « réessaie »)');
    const regle = await p.textContent(`${H} .hyp-regle`);
    if (!/divise/.test(regle)) e.push(`la règle qui aide n'est pas dite : « ${regle} »`);
    if (!(await p.locator(`${H} .hyp-curseur`).isDisabled())) e.push('le curseur reste actif après le verrou');
    if (!(await p.locator(`${H} .hyp-pm`).first().isDisabled())) e.push('les boutons ×10 restent actifs après le verrou');
    if (await p.locator(`${H} .hyp-verrou`).count()) e.push('le bouton de verrou reste après le verrou');
    const encore = await p.evaluate(() => window.H1.parier(5, null));
    if (encore !== false) e.push('une deuxième réponse est acceptée');
    if ((await p.evaluate(() => window.revele)) !== 1) e.push('reveler devrait être appelé une seule fois');
    // --- 2. des choix, avec signal et data-quand ---
    await p.evaluate(async () => {
      const m = await import('/commun/hypothese.js');
      document.querySelector('.texte').insertAdjacentHTML('beforeend', '<div data-quand="hypothese-test-choix" class="cache" id="apres-choix">réponse écrite</div>');
      window.H2 = m.hypothese({
        livre: window.livre, id: 'test-choix', question: 'Un bloc de potassium dans l\'eau : il flotte ou il coule ?',
        choix: [{ v: 'flotte', t: 'Il flotte', icone: '🛟' }, { v: 'coule', t: 'Il coule', icone: '⚓' }],
        pourquoi: [{ v: 'metal', t: 'C\'est un métal, les métaux sont lourds', retour: 'Le potassium est un métal… et pourtant il est plus léger que l\'eau !' }, { v: 'densite', t: 'Il est plus léger que l\'eau', juste: true }],
        reponse: 'flotte',
      });
      document.querySelector('.texte').append(window.H2.el);
    });
    const C = '.texte .hypothese[data-hypothese-id=test-choix]';
    if (!(await p.locator(`${C} .hyp-verrou`).isDisabled())) e.push('choix : on peut verrouiller sans avoir choisi');
    await p.click(`${C} .hyp-carte[data-v=flotte]`);
    await p.click(`${C} .hyp-carte[data-v=coule]`); // on peut encore changer d'avis AVANT le verrou
    await p.click(`${C} .hyp-raison >> text=métal`);
    await p.click(`${C} .hyp-verrou`);
    await p.waitForSelector(`${C} .hyp-comparaison`);
    if (!/Il coule.*Il flotte/s.test(await p.textContent(`${C} .hyp-comparaison`))) e.push('choix : la comparaison ne dit pas pari puis résultat');
    if (!/pourtant/.test(await p.textContent(`${C} .hyp-regle`))) e.push('choix : le retour propre à la raison choisie manque');
    if (!(await p.locator(`${C} .hyp-carte[data-v=flotte]`).isDisabled())) e.push('choix : les autres cartes restent cliquables après le verrou');
    if (await p.isHidden('#apres-choix')) e.push('choix : le texte data-quand="hypothese-test-choix" n\'apparaît pas');
    // --- 3. compact : toucher = verrouiller ---
    await p.evaluate(async () => {
      const m = await import('/commun/hypothese.js');
      window.H3 = m.hypothese({ livre: window.livre, id: 'test-compact', compact: true, question: 'Le fer, élément ?', choix: [{ v: 'oui', t: 'Oui' }, { v: 'non', t: 'Non' }], reponse: 'oui', comparer: (pari, vrai) => (pari === vrai ? 'Oui : on ne peut pas le casser.' : 'C\'est bien un élément : on ne peut pas le casser.') });
      document.querySelector('.texte').append(window.H3.el);
    });
    const K = '.texte .hypothese[data-hypothese-id=test-compact]';
    await p.click(`${K} .hyp-carte[data-v=non]`);
    await p.waitForSelector(`${K} .hyp-comparaison`);
    if (!(await p.locator(`${K} .hyp-carte[data-v=oui]`).isDisabled())) e.push('compact : l\'autre réponse reste cliquable');
    if (!/casser/.test(await p.textContent(`${K} .hyp-comparaison`))) e.push('compact : comparer() du livre n\'est pas utilisé');
    // --- 4. historique ---
    const hist = await p.evaluate(() => window.livre.lire('hypotheses', []));
    if (hist.length !== 3) e.push(`historique : 3 hypothèses attendues, ${hist.length} gardées`);
    await p.click(`${H} .hyp-historique-bouton`);
    const txt = await p.textContent('.hyp-historique');
    if (!/3 hypothèses/.test(txt) || !/2\s000/.test(txt)) e.push(`historique : affichage incomplet « ${txt.slice(0, 120)} »`);
    // pas de débordement horizontal
    const deborde = await p.evaluate(() => [...document.querySelectorAll('.hypothese')].some((x) => x.scrollWidth > x.clientWidth + 2));
    if (deborde) e.push('une boîte d\'hypothèse déborde en largeur');
    if (dossier) await p.locator(H).screenshot({ path: `${dossier}/hypothese-${w}x${h}.png` });
    // --- 5. retour sur la page : la manche est remontrée verrouillée, sans nouvelle entrée ---
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app);
    await p.evaluate(async () => {
      const m = await import('/commun/hypothese.js');
      window.H1 = m.hypothese({ livre: window.livre, id: 'test-nombre', question: 'Q', nombre: { min: 10, max: 1e12, echelle: 'log' }, reponse: 1e6 });
      document.querySelector('.texte').append(window.H1.el);
    });
    await p.waitForSelector(`${H} .hyp-comparaison`);
    if (!/2\s000/.test(await p.textContent(`${H} .hyp-verrouillee`))) e.push('mémoire : l\'hypothèse verrouillée n\'est pas remontrée');
    if ((await p.evaluate(() => window.livre.lire('hypotheses', []).length)) !== 3) e.push('mémoire : remontrer ne doit pas ajouter d\'entrée');
    await p.click(`${H} .hyp-refaire`);
    if (await p.locator(`${H} .hyp-curseur`).isDisabled()) e.push('↺ Refaire ne rouvre pas la question');
    // --- 6. livre.majTexte() redessine le texte : la boîte placée revient, avec sa manche ---
    await p.goto(`${base}/livre.html?l=atomes/tableau#p6`, { waitUntil: 'networkidle' });
    await p.reload({ waitUntil: 'networkidle' }); // même adresse, seul le # change : il faut recharger
    await p.waitForFunction(() => window.livre && window.livre.app);
    await p.click('[data-hypothese-id=liquides] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id=liquides] .hyp-comparaison');
    await p.evaluate(() => window.livre.majTexte());
    if (!(await p.$('.texte [data-hypothese="liquides"] .hyp-comparaison'))) e.push('majTexte : la boîte « Mon hypothèse » disparaît');
    // --- 7. l'unité s'accorde : 1 ligne, 2 lignes, 1 fois ---
    const acc = await p.evaluate(async () => { const m = await import('/commun/hypothese.js'); return [m.accorder('lignes', 1), m.accorder('lignes', 3), m.accorder('fois sur 100', 1), m.avecUnite('1', 'électrons', 1), m.ecartNombre(1, 3, { echelle: 'lin', unite: 'lignes', tolerance: 0 }).html]; });
    if (acc[0] !== 'ligne' || acc[1] !== 'lignes' || acc[2] !== 'fois sur 100' || acc[3] !== '1 électron' || !/2 lignes d'écart/.test(acc[4]) || /1 lignes/.test(acc[4])) e.push(`accord de l'unité : ${JSON.stringify(acc)}`);
    for (const x of e) erreurs.push(`[${w}×${h}] ${x}`);
    await p.close();
  }
  await b.close();
  console.log(erreurs.length ? erreurs.join('\n') : 'hypothese : tout est bon');
  process.exit(erreurs.length ? 1 : 0);
})();
