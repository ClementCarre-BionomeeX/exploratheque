// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Programmer avec des blocs » (rayon Les robots) : chaque page et chaque « Montre-moi » à trois tailles
// (1280×800, 1024×768 tactile, 800×1200), sans erreur de console, sans débordement en largeur, sans « undefined ».
// Puis les défis par de VRAIS gestes (souris à 1280×800, doigt à 1024×768) :
//   - chaque « Montre-moi » de défi, joué avec ⏭ Un pas puis ▶ Lancer (à × 4), réussit le défi ;
//   - défi 1 construit en touchant les blocs de la réserve un par un, puis ▶ Lancer → réussi ;
//   - défi 3 : répéter → avancer → si → ramasser, puis le menu « 4 ▾ » de répéter changé en 7 par un vrai clic → réussi ;
//   - défi 4 : tant que → avancer, un toucher dans le vide (plus rien de choisi), ramasser → réussi ;
//   - les pièges : « Montre-moi le piège » (ramasser du vide) et la boucle sans fin échouent avec le bon message ;
//   - « Le même si dans chaque atelier » : chaque onglet montre un bloc par atelier, les liens mènent aux ateliers.
// usage : node tests/robots-programmer-blocs.cjs http://127.0.0.1:8872 [dossier-captures]
const { chromium } = require('playwright');
const TAILLES = [{ w: 1280, h: 800 }, { w: 1024, h: 768, tactile: true }, { w: 800, h: 1200 }];
const URL = (base, p = 1) => `${base}/livre.html?l=robots/programmer-blocs#p${p}`;
/** « Hypothèse d'abord » : verrouille l'hypothèse de la page (première carte, ou le plus petit nombre) */
const verrouillerTout = (p) => p.evaluate(async () => {
  for (const x of document.querySelectorAll('.texte .hypothese')) {
    const h = x.hypothese;
    if (h && h.etat === 'question') await h.parier(h.options.choix ? h.options.choix[0].v : h.options.nombre.min);
  }
});

(async () => {
  const [base = 'http://127.0.0.1:8872', dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const T of TAILLES) {
      const ctx = await b.newContext({ viewport: { width: T.w, height: T.h }, hasTouch: !!T.tactile });
      const p = await ctx.newPage();
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
      p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
      p.on('requestfailed', (r) => errs.push(`requête ratée: ${r.url()}`));
      const geste = async (sel) => { const x = await p.$(sel); if (!x || !(await x.isVisible())) return false; if (T.tactile) await x.tap(); else await x.click(); return true; };
      const toucherXY = async (x, y) => { if (T.tactile) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
      await p.goto(URL(base), { waitUntil: 'networkidle' });
      await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.ws);
      await p.evaluate(() => localStorage.clear());
      const n = await p.evaluate(() => window.livre.pages.length);
      // ---------- chaque page, chaque Montre-moi ----------
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(250);
        // l'hypothèse d'abord : chaque page de défi en a une, et ses Montre-moi attendent le verrou
        if (i < 6) {
          const nh = await p.evaluate(() => document.querySelectorAll('.texte .hypothese').length);
          if (nh !== 1) errs.push(`page ${i + 1} : ${nh} hypothèse(s) (attendu 1)`);
          const avant = await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length);
          await geste('.texte button[data-action=solution]'); await p.waitForTimeout(150);
          if (await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length) !== avant) errs.push(`page ${i + 1} : le Montre-moi pose la solution avant l'hypothèse`);
          await verrouillerTout(p);
          const c = await p.evaluate(() => { const x = document.querySelector('.texte .hypothese'); return { etat: x.hypothese.etat, comp: !!x.querySelector('.hyp-comparaison'), libres: x.querySelectorAll('.hyp-carte:not(:disabled):not(.choisie), .hyp-verrou, .hyp-curseur:not(:disabled)').length }; });
          if (c.etat !== 'revele' || !c.comp) errs.push(`page ${i + 1} : l'hypothèse verrouillée n'a pas de comparaison (${c.etat})`);
          if (c.libres) errs.push(`page ${i + 1} : l'hypothèse se change encore après le verrou`);
        }
        const boutons = await p.$$('.texte button[data-action]');
        if (!boutons.length) errs.push(`page ${i + 1} : pas de Montre-moi`);
        for (const x of boutons) {
          if (!(await x.isVisible())) { await x.scrollIntoViewIfNeeded(); }
          if (T.tactile) await x.tap(); else await x.click();
          await p.waitForTimeout(200);
          const enBac = await p.evaluate(() => !window.livre.app.el.classList.contains('cache'));
          if (enBac) {
            await geste('.atelier-bac .ab-pas'); await p.waitForTimeout(120);
            await p.evaluate(() => window.livre.app.toutDeSuite());
          }
        }
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
        if (await p.evaluate(() => /\bnull\b|undefined|NaN|\[object/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
        if (dossier) await p.screenshot({ path: `${dossier}/programmer-blocs-p${i + 1}-${T.w}x${T.h}.png` });
      }

      // ---------- les « Montre-moi » de défi, joués avec les vrais boutons ----------
      const DEFIS = await p.evaluate(() => window.livre.pages.map((pg, i) => i).filter((i) => i < 6));
      for (const i of DEFIS) {
        await p.evaluate(() => localStorage.clear());
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(250);
        const id = await p.evaluate(() => window.livre.app.defi.id);
        await verrouillerTout(p);
        await geste('.texte button[data-action=solution]');
        await p.waitForTimeout(250);
        for (let k = 0; k < 3; k++) { await geste('.atelier-bac .ab-pas'); await p.waitForTimeout(80); }
        const allume = await p.evaluate(() => !!document.querySelector('.ab-blocs .blocklyHighlighted'));
        if (!allume) errs.push(`défi ${id} : « ⏭ Un pas » n'allume aucun bloc`);
        // × 4 puis ▶ Lancer
        for (let k = 0; k < 2; k++) await geste('.atelier-bac .at-vitesse');
        await geste('.atelier-bac .ab-lecture');
        try { await p.waitForFunction(() => document.querySelector('.atelier-bac .at-verdict').textContent.trim(), null, { timeout: 40000 }); } catch (x) { errs.push(`défi ${id} : pas de verdict`); }
        const ok = await p.evaluate((c) => c in window.livre.reussites(), id);
        if (!ok) errs.push(`défi ${id} : le Montre-moi ne réussit pas (${await p.textContent('.atelier-bac .at-verdict')})`);
        if (ok && !(await p.evaluate(() => [...document.querySelectorAll('.texte [data-quand=reussi]')].some((x) => !x.classList.contains('cache'))))) errs.push(`défi ${id} : le bravo n'apparaît pas`);
        await geste('.atelier-bac .at-vitesse');
      }

      // ---------- construire des programmes au doigt / à la souris ----------
      /** Le centre (écran) d'un bloc de la réserve dont le texte passe le filtre ; fait défiler la réserve si besoin */
      const blocReserve = async (re) => {
        for (let k = 0; k < 14; k++) {
          const r = await p.evaluate((src) => {
            const re = new RegExp(src);
            const ws = window.livre.app.ws;
            const f = ws.getFlyout();
            const bl = f.getWorkspace().getTopBlocks(true).find((x) => re.test(x.toString()));
            if (!bl) return null;
            const k = bl.getSvgRoot().getBoundingClientRect();
            const v = f.svgGroup_.getBoundingClientRect();
            return { x: k.left + 14, y: k.top + Math.min(14, k.height / 2), bas: v.bottom, haut: v.top, gx: v.left + 30, h: k.height };
          }, re.source);
          if (!r) return null;
          if (r.y > r.haut + 4 && r.y < r.bas - 8) return r;
          await p.mouse.move(r.gx, (r.haut + r.bas) / 2);
          await p.mouse.wheel(0, r.y >= r.bas - 8 ? 120 : -120);
          await p.waitForTimeout(150);
        }
        return null;
      };
      const poser = async (re, quoi) => {
        const r = await blocReserve(re);
        if (!r) { errs.push(`réserve : bloc « ${quoi} » introuvable`); return; }
        await toucherXY(r.x, r.y); await p.waitForTimeout(250);
      };
      const viderEtAller = async (page) => {
        await p.evaluate(() => localStorage.clear());
        await p.evaluate((k) => window.livre.allerA(k), page);
        await p.waitForTimeout(300);
        await p.evaluate(() => { const A = window.livre.app; A.charger({ blocks: { languageVersion: 0, blocks: [{ type: 'b_quand_lancer', x: 20, y: 20 }] } }); A.ws.ab.selection = null; });
        await p.waitForTimeout(200);
      };
      const lancerEtAttendre = async (id) => {
        await geste('.atelier-bac .ab-lecture');
        try { await p.waitForFunction(() => document.querySelector('.atelier-bac .at-verdict').textContent.trim(), null, { timeout: 40000 }); } catch (x) { /* */ }
        return p.evaluate((c) => ({ ok: c in window.livre.reussites(), texte: document.querySelector('.atelier-bac .at-verdict').textContent }), id);
      };
      // défi 1 : 10 blocs touchés un par un
      await viderEtAller(0);
      for (const [re, q] of [[/avancer/, 'avancer'], [/avancer/, 'avancer'], [/avancer/, 'avancer'], [/tourner.*droite/, 'tourner à droite'], [/avancer/, 'avancer'], [/avancer/, 'avancer'], [/tourner.*droite/, 'tourner à droite'], [/avancer/, 'avancer'], [/avancer/, 'avancer'], [/ramasser/, 'ramasser']]) await poser(re, q);
      let v = await lancerEtAttendre('sequence');
      if (!v.ok) errs.push(`défi 1 par gestes : pas réussi (${v.texte})`);
      // défi 3 : répéter → avancer → si → ramasser, puis le menu du répéter : 7
      await viderEtAller(2);
      await poser(/répéter/, 'répéter'); await poser(/avancer/, 'avancer'); await poser(/^si .*étoile/, 'si'); await poser(/ramasser/, 'ramasser');
      const menu = await p.evaluate(() => {
        const ws = window.livre.app.ws;
        const rep = ws.getAllBlocks(true).find((x) => x.type === 'b_repeter');
        if (!rep) return null;
        const k = rep.getField('N').getSvgRoot().getBoundingClientRect();
        return { x: k.left + k.width / 2, y: k.top + k.height / 2 };
      });
      if (!menu) errs.push('défi 3 par gestes : pas de bloc répéter posé');
      else {
        await toucherXY(menu.x, menu.y); await p.waitForTimeout(400);
        const opt = await p.$('.blocklyDropDownDiv .blocklyMenuItem >> text="7"');
        if (!opt) errs.push('défi 3 par gestes : le menu du répéter ne s\'ouvre pas');
        else { if (T.tactile) await opt.tap(); else await opt.click(); await p.waitForTimeout(300); }
      }
      const forme = await p.evaluate(() => { const ws = window.livre.app.ws; const rep = ws.getAllBlocks(true).find((x) => x.type === 'b_repeter'); return rep ? `${rep.getFieldValue('N')}:${rep.getInputTargetBlock('FAIRE')?.type}>${rep.getInputTargetBlock('FAIRE')?.getNextBlock()?.type}>${rep.getInputTargetBlock('FAIRE')?.getNextBlock()?.getInputTargetBlock('ALORS')?.type}` : ''; });
      if (forme !== '7:b_avancer>b_si>b_ramasser') errs.push(`défi 3 par gestes : programme mal formé (${forme})`);
      v = await lancerEtAttendre('si');
      if (!v.ok) errs.push(`défi 3 par gestes : pas réussi (${v.texte})`);
      // défi 4 : tant que → avancer, toucher dans le vide, ramasser
      await viderEtAller(3);
      await poser(/tant que/, 'tant que'); await poser(/avancer/, 'avancer');
      // un point du fond de l'espace (ni bloc, ni réserve, ni poubelle)
      const vide = await p.evaluate(() => {
        const r = window.livre.app.ws.getParentSvg().getBoundingClientRect();
        for (let y = r.bottom - 30; y > r.top + 20; y -= 20) for (let x = r.right - 40; x > r.left + 20; x -= 20) {
          const t = document.elementFromPoint(x, y);
          if (t && t.classList.contains('blocklyMainBackground')) return { x, y };
        }
        return null;
      });
      if (!vide) errs.push('défi 4 par gestes : pas de fond libre où toucher');
      else { await toucherXY(vide.x, vide.y); await p.waitForTimeout(250); }
      if (await p.evaluate(() => window.livre.app.ws.ab.selection)) errs.push('défi 4 par gestes : toucher le fond ne libère pas le bloc choisi');
      await poser(/ramasser/, 'ramasser');
      v = await lancerEtAttendre('tantQue');
      if (!v.ok) errs.push(`défi 4 par gestes : pas réussi (${v.texte})`);
      // l'hypothèse du piège, par de vrais gestes : carte, « parce que », 🔒 ; le programme du livre se joue sans toucher aux blocs de l'enfant
      await viderEtAller(2);
      const blocsAvant = await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length);
      await geste('.texte .hyp-carte[data-v="vide"]'); await geste('.texte .hyp-raison'); await geste('.texte .hyp-verrou');
      try { await p.waitForFunction(() => document.querySelector('.texte .hypothese').hypothese.etat === 'revele', null, { timeout: 15000 }); } catch (x) { errs.push('piège : l\'hypothèse ne se révèle pas'); }
      if (!/Le programme du livre/.test(await p.textContent('.atelier-bac .at-verdict'))) errs.push('piège : le programme du livre ne s\'est pas joué');
      if (!/hypothèse/.test(await p.textContent('.texte .hyp-comparaison'))) errs.push('piège : pas de comparaison');
      if (await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length) !== blocsAvant) errs.push('piège : les blocs de l\'enfant ont changé');
      // les pièges échouent, avec le bon message
      await geste('.texte button[data-action=piege]'); await p.waitForTimeout(200);
      await p.evaluate(() => window.livre.app.toutDeSuite());
      if (!/vide/.test(await p.textContent('.atelier-bac .at-verdict'))) errs.push('piège : « ramasser du vide » n\'est pas signalé');
      if (await p.evaluate(() => 'si' in window.livre.reussites())) errs.push('piège : le défi si est réussi quand même');
      await viderEtAller(3);
      await geste('.texte button[data-action=sansFin]'); await p.waitForTimeout(200);
      if (await p.evaluate(() => window.livre.app.ws.getAllBlocks(false).length) > 1) errs.push('boucle sans fin : le Montre-moi montre avant l\'hypothèse');
      await verrouillerTout(p);
      if (await p.evaluate(() => document.querySelector('.texte .hypothese').hypothese.bilan.reponse) !== 'rond') errs.push('boucle sans fin : la réponse de l\'hypothèse n\'est pas « tourne en rond »');
      await geste('.texte button[data-action=sansFin]'); await p.waitForTimeout(200);
      await p.evaluate(() => window.livre.app.toutDeSuite());
      if (!/en rond/.test(await p.textContent('.atelier-bac .at-verdict'))) errs.push('boucle sans fin : « tourne en rond » n\'est pas signalé');
      // ---------- le même si dans chaque atelier ----------
      await p.evaluate(() => window.livre.allerA(6)); await p.waitForTimeout(250);
      for (const id of ['debut', 'repeter', 'si', 'tantQue', 'boite']) {
        if (!(await geste(`.pb-onglets button[data-notion="${id}"]`))) { errs.push(`comparer : onglet ${id} invisible`); continue; }
        await p.waitForTimeout(120);
        const c = await p.evaluate(() => ({ n: document.querySelectorAll('.pb-atelier').length, blocs: document.querySelectorAll('.pb-atelier .pb-bloc').length }));
        if (c.n !== 7 || c.blocs < 4) errs.push(`comparer ${id} : ${c.n} ateliers, ${c.blocs} blocs`);
      }
      const liens = await p.evaluate(() => [...document.querySelectorAll('.pb-atelier h4 a, .texte a[href^="livre.html"]')].map((a) => a.getAttribute('href')));
      await p.evaluate(() => window.livre.allerA(7)); await p.waitForTimeout(250);
      liens.push(...await p.evaluate(() => [...document.querySelectorAll('.texte a[href^="livre.html"]')].map((a) => a.getAttribute('href'))));
      if (T.w === 1280) {
        for (const h of [...new Set(liens)]) {
          const m = /l=([\w-]+)\/([\w-]+)/.exec(h);
          if (!m || !require('fs').existsSync(`${__dirname}/../rayons/${m[1]}/livres/${m[2]}.js`)) errs.push(`lien ${h} : le livre n'existe pas`);
        }
      }
      console.log(`${T.w}×${T.h}${T.tactile ? ' tactile' : ''} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
