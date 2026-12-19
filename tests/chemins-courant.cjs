// SPDX-License-Identifier: LGPL-3.0-or-later
// Les chemins du courant, dans le navigateur : pour CHAQUE dessin animé de circuit du rayon Les robots, dans toutes les
// positions de ses interrupteurs (et après chaque bouton de l'appli), ce qui est allumé forme des boucles fermées qui
// passent par une pile, et rien d'allumé ne s'arrête en plein chemin (le juge : tests/chemins-graphe.mjs).
//
// Ce qu'on lit dans un dessin (<svg>) :
//   - les fils allumés : <line>, <path>, <polyline> de classe « passe » (traits jaunes) ou « courant » (pointillés qui
//     avancent), visibles, hors des pièces ;
//   - les pièces : un élément [data-composant] avec data-aretes="x1,y1 x2,y2;…" = les morceaux qu'un courant traverse
//     en ce moment (dans le repère de l'élément) ; [data-source] = une pile ;
//   - le bac à sable des circuits : [data-chemins] (JSON des pièces parcourues, en pixels du dessin).
// Un dessin sans rien d'allumé est juste (rien ne passe).
// usage : node tests/chemins-courant.cjs http://127.0.0.1:8831 [dossier-captures]
//         LIVRES=porte-transistor,vitesse-sens pour n'en tester que certains
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const TOUS = ['porte-transistor', 'electroaimant', 'fabriquer-electroaimant', 'fabriquer-led', 'vitesse-sens', 'actionneurs', 'securite', 'moteur', 'moteur-simple', 'aller-plus-loin',
  'electricite', 'circuit', 'tension-courant', 'composants', 'lire-schema', 'labo-circuits', 'semi-conducteurs', 'dopage', 'jonction-pn', 'transistor', 'atelier-puce', 'fabriquer-puce'];
const LIVRES = (process.env.LIVRES || TOUS.join(',')).split(',');
const A_EVITER = /Tout enlever|Recommencer|Tout oublier|Tout débloquer|Plein écran|Effacer/;

/** Dans la page : les arêtes allumées de chaque dessin de l'appli */
function lireDessins() {
  const out = [];
  const visible = (e) => (e.checkVisibility ? e.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }) : true);
  const svgs = [...document.querySelectorAll('.appli svg, .fenetre-logique svg')].filter((s) => !s.parentElement.closest('svg'));
  svgs.forEach((svg, n) => {
    const aretes = [];
    const versRacine = (e) => { const m = svg.getScreenCTM().inverse().multiply(e.getScreenCTM()); return ([x, y]) => { const p = new DOMPoint(x, y).matrixTransform(m); return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10]; }; };
    for (const e of svg.querySelectorAll('line.passe, line.courant, path.passe, path.courant, polyline.passe, polyline.courant')) {
      if (e.closest('[data-composant]') || !visible(e)) continue;
      const f = versRacine(e);
      const nom = `${e.tagName} .${[...e.classList].join('.')}`;
      if (e.tagName === 'line') aretes.push({ a: f([+e.getAttribute('x1'), +e.getAttribute('y1')]), b: f([+e.getAttribute('x2'), +e.getAttribute('y2')]), nom });
      else if (e.tagName === 'polyline') {
        const p = e.getAttribute('points').trim().split(/[\s,]+/).map(Number);
        for (let k = 0; k + 3 < p.length; k += 2) aretes.push({ a: f([p[k], p[k + 1]]), b: f([p[k + 2], p[k + 3]]), nom });
      } else aretes.push({ chemin: e.getAttribute('d'), f: null, nom, m: (() => { const m = svg.getScreenCTM().inverse().multiply(e.getScreenCTM()); return [m.a, m.b, m.c, m.d, m.e, m.f]; })() });
    }
    for (const e of svg.querySelectorAll('[data-composant]')) {
      if (!visible(e)) continue;
      const t = e.getAttribute('data-aretes') || '';
      const f = versRacine(e);
      for (const morceau of t.split(';').filter((x) => x.trim())) {
        const [a, b] = morceau.trim().split(/\s+/).map((c) => c.split(',').map(Number));
        aretes.push({ a: f(a), b: f(b), source: e.hasAttribute('data-source'), nom: e.getAttribute('data-composant') + (e.hasAttribute('data-source') ? ' (source)' : '') });
      }
    }
    for (const e of svg.querySelectorAll('[data-chemins]')) {
      const f = versRacine(e);
      for (const c of JSON.parse(e.getAttribute('data-chemins') || '[]')) aretes.push({ a: f(c.a), b: f(c.b), source: c.source, nom: `bac : ${c.nom}` });
    }
    if (aretes.length) out.push({ n, classe: svg.getAttribute('class') || '', aretes });
  });
  return out;
}

(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:8831';
  const dossier = process.argv[3] || null;
  if (dossier) fs.mkdirSync(dossier, { recursive: true });
  const { juger, aretesDeChemin } = await import(path.join(__dirname, 'chemins-graphe.mjs'));
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const erreursConsole = [];
  p.on('pageerror', (e) => erreursConsole.push(e.message));
  let etats = 0, dessins = 0, fautes = 0;
  const vus = new Map(); // livre → nombre d'états où un dessin avait du courant
  async function verifier(ou) {
    await p.waitForTimeout(60);
    const lus = await p.evaluate(lireDessins);
    etats++;
    for (const d of lus) {
      const aretes = [];
      for (const e of d.aretes) {
        if (!e.chemin) { aretes.push(e); continue; }
        const [a, bb, c, dd, ee, ff] = e.m;
        const f = ([x, y]) => [Math.round((a * x + c * y + ee) * 10) / 10, Math.round((bb * x + dd * y + ff) * 10) / 10];
        for (const [u, v] of aretesDeChemin(e.chemin)) aretes.push({ a: f(u), b: f(v), nom: e.nom });
      }
      dessins++;
      const err = juger(aretes);
      if (err.length) {
        fautes++;
        console.log(`✗ ${ou}, dessin ${d.n} (${d.classe}) :\n   ${err.join('\n   ')}`);
        if (dossier) await p.screenshot({ path: path.join(dossier, `faute-${fautes}.png`) });
      }
    }
    return lus.length;
  }
  /** Essaie toutes les positions d'une liste d'interrupteurs (code de Gray : un seul change à chaque fois) */
  async function toutesPositions(ou, n, basculer) {
    for (let k = 1; k < 2 ** n; k++) {
      const i = Math.log2((k ^ (k >> 1)) ^ ((k - 1) ^ ((k - 1) >> 1)));
      await basculer(i);
      await verifier(`${ou} (position ${k ^ (k >> 1)})`);
    }
  }
  for (const id of LIVRES) {
    await p.goto(`${base}/livre.html?l=robots/${id}`);
    await p.waitForFunction(() => window.livre && window.livre.pages);
    await p.evaluate(() => localStorage.clear());
    const nb = await p.evaluate(() => window.livre.pages.length);
    let avecCourant = 0;
    for (let k = 0; k < nb; k++) {
      await p.evaluate((i) => window.livre.allerA(i), k);
      await p.waitForTimeout(250);
      // « hypothèse d'abord » : on répond aux hypothèses de la page (première carte, ou 1), sinon l'appli reste bloquée
      for (const r of await p.$$('.texte [data-hypothese-id]')) {
        if (await r.$('.hyp-comparaison')) continue;
        const carte = await r.$('.hyp-carte');
        if (carte) await carte.click().catch(() => {});
        else { const ch = await r.$('.hyp-champ'); if (ch) { await ch.fill('1').catch(() => {}); await ch.press('Enter').catch(() => {}); } }
        const v = await r.$('.hyp-verrou');
        if (v) await v.click().catch(() => {});
        await p.waitForTimeout(300);
      }
      const ou = `${id} page ${k + 1}`;
      if (await verifier(ou)) avecCourant++;
      // les interrupteurs des transistors et du pont en H
      for (const sel of ['.appli [data-entree]', '.appli .inter-pont[data-s]']) {
        const noms = await p.$$eval(sel, (l) => [...new Set(l.map((e) => e.getAttribute('data-entree') || e.getAttribute('data-s')))]);
        if (noms.length) await toutesPositions(`${ou}, ${noms.join('/')}`, noms.length, async (i) => { await p.click(`${sel.split('[')[0]}[${sel.includes('data-s') ? 'data-s' : 'data-entree'}="${noms[i]}"]`); });
      }
      // les interrupteurs et inverseurs du bac à sable
      const inter = await p.evaluate(() => { const bac = window.livre.app && window.livre.app.bac; return bac ? bac.pieces.filter((x) => ['interrupteur', 'inverseur'].includes(x.type)).map((x) => x.id) : []; });
      if (inter.length && inter.length <= 4) await toutesPositions(`${ou}, bac`, inter.length, async (i) => { await p.evaluate((pid) => window.livre.app.bac.toucherPiece(pid), inter[i]); });
      // le labo commence vide : on y pose chaque plan tout prêt (et on essaie ses interrupteurs)
      if (id === 'labo-circuits' && await p.evaluate(() => !!(window.livre.app && window.livre.app.bac))) {
        const plans = await p.evaluate(async () => Object.keys((await import('./rayons/robots/circuits/plans.js')).PLANS));
        for (const nom of plans) {
          const ids = await p.evaluate(async (n) => { const { PLANS } = await import('./rayons/robots/circuits/plans.js'); const bac = window.livre.app.bac; bac.charger(PLANS[n]); return bac.pieces.filter((x) => ['interrupteur', 'inverseur'].includes(x.type)).map((x) => x.id); }, nom);
          if (await verifier(`${ou}, plan ${nom}`)) avecCourant++;
          if (ids.length) await toutesPositions(`${ou}, plan ${nom}`, ids.length, async (i) => { await p.evaluate((pid) => window.livre.app.bac.toucherPiece(pid), ids[i]); });
        }
      }
      // les « Montre-moi » et les boutons de l'appli, un par un
      for (const sel of ['.texte button.montre', '.appli button']) {
        const n = await p.$$eval(sel, (l) => l.length);
        for (let j = 0; j < Math.min(n, 14); j++) {
          const bt = p.locator(sel).nth(j);
          if (!(await bt.isVisible().catch(() => false))) continue;
          const t = (await bt.textContent()) || '';
          if (A_EVITER.test(t)) continue;
          await bt.click({ timeout: 2000 }).catch(() => {});
          await p.waitForTimeout(150);
          if (await p.evaluate((i) => window.livre.page !== i, k)) await p.evaluate((i) => window.livre.allerA(i), k);
          if (await verifier(`${ou}, après « ${t.trim().slice(0, 40)} »`)) avecCourant++;
        }
      }
      await p.evaluate(() => document.querySelectorAll('.fenetre-logique .tete-fenetre button').forEach((x) => x.click()));
    }
    vus.set(id, avecCourant);
  }
  await b.close();
  console.log(`livres : ${[...vus].map(([k, v]) => `${k} (${v})`).join(', ')}`);
  for (const [k, v] of vus) if (!v && ['porte-transistor', 'electroaimant', 'vitesse-sens', 'securite', 'fabriquer-led', 'circuit', 'labo-circuits'].includes(k)) { fautes++; console.log(`✗ ${k} : aucun dessin avec du courant vu (le test ne voit plus rien ?)`); }
  if (erreursConsole.length) { fautes++; console.log(`✗ erreurs JavaScript : ${[...new Set(erreursConsole)].join(' | ')}`); }
  console.log(`${etats} états regardés, ${dessins} dessins avec du courant jugés, ${fautes} faute(s)`);
  process.exit(fautes ? 1 : 0);
})();
