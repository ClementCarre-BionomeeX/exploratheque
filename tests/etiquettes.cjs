// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie les étiquettes des dessins (SVG) : aucune ne dépasse du cadre visible du dessin,
// et aucune n'en chevauche une autre ni un rond de ville. Parcourt chaque page de chaque livre
// donné, clique les « Montre-moi » et les boutons « Étape » / « Suivant » de l'appli.
// usage : node tests/etiquettes.cjs <base> [rayon/livre,…]   (par défaut : tout le rayon villes)
const { chromium } = require('playwright');
const DEFAUT = ['villes/relier', 'villes/moins-de-fil', 'villes/panne', 'villes/chemin-court', 'villes/grand-tour', 'villes/carrefour', 'villes/sans-lever', 'villes/atelier'];

(async () => {
  const base = process.argv[2];
  const livres = process.argv[3] ? process.argv[3].split(',') : DEFAUT;
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const vus = new Map();
  const examiner = async (ou) => {
    const pbs = await p.evaluate(() => {
      const res = [];
      const rect = (e) => e.getBoundingClientRect();
      const coupe = (a, c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2;
      for (const svg of document.querySelectorAll('.appli svg')) {
        const cadre = rect(svg);
        if (cadre.width < 50) continue;
        // une étiquette = un texte (sauf les textes des villes elles-mêmes et des légendes d'axe)
        const textes = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && t.getClientRects().length && !t.closest('.nom, .axe'));
        const etiq = textes.map((t) => ({ t: t.textContent.trim(), r: rect(t.closest('.badge') || t) }));
        for (const e of etiq) {
          if (e.r.left < cadre.left - 1 || e.r.right > cadre.right + 1 || e.r.top < cadre.top - 1 || e.r.bottom > cadre.bottom + 1) res.push(`« ${e.t} » dépasse du dessin`);
        }
        for (let i = 0; i < etiq.length; i++) for (let j = i + 1; j < etiq.length; j++) {
          if (etiq[i].r === etiq[j].r) continue;
          if (coupe(etiq[i].r, etiq[j].r) && etiq[i].t !== etiq[j].t) res.push(`« ${etiq[i].t} » chevauche « ${etiq[j].t} »`);
        }
        const ronds = [...svg.querySelectorAll('.ville .rond')].map((c) => ({ v: c.closest('.ville').textContent.trim().slice(0, 2), r: rect(c) }));
        for (const e of etiq) for (const c of ronds) if (coupe(e.r, c.r)) res.push(`« ${e.t} » cache la ville ${c.v}`);
      }
      return [...new Set(res)];
    });
    for (const x of pbs) if (!vus.has(x)) vus.set(x, ou);
  };
  for (const l of livres) {
    await p.goto(`${base}/livre.html?l=${l}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const n = await p.evaluate(() => window.livre.pages.length);
    for (let i = 0; i < n; i++) {
      await p.evaluate((i) => window.livre.allerA(i), i);
      await p.waitForTimeout(150);
      await examiner(`${l} p${i + 1}`);
      const montre = await p.$$('.texte button.montre');
      for (const m of montre) {
        if (!(await m.isVisible())) continue;
        await m.click().catch(() => {});
        await p.waitForTimeout(200);
        await examiner(`${l} p${i + 1} (Montre-moi)`);
        for (let k = 0; k < 25; k++) {
          const etape = await p.$('.appli button:has-text("Étape"):not([disabled]), .appli button:has-text("Suivant"):not([disabled])');
          if (!etape || !(await etape.isVisible())) break;
          await etape.click().catch(() => {});
          await p.waitForTimeout(60);
          await examiner(`${l} p${i + 1} (étape ${k + 1})`);
        }
      }
    }
  }
  for (const [x, ou] of vus) console.log(`  ✘ ${ou} : ${x}`);
  console.log(vus.size ? `${vus.size} problème(s)` : 'aucune étiquette coupée ni cachée');
  await b.close();
  process.exit(vus.size ? 1 : 0);
})();
