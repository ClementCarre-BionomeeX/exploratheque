// SPDX-License-Identifier: LGPL-3.0-or-later
// La réserve de blocs de TOUS les ateliers à blocs (labyrinthes : fabriquer et souris, dés, machines mystères, robot),
// à 1024 × 768, 1280 × 800 et 800 × 1200 (portrait) : elle est à gauche, son texte est lisible (au moins 12,5 px
// à l'écran), aucun de ses blocs n'est coupé, et le programme garde de la place à côté. Captures si dossier.
// usage : node tests/reserve-blocs.cjs http://127.0.0.1:8790 [dossier captures]
const { chromium } = require('playwright');
const fs = require('fs');

const ATELIERS = [
  ['labyrinthes (fabriquer)', 'livre.html?l=labyrinthes/atelier-blocs&programme=backtracker', null],
  ['labyrinthes (souris)', 'livre.html?l=labyrinthes/atelier-blocs&mode=sortir&souris=a-etoile', null],
  ['dés', 'livre.html?l=probabilites/atelier-blocs#p1', null],
  ['machines', 'livre.html?l=science/atelier-machines#p6', () => window.livre.app.choisirMode('fabrique')],
  ['robot', 'livre.html?l=robots/atelier-robot', null],
];
const TAILLES = [[1024, 768], [1280, 800], [800, 1200]];
const TEXTE_MIN = 12.5;      // px à l'écran (comme PLANCHER_PX de commun/reserve-blocs.js)
const PROGRAMME_MIN = 250;   // px de large pour le programme, à côté de la réserve
const PART_MAX = 0.6;        // la réserve ne prend jamais plus de 60 % de l'espace des blocs

(async () => {
  const [base, dossier] = process.argv.slice(2);
  if (dossier) fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let fautes = 0;
  const ok = (v, m) => { console.log(`  ${v ? '✔' : '✘'} ${m}`); if (!v) fautes++; };
  try {
    for (const [w, h] of TAILLES) {
      console.log(`${w} × ${h}`);
      for (const [nom, url, avant] of ATELIERS) {
        const ctx = await b.newContext({ viewport: { width: w, height: h } });
        const p = await ctx.newPage();
        const errs = [];
        p.on('pageerror', (e) => errs.push(e.message));
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
        await p.goto(`${base}/${url}`, { waitUntil: 'networkidle' });
        await p.evaluate(() => { try { localStorage.clear(); } catch { /* rien */ } });
        await p.goto(`${base}/${url}`, { waitUntil: 'networkidle' });
        await p.waitForTimeout(600);
        if (avant) { await p.evaluate(avant); await p.waitForTimeout(800); }
        const m = await p.evaluate(() => {
          const ws = window.Blockly.Workspace.getAll().find((x) => !x.isFlyout && x.getFlyout && x.getFlyout() && x.getParentSvg().getBoundingClientRect().width);
          if (!ws) return null;
          ws.getParentSvg().scrollIntoView({ block: 'center' });
          const f = ws.getFlyout(); const fr = f.svgGroup_.getBoundingClientRect();
          const r = ws.getParentSvg().getBoundingClientRect();
          const tailles = [...f.svgGroup_.querySelectorAll('.blocklyBlockCanvas .blocklyText')].map((t) => parseFloat(getComputedStyle(t).fontSize)).filter((x) => x > 0);
          const blocs = f.getWorkspace().getTopBlocks(false).map((x) => x.getSvgRoot().getBoundingClientRect());
          return {
            horizontal: ws.horizontalLayout, echelle: f.getFlyoutScale(),
            texte: Math.min(...tailles) * f.getFlyoutScale(), reserve: fr.width, total: r.width,
            coupes: blocs.filter((x) => x.right > fr.right + 1).length,
            defile: document.documentElement.scrollWidth > innerWidth + 1,
          };
        });
        if (!m) { ok(false, `${nom} : pas d'espace de blocs`); await ctx.close(); continue; }
        const programme = m.total - m.reserve;
        ok(!m.horizontal, `${nom} : la réserve est à gauche`);
        ok(m.texte >= TEXTE_MIN, `${nom} : texte de la réserve lisible (${m.texte.toFixed(1)} px, zoom ${m.echelle.toFixed(2)})`);
        ok(!m.coupes, `${nom} : aucun bloc de la réserve n'est coupé (${m.coupes})`);
        ok(programme >= PROGRAMME_MIN && m.reserve <= m.total * PART_MAX, `${nom} : le programme garde de la place (réserve ${Math.round(m.reserve)} px, programme ${Math.round(programme)} px)`);
        ok(!m.defile, `${nom} : pas de défilement de la page en largeur`);
        ok(!errs.length, `${nom} : aucune erreur${errs.length ? ` (${errs.join(' | ')})` : ''}`);
        if (dossier) await p.screenshot({ path: `${dossier}/reserve-${nom.replace(/\W+/g, '-')}-${w}x${h}.png` });
        await ctx.close();
      }
    }
  } finally { await b.close(); }
  console.log(fautes ? `${fautes} échec(s)` : 'tout est bon');
  process.exit(fautes ? 1 : 0);
})();
