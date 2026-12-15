// SPDX-License-Identifier: LGPL-3.0-or-later
// Le grand plan de travail du « Labo des circuits » (rayon Les robots) :
// taille (au moins 4 × l'ancien 7 × 5), zoom à la molette et à deux doigts, glisser pour déplacer la vue, « Tout voir »,
// plein écran (ou repli « Agrandir »), choix de plusieurs pièces + déplacement (les fils suivent, le calcul ne change pas),
// enlever le choix, circuit gardé et ancien circuit rechargé, les 9 défis. Aucune erreur de console.
// usage : node tests/robots-labo-grand.cjs http://127.0.0.1:8871 [dossier-captures]
const { chromium } = require('playwright');

const TAILLES = [
  { nom: '1280×800', viewport: { width: 1280, height: 800 } },
  { nom: '1024×768', viewport: { width: 1024, height: 768 } },
  { nom: '800×1200', viewport: { width: 800, height: 1200 } },
  { nom: 'tablette tactile 1024×768', viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true },
];
const PAS = 90, MARGE = 40;

async function essais(p, ctx, tactile) {
  const e = [];
  const verifier = (c, m) => { if (!c) e.push(m); };
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
  // point de la grille (i, j) → coordonnées à l'écran
  const ecran = (i, j) => p.evaluate(([a, b, pas, marge]) => {
    const S = window.livre.app.bac.S; const m = S.getScreenCTM();
    const q = new DOMPoint(marge + a * pas, marge + b * pas).matrixTransform(m); return [q.x, q.y];
  }, [i, j, PAS, MARGE]);
  const cam = () => p.evaluate(() => { const c = window.livre.app.bac.camera; return { x: c.x, y: c.y, k: c.k }; });
  const nb = () => p.evaluate(() => window.livre.app.bac.pieces.length);
  const glisser = async (de, vers, pas = 8) => {
    if (tactile) {
      const s = await ctx.newCDPSession(p);
      await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: de[0], y: de[1], id: 1 }] });
      for (let k = 1; k <= pas; k++) await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: de[0] + (vers[0] - de[0]) * k / pas, y: de[1] + (vers[1] - de[1]) * k / pas, id: 1 }] });
      await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await s.detach();
    } else {
      await p.mouse.move(...de); await p.mouse.down();
      for (let k = 1; k <= pas; k++) await p.mouse.move(de[0] + (vers[0] - de[0]) * k / pas, de[1] + (vers[1] - de[1]) * k / pas);
      await p.mouse.up();
    }
    await p.waitForTimeout(150);
  };
  const toucherEcran = async (x, y) => { if (tactile) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(120); };
  const milieu = async (a, b) => { const [x1, y1] = await ecran(...a), [x2, y2] = await ecran(...b); return [(x1 + x2) / 2, (y1 + y2) / 2]; };
  const bilanParId = () => p.evaluate(() => Object.fromEntries(window.livre.app.bac.bilan().pieces.map((x) => [x.id, [x.I, x.allume]])));
  // même calcul : à 1e-9 près, ou à 1 % près quand des fils neufs (0,01 Ω chacun dans le modèle) s'ajoutent
  const memeCalcul = (a, b, quoi, rel = 0) => {
    for (const [id, [I, al]] of Object.entries(a)) {
      if (!b[id]) { e.push(`${quoi} : la pièce ${id} a disparu`); return; }
      if (Math.abs(b[id][0] - I) > 1e-9 + rel * Math.abs(I) || Math.abs(b[id][1] - al) > 1e-9 + rel) { e.push(`${quoi} : le calcul a changé (${id} : ${I} → ${b[id][0]})`); return; }
    }
  };

  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });
  await aller(0);

  // 1. la taille
  const t = await p.evaluate(() => window.livre.app.bac.taille);
  verifier((t.colonnes - 1) * (t.lignes - 1) >= 4 * 6 * 4, `plan trop petit : ${t.colonnes} × ${t.lignes} points`);
  verifier(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'la page déborde en largeur');
  const petits = await p.$$eval('.camera-bac button, .palette-bac button[data-outil="choisir"]', (bs) => bs.filter((b) => b.getBoundingClientRect().height < 47.5).map((b) => b.textContent));
  verifier(!petits.length, `boutons de la vue trop petits : ${petits.join(', ')}`);

  await p.evaluate(() => window.livre.app.bac.S.scrollIntoView({ block: 'center' }));
  // 2. toucher un trait pose toujours une pièce (fil)
  await toucherEcran(...await milieu([1, 1], [2, 1]));
  verifier(await nb() === 1, `toucher un trait ne pose pas de fil (${await nb()} pièce)`);

  // 3. glisser sur le plan = déplacer la vue, sans poser de pièce
  let c0 = await cam();
  const [ax, ay] = await milieu([3, 2], [4, 2]);
  await glisser([ax, ay], [ax - 120, ay - 80]);
  let c1 = await cam();
  verifier(Math.abs((c1.x - c0.x) - 120 * c0.k) < 2 && Math.abs((c1.y - c0.y) - 80 * c0.k) < 2, `glisser ne déplace pas la vue comme le doigt (${JSON.stringify(c0)} → ${JSON.stringify(c1)})`);
  verifier(await nb() === 1, 'glisser sur le plan a posé une pièce');

  // 4. zoom à la molette (souris) autour de la flèche, ou à deux doigts (tactile)
  const [zx, zy] = await ecran(4, 3);
  if (!tactile) {
    c0 = await cam();
    await p.mouse.move(zx, zy); await p.mouse.wheel(0, -400); await p.waitForTimeout(150);
    c1 = await cam();
    verifier(c1.k < c0.k * 0.8, `la molette ne zoome pas (k ${c0.k} → ${c1.k})`);
    const [nx, ny] = await ecran(4, 3);
    verifier(Math.hypot(nx - zx, ny - zy) < 2, 'la molette ne zoome pas autour de la flèche');
    await p.mouse.wheel(0, 400); await p.waitForTimeout(100);
  } else {
    c0 = await cam();
    const s = await ctx.newCDPSession(p);
    const pts = (d) => [{ x: zx - d, y: zy, id: 1 }, { x: zx + d, y: zy, id: 2 }];
    await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(30) });
    for (let d = 35; d <= 90; d += 5) await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(d) });
    await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await s.detach(); await p.waitForTimeout(150);
    c1 = await cam();
    verifier(c1.k < c0.k * 0.5, `écarter deux doigts ne zoome pas (k ${c0.k} → ${c1.k})`);
    const [nx, ny] = await ecran(4, 3);
    verifier(Math.hypot(nx - zx, ny - zy) < 3, 'le zoom à deux doigts ne garde pas le point entre les doigts');
    verifier(await nb() === 1, 'le zoom à deux doigts a posé ou enlevé une pièce');
  }
  // ＋ et −
  c0 = await cam(); await p.click('[data-camera="plus"]'); c1 = await cam();
  verifier(c1.k < c0.k, '＋ ne zoome pas');
  await p.click('[data-camera="moins"]'); await p.click('[data-camera="moins"]'); await p.click('[data-camera="moins"]');
  verifier((await cam()).k > c1.k, '− ne dézoome pas');

  // 5. un circuit loin dans le coin, puis « Tout voir »
  await p.evaluate(async () => { const { PLANS } = await import('./rayons/robots/circuits/plans.js'); const b = window.livre.app.bac; b.charger(PLANS.parallele.map((x) => ({ ...x, de: [x.de[0] + 8, x.de[1] + 6], vers: [x.vers[0] + 8, x.vers[1] + 6] }))); });
  await p.evaluate(() => window.livre.app.bac.camera.voir([0, 0, 300, 200]));
  await p.click('[data-camera="tout"]'); await p.waitForTimeout(100);
  const dedans = await p.evaluate(([pas, marge]) => {
    const b = window.livre.app.bac; const [x, y, w, h] = b.S.getAttribute('viewBox').split(' ').map(Number);
    return b.pieces.every((q) => [q.de, q.vers].every(([i, j]) => { const X = marge + i * pas, Y = marge + j * pas; return X >= x && X <= x + w && Y >= y && Y <= y + h; }));
  }, [PAS, MARGE]);
  verifier(dedans, '« Tout voir » ne montre pas toutes les pièces');

  // 6. choisir plusieurs pièces au rectangle et les déplacer ensemble : les fils suivent, le calcul est le même
  const avant = await bilanParId();
  verifier(Object.values(avant).filter(([, al]) => al > 0.8).length === 2, 'le circuit parallèle n\'allume pas ses deux lampes');
  await p.click('[data-outil="choisir"]');
  const coin1 = await ecran(7.5, 5.5), coin2 = await ecran(12.5, 8.5);
  await glisser(coin1, coin2);
  const n = await nb();
  verifier((await p.evaluate(() => window.livre.app.bac.choix.length)) === n, `le rectangle ne choisit pas toutes les pièces (${await p.evaluate(() => window.livre.app.bac.choix.length)} sur ${n})`);
  // on attrape un fil du haut ([11,6]–[12,6]) et on emmène tout 2 cases à gauche, 1 en haut
  const position = () => p.evaluate(() => Object.fromEntries(window.livre.app.bac.pieces.map((x) => [x.id, [...x.de, ...x.vers].join(',')])));
  const pos0 = await position();
  await glisser(await milieu([11, 6], [12, 6]), await milieu([9, 5], [10, 5]), 10);
  const pos1 = await position();
  const tousBouges = Object.entries(pos0).every(([id, v]) => { const [a, b, c, d] = v.split(',').map(Number); return pos1[id] === [a - 2, b - 1, c - 2, d - 1].join(','); });
  verifier(tousBouges, 'les pièces choisies ne se sont pas déplacées ensemble de 2 cases à gauche et 1 en haut');
  memeCalcul(avant, await bilanParId(), 'déplacer tout le circuit');
  verifier(await nb() === n, 'déplacer tout le circuit a ajouté ou perdu des pièces');
  // une seule pièce encore branchée : la lampe du haut monte de 2 cases, des fils neufs la rattachent
  const avant2 = await bilanParId();
  await p.click('[data-choix="rien"]');
  await p.click('[data-camera="tout"]');
  await toucherEcran(...await milieu([8, 5], [9, 5])); // la lampe du haut, après le déplacement
  verifier((await p.evaluate(() => window.livre.app.bac.choix.length)) === 1, 'toucher une pièce avec « Choisir » ne la choisit pas');
  await glisser(await milieu([8, 5], [9, 5]), await milieu([8, 3], [9, 3]), 10);
  const haut = await p.evaluate(() => window.livre.app.bac.pieces.find((x) => x.type === 'lampe' && x.de[1] === 3));
  verifier(!!haut, 'la lampe choisie seule n\'est pas montée');
  memeCalcul(avant2, await bilanParId(), 'déplacer une lampe branchée (les fils suivent)', 0.01);
  verifier(await nb() > n, 'aucun fil neuf pour rattacher la lampe');
  // enlever le choix (2 pièces)
  await p.evaluate(() => { const b = window.livre.app.bac; b.choisir(b.trouver('lampe').map((x) => x.id)); });
  const n2 = await nb();
  await p.click('[data-choix="enlever"]');
  verifier(await nb() === n2 - 2, '« Enlever les 2 » n\'enlève pas les deux lampes');

  // 7. le circuit est gardé ; un ancien circuit (fait sur le plan 7 × 5) se recharge
  await p.evaluate(() => window.livre.app.bac.charger([{ type: 'fil', de: [0, 0], vers: [1, 0] }]));
  await p.reload({ waitUntil: 'networkidle' }); await aller(0);
  verifier(await nb() === 1, 'le circuit construit n\'est pas gardé');
  await p.evaluate(async () => {
    const { chemin } = await import('./rayons/robots/circuits/plans.js');
    // le tour le plus grand de l'ancien plan 7 × 5 (jusqu'au coin [6, 4])
    const tour = [[0, 2], [0, 0], [6, 0], [6, 4], [0, 4], [0, 2]].reduce((a, q, k, t) => { if (!k) return [q]; const [i, j] = t[k - 1]; const di = Math.sign(q[0] - i), dj = Math.sign(q[1] - j); let [x, y] = [i, j]; while (x !== q[0] || y !== q[1]) { x += di; y += dj; a.push([x, y]); } return a; }, []);
    window.livre.garder('plan', chemin(tour, { 4: { type: 'lampe' }, [tour.length - 2]: { type: 'pile', pile: 'plate', inverse: true } }));
  });
  await p.reload({ waitUntil: 'networkidle' }); await aller(0);
  const ancien = await p.evaluate(() => ({ n: window.livre.app.bac.pieces.length, lampe: window.livre.app.bac.bilan().pieces.find((x) => x.type === 'lampe')?.allume }));
  verifier(ancien.n === 20 && ancien.lampe > 0.5, `l'ancien circuit 7 × 5 ne se recharge pas (${JSON.stringify(ancien)})`);
  const tousVus = await p.evaluate(([pas, marge]) => { const b = window.livre.app.bac; const [x, y, w, h] = b.S.getAttribute('viewBox').split(' ').map(Number); return b.pieces.every((q) => [q.de, q.vers].every(([i, j]) => marge + i * pas >= x && marge + i * pas <= x + w && marge + j * pas >= y && marge + j * pas <= y + h)); }, [PAS, MARGE]);
  verifier(tousVus, 'au retour, la vue ne montre pas tout le circuit gardé');

  // 8. plein écran (ou repli « Agrandir »)
  await p.click('[data-camera="plein"]'); await p.waitForTimeout(300);
  const plein = await p.evaluate(() => ({ fs: !!document.fullscreenElement, agrandie: document.querySelector('.double-page').classList.contains('agrandie'), h: window.livre.app.bac.S.clientHeight }));
  verifier(plein.fs || plein.agrandie, 'le bouton plein écran ne fait rien');
  verifier(plein.h >= 300, `en plein écran, le plan est trop petit (${plein.h} px)`);
  if (plein.fs) { await p.click('[data-camera="plein"]'); await p.waitForTimeout(300); verifier(!(await p.evaluate(() => !!document.fullscreenElement)), 'on ne sort pas du plein écran'); }
  else await p.evaluate(() => window.livre.agrandir(false));

  // 9. les 9 défis, construits loin du coin (dans la place gagnée)
  await aller(1);
  const D = [6, 4];
  const defis = await p.evaluate(async (dec) => {
    const { PLANS, chemin, TOUR } = await import('./rayons/robots/circuits/plans.js');
    const lab = window.livre.app.labo;
    const loin = (c) => c.map((x) => (x.type === 'inverseur' ? { ...x, en: [x.en[0] + dec[0], x.en[1] + dec[1]] } : { ...x, de: [x.de[0] + dec[0], x.de[1] + dec[1]], vers: [x.vers[0] + dec[0], x.vers[1] + dec[1]] }));
    const poser = (c) => { const b = window.livre.app.bac; for (const x of loin(c)) b.poser(x); return b; };
    const PILE = { type: 'pile', pile: 'plate', inverse: true };
    const branche = (sp) => chemin([[1, 0], [1, 1], [2, 1], [3, 1], [4, 1]], sp);
    const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
    lab.choisir('lampe'); poser(PLANS.simple);
    lab.choisir('led'); poser(PLANS.led);
    lab.choisir('deux-fort'); poser(PLANS.parallele);
    lab.choisir('un-pour-deux'); { const b = poser([...chemin(TOUR, { 3: { type: 'lampe' }, 9: { type: 'interrupteur', ferme: false }, 11: PILE }), ...branche({ 2: { type: 'lampe' } })]); const i = b.trouver('interrupteur')[0]; b.toucherPiece(i.id); b.toucherPiece(i.id); }
    lab.choisir('escalier'); { const b = poser(PLANS.vaEtVient); const [i, j] = b.trouver('inverseur'); b.toucherPiece(i.id); b.toucherPiece(j.id); b.toucherPiece(i.id); }
    lab.choisir('moteur'); { const b = poser(chemin(TOUR, { 3: { type: 'moteur' }, 11: PILE })); b.retourner(b.trouver('moteur')[0].id); }
    lab.choisir('feu'); poser([...chemin(TOUR, { 2: { type: 'resistance', R: 470 }, 3: { type: 'led', couleur: 'rouge' }, 11: { type: 'pile', pile: 'neuf', inverse: true } }), ...branche({ 1: { type: 'resistance', R: 470 }, 2: { type: 'led', couleur: 'verte' } })]);
    lab.choisir('trois-volts'); { const b = poser([{ type: 'pile', pile: 'aa', de: [1, 0], vers: [2, 0] }, { type: 'pile', pile: 'aa', de: [2, 0], vers: [3, 0] }]); b.mesurerV([1 + dec[0], dec[1]], [3 + dec[0], dec[1]]); }
    lab.choisir('sonnette'); { const b = poser(chemin(TOUR, { 3: { type: 'buzzer' }, 9: { type: 'poussoir' }, 11: PILE })); b.toucherPiece(b.trouver('poussoir')[0].id); await attendre(1200); }
    return Object.keys(window.livre.reussites());
  }, D);
  const manque = ['lampe', 'led', 'deux-fort', 'un-pour-deux', 'escalier', 'moteur', 'feu', 'trois-volts', 'sonnette'].filter((x) => !defis.includes(x));
  verifier(!manque.length, `défis non reconnus : ${manque.join(', ')}`);
  return e;
}

(async () => {
  const [base, dossier] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  try {
    for (const T of TAILLES) {
      const ctx = await b.newContext({ viewport: T.viewport, hasTouch: !!T.hasTouch, isMobile: !!T.isMobile });
      const p = await ctx.newPage();
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      await p.goto(`${base}/livre.html?l=robots/labo-circuits`, { waitUntil: 'networkidle' });
      try { errs.push(...await essais(p, ctx, !!T.hasTouch)); } catch (x) { errs.push(`essais : ${x.message.split('\n')[0]}`); }
      if (dossier) await p.screenshot({ path: `${dossier}/labo-grand-${T.nom.replace(/[^0-9a-z×]+/gi, '-')}.png` });
      console.log(`${T.nom} : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
