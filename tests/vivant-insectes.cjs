// Parcourt chaque page de chaque livre de la planche Insectes : clique chaque « Montre-moi », les boutons de l'appli,
// les parties du schéma, les cases des clés, répond aux questions, et relève les erreurs de la console.
// usage : node tests/vivant-insectes.cjs http://127.0.0.1:8813 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = ['cle-determination', 'scarabee-loupe', 'metamorphose', 'records-insectes', 'compter-insectes', 'pas-de-geant', 'couleurs-insectes', 'bousier-etoiles', 'bombardier'];
const A_EVITER = ['Recommencer'];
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
          for (const sel of ['.arbre-ins .feuille', '.schema-scarabee .partie']) { const xs = await p.$$(sel); for (const x of xs.slice(0, 4)) await toucher(x); }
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
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
