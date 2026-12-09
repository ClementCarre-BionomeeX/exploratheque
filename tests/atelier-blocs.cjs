// Teste l'atelier à blocs des dés dans Chromium : blocs chargés et construits, nombres exacts affichés,
// comparaison, défis, classiques ouverts par l'adresse, toutes les pages et leurs boutons, aucune erreur console.
// usage : node tests/atelier-blocs.cjs http://127.0.0.1:8795 [largeur hauteur]
const { chromium } = require('playwright');

(async () => {
  const [base, w = 1280, h = 800] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let fautes = 0;
  const vrai = (nom, ok, detail = '') => { if (!ok) fautes++; console.log(`${ok ? 'ok ' : 'FAUX'} ${nom}${ok ? '' : ` ${detail}`}`); };
  const errs = [];
  const surveiller = (p) => {
    p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  };
  try {
    const ctx = await b.newContext({ viewport: { width: +w, height: +h } });
    const p = await ctx.newPage();
    surveiller(p);
    await p.goto(`${base}/livre.html?l=probabilites/atelier-blocs#p1`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.ws);
    const texte = (sel) => p.$eval(sel, (n) => n.textContent.replace(/\s+/g, ' ').trim());
    const attendre = () => p.waitForTimeout(350);

    // 1. Le programme de départ : 2D6, somme
    vrai('départ : ligne 2D6 : somme', (await texte('.atelier-ligne')) === '2D6 : somme', await texte('.atelier-ligne'));

    // 2. Construire un programme AVEC LES BLOCS (API Blockly, comme un glisser-déposer) : 3D6 petit + grand − moyen
    await p.evaluate(() => {
      const ws = window.livre.app.ws;
      const prog = ws.getTopBlocks(false).find((x) => x.type === 'prog');
      const de = prog.getInputTargetBlock('DES');
      de.setFieldValue(3, 'N');
      const ancien = prog.getInputTargetBlock('RESULTAT'); ancien.dispose(false);
      const nouveau = (type, champs = {}) => {
        const x = ws.newBlock(type);
        for (const [k, v] of Object.entries(champs)) x.setFieldValue(v, k);
        x.initSvg(); x.render();
        if (x.getInput('L')) { const t = ws.newBlock('l_tous'); t.setShadow(true); t.initSvg(); t.render(); x.getInput('L').connection.connect(t.outputConnection); }
        return x;
      };
      const moins = nouveau('n_op', { OP: '−' });
      const plus = nouveau('n_op', { OP: '+' });
      plus.getInput('A').connection.connect(nouveau('n_reduire', { F: 'petit' }).outputConnection);
      plus.getInput('B').connection.connect(nouveau('n_reduire', { F: 'grand' }).outputConnection);
      moins.getInput('A').connection.connect(plus.outputConnection);
      moins.getInput('B').connection.connect(nouveau('n_reduire', { F: 'milieu' }).outputConnection);
      prog.getInput('RESULTAT').connection.connect(moins.outputConnection);
    });
    await attendre();
    vrai('blocs construits : ligne « 3D6 : petit + grand − moyen »', (await texte('.atelier-ligne')) === '3D6 : petit + grand − moyen', await texte('.atelier-ligne'));
    const lecture = await texte('.atelier-lecture');
    vrai('lecture en français', lecture.includes('On lance 3 dés à 6 faces') && lecture.includes('le plus petit dé plus le plus grand dé moins le dé du milieu'), lecture);
    const resume = await texte('.atelier-resume');
    vrai('216 cas, de 1 à 6, moyenne 7/2', resume.includes('216 cas') && resume.includes('de 1 à 6') && /Moyenne exacte : 7\s*2 ≈ 3,5/.test(resume), resume);
    const puce = async (v) => texte(`.puce-chance[data-v="${v}"]`);
    vrai('chance de 3 = 13/54 ≈ 24,1 %', /^3\s*13\s*54 ≈ 24,1 %$/.test(await puce(3)), await puce(3));
    vrai('chance de 1 = 2/27 ≈ 7,4 %', /^1\s*2\s*27 ≈ 7,4 %$/.test(await puce(1)), await puce(1));
    vrai('petites grilles : 6 grilles de 36 cases', (await p.$$eval('.cas-grille', (x) => x.length)) === 6 && (await p.$$eval('.cas-grille td', (x) => x.length)) === 216);
    await p.click('.puce-chance[data-v="3"]');
    vrai('toucher 3 allume 52 cases', (await p.$$eval('.cas-grille td.surligne', (x) => x.length)) === 52);

    // 3. Glisser-déposer réel : un bloc « 1 × D20 » du menu sous les dés
    await p.$eval('.atelier-espace', (e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200); // menu toujours ouvert
    await p.waitForTimeout(300);
    const cible = await p.evaluate(() => {
      const ws = window.livre.app.ws;
      const de = ws.getTopBlocks(false).find((x) => x.type === 'prog').getInputTargetBlock('DES');
      const r = de.getSvgRoot().getBoundingClientRect();
      return { x: r.left + 8, y: r.bottom + 4 };
    });
    const blocs = await p.$$('.blocklyFlyout .blocklyDraggable');
    const source = await blocs[1].boundingBox(); // 2e bloc du menu : 1 × D20
    await p.mouse.move(source.x + source.width / 2, source.y + 8);
    await p.mouse.down();
    await p.mouse.move(source.x + source.width / 2 + 80, source.y + 8, { steps: 5 }); // d'abord vers la droite : sinon le menu défile
    await p.mouse.move(cible.x - 8 + source.width / 2, cible.y + 4, { steps: 12 }); // le coin du bloc tiré arrive sous le dé
    await p.mouse.up();
    await attendre();
    if (process.env.DEBUG) { console.log('blocs', await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).map((x) => x.type).join(','))); console.log('source', source, 'cible', cible); await p.screenshot({ path: process.env.DEBUG }); }
    vrai('glisser un D20 : ligne « 3D6 + D20 : … »', (await texte('.atelier-ligne')).startsWith('3D6 + D20 :'), await texte('.atelier-ligne'));

    // 4. Les « Montre-moi » : 4D6 sans le plus petit, moyenne 15869/1296 ≈ 12,24
    await p.evaluate(() => window.livre.allerA(4));
    await p.click('.texte button[data-prog="quatreD6"]');
    await attendre();
    vrai('4D6 : ligne « 4D6 : somme(3 grands) »', (await texte('.atelier-ligne')) === '4D6 : somme(3 grands)', await texte('.atelier-ligne'));
    const r4 = await texte('.atelier-resume');
    vrai('4D6 sans le plus petit : 1 296 cas, moyenne 15 869/1 296 ≈ 12,24', /1\s296 cas/.test(r4) && /15\s869\s*1\s296 ≈ 12,24/.test(r4), r4);
    vrai('trop de dés pour un tableau', (await texte('.atelier-cas')).includes('trop pour les dessiner'));

    // 5. Relances : D6 relancé si < 6, 3 fois au plus → 671/1296
    await p.evaluate(() => window.livre.allerA(7));
    await p.click('.texte button[data-prog="relanceTout"]');
    await attendre();
    vrai('relances : la lecture dit la coupure', (await texte('.atelier-lecture')).includes('3 fois au plus : au bout, on garde le dernier lancer'));
    vrai('relances : 6 = 671/1 296 ≈ 51,8 %', /671\s*1\s296 ≈ 51,8 %/.test(await puce(6)), await puce(6));
    await p.click('.sim-lancer[data-n="100"]');
    await p.waitForTimeout(800);
    vrai('simulation : 100 lancers', (await texte('.sim-compteur')).startsWith('100'), await texte('.sim-compteur'));

    // 6. Trop de cas : 9 D6 avec le dé du milieu
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 9, faces: 6 }], relances: [], resultat: { t: 'reduire', f: 'milieu', l: { t: 'tous' } } }));
    await attendre();
    vrai('trop de cas : message gentil', (await texte('.atelier-erreur')).includes('c\'est trop pour l\'atelier'), await texte('.atelier-erreur'));
    // Bloc manquant
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 2, faces: 6 }], relances: [], resultat: null }));
    await attendre();
    vrai('bloc manquant : message', (await texte('.atelier-erreur')).includes('Il manque un bloc après « Résultat »'), await texte('.atelier-erreur'));

    // 7. Comparer : 3D6 contre 4D6 sans le plus petit
    await p.evaluate(() => window.livre.allerA(9));
    await p.click('.texte button[data-action="comparer"]');
    await attendre();
    const duel = await texte('.atelier-duel');
    vrai('duel : A gagne 13 633/46 656, B 29 029/46 656, égalité 1 997/23 328', /A gagne : 13\s633\s*46\s656/.test(duel) && /B gagne : 29\s029\s*46\s656/.test(duel) && /Égalité : 1\s997\s*23\s328/.test(duel), duel);
    vrai('comparateur : deux séries', (await p.$$eval('.recettes-legende > span', (x) => x.length)) === 2);
    await p.click('.onglet-regle[data-regle="A"]');
    await attendre();
    vrai('onglet A : 3D6', (await texte('.atelier-ligne')) === '3D6 : somme', await texte('.atelier-ligne'));
    await p.click('[data-comparer]');

    // 8. Défis
    const defi = async (page, programme, cle) => {
      await p.evaluate((i) => window.livre.allerA(i), page);
      await p.evaluate((x) => window.livre.app.charger(x), programme);
      await attendre();
      const bulle = await texte('.bulle');
      const ok = await p.evaluate((c) => !!window.livre.reussites()[c], cle);
      vrai(`défi ${cle} réussi`, ok, bulle);
    };
    const T = { t: 'tous' };
    const somme = { t: 'reduire', f: 'somme', l: T };
    await defi(10, { des: [{ n: 3, faces: 3 }], relances: [], resultat: { t: 'op', op: '+', a: somme, b: { t: 'nombre', v: 1 } } }, 'sept');
    // un essai raté d'abord : 3D6
    await p.evaluate(() => window.livre.allerA(11));
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 3, faces: 6 }], relances: [], resultat: { t: 'reduire', f: 'somme', l: { t: 'tous' } } }));
    await attendre();
    await p.click('.texte button[data-action="verifier"]');
    vrai('défi quinze : 3D6 ne suffit pas', (await texte('.bulle')).includes('Il faut battre'), await texte('.bulle'));
    await defi(11, { des: [{ n: 4, faces: 6 }], relances: [], resultat: { t: 'reduire', f: 'somme', l: { t: 'garder', k: 3, sens: 'grands', l: T } } }, 'quinze');
    const d = (k) => ({ t: 'numero', k, l: T });
    await defi(12, { des: [{ n: 2, faces: 6 }], relances: [], resultat: { t: 'si', c: { t: 'cmp', op: '≥', a: d(2), b: { t: 'nombre', v: 4 } }, a: { t: 'op', op: '+', a: d(1), b: { t: 'nombre', v: 6 } }, b: d(1) } }, 'douze');
    await defi(13, { des: [{ n: 3, faces: 6 }], relances: [{ t: 'chaque', op: '≤', v: 2, fois: 1 }], resultat: somme }, 'duel');
    await defi(14, { des: [{ n: 1, faces: 6 }], relances: [{ t: 'tout', c: { t: 'cmp', op: '<', a: { t: 'resultat' }, b: { t: 'nombre', v: 6 } }, fois: 3 }], resultat: somme }, 'six');

    // 9. Toutes les pages, tous les boutons du texte
    const n = await p.evaluate(() => window.livre.pages.length);
    for (let i = 0; i < n; i++) {
      await p.evaluate((k) => window.livre.allerA(k), i);
      await p.waitForTimeout(80);
      for (const bt of await p.$$('.texte button[data-action]')) { if (await bt.isVisible()) { await bt.click(); await p.waitForTimeout(150); } }
    }
    vrai(`${n} pages parcourues`, n >= 15);
    await p.close();

    // 10. Un classique ouvert par l'adresse : le D100 (dizaines + unités) en blocs
    const p2 = await ctx.newPage();
    surveiller(p2);
    await p2.goto(`${base}/livre.html?l=probabilites/atelier-blocs&recette=d100`, { waitUntil: 'networkidle' });
    await p2.waitForFunction(() => document.querySelector('.atelier-resume') && document.querySelector('.atelier-resume').textContent.includes('cas'));
    const t2 = (sel) => p2.$eval(sel, (x) => x.textContent.replace(/\s+/g, ' ').trim());
    vrai('recette d100 : bandeau', (await t2('.atelier-bandeau')).includes('2D10 en D100'));
    vrai('recette d100 : 100 cas, de 1 à 100, chaque nombre 1/100', (await t2('.atelier-resume')).includes('100 cas') && (await t2('.atelier-resume')).includes('de 1 à 100') && (await p2.$$eval('.puce-chance', (x) => x.length)) === 80);
    await p2.goto(`${base}/livre.html?l=probabilites/atelier-blocs&recette=10d10`, { waitUntil: 'networkidle' });
    await p2.waitForTimeout(500);
    vrai('recette 10d10 : 10 milliards de cas comptés', (await t2('.atelier-resume')).includes('10 000 000 000 cas'), await t2('.atelier-resume'));
    // Le livre des classiques a le bouton « ouvrir dans l'atelier »
    await p2.goto(`${base}/livre.html?l=probabilites/classiques#p5`, { waitUntil: 'networkidle' });
    const lien = await p2.$('.recette-ligne[data-recette="4d6-1"] a.ouvrir-atelier');
    vrai('classiques : bouton « ouvrir dans l\'atelier »', !!lien);
    if (lien) {
      await Promise.all([p2.waitForNavigation(), lien.click()]);
      await p2.waitForFunction(() => document.querySelector('.atelier-ligne') && document.querySelector('.atelier-ligne').textContent.length > 0);
      await p2.waitForTimeout(300);
      vrai('ouvert dans l\'atelier : 4D6 : somme(3 grands)', (await t2('.atelier-ligne')) === '4D6 : somme(3 grands)', await t2('.atelier-ligne'));
    }
    await p2.close();
  } finally {
    await b.close();
  }
  vrai('aucune erreur dans la console', errs.length === 0, errs.join(' | '));
  console.log(fautes ? `${fautes} faute(s)` : 'tout est juste');
  process.exit(fautes ? 1 : 0);
})();
