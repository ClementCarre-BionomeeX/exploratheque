// SPDX-License-Identifier: LGPL-3.0-or-later
// Mesure de vitesse de l'atelier BD sur une « BD bien remplie » (rayons/creer/ENQUETE-BD.md, § 2.2 et « Après lot 1 ») :
// 3 pages, chacune avec 6 décors, 3 héros, 2 bulles, N traits de feutre de 120 points et G coups de gomme.
// Gestes au doigt (CDP Input.dispatchTouchEvent) à 1024 × 768, processeur ralenti (CDP Emulation.setCPUThrottlingRate).
// usage : nice -n 19 ionice -c3 node tests/creer-bd-perf.cjs http://127.0.0.1:PORT [ralenti=6] [dossier-capture] [N=180] [G=20]
//   PROFIL=1 : profil CPU par fonction au lieu des mesures.
// Objectifs vérifiés (code de sortie 1 sinon) : moins de 50 ms par lettre tapée (jusqu'à l'image suivante),
// au moins 30 images/s quand on glisse une case ou un héros, aucune reconstruction de la feuille pendant la frappe.
const { chromium } = require('playwright');
const [base, tauxS, dossier, NS, GS] = process.argv.slice(2);
const TAUX = Number(tauxS) || 6, N = Number(NS) || 180, G = (GS === undefined ? 20 : Number(GS));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  const res = { taux: TAUX, traits: N, gommes: G, gestes: {} };
  try {
    const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
    await ctx.addInitScript(() => { window.__m = { rebuilds: 0, idbPut: 0 }; const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { window.__m.idbPut++; return put.call(this, v, k); }; });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await p.goto(`${base}/livre.html?l=creer/atelier-bd#p1`, { waitUntil: 'load' });
    await p.waitForFunction(() => window.livre && window.livre.app && document.querySelector('.bd-feuille svg'));
    await p.evaluate(() => window.livre.app.nouvelleBD({ modele: 6, titre: 'Lourde' }));
    await p.evaluate(() => { window.livre.app.fabriquer(); }); await p.waitForSelector('.fab-garder'); await p.click('.fab-garder');
    await p.evaluate(([N, G]) => {
      const a = window.livre.app, pg = a.doc.pages[0], D = ['foret', 'mer', 'chateau', 'ville', 'espace', 'nuit'];
      let id = 0; const nid = () => `z${id++}`;
      pg.cases.forEach((c, i) => pg.elements.push({ id: nid(), type: 'fond', decor: D[i], case: c.id, calque: 'fond' }));
      const perso = a.doc.personnages[0].id;
      for (let i = 0; i < 3; i++) { const c = pg.cases[i]; pg.elements.push({ id: nid(), type: 'personnage', persoId: perso, expression: 'joyeux', x: c.x + 10, y: c.y + 10, w: 30, h: 50, case: c.id, calque: 'dessin' }); }
      for (let i = 0; i < 2; i++) { const c = pg.cases[i]; pg.elements.push({ id: nid(), type: 'bulle', forme: 'parole', texte: 'Bonjour les amis !', x: c.x + 40, y: c.y + 5, w: 50, h: 25, queue: { x: c.x + 50, y: c.y + 40 }, police: 7, calque: 'bulles' }); }
      const trait = (outil, c, k) => { const pts = []; for (let j = 0; j < 120; j++) pts.push([+(c.x + 5 + (c.w - 10) * j / 119).toFixed(1), +(c.y + 5 + ((k * 7) % (c.h - 10)) + Math.sin(j / 4) * 4).toFixed(1)]); const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]); const x = Math.min(...xs), y = Math.min(...ys); return { id: nid(), type: 'trait', outil, couleur: outil === 'gomme' ? '#ffffff' : ['#e8536a', '#5aa1d8', '#ffd84a', '#5bbf5f'][k % 4], epaisseur: outil === 'gomme' ? 7.5 : 2.5, points: pts, x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, calque: 'dessin' }; };
      let g = 0; const pas = Math.max(1, Math.floor(N / Math.max(1, G)));
      for (let k = 0; k < N; k++) { pg.elements.push(trait('feutre', pg.cases[k % 6], k)); if (G && k % pas === pas - 1 && g < G) { pg.elements.push(trait('gomme', pg.cases[k % 6], k + 3)); g++; } }
      const cp = JSON.parse(JSON.stringify(pg)); cp.id = 'pg2'; const cp2 = JSON.parse(JSON.stringify(pg)); cp2.id = 'pg3';
      a.doc.pages.push(cp, cp2);
      a.allerPage(0); a.sauver();
    }, [N, G]);
    await sleep(1500);
    await p.evaluate(() => { const o = new MutationObserver(() => window.__m.rebuilds++); o.observe(document.querySelector('.bd-feuille'), { childList: true }); });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: TAUX });
    res.taille = await p.evaluate(() => { const a = window.livre.app, svg = document.querySelector('.bd-feuille svg'); return { docKo: Math.round(JSON.stringify(a.doc).length / 1024), svgKo: Math.round(svg.outerHTML.length / 1024), noeudsSvg: svg.querySelectorAll('*').length, masques: svg.querySelectorAll('mask').length, noeudsVignettes: document.querySelectorAll('.bd-liste-pages *').length }; });
    if (dossier) await p.screenshot({ path: `${dossier}/lourde-x${TAUX}.png` });
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    const caseEcran = (i, fx = 0.5, fy = 0.5) => p.evaluate(([i, fx, fy]) => { const a = window.livre.app; const c = a.doc.pages[a.page].cases[i]; const svg = document.querySelector('.bd-feuille svg'); const pt = new DOMPoint(c.x + c.w * fx, c.y + c.h * fy).matrixTransform(svg.getScreenCTM()); return { x: pt.x, y: pt.y }; }, [i, fx, fy]);
    const glisser = async (a, z, n = 30) => { const lat = []; await touch('touchStart', [a]); for (let i = 1; i <= n; i++) { const t = Date.now(); await touch('touchMove', [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n + Math.sin(i / 3) * 6 }]); lat.push(Date.now() - t); await sleep(16); } const t = Date.now(); await touch('touchEnd', []); return { lat, relache: Date.now() - t }; };
    const stat = (l) => { const s = [...l].sort((a, b) => a - b); return { moy: Math.round(l.reduce((a, b) => a + b, 0) / l.length), p95: s[Math.floor(0.95 * (s.length - 1))], max: s[s.length - 1] }; };
    const profils = {};
    async function trace(nom, faire) {
      if (process.env.PROFIL) {
        await sleep(800); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
        await faire(); await sleep(900);
        const { profile } = await cdp.send('Profiler.stop');
        const self = {}; const dt = profile.timeDeltas; const parId = {}; for (const n of profile.nodes) parId[n.id] = n;
        profile.samples.forEach((id, i) => { const n = parId[id]; const f = n.callFrame; const k = `${f.functionName || '(anonyme)'} ${f.url.split('/').slice(-2).join('/')}:${f.lineNumber + 1}`; self[k] = (self[k] || 0) + (dt[i] || 0); });
        res.gestes[nom] = Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${Math.round(v / 1000)}ms ${k}`);
        return;
      }
      await sleep(800); await p.evaluate(() => { window.__m.rebuilds = 0; window.__m.idbPut = 0; });
      const evs = [];
      cdp.on('Tracing.dataCollected', (d) => evs.push(...d.value));
      await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' });
      await p.evaluate(() => { window.__f = 0; window.__fOn = true; const tick = () => { if (!window.__fOn) return; window.__f++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
      const t = Date.now(); const det = await faire(); const dur = Date.now() - t;
      const frames = await p.evaluate(() => { window.__fOn = false; return window.__f; });
      await sleep(900);
      const fini = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
      await cdp.send('Tracing.end'); await fini;
      cdp.removeAllListeners('Tracing.dataCollected');
      const noms = {}; for (const e of evs) if (e.ph === 'M' && e.name === 'thread_name') noms[`${e.pid}:${e.tid}`] = e.args.name;
      const somme = (f) => Math.round(evs.filter(f).reduce((a, e) => a + (e.dur || 0), 0) / 1000);
      const main = (e) => noms[`${e.pid}:${e.tid}`] === 'CrRendererMain';
      const m = await p.evaluate(() => window.__m);
      res.gestes[nom] = { duree_ms: dur, imagesParS: Math.round(frames * 1000 / dur), ...(det.lat ? { mouvement: stat(det.lat), relache_ms: det.relache } : det),
        principalMs: somme((e) => main(e) && e.name === 'RunTask' && e.ph === 'X'), jsMs: somme((e) => main(e) && (e.name === 'FunctionCall' || e.name === 'EventDispatch') && e.ph === 'X'),
        styleLayoutMs: somme((e) => main(e) && (e.name === 'UpdateLayoutTree' || e.name === 'Layout')), paintMs: somme((e) => e.name === 'Paint'), rasterMs: somme((e) => e.name === 'RasterTask'),
        tachesLongues: evs.filter((e) => main(e) && e.name === 'RunTask' && e.dur > 50000).length, reconstructions: m.rebuilds, idbPut: m.idbPut };
    }
    const outil = (id) => p.click(`.bd-outil[data-outil="${id}"]`);
    await outil('bulle'); await outil('main');
    // toucher une bulle puis taper
    const bulle = await p.evaluate(() => { const r = document.querySelector('.bd-feuille [data-type="bulle"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await trace('toucher_bulle', async () => { const t = Date.now(); await touch('touchStart', [bulle]); await touch('touchEnd', []); return { tap_ms: Date.now() - t }; });
    await trace('frappe_10_touches', async () => { await p.focus('.bd-texte'); const lat = []; const aff = []; for (const c of 'Au secours') { const t = Date.now(); await p.keyboard.type(c); lat.push(Date.now() - t); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r()))); aff.push(Date.now() - t); await sleep(150); } return { touche: stat(lat), toucheAffichee: stat(aff) }; });
    await outil('crayon');
    await trace('trait_crayon', async () => glisser(await caseEcran(3, 0.1, 0.3), await caseEcran(3, 0.9, 0.7), 60));
    await outil('main');
    const pe = await p.evaluate(() => { const r = document.querySelector('.bd-feuille [data-type="personnage"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await trace('glisser_personnage', async () => glisser(pe, { x: pe.x + 30, y: pe.y - 15 }, 30));
    const bord = await caseEcran(2, 0.5, 0.0);
    await trace('glisser_case', async () => glisser(bord, { x: bord.x + 25, y: bord.y + 20 }, 30));
    await trace('annuler', async () => { const t = Date.now(); await p.click('.bd-annuler'); return { clic_ms: Date.now() - t }; });
    await outil('decor');
    await trace('decor_dans_case', async () => { const q = await caseEcran(4); const t = Date.now(); await touch('touchStart', [q]); await touch('touchEnd', []); return { tap_ms: Date.now() - t }; });
    res.memoire = await p.evaluate(() => { const E = window.livre.app.etat; return { histoire: E.histoire.length, histoireKo: Math.round(E.histoire.reduce((s, x) => s + (typeof x === 'string' ? x.length : JSON.stringify(x.doc, (k, v) => (k === 'points' ? undefined : v)).length), 0) / 1024) }; });
    const mm = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    res.memoire.JSHeapMo = +(mm.JSHeapUsedSize / 1048576).toFixed(1); res.memoire.Nodes = mm.Nodes;
    await ctx.close();
  } finally { await b.close(); }
  console.log(JSON.stringify(res, null, 1));
  if (process.env.PROFIL) return;
  const G = res.gestes, echecs = [];
  if (!(G.frappe_10_touches.toucheAffichee.moy < 50)) echecs.push(`frappe : ${G.frappe_10_touches.toucheAffichee.moy} ms par lettre (objectif < 50)`);
  if (G.frappe_10_touches.reconstructions !== 0) echecs.push(`frappe : ${G.frappe_10_touches.reconstructions} reconstruction(s) de la feuille`);
  for (const g of ['glisser_case', 'glisser_personnage']) if (!(G[g].imagesParS >= 30)) echecs.push(`${g} : ${G[g].imagesParS} images/s (objectif ≥ 30)`);
  if (G.glisser_case.reconstructions > 1) echecs.push(`glisser_case : ${G.glisser_case.reconstructions} reconstructions (une seule, au lâcher)`);
  console.log(echecs.length ? `ÉCHEC : ${echecs.join(' | ')}` : 'objectifs tenus');
  process.exit(echecs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
