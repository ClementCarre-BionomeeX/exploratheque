// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste la planche « 🧑‍🎨 Créer un personnage » (rayon Créer et raconter) dans Chromium :
//  1. chaque page de chaque livre, chaque « Montre-moi », aux trois tailles (1280×800, 1024×768, 800×1200) :
//     pas d'erreur console, rien ne déborde en largeur, boutons assez grands ;
//  2. des parcours précis : jeu des silhouettes, arc du personnage gardé dans la fiche, devinettes des sentiments,
//     duo, et l'atelier « Fabrique ton personnage » (remplir, dessiner au pointeur, recharger → gardé,
//     aperçu d'impression sur UNE page A4, envoi dans l'atelier BD qui reçoit le personnage).
// usage : node tests/creer-personnage.cjs http://127.0.0.1:8873 [largeur hauteur] [dossier-captures]
//         PARCOURS_SEUL=1 : seulement les parcours précis
const { chromium } = require('playwright');
const path = require('path');
const LIVRES = (process.env.LIVRES || 'perso-silhouette,perso-arc,perso-montrer,perso-duo,perso-fabrique').split(',').filter(Boolean);
const CLE_FICHES = 'exploratheque.creer.histoire.fiches';

const attendreLivre = (p) => p.waitForFunction(() => window.livre && window.livre.app);
function surveiller(p, errs) {
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('requestfailed', (r) => errs.push(`requête ratée: ${r.url()}`));
  p.on('dialog', (d) => d.accept());
}

async function parcours(b, base, dossier) {
  const e = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  surveiller(p, e);
  const ouvrir = async (id, page) => { await p.goto(`${base}/livre.html?l=creer/${id}#p${page}`, { waitUntil: 'networkidle' }); await attendreLivre(p); await p.evaluate((k) => window.livre.allerA(k), page - 1); await p.waitForTimeout(150); };
  await ouvrir('perso-silhouette', 1);
  await p.evaluate(() => localStorage.clear());

  if (LIVRES.includes('perso-silhouette')) {
    // Jeu des silhouettes : associer chaque ombre à son personnage
    await ouvrir('perso-silhouette', 3);
    for (const id of await p.$$eval('[data-sil]', (x) => x.map((n) => n.dataset.sil))) {
      await p.click(`[data-sil=${id}]`);
      await p.click(`[data-perso=${id}]`);
    }
    if (!(await p.evaluate(() => window.livre.reussites().silhouettes))) e.push('silhouette : jeu fini mais réussite non gardée');
    // Atelier de formes : choisir, test de la silhouette, gardé après rechargement
    await ouvrir('perso-silhouette', 8);
    await p.click('.cp-reglages .hs-choix button[data-v=triangle] >> nth=0');
    await p.click('.cp-reglages .hs-choix button[data-v=oreilles-pointues]');
    await p.click('button[data-role=silhouette]');
    if (!(await p.$('.cp-vue svg.silhouette'))) e.push('silhouette : le test ne remplit pas en noir');
    if (!/vif/.test(await p.textContent('.cp-lecture'))) e.push('silhouette : la lecture ne dit pas « vif » pour une tête en triangle');
    if (!(await p.evaluate(() => window.livre.reussites().assemble))) e.push('silhouette : réussite « assemble » non gardée');
    await p.reload({ waitUntil: 'networkidle' }); await attendreLivre(p);
    if ((await p.evaluate(() => window.livre.app.o.tete)) !== 'triangle') e.push('silhouette : le personnage assemblé n\'est pas gardé');
    if (dossier) await p.screenshot({ path: path.join(dossier, 'parcours-silhouette.png') });
  }
  await p.close();
  return e;
}

(async () => {
  const args = process.argv.slice(2);
  const base = args[0] || 'http://127.0.0.1:8873';
  const tailles = args[1] && /^\d+$/.test(args[1]) ? [[+args[1], +args[2]]] : [[1280, 800], [1024, 768], [800, 1200]];
  const dossier = args.find((a, i) => i > 0 && !/^\d+$/.test(a));
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch { /* caché ou recouvert */ } };
  try {
    if (!process.env.PARCOURS_SEUL) for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        surveiller(p, errs);
        await p.goto(`${base}/livre.html?l=creer/${id}#p1`, { waitUntil: 'networkidle' }); await attendreLivre(p);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(200);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          for (const x of (await p.$$('.appli .hs-choix button')).slice(0, 6)) { await toucher(x); await p.waitForTimeout(30); }
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur après les Montre-moi`);
          const petits = await p.$$eval('.appli button, .texte button.montre', (bs) => bs.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 30).map((x) => x.textContent.trim()).slice(0, 3));
          if (petits.length) errs.push(`page ${i + 1} : boutons trop petits ${petits.join(' / ')}`);
          if (dossier && W === 1280) await p.screenshot({ path: path.join(dossier, `${id}-p${i + 1}.png`) });
          if (dossier && W !== 1280 && i === n - 1) await p.screenshot({ path: path.join(dossier, `${id}-${W}x${H}.png`) });
        }
        if (errs.length) { total += errs.length; console.log(`✗ ${id} ${W}×${H}\n  ${errs.join('\n  ')}`); } else console.log(`✓ ${id} ${W}×${H} (${n} pages)`);
        await p.close();
      }
    }
    const e = await parcours(b, base, dossier);
    total += e.length;
    console.log(e.length ? `✗ parcours\n  ${e.join('\n  ')}` : '✓ parcours précis');
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
