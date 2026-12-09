// Atelier à blocs (rayon Labyrinthes) : programmes officiels, lecture, pas à pas, défis, « Voir en blocs ».
// usage : node tests/blocs-laby.cjs http://127.0.0.1:8798 [dossier captures]
const { chromium } = require('playwright');
const fs = require('fs');

const base = process.argv[2] || 'http://127.0.0.1:8798';
const dossier = process.argv[3] || null;
if (dossier) fs.mkdirSync(dossier, { recursive: true });
let echecs = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); if (!cond) echecs++; };
const URL_ATELIER = `${base}/livre.html?l=labyrinthes/atelier-blocs`;

async function ouvrir(b, adresse, erreurs, taille = [1280, 800]) {
  const ctx = await b.newContext({ viewport: { width: taille[0], height: taille[1] } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') erreurs.push(`${m.type()}: ${m.text()}`); });
  p.on('requestfailed', (r) => erreurs.push(`requête ratée: ${r.url()}`));
  await p.goto(adresse, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.atelier && window.livre.app.atelier.espace);
  return { p, ctx };
}
const capture = async (p, nom) => { if (dossier) await p.screenshot({ path: `${dossier}/${nom}.png` }); };
const nbBlocs = (p) => p.evaluate(() => window.livre.app.atelier.espace.getAllBlocks(false).length);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  try {
    // 1. Programmes officiels : chargés par l'adresse, lancés jusqu'au bout → le juge dit « parfait »
    for (const id of ['backtracker', 'arbre-binaire']) {
      console.log(`Programme ${id} (Lecture, vitesse fusée)`);
      const { p, ctx } = await ouvrir(b, `${URL_ATELIER}&programme=${id}`, erreurs);
      ok(await nbBlocs(p) > 8, `le programme ${id} est chargé en blocs (${await nbBlocs(p)} blocs)`);
      ok((await p.textContent('.bulle')).includes('écrit en blocs'), 'la bulle annonce le programme');
      await p.evaluate(() => window.livre.app.atelier.vitesse(6));
      await p.click('.ab-lecture');
      await p.waitForSelector('.atelier-blocs[data-etat="fini"]', { timeout: 20000 });
      const v = await p.evaluate(() => ({ verdict: document.querySelector('.atelier-blocs').dataset.verdict, parfait: window.livre.app.atelier.verdict && window.livre.app.atelier.verdict.parfait, bulle: document.querySelector('.bulle').textContent }));
      ok(v.verdict === 'parfait' && v.parfait, `jugerLibre : labyrinthe parfait (${v.verdict})`);
      ok(/parfait/.test(v.bulle), 'la bulle dit « parfait »');
      await capture(p, `fin-${id}`);
      // Pas à pas : un bloc s'allume, l'étape avance
      await p.click('.ab-zero');
      for (let k = 0; k < 5; k++) await p.click('.ab-pas');
      const pas = await p.evaluate(() => ({ etapes: window.livre.app.atelier.etapes, allume: document.querySelectorAll('.ab-blocs .blocklyHighlighted').length }));
      ok(pas.etapes === 5, `pas à pas : 5 étapes (${pas.etapes})`);
      ok(pas.allume >= 1, 'pas à pas : le bloc en cours est allumé');
      await capture(p, `pas-${id}`);
      await ctx.close();
    }

    // 2. Tous les programmes officiels, sur deux hasards : parfaits
    {
      console.log('Tous les programmes officiels');
      const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs);
      const r = await p.evaluate(async () => {
        const { PROGRAMMES, lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
        const a = window.livre.app.atelier; const res = [];
        for (const { id } of PROGRAMMES) {
          const prog = await lireProgramme(id);
          for (const g of [5, 77]) {
            a.charger(prog.blocs, { colonnes: prog.colonnes, lignes: prog.lignes });
            a.graine = g;
            const v = a.jusquAuBout();
            res.push({ id, g, parfait: !!(v && v.parfait) });
          }
        }
        a.graine = null;
        return res;
      });
      for (const x of r) ok(x.parfait, `${x.id} (hasard ${x.g}) : parfait`);
      await ctx.close();
    }

    // 3. Les défis : vérifications automatiques
    {
      console.log('Défis');
      const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs);
      const page = (titre) => p.evaluate((t) => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre.startsWith(t))), titre);
      const charger = (src) => p.evaluate(async (src) => {
        const { X, programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
        const f = new Function('X', 'programme', `return programme(${src});`);
        window.livre.app.atelier.charger(f(X, programme), { colonnes: 5, lignes: 5 });
      }, src);
      const officiel = (id) => p.evaluate(async (id) => {
        const { lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
        const prog = await lireProgramme(id); window.livre.app.atelier.charger(prog.blocs, { colonnes: 5, lignes: 5 });
      }, id);
      const reussites = () => p.evaluate(() => window.livre.reussites());
      const bulle = () => p.textContent('.bulle');

      // Défi 1 : jamais vers l'ouest
      await page('Défi 1');
      await officiel('backtracker');
      await p.click('.texte button[data-action="verifierOuest"]');
      ok(/ouest/.test(await bulle()) && !(await reussites())['defi-ouest'], 'défi ouest : le fil d\'Ariane est refusé (pas vers l\'ouest)');
      await capture(p, 'defi-ouest-rate');
      await officiel('arbre-binaire');
      await p.click('.texte button[data-action="verifierOuest"]');
      ok((await reussites())['defi-ouest'] === true, 'défi ouest : l\'arbre binaire réussit');

      // Défi 2 : 5 blocs au plus
      await page('Défi 2');
      await officiel('backtracker');
      await p.click('.texte button[data-action="verifierCinq"]');
      ok(/blocs-instructions/.test(await bulle()) && !(await reussites())['defi-cinq'], 'défi 5 blocs : un programme trop long est refusé');
      await charger('[X.aller(X.caseHasard()), X.repeter(3, [X.avancer(X.voisine("est", X.courante()))])]');
      await p.click('.texte button[data-action="verifierCinq"]');
      ok(/Pas encore/.test(await bulle()) && !(await reussites())['defi-cinq'], 'défi 5 blocs : un labyrinthe pas parfait est refusé');
      await charger('[X.marquer(X.courante()), X.tantQue(X.non(X.toutesVisitees()), [X.aller(X.hasard(X.cases("visitees"))), X.avancer(X.hasard(X.voisins("non-visites", X.courante())))])]');
      await p.click('.texte button[data-action="verifierCinq"]');
      ok((await reussites())['defi-cinq'] === true, 'défi 5 blocs : 4 instructions, labyrinthe parfait → réussi');

      // Défi 3 : réparer les boucles
      await page('Défi 3');
      await p.click('.texte button[data-action="chargerBoucles"]');
      await p.evaluate(() => window.livre.app.atelier.pause());
      await p.click('.texte button[data-action="verifierBoucles"]');
      ok(/boucle/.test(await bulle()) && !(await reussites())['defi-boucles'], 'défi boucles : le programme cassé est refusé');
      await capture(p, 'defi-boucles-rate');
      await officiel('aldous-broder');
      await p.click('.texte button[data-action="verifierBoucles"]');
      ok((await reussites())['defi-boucles'] === true, 'défi boucles : la promenade réparée réussit');

      // Programme qui tourne en rond : arrêt gentil
      await page('Lecture, vitesse');
      await p.click('.texte button[data-action="rond"]');
      await p.waitForSelector('.atelier-blocs[data-verdict="arret"]', { timeout: 20000 });
      ok(/tourne en rond/.test(await bulle()), 'un programme sans fin est arrêté gentiment');
      await capture(p, 'rond');
      await ctx.close();
    }

    // 4. « Voir en blocs » dans les livres méthode existants
    {
      console.log('Voir en blocs');
      for (const id of ['arbre-binaire', 'sidewinder', 'aldous-broder', 'backtracker', 'chasse-et-tue']) {
        const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
        const p = await ctx.newPage();
        p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
        await p.goto(`${base}/livre.html?l=labyrinthes/${id}`, { waitUntil: 'networkidle' });
        const lien = await p.getAttribute('.vue:not(.cache) a.voir-blocs', 'href').catch(() => null);
        ok(lien && lien.includes(`programme=${id}`), `${id} : bouton « Voir en blocs » (${lien})`);
        if (id === 'backtracker') {
          await p.click('.vue:not(.cache) a.voir-blocs');
          await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.atelier);
          ok(p.url().includes('atelier-blocs'), 'le bouton ouvre l\'atelier à blocs');
        }
        await ctx.close();
      }
      const ctx = await b.newContext();
      const p = await ctx.newPage();
      await p.goto(`${base}/livre.html?l=labyrinthes/secret`, { waitUntil: 'networkidle' });
      ok(!(await p.$('a.voir-blocs')), 'secret (pas de programme) : pas de bouton');
      await ctx.close();
    }
  } finally { await b.close(); }
  ok(!erreurs.length, `aucune erreur console${erreurs.length ? ` : ${erreurs.join(' | ')}` : ''}`);
  console.log(echecs ? `${echecs} échec(s)` : 'tout est bon');
  process.exit(echecs ? 1 : 0);
})();
