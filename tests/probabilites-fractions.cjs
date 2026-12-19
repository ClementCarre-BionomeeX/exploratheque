// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Fractions et pourcentages » (rayon Probabilités) dans Chromium :
// chaque page et chaque « Montre-moi », puis les défis réussis par de vrais gestes (clic à la souris,
// toucher au doigt sur l'écran tactile, glissé sur la grille de 100 cases).
// usage : node tests/probabilites-fractions.cjs http://127.0.0.1:8873 [dossier-captures]
//         essaie 1280×800 (souris), 1024×768 (tactile) et 800×1200 (souris, portrait).
const { chromium } = require('playwright');
(async () => {
  const [base, dossier] = process.argv.slice(2);
  const tailles = [[1280, 800, false], [1024, 768, true], [800, 1200, false]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const [L, H, tactile] of tailles) {
      const ctx = await b.newContext({ viewport: { width: L, height: H }, hasTouch: tactile, isMobile: false });
      const p = await ctx.newPage();
      const errs = [];
      const verifier = (cond, msg) => { if (!cond) errs.push('échec : ' + msg); };
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      // ---- gestes ----
      const toucher = async (sel) => {
        const h = await p.$(sel);
        if (!h) throw new Error('introuvable : ' + sel);
        await h.scrollIntoViewIfNeeded();
        if (tactile) await h.tap(); else await h.click();
        await p.waitForTimeout(60);
      };
      // un point bien à l'intérieur d'une part de forme (data-cx, data-cy en coordonnées SVG)
      const viserPart = async (sel) => p.evaluate((s) => {
        const e = document.querySelector(s); e.scrollIntoView({ block: 'center' });
        const svg = e.ownerSVGElement, pt = svg.createSVGPoint();
        pt.x = +e.dataset.cx; pt.y = +e.dataset.cy;
        const q = pt.matrixTransform(svg.getScreenCTM());
        return { x: q.x, y: q.y };
      }, sel);
      const toucherPart = async (i) => {
        const q = await viserPart(`.frac-vue:not(.cache) .frac-forme-boite .part[data-i="${i}"]`);
        if (tactile) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y);
        await p.waitForTimeout(40);
      };
      const bulle = () => p.evaluate(() => ({ ton: document.querySelector('.bulle').className, texte: document.querySelector('.bulle').textContent }));
      const page = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(120); };

      await p.goto(`${base}/livre.html?l=probabilites/fractions#p1`, { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear());
      await p.reload({ waitUntil: 'networkidle' });
      const n = await p.evaluate(() => window.livre.pages.length);
      verifier(n === 15, `15 pages (${n})`);

      // ---- 1. chaque page, chaque Montre-moi ----
      for (let i = 0; i < n; i++) {
        await page(i);
        const deborde = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        verifier(!deborde, `page ${i + 1} : pas de défilement horizontal`);
        const vue = await p.evaluate(() => { const v = document.querySelector('.frac-vue:not(.cache)'); const r = v && v.getBoundingClientRect(); return r ? { l: r.width, h: r.height } : null; });
        verifier(vue && vue.l > 250 && vue.h > 150, `page ${i + 1} : une vue de l'appli visible (${JSON.stringify(vue)})`);
        for (const bt of await p.$$('.texte button[data-action]')) {
          if (await bt.isVisible()) { await bt.scrollIntoViewIfNeeded(); if (tactile) await bt.tap(); else await bt.click(); await p.waitForTimeout(150); }
        }
        if (dossier) await p.screenshot({ path: `${dossier}/fractions-p${i + 1}-${L}x${H}.png` });
      }

      // ---- 2. page 1 : toucher des faces du dé ----
      await page(0);
      await toucher('.frac-face[data-v="5"]'); await toucher('.frac-face[data-v="6"]');
      let lecture = await p.evaluate(() => document.querySelector('.frac-vue:not(.cache) .frac-lecture').textContent);
      verifier(/2 faces qui gagnent sur 6/.test(lecture) && /1 chance sur 3/.test(lecture), `faces 5 et 6 → 2/6 = 1 chance sur 3 (${lecture})`);
      await toucher('.choix-boutons button[data-faces="12"]');
      await toucher('.frac-face[data-v="1"]'); await toucher('.frac-face[data-v="2"]');
      lecture = await p.evaluate(() => document.querySelector('.frac-vue:not(.cache) .frac-lecture').textContent);
      verifier(/1 chance sur 6/.test(lecture), `D12, faces 1 et 2 → 1 chance sur 6 (${lecture})`);

      // ---- 3. page 3 : découpe (5 défis) ----
      await page(2);
      for (let k = 0; k < 5; k++) {
        const f = await p.evaluate(() => window.livre.app.defiDecoupe());
        const forme = await p.evaluate(() => window.livre.app.dec.forme);
        verifier(forme === f.forme, `découpe ${k + 1} : forme ${f.forme}`);
        for (let j = 1; j < f.d; j++) await toucher('.frac-vue:not(.cache) [aria-label="une part de plus"]');
        for (let j = 0; j < f.n; j++) await toucherPart(j);
        // hypothèse d'abord : pas de verdict en direct, la fraction écrite reste floutée jusqu'à « 🔒 Je vérifie »
        verifier(!/bon/.test((await bulle()).ton), `découpe ${k + 1} : pas de « bravo » avant la vérification`);
        verifier(await p.evaluate(() => document.querySelector('.frac-vue:not(.cache) .frac-lecture').classList.contains('proba-voile')), `découpe ${k + 1} : la fraction écrite est floutée avant la vérification`);
        await toucher('.frac-vue:not(.cache) .frac-defi .frac-verif');
        const bu = await bulle();
        verifier(/bon/.test(bu.ton), `découpe ${k + 1} (${f.n}/${f.d}) réussie : ${bu.texte}`);
        verifier(await p.evaluate(() => document.querySelector('.frac-vue:not(.cache) .frac-defi .frac-verif').classList.contains('cache')), `découpe ${k + 1} : une seule vérification`);
        await toucherPart(0);
        verifier(await p.evaluate((n) => window.livre.app.dec.pris.size === n, f.n), `découpe ${k + 1} : la forme est figée après la vérification`);
        await toucher('.frac-vue:not(.cache) .frac-defi button.vert');
      }
      verifier(await p.evaluate(() => !!window.livre.reussites().decoupe), 'réussite « decoupe » gardée');
      // un essai faux (défi 1 de nouveau) : la réponse est expliquée, sans « faux, réessaie »
      {
        const f = await p.evaluate(() => window.livre.app.defiDecoupe());
        for (let j = 1; j < f.d + 1; j++) await toucher('.frac-vue:not(.cache) [aria-label="une part de plus"]');
        await toucherPart(0);
        await toucher('.frac-vue:not(.cache) .frac-defi .frac-verif');
        const bu = await bulle();
        verifier(!/bon/.test(bu.ton) && /Le défi demandait/.test(bu.texte) && !/faux|réessaie|raté/i.test(bu.texte), `découpe fausse : comparaison expliquée sans juger (${bu.texte})`);
      }

      // ---- 4. page 4 : recouper ----
      await page(3);
      await toucher('.frac-outils button:first-child');
      verifier(await p.evaluate(() => window.livre.app.dec.d === 12 && window.livre.app.dec.pris.size === 2), 'recouper en 2 : 1/6 → 2/12');
      verifier(await p.evaluate(() => !document.querySelector('[data-quand="recoupe"]').classList.contains('cache')), 'le texte réagit au recoupage');

      // ---- 5. page 5 : fractions égales (5 défis) + regrouper ----
      await page(4);
      for (let k = 0; k < 5; k++) {
        const f = await p.evaluate(() => window.livre.app.defiEgale());
        const prendre = (f.n * f.parts) / f.d;
        for (let j = 0; j < prendre; j++) await toucherPart(j);
        verifier(!/bon/.test((await bulle()).ton), `égales ${k + 1} : pas de « bravo » avant la vérification`);
        await toucher('.frac-vue:not(.cache) .frac-defi .frac-verif');
        const bu = await bulle();
        verifier(/bon/.test(bu.ton), `égales ${k + 1} (${prendre}/${f.parts} = ${f.n}/${f.d}) : ${bu.texte}`);
        await toucher('.frac-vue:not(.cache) .frac-defi button.vert');
      }
      verifier(await p.evaluate(() => !!window.livre.reussites().egales), 'réussite « egales » gardée');
      await p.evaluate(() => window.livre.app.decRegler({ forme: 'barre', d: 8, pris: [0, 1, 2, 3, 4, 5] }));
      await toucher('.frac-outils button:nth-child(3)');
      verifier(await p.evaluate(() => window.livre.app.dec.d === 4 && window.livre.app.dec.pris.size === 3), 'regrouper : 6/8 → 3/4');

      // ---- 6. page 7 : quel pari est meilleur ? (10 duels, réponses justes) ----
      await page(6);
      for (let k = 0; k < 10; k++) {
        const juste = await p.evaluate(() => { const { a, b } = window.livre.app.cmp; const x = a.n * b.d, y = b.n * a.d; return x > y ? 'a' : x < y ? 'b' : '='; });
        // une réponse fausse au 2e duel, pour vérifier qu'elle n'est pas comptée
        const choix = k === 1 ? (juste === 'a' ? 'b' : 'a') : juste;
        await toucher(`.frac-reponses button[data-choix="${choix}"]`);
        const ex = await p.evaluate(() => document.querySelector('.frac-vue:not(.cache) .frac-lecture').textContent);
        verifier((k === 1 ? /Une surprise/.test(ex) : /C'est bien ça/.test(ex)) && ex.startsWith('Ton pari') && !/✘|✔/.test(ex), `pari ${k + 1} : ${ex.slice(0, 60)}`);
        verifier(await p.evaluate(() => [...document.querySelectorAll('.frac-reponses button')].every((b) => b.disabled)), `pari ${k + 1} : un seul choix`);
        await toucher('.frac-vue:not(.cache) button.vert');
      }
      const sc = await p.evaluate(() => ({ b: window.livre.app.cmp.bonnes, j: window.livre.app.cmp.jouees }));
      verifier(sc.b === 9 && sc.j === 10, `score 9 sur 10 (${JSON.stringify(sc)})`);
      verifier(await p.evaluate(() => !!window.livre.reussites().paris), 'réussite « paris » gardée');

      // ---- 7. page 9 : colorier la grille (6 défis, un au glissé) ----
      await page(8);
      for (let k = 0; k < 6; k++) {
        const f = await p.evaluate(() => window.livre.app.defiGrille());
        const voulu = (100 * f.n) / f.d;
        if (k === 1 && !tactile) {
          // la moitié au glissé : 5 lignes, de la première case à la dernière de chaque ligne
          for (let ligne = 0; ligne < 5; ligne++) {
            const a = await p.evaluate((i) => { const r = document.querySelectorAll('.frac-grille .frac-case')[i].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, ligne * 10);
            const z = await p.evaluate((i) => { const r = document.querySelectorAll('.frac-grille .frac-case')[i].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, ligne * 10 + 9);
            await p.mouse.move(a.x, a.y); await p.mouse.down();
            for (let s = 1; s <= 12; s++) await p.mouse.move(a.x + ((z.x - a.x) * s) / 12, a.y);
            await p.mouse.up();
          }
        } else {
          // cases prises un peu partout (une sur deux), pas forcément au début
          const cases = Array.from({ length: voulu }, (_, j) => (j * 2) % 100 + (j * 2 >= 100 ? 1 : 0));
          for (const c of cases) await toucher(`.frac-grille .frac-case[data-k="${c}"]`);
        }
        const compte = await p.evaluate(() => window.livre.app.grCompte());
        verifier(!/bon/.test((await bulle()).ton), `grille ${k + 1} : pas de « bravo » avant la vérification`);
        verifier(await p.evaluate(() => document.querySelector('.frac-vue:not(.cache) .frac-lecture').classList.contains('proba-voile')), `grille ${k + 1} : le compte des cases est flouté avant la vérification`);
        await toucher('.frac-vue:not(.cache) .frac-defi .frac-verif');
        const bu = await bulle();
        verifier(compte === voulu && /bon/.test(bu.ton), `grille ${k + 1} : ${voulu} cases (${compte}) : ${bu.texte}`);
        await toucher('.frac-vue:not(.cache) .frac-defi button.vert');
      }
      verifier(await p.evaluate(() => !!window.livre.reussites().grille), 'réussite « grille » gardée');

      // ---- 8. page 12 : trios (3 manches) ----
      await page(11);
      for (let m = 0; m < 3; m++) {
        if (m === 0) { // un trio faux d'abord : il est proposé (pas jugé), puis défait
          await toucher('.frac-col button[data-col="f"][data-k="0"]'); await toucher('.frac-col button[data-col="i"][data-k="1"]'); await toucher('.frac-col button[data-col="p"][data-k="0"]');
          verifier(await p.evaluate(() => document.querySelectorAll('.frac-tuile.trouve').length === 0 && document.querySelectorAll('.frac-tuile.propose').length === 3), 'un trio est proposé, pas jugé tout de suite');
          await toucher('.frac-col button[data-col="i"][data-k="1"]');
          verifier(await p.evaluate(() => document.querySelectorAll('.frac-tuile.propose').length === 0), 'toucher une tuile proposée défait son trio');
        }
        for (let k = 0; k < 4; k++) for (const c of ['f', 'i', 'p']) await toucher(`.frac-col button[data-col="${c}"][data-k="${k}"]`);
        verifier(await p.evaluate(() => document.querySelectorAll('.frac-tuile.trouve').length === 0), `manche ${m + 1} : rien n'est jugé avant « Je vérifie »`);
        await toucher('.frac-vue:not(.cache) .frac-verif');
        verifier(await p.evaluate(() => document.querySelectorAll('.frac-tuile.trouve').length === 12), `manche ${m + 1} : 4 trios justes`);
        verifier(await p.evaluate(() => document.querySelector('.frac-vue:not(.cache) .frac-verif').classList.contains('cache')), `manche ${m + 1} : une seule vérification`);
        await toucher('.frac-vue:not(.cache) button.vert:not(.cache)');
      }
      verifier(await p.evaluate(() => !!window.livre.reussites().trios), 'réussite « trios » gardée');

      // ---- 9. page 13 : plus de 100 % → deux grilles ----
      await page(12);
      await toucher('.texte button[data-id="villes"]');
      verifier(await p.evaluate(() => document.querySelectorAll('.frac-grille:not(.cache)').length === 2 && document.querySelectorAll('.frac-case.pleine').length === 130), '130 % : deux grilles, 130 cases');
      await toucher('.texte button[data-id="cartes"]');
      verifier(await p.evaluate(() => document.querySelectorAll('.frac-grille:not(.cache)').length === 1 && document.querySelectorAll('.frac-case.pleine').length === 25), '25 % : une grille, 25 cases');

      console.log(`${L}×${H}${tactile ? ' tactile' : ''} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
