// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page de chaque livre de la planche « Les abysses » : clique chaque « Montre-moi »,
// essaie les boutons et curseurs de l'appli, joue un peu aux jeux, et relève les erreurs de la console
// (et les images ou fichiers qui ne se chargent pas).
// usage : node tests/vivant-abysses.cjs http://127.0.0.1:8812 [largeur hauteur] [dossier-captures]
//         sans largeur : les trois tailles 1280×800, 1024×768, 800×1200
const { chromium } = require('playwright');
const LIVRES = ['descente', 'couleurs-abysses', 'bioluminescence', 'neige-marine', 'sources-chaudes', 'chute-de-baleine', 'fabrique-abysses'];
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : TAILLES;
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0, montres = 0;
  const cliquer = async (p, x) => { try { if (await x.isVisible() && await x.isEnabled()) { await x.click({ timeout: 1500 }); await p.waitForTimeout(60); return true; } } catch (e) { /* recouvert : on passe */ } return false; };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(`HTTP ${r.status()}: ${r.url()}`); });
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(120);
          // chaque « Montre-moi » de la page
          for (const x of await p.$$('.texte button[data-action]')) { if (await cliquer(p, x)) montres++; await p.waitForTimeout(150); }
          // les boutons de choix de l'appli (couleurs, traits, onglets…)
          const choix = await p.$$('.appli .aby-choix button');
          for (let k = 0; k < choix.length; k += 3) await cliquer(p, choix[k]);
          // les curseurs
          for (const r of await p.$$('.appli input[type=range]')) {
            if (!(await r.isVisible())) continue;
            await r.evaluate((e) => { e.value = String((Number(e.min) + Number(e.max)) / 2); e.dispatchEvent(new Event('input', { bubbles: true })); });
          }
          // les boutons des jeux et des applis (sauf ceux qui recommencent)
          for (const x of await p.$$('.appli .aby-jeu-barre button, .appli .aby-neige button')) await cliquer(p, x);
          // la colonne de la descente : on la fait défiler, on touche un animal et un record
          const col = await p.$('.aby-colonne');
          if (col) {
            await col.evaluate((e) => { e.scrollTop = e.scrollHeight / 3; e.dispatchEvent(new Event('scroll')); });
            await p.waitForTimeout(100);
            const nom = await p.$('.aby-nom-bete'); if (nom) await cliquer(p, nom);
          }
          // les étages de la fabrique
          const v = await p.$('.aby-verdict'); if (v) await cliquer(p, v);
          // le schéma de la source chaude
          const svg = await p.$('.aby-source svg'); if (svg) { try { await svg.click({ position: { x: 200, y: 120 }, timeout: 1000 }); } catch (e) { /* */ } }
          await p.waitForTimeout(200);
          // la page ne doit jamais afficher « undefined », « NaN » ou « null »
          const t = await p.evaluate(() => document.body.innerText);
          for (const mot of ['undefined', 'NaN', 'null']) if (new RegExp(`\\b${mot}\\b`).test(t)) errs.push(`page ${i + 1} : « ${mot} » affiché`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(`${montres} « Montre-moi » cliqués`);
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
