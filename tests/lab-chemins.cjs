// SPDX-License-Identifier: LGPL-3.0-or-later
// La planche « Sortir du labyrinthe » (rayon Labyrinthes) dans Chromium :
//  (1) chaque page, chaque « Montre-moi », quelques « Étape ▶ », aux 3 tailles : aucune erreur console ;
//  (2) chaque « À toi de jouer » joué juste jusqu'au bout (bulle verte), avec une faute au début (bulle rouge ou orange) ;
//  (3) la course : départ jusqu'à l'arrivée, à l'aveugle, « Lancer 200 fois », tableau des fabrications.
// Hypothèse d'abord (19/12) : sur chaque page, on répond d'abord aux boîtes « Mon hypothèse » (sinon les films,
// « Départ », « Lancer 200 fois »… restent éteints) ; tests/lab-demarche-chemins.cjs vérifie les hypothèses elles-mêmes.
// usage : node tests/lab-chemins.cjs http://127.0.0.1:8806 [dossier captures]
const { chromium } = require('playwright');
const fs = require('fs');

const base = process.argv[2] || 'http://127.0.0.1:8806';
const dossier = process.argv[3] || null;
const IDS = ['un-seul-chemin', 'main-sur-le-mur', 'tremaux', 'culs-de-sac', 'profondeur-largeur', 'a-etoile', 'course'];
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
let echecs = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); if (!cond) echecs++; };

function surveiller(p) {
  const errs = [];
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('requestfailed', (r) => errs.push(`requête ratée: ${r.url()}`));
  return errs;
}

/** Répond (première carte, ou le nombre proposé) à toutes les boîtes « Mon hypothèse » encore ouvertes de la page */
async function repondre(p, attente = 15000) {
  for (const boite of await p.$$('.texte [data-hypothese-id]')) {
    if (await boite.$('.hyp-comparaison')) continue;
    const carte = await boite.$('.hyp-carte:not([disabled])');
    if (carte) await carte.click();
    const verrou = await boite.$('.hyp-verrou');
    if (verrou) await verrou.click();
    await boite.waitForSelector('.hyp-comparaison', { timeout: attente });
  }
}

// Joue une partie dans la page : « coup(app, M) » renvoie la case à toucher (ou null quand c'est fini)
async function jouer(p, id, page, coupJuste, coupFaux) {
  await p.goto(`${base}/livre.html?l=labyrinthes/${id}#p${page}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(200);
  return p.evaluate(async ({ coupJuste, coupFaux }) => {
    const M = await import('./rayons/labyrinthes/chemins/chercheurs.js');
    const app = window.livre.app;
    const toucher = (c) => document.querySelector(`.page-droite [data-case="${c}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const bulle = () => document.querySelector('.bulle');
    const juste = new Function('app', 'M', coupJuste); const faux = new Function('app', 'M', coupFaux);
    const f = faux(app, M); let tonFaux = null;
    if (f !== null && f !== undefined) { toucher(f); tonFaux = bulle().className; }
    let n = 0;
    for (; n < 2000; n++) { const c = juste(app, M); if (c === null || c === undefined) break; toucher(c); if (/\bbon\b/.test(bulle().className)) break; }
    return { coups: n, ton: bulle().className, texte: bulle().textContent.slice(0, 160), tonFaux };
  }, { coupJuste, coupFaux });
}

(async () => {
  if (dossier) fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  try {
    // (1) toutes les pages
    for (const id of IDS) {
      for (const [w, h] of TAILLES) {
        const ctx = await b.newContext({ viewport: { width: w, height: h } });
        const p = await ctx.newPage(); const errs = surveiller(p);
        await p.goto(`${base}/livre.html?l=labyrinthes/${id}`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(120);
          await repondre(p, 180000);
          for (const bt of await p.$$('.texte button.montre')) { if (await bt.isVisible()) { await bt.click(); await p.waitForTimeout(250); } }
          for (let k = 0; k < 4; k++) {
            const s = await p.$('.page-droite .ch-lecteur button.principal:not([disabled])');
            if (s && await s.isVisible()) await s.click();
          }
          const souris = await p.$('.page-droite button.ch-souris');
          if (souris && await souris.isVisible()) { await souris.click(); await p.waitForTimeout(80); }
          await p.waitForTimeout(500);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-${w}x${h}-p${i + 1}.png` });
          // la page de droite ne déborde pas en largeur
          const deborde = await p.evaluate(() => { const d = document.querySelector('.page-droite'); return d.scrollWidth > d.clientWidth + 2; });
          if (deborde) errs.push(`page ${i + 1} : la page de droite déborde en largeur`);
        }
        ok(!errs.length, `${id} ${w}×${h} : ${n} pages, ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        await ctx.close();
      }
    }

    // (2) les jeux
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage(); const errs = surveiller(p);
    const JEUX = [
      ['un-seul-chemin', 4,
        `const ch = M.cheminPar(app.S.lab, app.S.depart, app.S.sortie); const d = app.dernier.im.pile; return d.length < ch.length ? ch[d.length] : null;`,
        `const S = app.S; return S.lab.relieesA(S.depart).length ? S.lab.voisins(S.depart).find((v) => !S.lab.ouvert(S.depart, v.c)).c : null;`],
      ['main-sur-le-mur', 3,
        `const im = app.dernier.im; if (im.courante === app.S.sortie) return null; return M.pasMainDroite(app.S.lab, im.courante, im.regard).v;`,
        `const im = app.dernier.im; const bon = M.pasMainDroite(app.S.lab, im.courante, im.regard).v; return app.S.lab.voisins(im.courante).find((v) => v.c !== bon).c;`],
      ['tremaux', 3,
        `const im = app.dernier.im; if (im.courante === app.S.sortie) return null; window.__e = window.__e || M.tremauxDepart(app.S.depart); const e = window.__e; const c = M.tremauxPermis(app.S.lab, e).permis[0]; window.__e = M.tremauxAller(e, c); return c;`,
        `return null;`],
      ['culs-de-sac', 4,
        `const im = app.dernier.im; const cs = M.culsDeSacOuverts(app.S.lab, new Set(im.bouchees), app.S.depart, app.S.sortie); return cs.length ? cs[0] : null;`,
        `const S = app.S; for (let c = 0; c < S.lab.n; c++) if (c !== S.depart && c !== S.sortie && S.lab.relieesA(c).length > 1) return c; return null;`],
      ['profondeur-largeur', 5,
        `const im = app.dernier.im; if (!im.liste || !im.liste.length || (im.chemin)) return null; return im.liste[0];`,
        `return app.S.sortie;`],
      ['a-etoile', 4,
        `const im = app.dernier.im; if (!im.liste || !im.liste.length || im.chemin) return null; return im.liste[0];`,
        `return app.S.sortie;`],
    ];
    for (const [id, page, juste, faux] of JEUX) {
      const r = await jouer(p, id, page, juste, faux);
      ok(/\bbon\b/.test(r.ton), `jeu ${id} joué juste : ${r.coups} touchers, bulle « ${r.texte} »`);
      if (!/return null;$/.test(faux.trim())) ok(/erreur|attention/.test(r.tonFaux || ''), `jeu ${id} : la faute est signalée (${r.tonFaux})`);
    }
    // Trémaux en mode souris sur un labyrinthe tressé : la règle 2 sert, et on gagne
    {
      await p.goto(`${base}/livre.html?l=labyrinthes/tremaux#p3`, { waitUntil: 'networkidle' });
      await p.click('.page-droite button.ch-souris');
      const r = await p.evaluate(async () => {
        const M = await import('./rayons/labyrinthes/chemins/chercheurs.js');
        const app = window.livre.app;
        [...document.querySelectorAll('.page-droite .etabli-barre button')].find((x) => /tressé/.test(x.textContent)).click();
        let e = M.tremauxDepart(app.S.depart); const regles = new Set();
        const voile = document.querySelectorAll('.page-droite .voile').length;
        for (let k = 0; k < 500 && e.c !== app.S.sortie; k++) {
          const pm = M.tremauxPermis(app.S.lab, e); regles.add(pm.regle);
          const c = pm.permis[pm.permis.length - 1]; e = M.tremauxAller(e, c);
          document.querySelector(`.page-droite [data-case="${c}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
        return { ton: document.querySelector('.bulle').className, voile, regles: [...regles] };
      });
      ok(/\bbon\b/.test(r.ton) && r.voile > 0, `trémaux tressé en mode souris : gagné, brouillard ${r.voile} cases, règles ${r.regles.join(', ')}`);
    }
    // (3) la course
    await p.goto(`${base}/livre.html?l=labyrinthes/course#p1`, { waitUntil: 'networkidle' });
    await p.click('.cc-reglages button:has-text("6 × 6")');
    ok(await p.isDisabled('.cc-reglages button.principal'), 'course : « Départ » éteint avant l\'hypothèse');
    await repondre(p);
    await p.waitForTimeout(200);
    await p.click('.cc-reglages button:has-text("6 × 6")'); // la course est déjà partie au verrou : on la relance du début
    await p.click('.cc-reglages button.principal');
    await p.waitForFunction(() => /Arrivée/.test(document.querySelector('.bulle').textContent), null, { timeout: 30000 });
    const arrives = await p.$$eval('.cc-carte.arrive', (x) => x.length);
    ok(arrives === 9, `course parfaite 6 × 6 : ${arrives} chercheurs arrivés`);
    await p.click('.cc-reglages button:has-text("À l\'aveugle")');
    const bloques = await p.$$eval('.cc-carte.bloque', (x) => x.map((c) => c.dataset.chercheur));
    ok(bloques.length === 5, `à l'aveugle : ${bloques.join(', ')} restent sur la ligne`);
    await p.evaluate(() => window.livre.allerA(2));
    ok(await p.isDisabled('.cc-partie:not(.cache) button.principal'), '200 fois : « Lancer » éteint avant l\'hypothèse');
    await repondre(p, 60000);
    await p.waitForFunction(() => document.querySelector('.course').dataset.stats, null, { timeout: 60000 });
    const st = JSON.parse(await p.$eval('.course', (x) => x.dataset.stats));
    const m = Object.fromEntries(st.map(([k, v]) => [k, v]));
    ok(m.etoile < m.largeur, `200 fois : A* ${m.etoile.toFixed(1)} < onde ${m.largeur.toFixed(1)} cases en moyenne`);
    await p.evaluate(() => window.livre.allerA(3));
    await repondre(p, 120000);
    await p.waitForFunction(() => document.querySelector('.course').dataset.fabriques, null, { timeout: 120000 });
    const lignes = await p.$$eval('.cc-fab tbody tr', (x) => x.length);
    ok(lignes === 10, `tableau des fabrications : ${lignes} lignes`);
    if (dossier) await p.screenshot({ path: `${dossier}/course-tableau.png` });
    ok(!errs.length, `jeux et course : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    await ctx.close();
  } finally { await b.close(); }
  console.log(echecs ? `${echecs} échec(s)` : 'aucune erreur');
  process.exit(echecs ? 1 : 0);
})();
