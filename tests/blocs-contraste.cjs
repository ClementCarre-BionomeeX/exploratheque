// SPDX-License-Identifier: LGPL-3.0-or-later
// Contraste du texte de chaque type de bloc de tous les ateliers à blocs (AA : 4,5:1, 3:1 pour le gros texte gras),
// en mode normal ET avec le mode sombre forcé de Chrome Android (force-dark).
// Bug vu par Clément le 22/12 (Android, programmer-blocs p3) : le bloc « si » tout jaune, sans texte lisible.
// Cause : Chrome Android assombrit tout seul les pages qui n'ont pas dit « only light » ; les blocs Blockly (SVG) étaient recoloriés.
//   1. normal : pour chaque type de bloc enregistré dans la page, on le dessine, et on mesure chaque texte contre son fond
//      (le champ qui l'entoure, sinon le corps du bloc) ;
//   2. force-dark : Chrome lancé avec --blink-settings=forceDarkModeEnabled=true doit donner exactement la même image
//      (la page refuse l'assombrissement : <meta name="color-scheme" content="only light"> et :root { color-scheme: only light }).
// usage : node tests/blocs-contraste.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8790';
// [livre, page où l'atelier est à l'écran (1 = la première), bouton à toucher avant (facultatif)]
const ATELIERS = [
  ['labyrinthes/atelier-blocs'], ['probabilites/atelier-blocs'], ['robots/programmer-blocs'], ['robots/atelier-robot'],
  ['robots/programmer-processeur'], ['robots/souris-programmer'], ['robots/processeur-generateur'], ['science/atelier-machines'],
];
const LANCER = ['--headless=new', '--disable-gpu'];
const SOMBRE = ['--blink-settings=forceDarkModeEnabled=true', '--enable-features=WebContentsForceDark'];

// Trouve la première page dont l'atelier à blocs est à l'écran (en touchant « Montre-moi » si l'atelier attend)
async function ouvrir(p, livre) {
  await p.goto(`${base}/livre.html?l=${livre}`);
  await p.waitForFunction(() => window.livre && window.livre.pages);
  const n = await p.evaluate(() => window.livre.pages.length);
  const vu = () => p.evaluate(() => !!window.Blockly && window.Blockly.Workspace.getAll().some((w) => !w.isFlyout && w.getFlyout && w.getFlyout() && w.getParentSvg().getClientRects().length));
  for (let i = 0; i < n; i++) {
    await p.evaluate((k) => window.livre.allerA(k), i);
    await p.waitForTimeout(400);
    if (await vu()) return i + 1;
    const montre = p.locator('.page-gauche button, .page-gauche a').filter({ hasText: /Montre-moi/ });
    for (let k = 0; k < await montre.count(); k++) {
      if (!(await montre.nth(k).isVisible())) continue;
      await montre.nth(k).click(); await p.waitForTimeout(600);
      if (await vu()) return i + 1;
    }
  }
  return 0;
}

// Dessine chaque type de bloc dans un espace neuf (même thème, même rendu) et mesure chaque texte contre son fond
const MESURER = () => {
  const B = window.Blockly;
  const ws = B.Workspace.getAll().find((w) => !w.isFlyout && w.getFlyout && w.getFlyout() && w.getParentSvg().getClientRects().length);
  const div = document.createElement('div');
  div.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:700px;z-index:99999;background:#fff';
  document.body.append(div);
  const essai = B.inject(div, { renderer: ws.options.renderer || 'zelos', theme: ws.getTheme(), sounds: false, readOnly: false });
  const rgb = (c) => { const m = String(c).match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : null; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((u, v) => v - u); return (x + 0.05) / (y + 0.05); };
  const fondDe = (t) => {
    // le fond d'un texte : la forme pleine juste avant lui dans son champ, sinon le corps du bloc qui le porte
    for (let g = t.parentNode; g && g !== essai.getParentSvg(); g = g.parentNode) {
      const formes = [...g.children].filter((c) => /^(rect|path)$/.test(c.tagName) && c !== t);
      for (const f of formes) {
        const cs = getComputedStyle(f);
        const c = rgb(cs.fill);
        if (c && cs.fill !== 'none' && !(c.length === 4 && c[3] === 0) && +cs.fillOpacity > 0.5 && +cs.opacity > 0.5) return c;
      }
    }
    return [255, 255, 255];
  };
  const types = Object.keys(B.Blocks).filter((t) => !/^(lists_|text_|math_|logic_|controls_|procedures_|variables_|colour_)/.test(t) || ws.getFlyout().getWorkspace().getTopBlocks(false).some((b) => b.type === t));
  const fautes = [], vus = [];
  for (const type of types) {
    let b;
    try { b = essai.newBlock(type); b.initSvg(); b.render(); } catch { continue; }
    vus.push(type);
    for (const t of b.getSvgRoot().querySelectorAll('text')) {
      const txt = t.textContent.replace(/ /g, ' ').trim();
      if (!txt || /^[\p{Extended_Pictographic}\s▾▼]+$/u.test(txt)) continue;
      const cs = getComputedStyle(t);
      const c = rgb(cs.fill), f = fondDe(t);
      const taille = parseFloat(cs.fontSize) || 12, gras = (parseInt(cs.fontWeight, 10) || 400) >= 700;
      const seuil = taille >= 24 || (gras && taille >= 18.66) ? 3 : 4.5;
      const r = ratio(c, f);
      if (r < seuil) fautes.push(`${type} « ${txt.slice(0, 24)} » : ${r.toFixed(2)} < ${seuil} (texte ${cs.fill}, fond rgb(${f.join(',')}))`);
    }
    b.dispose();
  }
  essai.dispose(); div.remove();
  return { vus: vus.length, fautes };
};

(async () => {
  const erreurs = [];
  // 1. normal : contraste AA de chaque type de bloc
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: LANCER });
  const pagesAtelier = {};
  for (const [livre] of ATELIERS) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    p.on('pageerror', (e) => erreurs.push(`${livre} : ${e.message}`));
    const page = await ouvrir(p, livre);
    if (!page) { erreurs.push(`${livre} : aucun atelier à blocs trouvé`); await p.close(); continue; }
    pagesAtelier[livre] = page;
    const { vus, fautes } = await p.evaluate(MESURER);
    console.log(`${livre} p${page} : ${vus} types de blocs, ${fautes.length} texte(s) trop pâle(s)`);
    if (!vus) erreurs.push(`${livre} : aucun type de bloc dessiné`);
    for (const f of fautes) erreurs.push(`${livre} : ${f}`);
    await p.close();
  }
  await b.close();
  // 2. force-dark : la même image qu'en mode normal (téléphone, onglet Faire)
  const capture = async (sombre) => {
    const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: sombre ? [...LANCER, ...SOMBRE] : LANCER });
    const ctx = await nav.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, colorScheme: sombre ? 'dark' : 'light', serviceWorkers: 'block' });
    const images = {};
    for (const [livre] of ATELIERS) {
      if (!pagesAtelier[livre]) continue;
      const p = await ctx.newPage();
      await p.goto(`${base}/livre.html?l=${livre}`);
      await p.waitForFunction(() => window.livre && window.livre.pages);
      await p.evaluate((k) => window.livre.allerA(k), pagesAtelier[livre] - 1);
      await p.waitForTimeout(400);
      if (await p.locator('[data-tel="onglet-faire"]').isVisible()) await p.locator('[data-tel="onglet-faire"]').tap();
      await p.waitForTimeout(700);
      const fond = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
      images[livre] = { png: await p.screenshot({ animations: 'disabled', caret: 'hide' }), fond, schema: await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme) };
      await p.close();
    }
    await nav.close();
    return images;
  };
  const clair = await capture(false), sombre = await capture(true);
  const { PNG } = (() => { try { return require('pngjs'); } catch { return {}; } })();
  for (const livre of Object.keys(clair)) {
    const a = clair[livre], s = sombre[livre];
    if (!/only/.test(s.schema)) erreurs.push(`${livre} : :root sans « color-scheme: only light » (${s.schema})`);
    if (a.fond !== s.fond) erreurs.push(`${livre} : force-dark change le fond de la page (${a.fond} → ${s.fond})`);
    if (PNG) {
      const x = PNG.sync.read(a.png), y = PNG.sync.read(s.png);
      let diff = 0;
      for (let i = 0; i < x.data.length; i += 4) if (Math.abs(x.data[i] - y.data[i]) + Math.abs(x.data[i + 1] - y.data[i + 1]) + Math.abs(x.data[i + 2] - y.data[i + 2]) > 60) diff++;
      const part = diff / (x.width * x.height);
      console.log(`${livre} force-dark : ${(100 * part).toFixed(2)} % de pixels changés`);
      if (part > 0.01) erreurs.push(`${livre} : force-dark recolore la page (${(100 * part).toFixed(1)} % des pixels)`);
    }
  }
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
