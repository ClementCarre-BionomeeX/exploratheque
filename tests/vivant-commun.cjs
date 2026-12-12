// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Vivant, planche « Tout le vivant » : parcourt chaque page des 5 livres et toutes les fiches d'espèces,
// clique chaque « Montre-moi », joue un peu dans chaque appli, à 3 tailles d'écran, et relève les erreurs de la console
// et les textes suspects (undefined, NaN, null, [object…]).
// usage : node tests/vivant-commun.cjs http://127.0.0.1:8811 [dossier-captures]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const LIVRES = ['arbre-du-vivant', 'fiches-especes', 'duel-especes', 'qui-suis-je-vivant', 'zoom-tailles'];
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
const ESPECES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rayons/vivant/donnees/especes.json'), 'utf8'));
const SUSPECT = /undefined|NaN|\bnull\b|\[object/;

(async () => {
  const [base = 'http://127.0.0.1:8811', dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert */ } };
  const cliquerTout = async (p, sel, max = 30) => { let n = 0; for (const x of await p.$$(sel)) { if (n++ >= max) break; if (await x.isVisible()) { await toucher(x); await p.waitForTimeout(60); } } };

  // gestes propres à chaque livre, sur chaque page
  const jouer = {
    'arbre-du-vivant': async (p) => {
      const feuilles = await p.$$('.vv-vue-arbre .espece');
      for (const k of [0, 5, 12]) if (feuilles[k] && await feuilles[k].isVisible()) await toucher(feuilles[k]);
      await cliquerTout(p, '.vv-question .vv-choix button', 1);
      const groupes = await p.$$('.vv-etabli button');
      if (groupes.length >= 2 && await groupes[0].isVisible()) {
        await toucher(groupes[0]); await toucher(groupes[1]);
        await cliquerTout(p, '.vv-atelier button.principal', 1);
        await cliquerTout(p, '.vv-atelier button.vert', 1);
      }
    },
    'fiches-especes': async (p) => {
      const s = await p.$('input[type="search"]');
      if (s) { await s.fill('cetoine'); await p.waitForTimeout(60); await s.fill(''); }
      await cliquerTout(p, '.vv-filtres button', 6);
    },
    'duel-especes': async (p) => {
      for (let k = 0; k < 3; k++) {
        const st = await p.$('.vv-carte li button');
        if (st && await st.isVisible()) { await toucher(st); await p.waitForTimeout(60); }
        const suiv = await p.$('.vv-duel button.principal');
        if (suiv && await suiv.isVisible()) { await toucher(suiv); await p.waitForTimeout(60); }
      }
    },
    'qui-suis-je-vivant': async (p) => {
      await cliquerTout(p, '.appli .rangee button:not(.principal)', 2);
      await cliquerTout(p, '.appli .vv-choix button', 6);
    },
    'zoom-tailles': async (p) => {
      for (const x of await p.$$('.vv-zoom-commandes button')) if (await x.isVisible()) { await toucher(x); await p.waitForTimeout(60); }
    },
  };

  async function verifierPage(p, nom, errs, geste) {
    const n = await p.evaluate(() => window.livre.pages.length);
    for (let i = 0; i < n; i++) {
      await p.evaluate((k) => window.livre.allerA(k), i);
      await p.waitForTimeout(80);
      await cliquerTout(p, '.texte button[data-action]');
      await cliquerTout(p, '.texte button[data-action]'); // ceux apparus après une réponse
      if (geste) await geste(p);
      await p.waitForTimeout(120);
      const t = await p.evaluate(() => document.body.innerText);
      const m = t.match(new RegExp(`.{0,40}(${SUSPECT.source}).{0,40}`));
      if (m) errs.push(`page ${i + 1} : texte suspect « ${m[0]} »`);
      if (dossier) await p.screenshot({ path: `${dossier}/${nom}-p${i + 1}.png` });
    }
    return n;
  }

  try {
    for (const [w, h] of TAILLES) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: w, height: h } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
        p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
        p.on('dialog', (d) => d.dismiss());
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        await p.waitForFunction(() => window.livre, null, { timeout: 10000 });
        const n = await verifierPage(p, `${id}-${w}x${h}`, errs, jouer[id]);
        console.log(`${w}×${h} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
      // toutes les fiches d'espèces
      const p = await b.newPage({ viewport: { width: w, height: h } });
      let errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
      p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
      let fiches = 0; let enErreur = 0;
      for (const e of ESPECES) {
        errs = [];
        await p.goto(`${base}/livre.html?l=vivant/espece&id=${e.id}&cle=vivant/espece-${e.id}#p1`, { waitUntil: 'load' });
        await p.waitForFunction(() => window.livre, null, { timeout: 10000 });
        const titre = await p.textContent('.vv-noms h2');
        if (titre !== e.nomFr) errs.push(`titre « ${titre} » au lieu de « ${e.nomFr} »`);
        if (e.photo) {
          const ok = await p.evaluate(() => new Promise((r) => { const i = document.querySelector('.vv-entete-fiche img'); if (!i) return r(false); if (i.complete) return r(i.naturalWidth > 0); i.onload = () => r(true); i.onerror = () => r(false); }));
          if (!ok) errs.push('photo non chargée');
          if (!await p.$('.vv-entete-fiche figcaption a')) errs.push('pas de crédit photo');
        }
        await verifierPage(p, `fiche-${e.id}-${w}x${h}`, errs, null);
        fiches += 1;
        if (errs.length) { enErreur += 1; console.log(`${w}×${h} fiche ${e.id} : ${errs.join(' | ')}`); }
        total += errs.length;
      }
      console.log(`${w}×${h} : ${fiches} fiches, ${enErreur ? `${enErreur} en erreur` : 'aucune erreur'}`);
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
