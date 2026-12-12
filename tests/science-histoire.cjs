// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche Histoire (rayon « Faire de la science ») : clique chaque « Montre-moi »,
// les boutons de l'appli, les cartes, et relève les erreurs de la console et les débordements en largeur.
// Vérifie aussi que chaque « Montre-moi » fait réagir le texte (un bloc data-quand apparaît, ou l'appli change).
// usage : node tests/science-histoire.cjs http://127.0.0.1:8823 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = process.env.LIVRES ? process.env.LIVRES.split(',') : ['remise-en-question', 'etre-sur'];
const A_EVITER = ['Recommencer', '📚'];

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
        p.on('popup', async (np) => { await np.close(); await p.bringToFront(); }); // un lien de source ouvert par un clic : on le referme
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => { if (!/^https?:\/\/(?!127\.0\.0\.1)/.test(r.url())) errs.push('requête ratée: ' + r.url()); });
        await p.goto(`${base}/livre.html?l=science/${id}#p1`, { waitUntil: 'networkidle' });
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur (avant)`);
          // chaque Montre-moi : l'appli ou le texte doit changer
          for (const x of await p.$$('.texte button[data-action]')) {
            const etat = () => p.evaluate(() => document.querySelector('.appli').innerHTML + '|' + document.querySelectorAll('.texte [data-quand]:not(.cache)').length);
            const avant = await etat();
            await toucher(x);
            await p.waitForTimeout(2600);
            const apres = await etat();
            const nom = await x.getAttribute('data-action');
            if (apres === avant && !['sommaire'].includes(nom)) errs.push(`page ${i + 1} : « ${nom} » ne change rien`);
          }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-montre-${W}x${H}.png` });
          // boutons de l'appli (sans quitter la page)
          for (const x of (await p.$$('.appli button:not([data-histoire])')).slice(0, 40)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(40);
          }
          for (const r of await p.$$('.appli input[type=range]')) { try { await r.fill(await r.getAttribute('max')); } catch (e) { /* */ } }
          await p.waitForTimeout(300);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur (après)`);
          // les images chargées et créditées
          const imgs = await p.$$eval('.appli img, .texte img', (xs) => xs.map((x) => ({ ok: x.complete ? x.naturalWidth > 0 : true, credit: !!x.closest('figure')?.querySelector('figcaption small a'), src: x.src })));
          for (const im of imgs) { if (!im.ok) errs.push(`page ${i + 1} : image non chargée ${im.src}`); if (!im.credit) errs.push(`page ${i + 1} : image sans crédit ${im.src}`); }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
          if (await p.evaluate(() => window.livre.page) !== i) errs.push(`page ${i + 1} : un bouton a fait changer de page`);
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
