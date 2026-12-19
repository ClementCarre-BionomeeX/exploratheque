// SPDX-License-Identifier: LGPL-3.0-or-later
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

    // 2. Construire un programme AVEC LES BLOCS (API Blockly) : 3D6, trois lignes empilées petit + grand − moyen
    await p.evaluate(() => {
      const ws = window.livre.app.ws;
      const prog = ws.getTopBlocks(false).find((x) => x.type === 'prog');
      prog.getInputTargetBlock('DES').setFieldValue(3, 'N');
      prog.getInputTargetBlock('ETAPES').dispose(false);
      const ligne = (verbe, quoi) => { const x = ws.newBlock('etape'); x.setFieldValue(verbe, 'VERBE'); x.setFieldValue(quoi, 'QUOI'); x.initSvg(); x.render(); return x; };
      const l1 = ligne('prendre', 'petit'), l2 = ligne('ajouter', 'grand'), l3 = ligne('enlever', 'milieu');
      l2.nextConnection.connect(l3.previousConnection);
      l1.nextConnection.connect(l2.previousConnection);
      prog.getInput('ETAPES').connection.connect(l1.previousConnection);
    });
    await attendre();
    vrai('blocs construits : ligne « 3D6 : petit + grand − moyen »', (await texte('.atelier-ligne')) === '3D6 : petit + grand − moyen', await texte('.atelier-ligne'));
    const lecture = await texte('.atelier-lecture');
    vrai('lecture en français, comme une recette', lecture.includes('On lance 3 dés à 6 faces') && lecture.includes('je prends le plus petit dé, puis j\'ajoute le plus grand dé, puis j\'enlève le dé du milieu'), lecture);
    const resume = await texte('.atelier-resume');
    vrai('216 cas, de 1 à 6, moyenne 7/2', resume.includes('216 cas') && resume.includes('de 1 à 6') && /Moyenne exacte : 7\s*2 ≈ 3,5/.test(resume), resume);
    const puce = async (v) => texte(`.puce-chance[data-v="${v}"]`);
    vrai('chance de 3 = 13/54 ≈ 24,1 %', /^3\s*13\s*54 ≈ 24,1 %$/.test(await puce(3)), await puce(3));
    vrai('chance de 4 = 13/54 ≈ 24,1 %', /^4\s*13\s*54 ≈ 24,1 %$/.test(await puce(4)), await puce(4));
    vrai('chance de 1 = 2/27 ≈ 7,4 %', /^1\s*2\s*27 ≈ 7,4 %$/.test(await puce(1)), await puce(1));
    vrai('petites grilles : 6 grilles de 36 cases', (await p.$$eval('.cas-grille', (x) => x.length)) === 6 && (await p.$$eval('.cas-grille td', (x) => x.length)) === 216);
    await p.click('.puce-chance[data-v="3"]');
    vrai('toucher 3 allume 52 cases', (await p.$$eval('.cas-grille td.surligne', (x) => x.length)) === 52);
    vrai('aucun trou rond : aucun bloc n\'a d\'entrée « valeur »', await p.evaluate(() => {
      const B = window.Blockly; const ws = window.livre.app.ws;
      const tous = [...ws.getAllBlocks(false), ...ws.getFlyout().getWorkspace().getAllBlocks(false)];
      return tous.length > 10 && tous.every((b) => !b.outputConnection && b.inputList.every((i) => i.type !== B.inputs.inputTypes.VALUE));
    }));

    // 3. Glisser-déposer réel : la ligne « j'ajoute le plus grand dé » de la réserve, SOUS la dernière ligne
    await p.$eval('.atelier-espace', (e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    const position = () => p.evaluate(() => {
      const ws = window.livre.app.ws;
      const etapes = ws.getTopBlocks(false).find((x) => x.type === 'prog').getInputTargetBlock('ETAPES');
      let der = etapes; while (der.getNextBlock()) der = der.getNextBlock();
      const r = der.getSvgRoot().getBoundingClientRect();
      const m = ws.getFlyout().getWorkspace().getTopBlocks(true).find((b) => b.type === 'etape' && b.getFieldValue('VERBE') === 'ajouter' && b.getFieldValue('QUOI') === 'grand');
      const s = m.getSvgRoot().getBoundingClientRect();
      const f = ws.getFlyout().svgGroup_.getBoundingClientRect();
      return { cible: { x: r.left, y: r.bottom }, source: { x: s.left, y: s.top, w: s.width, h: s.height }, haut: Math.min(innerHeight, f.bottom), rx: f.left + f.width / 2, ry: (f.top + f.bottom) / 2 };
    });
    let pos = await position();
    // la réserve (plus grosse depuis le 13/12) défile à la molette jusqu'à montrer la ligne, comme on la pousserait du doigt
    for (let i = 0; i < 20 && pos.source.y + pos.source.h > pos.haut - 4; i++) {
      await p.mouse.move(pos.rx, pos.ry); await p.mouse.wheel(0, 100); await p.waitForTimeout(80);
      pos = await position();
    }
    vrai('la ligne à glisser est visible dans la réserve', pos.source.y > 0 && pos.source.y + pos.source.h < pos.haut, JSON.stringify(pos));
    await p.mouse.move(pos.source.x + 8, pos.source.y + pos.source.h / 2);
    await p.mouse.down();
    await p.mouse.move(pos.source.x + 90, pos.source.y + pos.source.h / 2, { steps: 5 }); // d'abord vers la droite : sinon la réserve défile
    await p.mouse.move(pos.cible.x + 12, pos.cible.y + 14, { steps: 12 }); // le haut-gauche du bloc tiré arrive sous la dernière ligne
    await p.mouse.up();
    await attendre();
    if (process.env.DEBUG) await p.screenshot({ path: process.env.DEBUG });
    vrai('glisser une ligne sous une autre : « 3D6 : petit + grand − moyen + grand »', (await texte('.atelier-ligne')) === '3D6 : petit + grand − moyen + grand', await texte('.atelier-ligne'));

    // 3b. Toucher pour poser : le « si il y a un double » va au bout de Résultat ; on touche le « si »,
    //     puis « je multiplie par le nombre 2 » va DANS son « alors »
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 2, faces: 6 }], relances: [], etapes: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'somme' } }] }));
    await attendre();
    const toucherReserve = async (filtre) => {
      const ou = () => p.evaluate((f) => {
        const ws = window.livre.app.ws;
        const fly = ws.getFlyout();
        const b = fly.getWorkspace().getTopBlocks(true).find((x) => x.type === f.type && Object.entries(f.champs).every(([k, v]) => String(x.getFieldValue(k)) === String(v)));
        const s = b.getSvgRoot().getBoundingClientRect(), r = fly.svgGroup_.getBoundingClientRect();
        return { x: s.left + Math.min(s.width / 2, 120), y: s.top + Math.min(12, s.height / 2), haut: s.top, bas: s.bottom, rHaut: r.top, rBas: r.bottom, rx: r.left + r.width / 2 };
      }, filtre);
      let r = await ou();
      // la réserve défile à la molette jusqu'à montrer le bloc
      for (let i = 0; i < 30 && (r.bas > r.rBas - 10 || r.haut < r.rHaut + 10); i++) {
        await p.mouse.move(r.rx, (r.rHaut + r.rBas) / 2);
        await p.mouse.wheel(0, r.bas > r.rBas - 10 ? 120 : -120);
        await p.waitForTimeout(80);
        r = await ou();
      }
      if (process.env.DEBUG) console.log('toucher', JSON.stringify(r));
      await p.mouse.click(r.x, r.y);
      await attendre();
      if (process.env.DEBUG) await p.screenshot({ path: process.env.DEBUG });
    };
    await toucherReserve({ type: 'si', champs: { GAUCHE: 'double' } });
    vrai('toucher « si » : posé au bout de Résultat', (await texte('.atelier-ligne')) === '2D6 : somme ; si double alors []', await texte('.atelier-ligne'));
    const coinSi = await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); const r = b.getSvgRoot().getBoundingClientRect(); return { x: r.left + 6, y: r.top + 30 }; });
    await p.mouse.click(coinSi.x, coinSi.y);
    await p.waitForTimeout(500); // pas de double toucher
    await toucherReserve({ type: 'etape', champs: { VERBE: 'multiplier', QUOI: 'nombre' } });
    vrai('toucher une ligne avec le « si » choisi : elle va dans « alors »', (await texte('.atelier-ligne')) === '2D6 : somme ; si double alors [× 2]', await texte('.atelier-ligne'));
    vrai('double qui compte double : 24 = 1/36', /^24\s*1\s*36/.test(await puce(24)), await puce(24));

    // 3c. Gros boutons + et −
    const echelle = () => p.evaluate(() => window.livre.app.ws.scale);
    const e0 = await echelle();
    await p.click('[data-zoom="plus"]'); await p.waitForTimeout(400);
    const e1 = await echelle();
    await p.click('[data-zoom="moins"]'); await p.click('[data-zoom="moins"]'); await p.waitForTimeout(400);
    const e2 = await echelle();
    vrai(`zoom : + grossit, − rapetisse (${e0} → ${e1} → ${e2})`, e1 > e0 && e2 < e1, `${e0} ${e1} ${e2}`);
    const bouton = await p.$('[data-zoom="plus"]'); const bb = await bouton.boundingBox();
    vrai('boutons de zoom assez gros pour le doigt', bb.height >= 40 && (await texte('[data-zoom="plus"]')).includes('Plus gros'));
    await p.click('[data-zoom="voir"]'); await p.waitForTimeout(300);

    // 3d. Replier : le bouton ▾ du « si », puis toucher pour rouvrir ; toucher deux fois vite replie aussi
    const replie = () => p.evaluate(() => window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si').isCollapsed());
    const btn = await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); const r = b.getField('REPLIER').getSvgRoot().getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.mouse.click(btn.x, btn.y); await attendre();
    vrai('bouton ▾ : le « si » est replié', await replie());
    vrai('replié, la règle ne change pas', (await texte('.atelier-ligne')) === '2D6 : somme ; si double alors [× 2]', await texte('.atelier-ligne'));
    const coin2 = await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); const r = b.getSvgRoot().getBoundingClientRect(); return { x: r.left + 10, y: r.top + r.height / 2 }; });
    await p.mouse.click(coin2.x, coin2.y); await p.waitForTimeout(600);
    vrai('toucher un bloc replié le rouvre', !(await replie()));
    vrai('rouvert, les menus cachés restent cachés (2e question, nombres d\'un motif)', await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); return !b.getField('GAUCHE2').isVisible() && !b.getField('N').isVisible(); }));
    // (on touche le mot « sinon », où il n'y a aucun menu : depuis « et / ou », la 2e ligne du « si » a des menus)
    const coin3 = await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); const t = [...b.getSvgRoot().querySelectorAll(':scope > .blocklyText, :scope > g > .blocklyText, .blocklyText')].find((x) => x.textContent.trim() === 'sinon'); const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.mouse.click(coin3.x, coin3.y); await p.waitForTimeout(120); await p.mouse.click(coin3.x, coin3.y); await attendre();
    vrai('toucher deux fois vite replie', await replie());

    // 3e. « et / ou » dans le « si » : le menu ＋ et / ou de la 2e ligne, choisi sur le bloc posé
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 2, faces: 6 }], relances: [], etapes: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'nombre', p: 0 } }, { t: 'si', c: { t: 'cmp', a: { f: 'numero', p: 1 }, op: '=', v: 6 }, alors: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'nombre', p: 1 } }], sinon: [] }] }));
    await attendre();
    vrai('et/ou : une seule question au départ (2e question cachée)', await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); return b.getFieldValue('LIEN') === 'aucun' && !b.getField('GAUCHE2').isVisible() && !b.getField('N2').isVisible(); }));
    vrai('et/ou : dé n°1 = 6 seul → 1/6', /^1\s*1\s*6 ≈/.test(await puce(1)), await puce(1));
    const etOu = async (lien) => {
      await p.evaluate((lien) => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); b.setFieldValue(lien, 'LIEN'); b.setFieldValue('numero', 'GAUCHE2'); b.setFieldValue(2, 'P2'); b.setFieldValue('=', 'OP2'); b.setFieldValue(6, 'N2'); }, lien);
      await attendre();
    };
    await etOu('et');
    vrai('et/ou : « et » fait apparaître la 2e question', await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); return b.getField('GAUCHE2').isVisible() && b.getField('P2').isVisible() && b.getField('N2').isVisible(); }));
    vrai('et/ou : ligne « si dé1 = 6 et dé2 = 6 »', (await texte('.atelier-ligne')) === '2D6 : 0 ; si dé1 = 6 et dé2 = 6 alors [1]', await texte('.atelier-ligne'));
    vrai('et/ou : « et » → 1/36', /^1\s*1\s*36 ≈/.test(await puce(1)), await puce(1));
    vrai('et/ou : lecture en français', (await texte('.atelier-lecture')).includes('si le dé n°1 vaut 6 et le dé n°2 vaut 6, alors je prends 1'), await texte('.atelier-lecture'));
    await etOu('ou');
    vrai('et/ou : « ou » → 11/36 (le 6 et 6 compté une fois)', /^1\s*11\s*36 ≈/.test(await puce(1)), await puce(1));
    await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); b.setFieldValue('double', 'GAUCHE'); b.setFieldValue('somme', 'GAUCHE2'); b.setFieldValue('≥', 'OP2'); b.setFieldValue(10, 'N2'); });
    await attendre();
    vrai('et/ou : « double ou somme ≥ 10 » → 5/18', /^1\s*5\s*18 ≈/.test(await puce(1)), await puce(1));
    vrai('et/ou : motif à gauche → ses nombres cachés', await p.evaluate(() => { const b = window.livre.app.ws.getAllBlocks(false).find((x) => x.type === 'si'); return !b.getField('N').isVisible() && b.getField('N2').isVisible() && !b.getField('P2').isVisible(); }));
    // relire puis recharger les blocs (sauvegarde) : la 2e question est gardée
    await p.evaluate(async () => {
      const { lireEspace, chargerProgramme } = await import('./rayons/probabilites/moteur/atelier-blockly.js');
      const ws = window.livre.app.ws; chargerProgramme(ws, lireEspace(ws));
    });
    await attendre();
    vrai('et/ou : rechargé à l\'identique', (await texte('.atelier-ligne')) === '2D6 : 0 ; si double ou somme ≥ 10 alors [1]', await texte('.atelier-ligne'));
    // relance tout : deux questions aussi (D6, relancer si 1 < résultat < 6 : le 6 sort 5/18)
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 1, faces: 6 }], relances: [{ t: 'tout', c: { t: 'et', a: { t: 'cmp', a: { f: 'acc' }, op: '>', v: 1 }, b: { t: 'cmp', a: { f: 'acc' }, op: '<', v: 6 } }, fois: 1 }], etapes: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'somme' } }] }));
    await attendre();
    vrai('et/ou : « je relance tout si résultat > 1 et résultat < 6 » → 6 = 5/18', /^6\s*5\s*18 ≈/.test(await puce(6)) && (await texte('.atelier-ligne')).includes('relance tout si résultat > 1 et résultat < 6'), `${await puce(6)} / ${await texte('.atelier-ligne')}`);
    await p.evaluate(() => window.livre.allerA(7));
    // hypothèse d'abord : le « Montre-moi » de la réponse est bloqué jusqu'au verrou (« combien de cases ? »)
    vrai('page « Et, ou » : Montre-moi « ou » bloqué avant l\'hypothèse', await p.evaluate(() => document.querySelector('.texte button[data-prog="ou6"]').disabled));
    await p.evaluate(() => document.querySelector('.texte .hypothese').hypothese.parier(12, null));
    vrai('page « Et, ou » : comparaison (12 → 11 cases)', /11/.test(await texte('.texte .hyp-comparaison')), await texte('.texte .hyp-comparaison'));
    await p.click('.texte button[data-prog="ou6"]');
    await attendre();
    vrai('page « Et, ou » : Montre-moi « ou » → 11/36', /^1\s*11\s*36 ≈/.test(await puce(1)), await puce(1));

    // 4. Les « Montre-moi » : 4D6 sans le plus petit, moyenne 15869/1296 ≈ 12,24
    await p.evaluate(() => window.livre.allerA(4));
    await p.click('.texte button[data-prog="quatreD6"]');
    await attendre();
    vrai('4D6 : ligne « 4D6 : garde 3 grands ; somme »', (await texte('.atelier-ligne')) === '4D6 : garde 3 grands ; somme', await texte('.atelier-ligne'));
    const r4 = await texte('.atelier-resume');
    vrai('4D6 sans le plus petit : 1 296 cas, moyenne 15 869/1 296 ≈ 12,24', /1\s296 cas/.test(r4) && /15\s869\s*1\s296 ≈ 12,24/.test(r4), r4);
    vrai('trop de dés pour un tableau', (await texte('.atelier-cas')).includes('trop pour les dessiner'));

    // 5. Relances : D6 relancé si < 6, 3 fois au plus → 671/1296
    await p.evaluate(() => window.livre.allerA(8));
    await p.click('.texte button[data-prog="relanceTout"]');
    await attendre();
    vrai('relances : la lecture dit la coupure', (await texte('.atelier-lecture')).includes('3 fois au plus : au bout, on garde le dernier lancer'));
    vrai('relances : 6 = 671/1 296 ≈ 51,8 %', /671\s*1\s296 ≈ 51,8 %/.test(await puce(6)), await puce(6));
    await p.click('.sim-lancer[data-n="100"]');
    await p.waitForTimeout(800);
    vrai('simulation : 100 lancers', (await texte('.sim-compteur')).startsWith('100'), await texte('.sim-compteur'));

    // 6. Trop de cas : 9 D6 avec le dé du milieu
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 9, faces: 6 }], relances: [], etapes: [{ t: 'calc', verbe: 'prendre', quoi: { f: 'milieu' } }] }));
    await attendre();
    vrai('trop de cas : message gentil', (await texte('.atelier-erreur')).includes('c\'est trop pour l\'atelier'), await texte('.atelier-erreur'));
    // Bloc manquant
    await p.evaluate(() => window.livre.app.charger({ des: [{ n: 2, faces: 6 }], relances: [], etapes: [] }));
    await attendre();
    vrai('bloc manquant : message', (await texte('.atelier-erreur')).includes('Il manque une ligne sous « Résultat »'), await texte('.atelier-erreur'));

    // 7. Comparer : 3D6 contre 4D6 sans le plus petit
    await p.evaluate(() => window.livre.allerA(10));
    await p.click('.texte button[data-action="comparer"]');
    await attendre();
    const duel = await texte('.atelier-duel');
    vrai('duel : A gagne 13 633/46 656, B 29 029/46 656, égalité 1 997/23 328', /A gagne : 13\s633\s*46\s656/.test(duel) && /B gagne : 29\s029\s*46\s656/.test(duel) && /Égalité : 1\s997\s*23\s328/.test(duel), duel);
    vrai('comparateur : deux séries', (await p.$$eval('.recettes-legende > span', (x) => x.length)) === 2);
    await p.click('.onglet-regle[data-regle="A"]');
    await attendre();
    vrai('onglet A : 3D6', (await texte('.atelier-ligne')) === '3D6 : somme', await texte('.atelier-ligne'));
    await p.click('[data-comparer]');

    // 8. Défis (hypothèse d'abord, 19/12) : on fabrique la règle, ses chances restent floutées, on prédit, puis on voit
    const predire = () => p.evaluate(async () => {
      const h = document.querySelector('.texte .hypothese').hypothese;
      const o = h.options;
      return h.parier(o.nombre ? o.nombre.depart : o.choix[0].v, null);
    });
    const defi = async (page, programme, cle) => {
      await p.evaluate((i) => window.livre.allerA(i), page);
      await p.evaluate((x) => window.livre.app.charger(x), programme);
      await attendre();
      vrai(`défi ${cle} : les chances sont floutées avant la prédiction`, await p.evaluate(() => document.querySelectorAll('.appli .proba-voile-res').length > 0));
      vrai(`défi ${cle} : pas réussi tout seul avant la prédiction`, await p.evaluate((c) => !window.livre.reussites()[c], cle));
      await predire();
      await p.waitForTimeout(150);
      vrai(`défi ${cle} : comparaison après la prédiction`, await p.evaluate(() => !!document.querySelector('.texte .hyp-comparaison')));
      const bulle = await texte('.bulle');
      const ok = await p.evaluate((c) => !!window.livre.reussites()[c], cle);
      vrai(`défi ${cle} réussi`, ok, bulle);
    };
    const L = (verbe, f, pp) => ({ t: 'calc', verbe, quoi: pp === undefined ? { f } : { f, p: pp } });
    const somme = L('prendre', 'somme');
    const pr = (des, etapes, relances = []) => ({ des, relances, etapes });
    await defi(11, pr([{ n: 3, faces: 3 }], [somme, L('ajouter', 'nombre', 1)]), 'sept');
    // un essai raté d'abord : 3D6
    await p.evaluate(() => window.livre.allerA(12));
    await p.evaluate((x) => window.livre.app.charger(x), pr([{ n: 3, faces: 6 }], [somme]));
    await attendre();
    await predire();
    await p.waitForTimeout(150);
    vrai('défi quinze : 3D6 ne suffit pas', (await texte('.bulle')).includes('Il faut battre'), await texte('.bulle'));
    await defi(12, pr([{ n: 4, faces: 6 }], [{ t: 'garder', k: 3, sens: 'grands' }, somme]), 'quinze');
    await defi(13, pr([{ n: 2, faces: 6 }], [L('prendre', 'numero', 1), { t: 'si', c: { t: 'cmp', a: { f: 'numero', p: 2 }, op: '≥', v: 4 }, alors: [L('ajouter', 'nombre', 6)], sinon: [] }]), 'douze');
    await defi(14, pr([{ n: 3, faces: 6 }], [somme], [{ t: 'chaque', op: '≤', v: 2, fois: 1 }]), 'duel');
    await defi(15, pr([{ n: 1, faces: 6 }], [somme], [{ t: 'tout', c: { t: 'cmp', a: { f: 'acc' }, op: '<', v: 6 }, fois: 3 }]), 'six');

    // 9. Toutes les pages, tous les boutons du texte
    const n = await p.evaluate(() => window.livre.pages.length);
    for (let i = 0; i < n; i++) {
      await p.evaluate((k) => window.livre.allerA(k), i);
      await p.waitForTimeout(80);
      await p.evaluate(async () => { for (const x of document.querySelectorAll('.texte .hypothese')) { const h = x.hypothese; if (h && h.etat === 'question') { const o = h.options; await h.parier(o.nombre ? o.nombre.depart : o.choix[0].v, null); } } });
      for (const bt of await p.$$('.texte button[data-action]')) { if (await bt.isVisible() && await bt.isEnabled()) { await bt.click(); await p.waitForTimeout(150); } }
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
    // hypothèse d'abord : la page montre 4D6 après la prédiction de sa moyenne
    await p2.evaluate(() => { const h = document.querySelector('.texte .hypothese'); return h && h.hypothese.parier(12, null); });
    await p2.waitForTimeout(200);
    const lien = await p2.$('.recette-ligne[data-recette="4d6-1"] a.ouvrir-atelier');
    vrai('classiques : bouton « ouvrir dans l\'atelier »', !!lien);
    if (lien) {
      await Promise.all([p2.waitForNavigation(), lien.click()]);
      await p2.waitForFunction(() => document.querySelector('.atelier-ligne') && document.querySelector('.atelier-ligne').textContent.length > 0);
      await p2.waitForTimeout(300);
      vrai('ouvert dans l\'atelier : 4D6 : garde 3 grands ; somme', (await t2('.atelier-ligne')) === '4D6 : garde 3 grands ; somme', await t2('.atelier-ligne'));
    }
    // Le D100 et le D20 contre 3D6 : les classiques sont des piles de lignes
    await p2.goto(`${base}/livre.html?l=probabilites/atelier-blocs&recette=d100`, { waitUntil: 'networkidle' });
    await p2.waitForTimeout(400);
    vrai('recette d100 : des lignes empilées, dont des « si »', await p2.evaluate(() => window.livre.app.ws.getAllBlocks(false).filter((b) => b.type === 'si').length === 3));

    // 11. Le travail gardé avec l'ANCIEN atelier (blocs ronds emboîtés) : recopié en lignes, ou oublié gentiment
    const ombre = (v = 0) => ({ shadow: { type: 'nombre', fields: { V: v } } });
    const red = (F) => ({ type: 'n_reduire', fields: { F }, inputs: { L: { shadow: { type: 'l_tous' } } } });
    const vieux = (resultat) => ({ blocks: { languageVersion: 0, blocks: [{ type: 'prog', x: 16, y: 16, deletable: false, inputs: {
      DES: { block: { type: 'de', fields: { N: 3, FACES: '6' } } }, RESULTAT: { block: resultat } } }] } });
    const pgmVieux = vieux({ type: 'n_op', fields: { OP: '−' }, inputs: { A: { ...ombre(), block: { type: 'n_op', fields: { OP: '+' }, inputs: { A: { ...ombre(), block: red('petit') }, B: { ...ombre(), block: red('grand') } } } }, B: { ...ombre(), block: red('milieu') } } });
    const etVieux = vieux({ type: 'n_si', inputs: { C: { block: { type: 'b_logique', fields: { OP: 'et' }, inputs: {} } }, A: ombre(1), B: ombre(2) } });
    await p2.goto(`${base}/livre.html?l=probabilites/atelier-blocs#p1`, { waitUntil: 'networkidle' });
    await p2.waitForFunction(() => window.livre && window.livre.app && window.livre.app.ws);
    await p2.evaluate(([a, b]) => { window.livre.garder('pileA', null); window.livre.garder('pileB', null); window.livre.garder('etatA', a); window.livre.garder('etatB', b); }, [pgmVieux, etVieux]);
    await p2.reload({ waitUntil: 'networkidle' });
    await p2.waitForFunction(() => document.querySelector('.atelier-ligne') && document.querySelector('.atelier-ligne').textContent.length > 0);
    await p2.waitForTimeout(300);
    vrai('ancien travail : règle A recopiée en lignes', (await t2('.atelier-ligne')) === '3D6 : petit + grand − moyen', await t2('.atelier-ligne'));
    const mot = await t2('.atelier-bandeau');
    vrai('ancien travail : petit mot gentil (A recopiée, B repart de zéro)', mot.includes('règle A a été recopiée') && mot.includes('règle B utilisait des blocs qui n\'existent plus'), mot);
    vrai('ancien travail : plus de vieille clé', await p2.evaluate(() => window.livre.lire('etatA', null) === null && window.livre.lire('etatB', null) === null));
    await p2.reload({ waitUntil: 'networkidle' });
    await p2.waitForTimeout(500);
    vrai('rechargé : la règle recopiée est gardée, sans nouveau mot', (await t2('.atelier-ligne')) === '3D6 : petit + grand − moyen' && (await p2.$eval('.atelier-bandeau', (x) => x.classList.contains('cache'))), await t2('.atelier-ligne'));
    await p2.close();
  } finally {
    await b.close();
  }
  vrai('aucune erreur dans la console', errs.length === 0, errs.join(' | '));
  console.log(fautes ? `${fautes} faute(s)` : 'tout est juste');
  process.exit(fautes ? 1 : 0);
})();
