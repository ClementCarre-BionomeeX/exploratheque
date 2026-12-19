// SPDX-License-Identifier: LGPL-3.0-or-later
// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres des planches « 👁️ Sentir » et « 🤖 Le cerveau du robot » (rayon Les robots) :
// clique chaque « Montre-moi », chaque pari, les boutons de l'appli, et relève les erreurs de la console.
// Puis joue les vrais gestes de chaque livre (tests/robots-cerveau-gestes.cjs).
// usage : node tests/robots-cerveau.cjs http://127.0.0.1:8833 [largeur hauteur] [dossier-captures] [livre]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const TOUS = ['capteurs', 'suiveur-ligne', 'ultrason', 'capteurs-tablette', 'sentir-decider-agir', 'vehicules', 'roues-pattes', 'bras-robot', 'atelier-robot'];
const LIVRES = process.argv[6] ? process.argv[6].split(',') : TOUS.filter((id) => require('fs').existsSync(`${__dirname}/../rayons/robots/livres/${id}.js`));
const A_EVITER = ['Effacer tout', '🗑']; // gestes testés à part

const GESTES = require('./robots-cerveau-gestes.cjs');
// un livre peut aussi avoir ses gestes dans tests/robots-cerveau-gestes-<id>.cjs
async function gestes(p, id) {
  const f = `${__dirname}/robots-cerveau-gestes-${id}.cjs`;
  const g = GESTES[id] || (require('fs').existsSync(f) ? require(f) : null);
  return g ? g(p) : [];
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=robots/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
          const paris = await p.$$('.boite-pari-rob button');
          if (paris.length) { await toucher(paris[0]); await p.waitForTimeout(150); }
          // hypothèse d'abord : chaque hypothèse encore ouverte reçoit une réponse (première carte) et est verrouillée
          // (deux tours : une 2e hypothèse peut apparaître après la 1re, ex. les deux paris du bras)
          for (let tour = 0; tour < 2; tour++) {
            for (const hyp of await p.$$('.hypothese')) {
              const verrou = await hyp.$('.hyp-verrou');
              const ouverte = verrou || await hyp.$('.hyp-compacte .hyp-carte:not([disabled])');
              if (!ouverte) continue;
              const carte = await hyp.$('.hyp-carte:not([disabled])');
              if (carte) await toucher(carte);
              if (verrou) await toucher(verrou);
              await p.waitForTimeout(100);
            }
            await p.waitForTimeout(tour ? 0 : 1200);
          }
          if (await p.$('.appli .rob-attente')) errs.push(`page ${i + 1} : l'appli reste floutée après les hypothèses`);
          for (const x of (await p.$$('.appli button')).slice(0, 14)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          for (const x of (await p.$$('.appli .terrain-rob')).slice(0, 4)) await toucher(x);
          for (const r of await p.$$('.appli input[type=range]')) { try { await r.fill(await r.getAttribute('max')); } catch (e) { /* */ } }
          await p.waitForTimeout(400);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} (après les clics) : « null », « undefined » ou « NaN » affiché`);
          for (const img of await p.$$('.appli img, .texte img')) {
            const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
            if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
          }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (W === 1280) { try { errs.push(...await gestes(p, id)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); } }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
