// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page de chaque livre de la planche Insectes : clique chaque « Montre-moi », les boutons de l'appli,
// les parties du schéma, les cases des clés, répond aux questions, et relève les erreurs de la console.
// usage : node tests/vivant-insectes.cjs http://127.0.0.1:8813 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = ['cle-determination', 'scarabee-loupe', 'metamorphose', 'records-insectes', 'compter-insectes', 'pas-de-geant', 'couleurs-insectes', 'bousier-etoiles', 'bombardier'];
const A_EVITER = ['Recommencer'];
// La métamorphose : chaque stade a sa vraie photo (chargée, créditée) ; « Faire passer le temps » allume la carte du stade
// atteint ; toucher une case de la frise allume la carte de ce stade.
async function verifierStades(p) {
  const e = [];
  for (let page = 0; page < 7; page++) {
    await p.evaluate((k) => window.livre.allerA(k), page);
    await p.waitForTimeout(150);
    for (const c of await p.$$('.carte-stade')) {
      await c.scrollIntoViewIfNeeded();
      const ok = await c.evaluate(async (x) => { const i = x.querySelector('img'); if (!i.complete) await new Promise((r) => { i.onload = r; i.onerror = r; }); return i.naturalWidth > 0 && !!x.querySelector('figcaption small a'); });
      if (!ok) e.push(`page ${page + 1} : carte de stade sans photo ou sans crédit`);
    }
  }
  await p.evaluate(() => window.livre.allerA(1)); // le hanneton
  await p.waitForTimeout(150);
  if ((await p.$$('.carte-stade')).length !== 4) e.push('hanneton : il faut 4 cartes de stade');
  await p.click('.texte button[data-action=temps]');
  await p.waitForTimeout(1500);
  const allume = await p.$$eval('.carte-stade.allumee', (xs) => xs.map((x) => x.dataset.stade));
  if (allume.length !== 1) e.push(`temps qui passe : ${allume.length} carte(s) allumée(s) au lieu d'une`);
  await p.waitForTimeout(6500);
  await p.click('.frise-ins .case-stade[data-stade=nymphe]');
  const apres = await p.$$eval('.carte-stade.allumee', (xs) => xs.map((x) => x.dataset.stade));
  if (apres.join() !== 'nymphe') e.push(`case « nymphe » touchée : cartes allumées = ${apres.join() || 'aucune'}`);
  await p.evaluate(() => window.livre.allerA(4)); // les trois : toucher la coccinelle change d'espèce
  await p.waitForTimeout(150);
  await p.click('.frise-ins .case-stade[data-espece=coccinelle][data-stade=larve]', { force: true });
  const esp = await p.$eval('.stades-photos', (x) => x.dataset.espece);
  if (esp !== 'coccinelle') e.push(`frise des trois : toucher la coccinelle montre ${esp}`);
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(120);
          // la page ne doit pas déborder en largeur
          const deborde = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          if (deborde) errs.push(`page ${i + 1} : déborde en largeur`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          // répondre aux questions des clés (oui, non, oui…)
          for (let k = 0; k < 6; k++) { const r = await p.$$('.question-ins button'); if (!r.length) break; await toucher(r[k % Math.min(2, r.length)]); await p.waitForTimeout(60); }
          // cases des arbres, parties du schéma
          for (const sel of ['.arbre-ins .feuille', '.schema-scarabee .partie', '.frise-ins .case-stade']) { const xs = await p.$$(sel); for (const x of xs.slice(0, 4)) await toucher(x); }
          // boutons de l'appli
          for (const x of (await p.$$('.appli button')).slice(0, 12)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          // curseurs : au bout
          for (const r of await p.$$('.appli input[type=range]')) { try { await r.fill(await r.getAttribute('max')); } catch (e) { /* */ } }
          await p.waitForTimeout(350);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (id === 'metamorphose') errs.push(...await verifierStades(p));
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
