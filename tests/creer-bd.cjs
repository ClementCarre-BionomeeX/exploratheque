// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste la planche « La bande dessinée » dans Chromium :
//  1. chaque page de bd-lire et de atelier-bd, chaque « Montre-moi », aux trois tailles (1280×800, 1024×768, 800×1200), sans erreur console ;
//  2. l'atelier pour de vrai : dessin au pointeur, case tracée, bulle écrite, personnage fabriqué et posé, décor, image PNG importée
//     (setInputFiles), déplacement, annuler/refaire, sauvegarde puis rechargement, export PNG, aperçu d'impression (PDF), adresse #bd=.
// usage : node tests/creer-bd.cjs http://127.0.0.1:8841 [dossier-captures]
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const LIVRES = process.env.LIVRES !== undefined ? process.env.LIVRES.split(',').filter(Boolean) : ['bd-lire', 'atelier-bd']; // LIVRES= (vide) : seulement l'atelier
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
// Une petite image PNG (24 × 16, un dégradé) écrite à la volée
function petitPNG() {
  const zlib = require('zlib');
  const W = 24, H = 16, lignes = [];
  for (let y = 0; y < H; y++) { const l = [0]; for (let x = 0; x < W; x++) l.push(x * 10, 120, y * 15); lignes.push(Buffer.from(l)); }
  const crc = (b) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let r = 0xffffffff; for (const x of b) r = t[(r ^ x) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
  const bloc = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloc('IHDR', ihdr), bloc('IDAT', zlib.deflateSync(Buffer.concat(lignes))), bloc('IEND', Buffer.alloc(0))]);
}

/** Les gestes du lot 1, au doigt (hasTouch) : renvoie la liste des erreurs */
async function gestesAuDoigt(b, base, W, H, dossier, surveiller) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true });
  const p = await ctx.newPage();
  const errs = [];
  surveiller(p, errs);
  const ok = (cond, msg) => { if (!cond) errs.push(msg); };
  const cdp = await ctx.newCDPSession(p);
  try {
    await p.goto(`${base}/livre.html?l=creer/atelier-bd#p1`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app && document.querySelector('.bd-feuille svg'));
    await p.evaluate(() => window.livre.app.nouvelleBD({ modele: 4 }));
    await p.waitForTimeout(200);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    const toucher = async (q) => { await touch('touchStart', [q]); await touch('touchEnd', []); await p.waitForTimeout(120); };
    const glisser = async (a, z, n = 10) => { await touch('touchStart', [a]); for (let i = 1; i <= n; i++) { await touch('touchMove', [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(16); } await p.waitForTimeout(120); await touch('touchEnd', []); await p.waitForTimeout(150); }; // le doigt s'arrête avant de se lever (sinon Chrome lance un « fling » qui mange le toucher suivant)
    const centre = async (sel) => { const r = await p.locator(sel).first().boundingBox({ timeout: 3000 }).catch(() => null); return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2, r } : null; };
    const bouton = async (sel) => { const c = await centre(sel); if (!c) { errs.push(`bouton absent : ${sel}`); return; } await toucher(c); };
    const ecran = (x, y) => p.evaluate(([x, y]) => { const svg = document.querySelector('.bd-feuille > svg'); const q = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; }, [x, y]);
    const pg = () => p.evaluate(() => JSON.parse(JSON.stringify(window.livre.app.doc.pages[window.livre.app.page])));
    const caseEcran = async (i, fx = 0.5, fy = 0.5) => { const c = (await pg()).cases[i]; return ecran(c.x + c.w * fx, c.y + c.h * fy); };
    const outil = (id) => bouton(`.bd-outil[data-outil="${id}"]`);
    const E = () => p.evaluate(() => ({ sel: window.livre.app.etat.selection, selCase: window.livre.app.etat.selectionCase, histoire: window.livre.app.etat.histoire.length, futur: window.livre.app.etat.futur.length }));

    // --- ↶ ↷ à côté de la feuille, de la taille d'un outil
    const an = await centre('.bd-annuler'), fe = await p.locator('.bd-zone-feuille').boundingBox();
    ok(an && an.r.width >= 44 && an.r.height >= 44, `↶ trop petit (${an && Math.round(an.r.width)}×${an && Math.round(an.r.height)})`);
    ok(an && await p.evaluate(() => !!document.querySelector('.bd-outils .bd-annuler') && !!document.querySelector('.bd-outils .bd-refaire')), '↶ ↷ ne sont pas dans la colonne d\'outils');
    ok(an && Math.abs(an.r.x + an.r.width - fe.x) < 200 || an.r.y + an.r.height <= fe.y + fe.height, '↶ loin de la feuille');

    // --- un trait au doigt, ↶ puis ↷ d'un toucher
    await outil('crayon');
    await glisser(await caseEcran(0, 0.2, 0.3), await caseEcran(0, 0.8, 0.5));
    ok((await pg()).elements.filter((e) => e.type === 'trait').length === 1, 'le doigt ne dessine pas');
    await bouton('.bd-annuler');
    ok((await pg()).elements.length === 0, '↶ d\'un toucher n\'enlève pas le trait');
    await bouton('.bd-refaire');
    ok((await pg()).elements.length === 1, '↷ d\'un toucher ne remet pas le trait');

    // --- poignées de 44 px : un autocollant choisi au doigt, puis agrandi par son coin
    await outil('autocollant');
    await toucher(await caseEcran(1));
    await outil('main');
    await toucher(await caseEcran(1));
    ok((await E()).sel, 'toucher l\'autocollant avec 👆 ne le choisit pas');
    const poig = await centre('.bd-poignee[data-poignee="se"]');
    ok(poig && poig.r.width >= 43 && poig.r.height >= 43, `poignée trop petite (${poig && poig.r.width.toFixed(1)} px)`);
    const w0 = (await pg()).elements.at(-1).w;
    await glisser(poig, { x: poig.x + 40, y: poig.y + 40 });
    ok((await pg()).elements.at(-1).w > w0 + 3, 'tirer la poignée au doigt n\'agrandit pas');
    // le milieu d'un petit objet reste libre : on le glisse sans toucher une poignée
    const x0 = (await pg()).elements.at(-1).x;
    const mil = await centre('.bd-feuille [data-type="autocollant"]');
    await glisser(mil, { x: mil.x - 30, y: mil.y });
    ok((await pg()).elements.at(-1).x < x0 - 3, 'le milieu d\'un autocollant agrandi ne se glisse pas');
    await bouton('.bd-fini');
    // une case choisie : 8 poignées (coins et côtés), de 44 px
    await toucher(await caseEcran(2));
    ok((await E()).selCase, 'toucher une case vide avec 👆 ne la choisit pas');
    ok(await p.locator('.bd-poignee[data-quoi="case"]').count() === 8, 'une case choisie n\'a pas 8 poignées');
    const cote = await centre('.bd-poignee[data-poignee="e"]');
    const k2 = (await pg()).cases[2];
    await glisser(cote, { x: cote.x - 30, y: cote.y + 25 });
    const c2b = (await pg()).cases[2];
    ok(c2b.w < k2.w - 3 && Math.abs(c2b.h - k2.h) < 0.01 && c2b.x === k2.x, `la poignée de côté ne change que la largeur (${JSON.stringify(k2)} → ${JSON.stringify(c2b)})`);
    await bouton('.bd-annuler');

    // --- la barre de case : un décor, une bulle et un trait dans la case 1, un bruit dans la case 4
    const ids = async () => (await pg()).cases.map((c) => c.id);
    const [c1, c2, c3, c4] = await ids();
    await outil('decor'); await toucher(await caseEcran(0));
    await outil('bulle'); await toucher(await caseEcran(0, 0.35, 0.2));
    await outil('onomatopee'); await toucher(await caseEcran(3, 0.5, 0.5));
    await outil('main');
    const contenu = (id) => p.evaluate((i) => window.livre.app.contenuCase(i).map((e) => e.id).sort().join(' '), id);
    const boiteDe = (e) => { const xs = e.points.map((q) => q[0]), ys = e.points.map((q) => q[1]); const x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; };
    const dans = (e, c) => { if (e.type === 'fond' && e.w == null) return e.case === c.id; const b = e.type === 'trait' ? boiteDe(e) : e; const cx = b.x + b.w / 2, cy = b.y + b.h / 2; return cx >= c.x && cx <= c.x + c.w && cy >= c.y && cy <= c.y + c.h; };
    const contenu1 = await contenu(c1), contenu4 = await contenu(c4);
    ok(contenu1.split(' ').length === 3 && contenu4.split(' ').length === 1, `contenu des cases : « ${contenu1} » / « ${contenu4} »`);
    // un toucher sur le décor de la case 1 choisit la case (pas le décor)
    await toucher(await caseEcran(0, 0.75, 0.85));
    ok((await E()).selCase === c1 && !(await E()).sel, `toucher le décor ne choisit pas la case (${JSON.stringify(await E())})`);
    ok(await p.locator('.bd-barre-case').isVisible(), 'pas de barre de case');
    const petitsBarre = await p.$$eval('.bd-barre-case button', (bs) => bs.filter((x) => { const r = x.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length);
    ok(petitsBarre === 0, `${petitsBarre} bouton(s) de la barre de case sous 44 px`);
    // ⇄ puis la case 4 : les deux cases changent de place, chacune avec son contenu
    const avantEchange = await pg();
    await bouton('.bd-case-echanger');
    await toucher(await caseEcran(3));
    let apres = await pg();
    const geo = (c) => [c.x, c.y, c.w, c.h].join(',');
    const parId = (l, id) => l.find((x) => x.id === id);
    ok(geo(parId(apres.cases, c1)) === geo(parId(avantEchange.cases, c4)) && geo(parId(apres.cases, c4)) === geo(parId(avantEchange.cases, c1)), 'échanger : les rectangles ne sont pas échangés');
    ok(contenu1.split(' ').every((id) => dans(parId(apres.elements, id), parId(apres.cases, c1))) && dans(parId(apres.elements, contenu4), parId(apres.cases, c4)), 'échanger : le contenu ne suit pas sa case');
    ok(await contenu(c1) === contenu1 && await contenu(c4) === contenu4, 'échanger : le contenu a changé');
    await bouton('.bd-annuler');
    ok(JSON.stringify(await pg()) === JSON.stringify(avantEchange), '↶ après échanger ne remet pas la page à l\'identique');
    await bouton('.bd-refaire');
    ok(JSON.stringify(await pg()) === JSON.stringify(apres), '↷ après échanger ne refait pas l\'échange');
    await bouton('.bd-annuler');
    // ◀ ▶ : la case 1 avance d'une place dans l'ordre de lecture, puis revient
    await toucher(await caseEcran(0, 0.75, 0.85));
    ok(await p.locator('.bd-case-avant').isDisabled(), '◀ actif sur la première case');
    await bouton('.bd-case-apres');
    const ordre = await p.evaluate(() => window.livre.app.ordreLecture().map((c) => c.id));
    apres = await pg();
    ok(ordre[1] === c1 && ordre[0] === c2 && (await E()).selCase === c1, `▶ : ordre ${ordre.join(' ')}`);
    ok(contenu1.split(' ').every((id) => dans(parId(apres.elements, id), parId(apres.cases, c1))), '▶ : le contenu ne suit pas');
    await bouton('.bd-case-avant');
    ok(JSON.stringify((await pg()).cases) === JSON.stringify(avantEchange.cases), '◀ après ▶ ne remet pas les cases');
    // ✖ Enlever : la case 1 part avec son contenu ; ↶ la remet
    const avantEnlever = await pg();
    await bouton('.bd-case-enlever');
    apres = await pg();
    ok(apres.cases.length === 3 && !apres.cases.some((c) => c.id === c1) && contenu1.split(' ').every((id) => !parId(apres.elements, id)), '✖ n\'enlève pas la case et son contenu');
    ok(!(await p.locator('.bd-barre-case').isVisible()), 'la barre reste après ✖');
    await bouton('.bd-annuler');
    ok(JSON.stringify(await pg()) === JSON.stringify(avantEnlever), '↶ après ✖ ne remet pas la case à l\'identique');
    // glisser une case par son bord : la bulle et le trait la suivent
    const bulle0 = parId(avantEnlever.elements, contenu1.split(' ').find((id) => parId(avantEnlever.elements, id).type === 'bulle'));
    await toucher(await caseEcran(0, 0.75, 0.85));
    const bordHaut = await caseEcran(0, 0.25, 0);
    await glisser(bordHaut, { x: bordHaut.x + 20, y: bordHaut.y + 20 });
    apres = await pg();
    const dxC = parId(apres.cases, c1).x - parId(avantEnlever.cases, c1).x, dxB = parId(apres.elements, bulle0.id).x - bulle0.x;
    ok(Math.abs(dxC) > 2 && Math.abs(dxC - dxB) < 0.01, `glisser la case : la bulle ne suit pas (case ${dxC.toFixed(1)}, bulle ${dxB.toFixed(1)})`);
    await bouton('.bd-annuler');

    // --- 🔍 Cette case : la case 2 en grand, on y dessine, ◀ ▶ vers les voisines, ✔ revient à la page
    const largeurCase = async (i) => { const c = (await pg()).cases[i]; const a = await ecran(c.x, c.y), z = await ecran(c.x + c.w, c.y + c.h); return z.x - a.x; };
    const avantVue = await largeurCase(1);
    await toucher(await caseEcran(1, 0.85, 0.85));
    await bouton('.bd-case-zoom');
    ok(await p.evaluate(() => window.livre.app.vueCase) === c2, '🔍 ne montre pas la case 2');
    const vb = await p.evaluate(() => document.querySelector('.bd-feuille > svg').getAttribute('viewBox').split(' ').map(Number));
    const k2v = (await pg()).cases[1];
    ok(vb[0] <= k2v.x && vb[1] <= k2v.y && vb[0] + vb[2] >= k2v.x + k2v.w && vb[2] < k2v.w + 10, `🔍 : vue ${vb.join(' ')} pour la case ${geo(k2v)}`);
    ok(await largeurCase(1) > avantVue * 1.6, `🔍 : la case n'est pas plus grande (${Math.round(avantVue)} → ${Math.round(await largeurCase(1))} px)`);
    await outil('crayon');
    const nTraits = (await pg()).elements.filter((e) => e.type === 'trait').length;
    await glisser(await caseEcran(1, 0.1, 0.6), await caseEcran(1, 0.9, 0.65));
    const t = (await pg()).elements.filter((e) => e.type === 'trait');
    ok(t.length === nTraits + 1 && dans(t.at(-1), k2v) && boiteDe(t.at(-1)).w > k2v.w * 0.6, '🔍 : le trait n\'est pas dans la case');
    ok(await p.locator('.bd-vue-apres').isVisible(), '🔍 : pas de bouton ▶');
    await bouton('.bd-vue-apres');
    ok(await p.evaluate(() => window.livre.app.vueCase) === c3, '🔍 ▶ ne va pas à la case 3');
    await bouton('.bd-vue-avant');
    ok(await p.evaluate(() => window.livre.app.vueCase) === c2, '🔍 ◀ ne revient pas à la case 2');
    if (dossier) await p.screenshot({ path: `${dossier}/doigt-vue-case-${W}x${H}.png` });
    await bouton('.bd-vue-page');
    ok(await p.evaluate(() => window.livre.app.vueCase) === null && await p.evaluate(() => document.querySelector('.bd-feuille > svg').getAttribute('viewBox')) === '0 0 210 297', '✔ ne revient pas à la page');
    await bouton('.bd-annuler');

    // --- un outil de pose qui touche un objet déjà posé le choisit, sans doublon
    const compte = async (type) => (await pg()).elements.filter((e) => e.type === type).length;
    await outil('bulle');
    await toucher(await caseEcran(2, 0.5, 0.3));
    const nBulles = await compte('bulle');
    const derniere = (await pg()).elements.filter((e) => e.type === 'bulle').at(-1);
    const surBulle = await ecran(derniere.x + derniere.w / 2, derniere.y + derniere.h / 2);
    await toucher(surBulle);
    ok(await compte('bulle') === nBulles, `💬 sur une bulle en ajoute une autre (${nBulles} → ${await compte('bulle')})`);
    ok((await E()).sel === derniere.id, '💬 sur une bulle ne la choisit pas');
    await glisser(surBulle, { x: surBulle.x + 25, y: surBulle.y + 15 });
    ok(await compte('bulle') === nBulles && (await pg()).elements.find((e) => e.id === derniere.id).x > derniere.x + 3, '💬 : glisser la bulle ne la déplace pas');
    await toucher(await caseEcran(2, 0.5, 0.8));
    ok(await compte('bulle') === nBulles + 1, '💬 dans le vide ne pose pas de bulle');
    await outil('autocollant');
    const nAuto = await compte('autocollant');
    const auto = (await pg()).elements.find((e) => e.type === 'autocollant');
    await toucher(await ecran(auto.x + auto.w / 2, auto.y + auto.h / 2));
    ok(await compte('autocollant') === nAuto && (await E()).sel === auto.id, '⭐ sur un autocollant en ajoute un autre');
    await outil('onomatopee');
    const bruit = (await pg()).elements.find((e) => e.type === 'onomatopee');
    await toucher(await ecran(bruit.x + bruit.w / 2, bruit.y + bruit.h / 2));
    ok(await compte('onomatopee') === 1 && (await E()).sel === bruit.id, '💥 sur un bruit en ajoute un autre');

    // --- la gomme efface aussi le décor de la case 1
    await outil('gomme');
    await glisser(await caseEcran(0, 0.1, 0.9), await caseEcran(0, 0.9, 0.9));
    const gomme = (await pg()).elements.at(-1);
    const decor = (await pg()).elements.find((e) => e.type === 'fond' && e.case === c1);
    ok(gomme.outil === 'gomme' && gomme.decors === true, 'la nouvelle gomme ne dit pas qu\'elle efface les décors');
    ok(await p.evaluate((id) => !!document.querySelector(`.bd-feuille [data-pour="${id}"]`)?.getAttribute('mask'), decor.id), 'la gomme ne masque pas le décor');
    // un nouveau décor posé ensuite n'est pas troué par cette gomme
    await outil('decor');
    await bouton('.bd-decor[data-decor="mer"]');
    await toucher(await caseEcran(0, 0.5, 0.5));
    const mer = (await pg()).elements.find((e) => e.type === 'fond' && e.case === c1);
    ok(mer.decor === 'mer' && !(await p.evaluate((id) => document.querySelector(`.bd-feuille [data-pour="${id}"]`)?.getAttribute('mask'), mer.id)), 'le nouveau décor est troué par une gomme d\'avant');
    await bouton('.bd-annuler');
    if (dossier) await p.screenshot({ path: `${dossier}/doigt-${W}x${H}.png` });
  } catch (e) { errs.push(`exception : ${e.message.split('\n')[0]}`); }
  await ctx.close();
  return errs;
}

(async () => {
  const [base, dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  let total = 0, montres = 0;
  const surveiller = (p, errs) => {
    p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    p.on('requestfailed', (r) => { if (!/^blob:/.test(r.url())) errs.push('requête ratée: ' + r.url()); });
    p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(`HTTP ${r.status()}: ${r.url()}`); });
  };
  const cliquer = async (p, x) => { try { if (await x.isVisible() && await x.isEnabled()) { await x.click({ timeout: 1500 }); await p.waitForTimeout(80); return true; } } catch (e) { /* recouvert */ } return false; };
  const fermerFenetres = (p) => p.evaluate(() => document.querySelectorAll('.bd-fenetre, .projets-fenetre').forEach((f) => f.remove()));
  try {
    // ---------- 1. Toutes les pages, tous les « Montre-moi »
    for (const [W, H] of TAILLES) {
      for (const id of LIVRES) {
        const ctx = await b.newContext({ viewport: { width: W, height: H } });
        await ctx.addInitScript(() => { window.print = () => { window.__imprime = (window.__imprime || 0) + 1; }; });
        const p = await ctx.newPage();
        const errs = [];
        surveiller(p, errs);
        p.on('filechooser', () => {});
        await p.goto(`${base}/livre.html?l=creer/${id}#p1`, { waitUntil: 'networkidle' });
        await p.waitForFunction(() => window.livre && window.livre.app);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => { window.livre.agrandir(false); window.livre.allerA(k); }, i);
          await p.waitForTimeout(150);
          if (!(await p.$('.texte .bouton-lire'))) errs.push(`page ${i + 1} : pas de bouton 🔊 Lis-moi`);
          for (const x of await p.$$('.texte button[data-action]')) { if (await cliquer(p, x)) montres++; await p.waitForTimeout(150); await fermerFenetres(p); }
          // les petites activités de bd-lire : on touche chaque choix
          for (const x of await p.$$('.appli .bdl-outils button, .appli .bdl-choix button, .appli .bdl-case-jeu')) await cliquer(p, x);
          await p.waitForTimeout(120);
          const t = await p.evaluate(() => document.body.innerText);
          for (const mot of ['undefined', 'NaN', 'null']) if (new RegExp(`\\b${mot}\\b`).test(t)) errs.push(`page ${i + 1} : « ${mot} » affiché`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await ctx.close();
      }
    }

    // ---------- 1 bis. bd-lire : « hypothèse d'abord » (une seule réponse, réponse cachée avant, comparaison)
    if (LIVRES.includes('bd-lire')) {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
      const p = await ctx.newPage();
      const errs = [];
      surveiller(p, errs);
      const ok = (cond, msg) => { if (!cond) errs.push(msg); };
      await p.goto(`${base}/livre.html?l=creer/bd-lire#p1`, { waitUntil: 'networkidle' });
      await p.waitForFunction(() => window.livre && window.livre.app);
      await p.evaluate(() => localStorage.clear());
      const aller = async (k) => { await p.evaluate((x) => window.livre.allerA(x), k - 1); await p.waitForTimeout(200); };
      // p1 : une seule touche par partie, puis la partie est entourée
      await aller(2); await aller(1);
      const r = await p.locator('.bdl-scene svg.planche-bd').boundingBox();
      await p.mouse.click(r.x + r.width * 0.3, r.y + r.height * 0.15);
      const consigne1 = await p.textContent('.bdl-consigne');
      await p.mouse.click(r.x + r.width * 0.3, r.y + r.height * 0.15);
      ok(await p.textContent('.bdl-consigne') === consigne1, 'bd-lire p1 : une deuxième touche est prise en compte');
      ok(!!(await p.$('.bdl-cible')), 'bd-lire p1 : la partie demandée n\'est pas entourée');
      ok(!!(await p.$('.bdl-choix .bdl-suivant')), 'bd-lire p1 : pas de « Partie suivante »');
      // p2 : numéroter les six cases (à l'envers), une seule vérification
      await aller(2);
      ok(await p.$eval('[data-role=verifier-ordre]', (x) => x.disabled), 'bd-lire p2 : vérifier possible avant d\'avoir tout numéroté');
      const ids = await p.$$eval('.bdl-case-jeu', (xs) => xs.map((x) => x.dataset.case));
      for (const id of ids.reverse()) await p.click(`.bdl-case-jeu[data-case="${id}"]`, { force: true });
      ok(!/bonne place/.test(await p.textContent('.bdl-consigne')), 'bd-lire p2 : verdict avant la vérification');
      await p.click('[data-role=verifier-ordre]');
      ok(/bonne place/.test(await p.textContent('.bdl-consigne')), 'bd-lire p2 : pas de comparaison après la vérification');
      ok(await p.$eval('[data-role=verifier-ordre]', (x) => x.disabled), 'bd-lire p2 : on peut vérifier deux fois');
      ok(!(await p.$('.bdl-case-jeu')), 'bd-lire p2 : on peut encore numéroter après la vérification');
      // p5 : les bulles, une seule réponse
      await aller(5);
      ok(!(await p.$('.bdl-choix .hyp-comparaison')), 'bd-lire p5 : réponse visible avant l\'hypothèse');
      await p.click('.bdl-choix .hyp-carte[data-v="1"]'); // « Pensée » pour « Bonjour, madame ! »
      await p.waitForTimeout(80);
      ok(await p.$$eval('.bdl-choix .hyp-carte', (xs) => xs.filter((x) => !x.disabled).length) === 1, 'bd-lire p5 : d\'autres réponses restent touchables');
      ok(/🤔/.test(await p.textContent('.bdl-choix .hyp-comparaison')), 'bd-lire p5 : l\'hypothèse fausse n\'est pas comparée');
      ok(!/essaie/i.test(await p.textContent('.bdl-choix')), 'bd-lire p5 : « essaie encore »');
      // p11 : qui est hors-champ ? hypothèse verrouillée avant de reculer la caméra
      await aller(11);
      ok(!/Le voilà/.test(await p.textContent('.bdl-consigne')), 'bd-lire p11 : réponse visible avant l\'hypothèse');
      await p.click('[data-hypothese-id="hors-champ"] .hyp-carte[data-v="chien"]');
      await p.click('[data-hypothese-id="hors-champ"] .hyp-verrou');
      await p.waitForTimeout(100);
      ok(/Le voilà/.test(await p.textContent('.bdl-consigne')), 'bd-lire p11 : la caméra ne recule pas après l\'hypothèse');
      ok(!!(await p.$('[data-hypothese-id="hors-champ"] .hyp-comparaison')), 'bd-lire p11 : pas de comparaison');
      console.log(`bd-lire, hypothèse d'abord : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await ctx.close();
    }

    // ---------- 3. Au doigt (lot 1) : vrais gestes tactiles (CDP Input.dispatchTouchEvent), aux trois tailles
    for (const [W, H] of TAILLES) {
      const r = await gestesAuDoigt(b, base, W, H, dossier, surveiller);
      console.log(`au doigt ${W}×${H} (poignées, ↶ ↷, barre de case, échanger, déplacer, enlever, 🔍 cette case, pas de doublon, gomme sur décor) : ${r.length ? r.join(' | ') : 'aucune erreur'}`);
      total += r.length;
    }
    if (process.env.DOIGT_SEUL) { await b.close(); console.log(total ? `${total} erreur(s)` : 'aucune erreur'); process.exit(total ? 1 : 0); }

    // ---------- 2. L'atelier pour de vrai
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
    await ctx.addInitScript(() => { window.print = () => { window.__imprime = (window.__imprime || 0) + 1; }; });
    const p = await ctx.newPage();
    const errs = [];
    surveiller(p, errs);
    const ok = (cond, msg) => { if (!cond) errs.push(msg); };
    await p.goto(`${base}/livre.html?l=creer/atelier-bd#p1`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app);
    const app = () => p.evaluate(() => { const d = window.livre.app.doc, pg = d.pages[window.livre.app.page]; return { id: d.id, pages: d.pages.length, cases: pg.cases.length, types: pg.elements.map((e) => e.type), persos: d.personnages.length, histoire: window.livre.app.etat.histoire.length }; });
    const boite = async () => p.locator('.bd-feuille > svg').boundingBox();
    const mm = async (x, y) => { const r = await boite(); const l = await p.evaluate(() => (window.livre.app.doc.pages[window.livre.app.page].orientation === 'paysage' ? 297 : 210)); const k = r.width / l; return [r.x + x * k, r.y + y * k]; };
    const outil = (id) => p.click(`.bd-outil[data-outil="${id}"]`);
    ok(await p.evaluate(() => document.querySelector('.double-page').classList.contains('agrandie')), 'l\'atelier ne s\'ouvre pas agrandi');
    await p.evaluate(() => window.livre.app.nouvelleBD({ modele: 4 }));
    const depart = await app();
    ok(depart.cases === 4 && depart.types.length === 0, 'nouvelle BD : 4 cases vides attendues');

    // dessin au pointeur
    await outil('crayon');
    let [x, y] = await mm(30, 40);
    await p.mouse.move(x, y); await p.mouse.down();
    for (let k = 1; k <= 12; k++) await p.mouse.move(x + k * 8, y + Math.sin(k) * 20, { steps: 2 });
    await p.mouse.up();
    let s = await app();
    ok(s.types.filter((t) => t === 'trait').length === 1, 'le dessin au crayon n\'a pas fait de trait');
    ok(await p.evaluate(() => window.livre.app.doc.pages[0].elements[0].points.length > 5), 'le trait a trop peu de points');
    // stylet + paume : le stylet dessine, la paume posée en même temps est ignorée, puis le doigt seul ne dessine plus
    const paume = await p.evaluate(() => {
      const a = window.livre.app, svg = a.feuille.querySelector('svg'), r = svg.getBoundingClientRect();
      const nb = () => a.doc.pages[a.page].elements.length;
      const ev = (type, id, sorte, x, y) => svg.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: sorte, clientX: r.x + x, clientY: r.y + y, isPrimary: sorte === 'pen', button: 0 }));
      const n0 = nb();
      ev('pointerdown', 11, 'pen', 60, 300); ev('pointerdown', 12, 'touch', 200, 400);
      ev('pointermove', 11, 'pen', 90, 320); ev('pointermove', 12, 'touch', 230, 430); ev('pointermove', 11, 'pen', 120, 310);
      ev('pointerup', 12, 'touch', 230, 430); ev('pointerup', 11, 'pen', 120, 310);
      const n1 = nb();
      ev('pointerdown', 13, 'touch', 60, 350); ev('pointermove', 13, 'touch', 100, 370); ev('pointerup', 13, 'touch', 100, 370);
      return [n0, n1, nb(), a.doc.pages[a.page].elements.at(-1).points.length];
    });
    ok(paume[1] === paume[0] + 1 && paume[2] === paume[1] && paume[3] >= 3, `stylet et paume : ${paume.join(', ')}`);
    await p.click('.bd-annuler');
    // règle : trait droit à deux points
    await outil('regle');
    [x, y] = await mm(20, 120); await p.mouse.move(x, y); await p.mouse.down(); [x, y] = await mm(90, 125); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.up();
    ok(await p.evaluate(() => { const e = window.livre.app.doc.pages[0].elements.at(-1); return e.outil === 'regle' && e.points.length === 2; }), 'la règle ne fait pas un trait droit');
    // gomme
    await outil('gomme');
    [x, y] = await mm(35, 40); await p.mouse.move(x, y); await p.mouse.down(); [x, y] = await mm(60, 45); await p.mouse.move(x, y, { steps: 5 }); await p.mouse.up();
    ok((await app()).types.length === 3, 'la gomme n\'a pas été enregistrée');

    // tracer une case (en paysage, sur une nouvelle page sans case)
    await p.click('.bd-page-plus');
    await outil('case');
    await p.click('.bd-options .bd-large'); // enlever toutes les cases
    ok((await app()).cases === 0, 'enlever les cases');
    [x, y] = await mm(15, 15); await p.mouse.move(x, y); await p.mouse.down(); [x, y] = await mm(195, 140); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up();
    [x, y] = await mm(15, 150); await p.mouse.move(x, y); await p.mouse.down(); [x, y] = await mm(195, 285); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up();
    s = await app();
    ok(s.cases === 2 && s.pages === 2, `tracer deux cases : ${s.cases} case(s), ${s.pages} page(s)`);

    // décor dans la première case
    await outil('decor');
    await p.click('.bd-decor[data-decor="chateau"]');
    [x, y] = await mm(100, 70); await p.mouse.click(x, y);
    ok((await app()).types.includes('fond'), 'le décor n\'est pas posé');

    // fabriquer un personnage
    await outil('personnage');
    await p.click('.bd-fabriquer');
    await p.fill('.fab-nom', 'Lila');
    await p.click('.fab-option[data-partie="cheveux"][data-valeur="couettes"]');
    await p.click('.fab-option[data-partie="oreilles"][data-valeur="chat"]');
    await p.click('.fab-option[data-partie="expression"][data-valeur="surpris"]');
    await p.click('.fab-garder');
    ok((await app()).persos === 1, 'le personnage fabriqué n\'est pas gardé');
    await p.click('.bd-choix[data-expression="fache"]');
    [x, y] = await mm(60, 90); await p.mouse.click(x, y);
    [x, y] = await mm(120, 220); await p.mouse.click(x, y);
    s = await app();
    ok(s.types.filter((t) => t === 'personnage').length === 2, 'le personnage n\'est pas posé deux fois');
    ok(await p.evaluate(() => window.livre.app.doc.pages[1].elements.filter((e) => e.type === 'personnage').every((e) => e.case && e.expression === 'fache' && e.persoId)), 'personnage : case, humeur ou lien manquant');

    // bulle avec texte
    await outil('bulle');
    await p.click('.bd-choix[data-forme="pensee"]');
    [x, y] = await mm(130, 40); await p.mouse.click(x, y);
    await p.fill('.bd-texte', 'Où suis-je ?');
    ok(await p.evaluate(() => { const e = window.livre.app.doc.pages[1].elements.at(-1); return e.type === 'bulle' && e.forme === 'pensee' && e.texte === 'Où suis-je ?'; }), 'la bulle n\'a pas le bon texte');
    ok((await p.textContent('.bd-feuille > svg')).includes('suis-je'), 'le texte de la bulle n\'est pas dessiné');
    // tirer la queue de la bulle
    await p.waitForTimeout(200);
    const q = await p.locator('.bd-poignee-queue').boundingBox();
    await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); [x, y] = await mm(70, 100); await p.mouse.move(x, y, { steps: 5 }); await p.mouse.up();
    ok(await p.evaluate(() => Math.abs(window.livre.app.doc.pages[1].elements.at(-1).queue.x - 70) < 2), 'la queue de la bulle ne suit pas le doigt');
    // récitatif, onomatopée, autocollant, badge
    await outil('recitatif'); [x, y] = await mm(40, 20); await p.mouse.click(x, y);
    await outil('onomatopee'); await p.click('.bd-mots button[data-mot="PAF"]'); [x, y] = await mm(150, 200); await p.mouse.click(x, y);
    await outil('autocollant'); await p.click('.bd-autocollant[data-autocollant="coeur"]'); [x, y] = await mm(40, 250); await p.mouse.click(x, y);
    await outil('badge'); [x, y] = await mm(170, 280); await p.mouse.click(x, y);
    s = await app();
    for (const t of ['recitatif', 'onomatopee', 'autocollant', 'badge']) ok(s.types.includes(t), `${t} non posé`);
    ok(await p.evaluate(() => { const e = window.livre.app.doc.pages[1].elements.find((k) => k.type === 'badge'); return /^<svg/.test(e.svg) && e.cle && e.auteur === window.livre.app.doc.auteur; }), 'le badge n\'a pas le dessin du livre des licences');

    // importer une image PNG locale
    const fichierPNG = path.join(os.tmpdir(), `bd-test-${process.pid}.png`);
    fs.writeFileSync(fichierPNG, petitPNG());
    await p.setInputFiles('.bd-fichier', fichierPNG);
    await p.waitForFunction(() => window.livre.app.doc.pages[1].elements.some((e) => e.type === 'image'));
    ok(await p.evaluate(() => { const e = window.livre.app.doc.pages[1].elements.find((k) => k.type === 'image'); return /^idb:/.test(e.src) && window.livre.app.etat.images.has(e.src.slice(4)); }), 'l\'image importée n\'est pas gardée');
    ok(await p.evaluate(() => !!document.querySelector('.bd-feuille > svg image[href^="data:image/png"]')), 'l\'image importée n\'est pas dessinée');
    fs.unlinkSync(fichierPNG);

    // choisir et déplacer l'autocollant
    await outil('main');
    const avant = await p.evaluate(() => window.livre.app.doc.pages[1].elements.find((e) => e.type === 'autocollant').x);
    [x, y] = await mm(40, 250); await p.mouse.move(x, y); await p.mouse.down(); [x, y] = await mm(70, 255); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.up();
    const apres = await p.evaluate(() => window.livre.app.doc.pages[1].elements.find((e) => e.type === 'autocollant').x);
    ok(Math.abs(apres - avant - 30) < 2, `déplacer : ${avant} → ${apres}`);
    // agrandir par une poignée
    const w0 = await p.evaluate(() => window.livre.app.doc.pages[1].elements.find((e) => e.type === 'autocollant').w);
    await p.waitForTimeout(200);
    const coin = await p.locator('.bd-poignee[data-poignee="se"]').boundingBox();
    await p.mouse.move(coin.x + coin.width / 2, coin.y + coin.height / 2); await p.mouse.down(); await p.mouse.move(coin.x + 60, coin.y + 60, { steps: 5 }); await p.mouse.up();
    ok(await p.evaluate((w) => window.livre.app.doc.pages[1].elements.find((e) => e.type === 'autocollant').w > w + 5, w0), 'la poignée n\'agrandit pas');
    await p.click('.bd-miroir');
    ok(await p.evaluate(() => window.livre.app.doc.pages[1].elements.find((e) => e.type === 'autocollant').miroir === true), 'miroir');
    // annuler / refaire
    const nAvant = (await app()).types.length;
    await p.click('.bd-supprimer');
    ok((await app()).types.length === nAvant - 1, 'effacer');
    await p.click('.bd-annuler');
    ok((await app()).types.length === nAvant, 'annuler ne remet pas l\'élément');
    await p.click('.bd-refaire');
    ok((await app()).types.length === nAvant - 1, 'refaire');
    await p.click('.bd-annuler');

    // calques : cacher les bulles
    await outil('calques');
    await p.click('.bd-oeil[data-calque="bulles"]');
    ok(await p.evaluate(() => document.querySelector('.bd-feuille .calque-bulles').getAttribute('display') === 'none'), 'cacher un calque');
    await p.click('.bd-oeil[data-calque="bulles"]');

    // titre et auteur, sauvegarde, rechargement
    await p.fill('.bd-titre', 'Le château mystérieux');
    await p.fill('.bd-auteur', 'Moi');
    const avantRecharge = await app();
    await p.evaluate(() => window.livre.app.sauver());
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app);
    await p.evaluate(() => window.livre.app.allerPage(1));
    const apresRecharge = await app();
    ok(apresRecharge.id === avantRecharge.id && JSON.stringify(apresRecharge.types) === JSON.stringify(avantRecharge.types) && apresRecharge.pages === 2, 'après rechargement, la BD n\'est pas la même');
    ok(await p.inputValue('.bd-titre') === 'Le château mystérieux', 'titre perdu au rechargement');
    ok(await p.evaluate(() => !!document.querySelector('.bd-feuille > svg image[href^="data:image/png"]')), 'image importée perdue au rechargement');

    // export PNG
    const [telechargement] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.click('.bd-png')]);
    const cheminPNG = await telechargement.path();
    const octets = fs.readFileSync(cheminPNG);
    ok(octets.slice(1, 4).toString() === 'PNG' && octets.length > 20000, `export PNG : ${octets.length} octets`);
    ok(/^le-chateau-mysterieux-page-2\.png$/.test(telechargement.suggestedFilename()), `nom du PNG : ${telechargement.suggestedFilename()}`);
    if (dossier) fs.copyFileSync(cheminPNG, `${dossier}/export-page2.png`);

    // impression : une page A4 par feuille (la page 1 passe en paysage pour vérifier le mélange)
    await p.evaluate(() => window.livre.app.allerPage(0));
    await p.click('.bd-orientation');
    await p.click('.bd-imprimer');
    ok(await p.evaluate(() => window.__imprime === 1 && document.querySelectorAll('#impression-bd .feuille-bd').length === 2), 'impression non préparée');
    await p.emulateMedia({ media: 'print' });
    if (dossier) await p.screenshot({ path: `${dossier}/apercu-impression.png` });
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.double-page')).display === 'none' && getComputedStyle(document.getElementById('impression-bd')).display === 'block'), 'en impression, l\'atelier devrait être caché');
    await p.emulateMedia({ media: null });
    const pdf = await p.pdf({ preferCSSPageSize: true });
    const nPages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    ok(nPages === 2, `le PDF a ${nPages} page(s) au lieu de 2`);
    const tailles = [...pdf.toString('latin1').matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\]/g)].map((m) => `${Math.round(m[1])}x${Math.round(m[2])}`);
    ok(tailles.includes('842x595') && tailles.includes('595x842'), `formats du PDF : ${tailles.join(', ')}`);
    if (dossier) fs.writeFileSync(`${dossier}/impression.pdf`, pdf);

    // une BD passée par l'adresse (#bd=…) arrive comme nouvelle BD
    const adresse = await p.evaluate(async () => {
      const F = await import('./rayons/creer/bd/format.js');
      const d = F.nouveauDocument({ titre: 'Reçue par adresse', modele: 3 });
      d.pages[0].elements.push({ id: 'r', type: 'recitatif', texte: 'Il était une fois…', x: 12, y: 12, w: 80, h: 12 });
      return F.adresseDocument(d);
    });
    const idAvant = (await app()).id;
    await p.goto('about:blank');
    await p.goto(`${base}/${adresse}`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app);
    ok(await p.evaluate(() => window.livre.app.doc.titre === 'Reçue par adresse' && window.livre.app.doc.pages[0].elements[0].texte === 'Il était une fois…'), 'BD par adresse non ouverte');
    ok((await app()).id !== idAvant, 'la BD reçue a écrasé une BD existante');

    // un exemple des livres « Raconter une histoire » (s'ils sont là) : &exemple=<id>, ouvert une seule fois
    const dossierEx = path.join(__dirname, '../rayons/creer/histoire/exemples');
    const exemples = fs.existsSync(dossierEx) ? fs.readdirSync(dossierEx).filter((f) => f.endsWith('.json')) : [];
    if (exemples.length) {
      const idEx = exemples[0].replace(/\.json$/, '');
      for (let fois = 0; fois < 2; fois++) {
        await p.goto('about:blank');
        await p.goto(`${base}/livre.html?l=creer/atelier-bd&exemple=${idEx}`, { waitUntil: 'networkidle' });
        await p.waitForFunction(() => window.livre && window.livre.app);
        ok(await p.evaluate((i) => window.livre.app.doc.source === `exemple:${i}` && !location.search.includes('exemple'), idEx), `exemple ${idEx} non ouvert`);
      }
      const n = await p.evaluate(async () => (await (await import('./rayons/creer/bd/stockage.js')).listeDocs()).filter((d) => d.source && d.source.startsWith('exemple:')).length);
      ok(n === 1, `l'exemple ouvert deux fois a fait ${n} BD`);
    }

    // Mes BD : les BD sont listées
    // (« 📚 Mes BD » ouvre la fenêtre commune « 💾 Mes projets » : une carte par BD)
    await p.click('.bd-mes');
    await p.waitForSelector('.projets-fenetre .projet-carte');
    const nCartes = await p.locator('.projet-carte').count();
    ok(nCartes >= 3, `Mes BD : ${nCartes} carte(s)`);
    if (dossier) await p.screenshot({ path: `${dossier}/mes-bd.png` });
    await p.locator('.projet-carte:not(.verrou):not(.courant)').first().locator('.projet-ouvrir').click();
    await p.waitForTimeout(300);

    console.log(`atelier (dessin, cases, décor, personnage, bulles, image, déplacer, annuler, sauvegarde, PNG, impression, adresse) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    total += errs.length;
    await ctx.close();
  } finally { await b.close(); }
  console.log(`${montres} « Montre-moi » cliqués`);
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
