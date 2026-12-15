// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « 🧠 Comment pense un ordinateur » (rayon Les robots) :
// chaque « Montre-moi », les boutons de l'appli, aux trois tailles (+ une tablette tactile), relève les erreurs de la
// console, le débordement, « undefined »/« NaN » ; puis joue les VRAIS GESTES (souris ou doigt) : poser des portes depuis
// la réserve, tirer des fils de broche à broche, basculer les interrupteurs, faire battre l'horloge, Vérifier.
// usage : node tests/robots-logique.cjs http://127.0.0.1:8862 [largeur hauteur | -] [dossier-captures]
//         LIVRES=porte-transistor,portes-logiques pour n'en tester que certains
const { chromium } = require('playwright');
const TOUS = ['porte-transistor', 'portes-logiques', 'non-et', 'aiguillages', 'horloge', 'memoire', 'registres', 'labo-logique'];
const LIVRES = (process.env.LIVRES || TOUS.join(',')).split(',');
const A_EVITER = ['Tout enlever', 'Recommencer', 'Tout débloquer', 'Tout oublier'];

// ---------- les gestes ----------
/** Coordonnées écran du centre d'une broche « id|broche|e/s » */
async function broche(p, cle) {
  const r = await p.locator(`[data-broche="${cle}"] .rond-broche`).first().boundingBox();
  if (!r) throw new Error(`broche ${cle} introuvable`);
  return [r.x + r.width / 2, r.y + r.height / 2];
}
/** Tire un fil en glissant (souris) ou en touchant les deux bouts (doigt) */
async function fil(p, de, vers, doigt) {
  const [x1, y1] = await broche(p, de), [x2, y2] = await broche(p, vers);
  if (doigt) { await p.touchscreen.tap(x1, y1); await p.waitForTimeout(350); await p.touchscreen.tap(x2, y2); await p.waitForTimeout(350); }
  else { await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 }); await p.mouse.move(x2, y2, { steps: 4 }); await p.mouse.up(); }
  await p.waitForTimeout(60);
}
/** Pose une pièce depuis la réserve, puis la glisse à (fx, fy) en fraction du plan ; renvoie son id */
async function poser(p, cle, fx, fy, doigt) {
  const avant = await p.evaluate(() => window.livre.app.plan ? 0 : 1);
  void avant;
  const b = p.locator(`.appli [data-reserve="${cle}"]`).first();
  if (doigt) await b.tap(); else await b.click();
  await p.waitForTimeout(80);
  const id = await p.evaluate(() => { const pl = window.livre.app.niveau ? window.livre.app.niveau.plan : window.livre.app.plan; const s = pl.schema; return s.pieces[s.pieces.length - 1].id; });
  const r = await p.locator('.appli .plan-logique').first().boundingBox();
  const c = await p.locator(`.appli [data-piece="${id}"] .zone-piece`).first().boundingBox();
  const [x1, y1] = [c.x + c.width / 2, c.y + c.height / 2], [x2, y2] = [r.x + r.width * fx, r.y + r.height * fy];
  if (doigt) {
    // glisser au doigt : on passe par les événements tactiles du navigateur (CDP)
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
    for (let k = 1; k <= 6; k++) { await p.waitForTimeout(16); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * k / 6, y: y1 + (y2 - y1) * k / 6 }] }); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
    await p.waitForTimeout(500); // Chrome ignore un toucher qui suit de trop près (double toucher)
  } else { await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move(x2, y2, { steps: 6 }); await p.mouse.up(); }
  await p.waitForTimeout(60);
  return id;
}
/** Construit un montage de référence par de vrais gestes : pieces = [[id local, clé de réserve, fx, fy]], fils = ['a.S>b.A'] */
async function construire(p, pieces, fils, doigt) {
  const ids = {};
  for (const [nom, cle, fx, fy] of pieces) ids[nom] = await poser(p, cle, fx, fy, doigt);
  await p.evaluate(() => { const pl = window.livre.app.niveau ? window.livre.app.niveau.plan : window.livre.app.plan; pl.toutVoir(); });
  await p.waitForTimeout(80);
  const reel = (x) => (ids[x] || x);
  for (const f of fils) {
    const [a, b] = f.split('>');
    const [ida, bra = 'S'] = a.split('.'), [idb, brb = 'A'] = b.split('.');
    await fil(p, `${reel(ida)}|${bra}|s`, `${reel(idb)}|${brb}|e`, doigt);
  }
}
const reussi = (p, id) => p.evaluate((x) => x in window.livre.reussites(), id);
const verifier = async (p, doigt) => { const b = p.locator('.appli [data-verifier]').first(); if (doigt) await b.tap(); else await b.click(); await p.waitForTimeout(150); };

async function gestes(p, id, doigt) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  const clic = async (sel) => { const x = p.locator(sel).first(); if (doigt) await x.tap(); else await x.click(); await p.waitForTimeout(doigt ? 350 : 100); };
  if (id === 'porte-transistor') {
    await aller(2);
    await clic('.appli [data-entree="A"]');
    if (!(await reussi(p, 't-non'))) e.push('porte NON : basculer A dans les deux sens ne remplit pas la table');
    await aller(5);
    for (const x of ['A', 'B', 'A']) await clic(`.appli [data-entree="${x}"]`);
    if (!(await reussi(p, 't-et'))) e.push('NON-ET : 4 combinaisons essayées sans débloquer');
    await aller(6);
    for (const x of ['A', 'B', 'A']) await clic(`.appli [data-entree="${x}"]`);
    if (!(await reussi(p, 't-ou'))) e.push('NON-OU : 4 combinaisons essayées sans débloquer');
    const lib = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.logique.v1') || '{}'));
    if (!lib.reussis || !lib.reussis['t-et']) e.push('bibliothèque : la réussite n\'est pas gardée');
  }
  if (id === 'portes-logiques') {
    await aller(0);
    await fil(p, 'a|S|s', 's|A|e', doigt);
    await clic('.appli [data-piece="a"]');
    if (!(await p.evaluate(() => window.livre.app.plan.sim.lampe('s') === 1))) e.push('page 1 : fil tiré + A basculé, la lampe ne s\'allume pas');
    await aller(4);
    // la boîte mystère : on essaie les 4 combinaisons, puis on remplit la table en touchant les cases
    for (let tour = 0; tour < 5; tour++) {
      const lignes = await p.evaluate(() => { const pl = window.livre.app.plan; const r = []; for (const [a, c] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { pl.basculer('a', a); pl.basculer('b', c); r.push(pl.sim.lampe('s')); } return r; });
      for (let k = 0; k < 4; k++) { await clic(`.appli [data-ligne="${k}"]`); if (lignes[k] === 0) await clic(`.appli [data-ligne="${k}"]`); }
      await clic('.appli [data-verifier-table]');
      if (!(await p.$('.appli [data-nom-porte]'))) { e.push(`devine : table juste refusée (${lignes})`); break; }
      for (const t of ['et', 'ou', 'nonet', 'nonou', 'oux']) {
        await clic(`.appli [data-nom-porte="${t}"]`);
        if (await p.$('.appli [data-suivante]')) break;
      }
      await clic('.appli [data-suivante]');
    }
    if (!(await reussi(p, 'devine'))) e.push('devine : 5 boîtes devinées sans médaille');
    await aller(5);
    await construire(p, [['n', 'non', 0.4, 0.75], ['g', 'et', 0.65, 0.35]], ['e-O>n.A', 'e-M>g.A', 'n>g.B', 'g>s-R'], doigt);
    await verifier(p, doigt);
    if (!(await reussi(p, 'robot-prudent'))) e.push('robot prudent : M ET NON O construit au geste, refusé');
  }
  if (id === 'non-et') {
    const niveaux = [
      [1, 'nand-non', [['n', 'nonet', 0.5, 0.5]], ['e-A>n.A', 'e-A>n.B', 'n>s-S']],
      [2, 'nand-et', [['a', 'nonet', 0.4, 0.5], ['b', 'nonet', 0.62, 0.5]], ['e-A>a.A', 'e-B>a.B', 'a>b.A', 'a>b.B', 'b>s-S']],
      [3, 'nand-ou', [['na', 'nonet', 0.4, 0.3], ['nb', 'nonet', 0.4, 0.75], ['o', 'nonet', 0.65, 0.5]], ['e-A>na.A', 'e-A>na.B', 'e-B>nb.A', 'e-B>nb.B', 'na>o.A', 'nb>o.B', 'o>s-S']],
      [4, 'oux', [['o', 'ou', 0.4, 0.3], ['n', 'nonet', 0.4, 0.75], ['x', 'et', 0.65, 0.5]], ['e-A>o.A', 'e-B>o.B', 'e-A>n.A', 'e-B>n.B', 'o>x.A', 'n>x.B', 'x>s-S']],
    ];
    for (const [page, nv, pieces, fils] of niveaux) {
      await aller(page);
      await construire(p, pieces, fils, doigt);
      await verifier(p, doigt);
      if (!(await reussi(p, nv))) e.push(`${nv} : montage construit au geste refusé (${await p.textContent('.resultat-logique')})`);
    }
    const lib = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.logique.v1') || '{}'));
    if (!lib.boites || !lib.boites['OU-X']) e.push('OU-X : la boîte n\'est pas rangée dans la bibliothèque');
    // un mauvais montage est refusé, avec une phrase qui ne donne pas la solution
    await aller(1);
    await clic('.appli button:has-text("Recommencer")');
    await construire(p, [['n', 'nonet', 0.5, 0.5]], ['e-A>n.A', 'n>s-S'], doigt);
    await verifier(p, doigt);
    if (!/devrait valoir/.test(await p.textContent('.resultat-logique'))) e.push('nand-non : un montage faux n\'est pas expliqué');
  }
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w && w !== "-" ? [[+w, +h, !!process.env.DOIGT]] : [[1280, 800, false], [1024, 768, true], [800, 1200, false]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x, doigt) => { try { if (await x.isVisible() && await x.isEnabled()) { if (doigt) await x.tap({ timeout: 800 }); else await x.click({ timeout: 800 }); } } catch (err) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H, doigt] of tailles) {
      const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: doigt, isMobile: false });
      for (const id of LIVRES) {
        const p = await ctx.newPage();
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=robots/${id}#p1`, { waitUntil: 'networkidle' });
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(200);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          const mauvais = () => p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent));
          if (await mauvais()) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x, doigt); await p.waitForTimeout(150); }
          for (const x of (await p.$$('.appli button')).slice(0, 16)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x, doigt); await p.waitForTimeout(50);
          }
          // une fenêtre « dedans » restée ouverte : on la ferme
          for (const f of await p.$$('.voile-logique button.principal')) await toucher(f, doigt);
          await p.waitForTimeout(250);
          if (await mauvais()) errs.push(`page ${i + 1} (après les clics) : « null », « undefined » ou « NaN » affiché`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (W !== 800) {
          await p.evaluate(() => localStorage.clear());
          await p.reload({ waitUntil: 'networkidle' });
          try { errs.push(...await gestes(p, id, doigt)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
        }
        console.log(`${W}×${H}${doigt ? ' (doigt)' : ''} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
