// SPDX-License-Identifier: LGPL-3.0-or-later
// Les patrons de l'atelier BD (lot 2) : les scénarios de rayons/creer/CONCEPTION-PATRONS-BD.md (§ 6), rendus exécutables.
// Vrais gestes tactiles (CDP Input.dispatchTouchEvent) sur une tablette de 1024 × 768 (hasTouch), plus la vérification
// « tout en un toucher » (⭐, 📐 et ✔ Garder visibles sans défiler, cibles ≥ 44 px) à 1280 × 800 et 800 × 1200.
// usage : nice -n 19 ionice -c3 node tests/creer-bd-patrons.cjs http://127.0.0.1:PORT [dossier-captures]
const { chromium } = require('playwright');

const [base, dossier] = process.argv.slice(2);
const ADR = `${base}/livre.html?l=creer/atelier-bd`;
let echecs = 0, oks = 0;
const ok = (cond, msg) => { if (cond) oks++; else echecs++; console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); };

async function tablette(b, { W = 1024, H = 768 } = {}) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true });
  const p = await ctx.newPage();
  const erreurs = [];
  p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) erreurs.push(m.text()); });
  p.on('pageerror', (e) => erreurs.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
  const T = {
    ctx, p, erreurs,
    async ouvrir(url = `${ADR}#p1`) {
      await p.goto('about:blank'); // un vrai rechargement (pas une simple ancre)
      await p.goto(url, { waitUntil: 'networkidle' });
      await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc && document.querySelector('.bd-feuille svg'));
      await p.waitForTimeout(200);
    },
    async nouvelle(modele = 4) { await p.evaluate((m) => window.livre.app.nouvelleBD({ modele: m }), modele); await p.waitForTimeout(200); },
    async toucher(q) { await touch('touchStart', [q]); await touch('touchEnd', []); await p.waitForTimeout(150); },
    async centre(sel) { const r = await p.locator(sel).first().boundingBox({ timeout: 3000 }).catch(() => null); return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2, r } : null; },
    // comme un doigt : on fait d'abord venir le bouton à l'écran s'il est dans une liste qui défile
    async bouton(sel) { await p.locator(sel).first().scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {}); const c = await T.centre(sel); if (!c) { ok(false, `bouton absent : ${sel}`); return false; } await T.toucher(c); return true; },
    ecran: (x, y) => p.evaluate(([x, y]) => { const svg = document.querySelector('.bd-feuille > svg'); const q = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; }, [x, y]),
    pg: () => p.evaluate(() => JSON.parse(JSON.stringify(window.livre.app.doc.pages[window.livre.app.page]))),
    doc: () => p.evaluate(() => JSON.parse(JSON.stringify(window.livre.app.doc))),
    async caseEcran(i, fx = 0.5, fy = 0.5) { const c = (await T.pg()).cases[i]; return T.ecran(c.x + c.w * fx, c.y + c.h * fy); },
    outil: (id) => T.bouton(`.bd-outil[data-outil="${id}"]`),
    patrons: () => p.evaluate(async () => (await (await import('./rayons/creer/bd/stockage.js')).listePatrons())),
    presse: (sel) => p.evaluate((s) => document.querySelector(s)?.getAttribute('aria-pressed') === 'true', sel),
    /** Une case avec un décor « forêt », un héros (qui parle) et une bulle « Au secours ! » */
    remplirCase: (i) => p.evaluate(async (i) => {
      const a = window.livre.app, pg = a.doc.pages[a.page], c = pg.cases[i];
      if (!a.doc.personnages.length) a.doc.personnages.push({ id: 'p-heros', nom: 'Le héros' });
      pg.elements.push({ id: `f${i}`, type: 'fond', decor: 'foret', case: c.id, calque: 'fond' },
        { id: `h${i}`, type: 'personnage', persoId: a.doc.personnages[0].id, expression: 'joyeux', x: c.x + c.w * 0.1, y: c.y + c.h * 0.4, w: c.w * 0.3, h: c.h * 0.5, case: c.id, calque: 'dessin' },
        { id: `b${i}`, type: 'bulle', forme: 'parole', texte: 'Au secours !', x: c.x + c.w * 0.45, y: c.y + c.h * 0.08, w: c.w * 0.45, h: c.h * 0.25, queue: { x: c.x + c.w * 0.25, y: c.y + c.h * 0.45 }, police: 6, calque: 'bulles' });
      a.allerPage(a.page); await a.sauver();
    }, i),
  };
  return T;
}
const geo = (c) => [c.x, c.y, c.w, c.h].map((v) => Math.round(v * 10) / 10).join(',');
const dans = (b, c) => { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; return cx >= c.x - 0.01 && cx <= c.x + c.w + 0.01 && cy >= c.y - 0.01 && cy <= c.y + c.h + 0.01; };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  try {
    // ------------------------------------------------------------------ Tout en un toucher, aux trois tailles
    console.log('Tout en un toucher');
    for (const [W, H] of [[1280, 800], [1024, 768], [800, 1200]]) {
      const T = await tablette(b, { W, H });
      await T.ouvrir(); await T.nouvelle(4);
      for (const sel of ['.bd-garder', '.bd-patrons']) {
        const c = await T.centre(sel);
        ok(c && c.r.width >= 44 && c.r.height >= 44 && c.r.y >= 0 && c.r.y + c.r.height <= H && c.r.x + c.r.width <= W, `${W}×${H} : ${sel} visible sans défiler, ≥ 44 px`);
      }
      await T.outil('main'); await T.toucher(await T.caseEcran(0));
      await T.bouton('.bd-garder');
      const g = await T.centre('.bd-garder-ok');
      ok(g && g.r.height >= 44 && g.r.y + g.r.height <= H && await T.p.evaluate(() => { const o = document.querySelector('.bd-options'); const r = document.querySelector('.bd-garder-ok').getBoundingClientRect(), ro = o.getBoundingClientRect(); return r.bottom <= ro.bottom + 1 && r.top >= ro.top - 1; }), `${W}×${H} : ✔ Garder visible sans défiler`);
      const caches = await T.p.evaluate(() => { const ro = document.querySelector('.bd-options').getBoundingClientRect(); return [...document.querySelectorAll('.bd-garder-panneau button, .bd-garder-panneau input')].filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > ro.bottom + 1 || r.top < ro.top - 1; }).map((x) => x.textContent || x.className); });
      ok(caches.length === 0, `${W}×${H} : tout le panneau ⭐ se voit sans défiler ${caches.join(' | ')}`);
      const petits = await T.p.$$eval('.bd-garder-panneau button', (bs) => bs.filter((x) => { const r = x.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map((x) => x.textContent));
      ok(petits.length === 0, `${W}×${H} : boutons du panneau ⭐ ≥ 44 px ${petits.join(' | ')}`);
      if (dossier) await T.p.screenshot({ path: `${dossier}/patrons-garder-${W}x${H}.png` });
      await T.bouton('.bd-patrons');
      const petits2 = await T.p.$$eval('.bd-tiroir button', (bs) => bs.filter((x) => { const r = x.getBoundingClientRect(); return r.height && (r.width < 44 || r.height < 44); }).map((x) => x.textContent));
      ok(petits2.length === 0, `${W}×${H} : boutons du tiroir 📐 ≥ 44 px ${petits2.join(' | ')}`);
      if (dossier) await T.p.screenshot({ path: `${dossier}/patrons-tiroir-${W}x${H}.png` });
      ok(T.erreurs.length === 0, `${W}×${H} : aucune erreur console ${T.erreurs.join(' | ')}`);
      await T.ctx.close();
    }

    // ------------------------------------------------------------------ Le tiroir sans défilement : pages ◀ ▶, mémoire
    console.log('Le tiroir sans défilement');
    const sansDefiler = (T) => T.p.evaluate(() => { const o = document.querySelector('.bd-options'); return o.scrollHeight <= o.clientHeight + 1 && o.scrollWidth <= o.clientWidth + 1; });
    for (const [W, H] of [[1280, 800], [1024, 768], [800, 1200], [1024, 560]]) {
      const T = await tablette(b, { W, H });
      await T.ouvrir(); await T.nouvelle(4);
      await T.bouton('.bd-patrons');
      for (const n of ['case', 'bande', 'page', 'histoire']) {
        await T.bouton(`.bd-tiroir .bd-onglet[data-niveau="${n}"]`);
        ok(await sansDefiler(T), `${W}×${H}, onglet ${n} : aucune barre de défilement dans le tiroir`);
        ok(await T.p.locator('.bd-tiroir .bd-patron').count() >= 1 && /^page \d+\/\d+$/.test(await T.p.textContent('.bd-page-n')), `${W}×${H}, onglet ${n} : des patrons et « page n/N » (${await T.p.textContent('.bd-page-n')})`);
      }
      for (const sel of ['.bd-page-avant', '.bd-page-apres']) { const c = await T.centre(sel); ok(c && c.r.width >= 44 && c.r.height >= 44, `${W}×${H} : ${sel} ≥ 44 px`); }
      if (W === 1024 && H === 560) {
        // panneau étroit : la liste des cases tient sur plusieurs pages
        await T.bouton('.bd-tiroir .bd-onglet[data-niveau="case"]');
        const n1 = await T.p.textContent('.bd-page-n');
        const avant = await T.p.$$eval('.bd-tiroir .bd-patron', (xs) => xs.map((x) => x.dataset.patron).join(' '));
        ok(/^page 1\/[2-9]$/.test(n1) && await T.p.locator('.bd-page-avant').isDisabled(), `panneau étroit : plusieurs pages, ◀ grisé à la première (${n1})`);
        await T.bouton('.bd-page-apres');
        const apres = await T.p.$$eval('.bd-tiroir .bd-patron', (xs) => xs.map((x) => x.dataset.patron).join(' '));
        ok(/^page 2\//.test(await T.p.textContent('.bd-page-n')) && apres !== avant, `▶ montre la page 2 (${await T.p.textContent('.bd-page-n')})`);
        ok(await sansDefiler(T), 'page 2 : aucune barre de défilement');
        // mémoire : l'onglet et la page reviennent au rechargement
        await T.ouvrir();
        await T.bouton('.bd-patrons');
        ok(await T.presse('.bd-tiroir .bd-onglet[data-niveau="case"]') && /^page 2\//.test(await T.p.textContent('.bd-page-n')), `rechargement : onglet Case, page 2 gardés (${await T.p.textContent('.bd-page-n')})`);
        await T.bouton('.bd-tiroir .bd-onglet[data-niveau="bande"]');
        await T.ouvrir(); await T.bouton('.bd-patrons');
        ok(await T.presse('.bd-tiroir .bd-onglet[data-niveau="bande"]') && /^page 1\//.test(await T.p.textContent('.bd-page-n')), 'rechargement : l\'onglet Bande est gardé, à la page 1');
        // une valeur invalide ramène à la page 1 (onglet Case)
        await T.p.evaluate(() => window.livre.garder('tiroir-patrons', { onglet: 'n-importe', page: 99 }));
        await T.ouvrir(); await T.bouton('.bd-patrons');
        ok(await T.presse('.bd-tiroir .bd-onglet[data-niveau="case"]') && /^page 1\//.test(await T.p.textContent('.bd-page-n')), 'valeur invalide : onglet Case, page 1');
        await T.p.evaluate(() => window.livre.garder('tiroir-patrons', { onglet: 'case', page: 99 }));
        await T.ouvrir(); await T.bouton('.bd-patrons');
        ok(/^page 1\//.test(await T.p.textContent('.bd-page-n')), 'page trop grande : page 1');
      }
      if (dossier) await T.p.screenshot({ path: `${dossier}/patrons-pages-${W}x${H}.png` });
      ok(T.erreurs.length === 0, `${W}×${H} : aucune erreur console ${T.erreurs.join(' | ')}`);
      await T.ctx.close();
    }

    // ------------------------------------------------------------------ Garder
    console.log('Garder comme patron');
    {
      const T = await tablette(b);
      await T.ouvrir(); await T.nouvelle(4);
      await T.remplirCase(0);
      const avant = await T.doc();
      // Scénario : Garder une case comme patron en deux touchers
      await T.outil('main');
      await T.toucher(await T.caseEcran(0, 0.8, 0.9));
      await T.bouton('.bd-garder');
      ok(await T.presse('.bd-garder-panneau .bd-onglet[data-niveau="case"]'), 'une case choisie → l\'onglet « Case » est déjà choisi');
      await T.bouton('.bd-garder-ok');
      let l = await T.patrons();
      ok(l.length === 1 && l[0].niveau === 'case', `« 📐 Mes patrons » a 1 patron de case (${l.map((x) => x.niveau)})`);
      const d = await T.doc();
      ok(JSON.stringify(d.pages) === JSON.stringify(avant.pages) && JSON.stringify(d.personnages) === JSON.stringify(avant.personnages), 'garder un patron ne change pas la BD');
      // Scénario : par défaut, forme et décors gardés, bulles vidées, héros → emplacement « qui parle »
      const pt = l[0];
      ok(pt.garde.forme && pt.garde.decors && !pt.garde.personnages && pt.garde.bulles === 'vides', `cases cochées par défaut ${JSON.stringify(pt.garde)}`);
      ok(pt.case && pt.case.elements.some((e) => e.type === 'fond' && e.decor === 'foret'), 'le patron garde le décor « forêt »');
      ok(pt.case.emplacements.some((e) => e.type === 'personnage' && /parle/.test(e.aide)), `le patron a un emplacement « ici, un personnage qui parle » ${JSON.stringify(pt.case.emplacements)}`);
      ok(pt.case.elements.some((e) => e.type === 'bulle' && e.texte === '') && pt.case.emplacements.some((e) => e.type === 'texte'), 'le patron a une bulle vide et un emplacement « ici, ce qu\'il dit »');
      ok(!pt.case.elements.some((e) => e.type === 'personnage'), 'le héros n\'est pas gardé (case décochée)');
      // Cocher « les personnages » et « avec le texte »
      await T.toucher(await T.caseEcran(0, 0.8, 0.9));
      await T.bouton('.bd-garder');
      await T.bouton('.bd-garde[data-garde="personnages"]');
      await T.bouton('.bd-garde-bulles[data-v="texte"]');
      await T.bouton('.bd-garder-ok');
      l = await T.patrons();
      const pt2 = l.find((x) => x.id !== pt.id);
      ok(pt2 && pt2.case.elements.some((e) => e.type === 'personnage' && e.perso) && pt2.case.elements.some((e) => e.type === 'bulle' && e.texte === 'Au secours !'), 'cochés : le héros (fiche copiée) et le texte de la bulle sont gardés');
      // Scénario : le même geste garde une page quand rien n'est choisi
      await T.bouton('.bd-fini');
      await T.outil('crayon');
      await T.bouton('.bd-garder');
      ok(await T.presse('.bd-garder-panneau .bd-onglet[data-niveau="page"]'), 'rien de choisi → l\'onglet « Page » est déjà choisi');
      ok(await T.p.locator('.bd-feuille .bd-garde-zone').count() >= 1, 'ce qui sera gardé est entouré sur la feuille');
      await T.bouton('.bd-garder-ok');
      l = await T.patrons();
      const pp = l.find((x) => x.niveau === 'page');
      // Scénario : un patron de page est fait de patrons de case
      ok(pp && pp.page.cases.length === 4 && pp.page.cases.every((c) => c.case && Array.isArray(c.case.elements)), 'le patron de page a 4 patrons de case');
      // Scénario : garder une bande de cases voisines
      await T.nouvelle('bande4');
      await T.outil('main');
      await T.toucher(await T.caseEcran(1, 0.5, 0.7));
      await T.bouton('.bd-garder');
      await T.bouton('.bd-garder-panneau .bd-onglet[data-niveau="bande"]');
      await T.bouton('.bd-nombre-plus');
      ok(await T.p.locator('.bd-feuille .bd-garde-zone').count() === 3, `la bande entoure 3 cases (${await T.p.locator('.bd-feuille .bd-garde-zone').count()})`);
      await T.bouton('.bd-garder-ok');
      l = await T.patrons();
      ok(l.filter((x) => x.niveau === 'bande').length === 1 && l.find((x) => x.niveau === 'bande').bande.cases.length === 3, 'onglet « Bande » : 1 patron de 3 cases');
      // une histoire : toutes les pages
      await T.p.evaluate(() => window.livre.app.ajouterPage());
      await T.bouton('.bd-garder');
      await T.bouton('.bd-garder-panneau .bd-onglet[data-niveau="histoire"]');
      await T.bouton('.bd-garder-ok');
      l = await T.patrons();
      ok(l.some((x) => x.niveau === 'histoire' && x.histoire.pages.length === 2), 'onglet « Histoire » : les 2 pages');
      ok(T.erreurs.length === 0, `aucune erreur console ${T.erreurs.join(' | ')}`);
      await T.ctx.close();
    }

    // ------------------------------------------------------------------ Le tiroir, poser, remplir
    console.log('Le tiroir « 📐 Mes patrons », poser, remplir');
    {
      const T = await tablette(b);
      await T.ouvrir(); await T.nouvelle(4);
      // le tiroir : 4 onglets, des tout prêts
      await T.bouton('.bd-patrons');
      ok(await T.p.locator('.bd-tiroir .bd-onglet').count() === 4, 'le tiroir a 4 onglets');
      for (const n of ['case', 'bande', 'page', 'histoire']) {
        await T.bouton(`.bd-tiroir .bd-onglet[data-niveau="${n}"]`);
        ok(await T.p.locator('.bd-tiroir .bd-patron[data-tout-pret]').count() >= 2, `onglet ${n} : au moins 2 patrons tout prêts`);
      }
      // Scénario : poser un patron de case, un toucher pour choisir, un pour placer
      await T.bouton('.bd-tiroir .bd-onglet[data-niveau="case"]');
      const avant = await T.pg();
      await T.bouton('.bd-tiroir .bd-patron[data-patron="gros-plan-peur"]');
      ok(await T.presse('.bd-tiroir .bd-patron[data-patron="gros-plan-peur"]'), 'le patron touché est choisi');
      await T.toucher(await T.caseEcran(2));
      let apres = await T.pg();
      const k3 = apres.cases[2];
      ok((apres.emplacements || []).some((e) => e.case === k3.id && e.type === 'personnage'), 'la case 3 a les emplacements du patron');
      ok(apres.elements.every((e) => e.case === k3.id || dans(e, k3)), 'ce qui est posé est dans la case 3');
      ok(JSON.stringify(apres.cases) === JSON.stringify(avant.cases), 'les cases n\'ont pas changé');
      ok(await T.p.locator('.bd-feuille .bd-emplacement').count() >= 1, 'les emplacements sont dessinés sur la feuille');
      await T.bouton('.bd-annuler');
      ok(JSON.stringify(await T.pg()) === JSON.stringify(avant), 'Annuler : la page est comme avant');
      // Scénario : un patron de case se met à l'échelle de la case touchée (modèle « Grande case + 3 »)
      await T.nouvelle('grand-haut');
      await T.bouton('.bd-patrons');
      await T.bouton('.bd-tiroir .bd-onglet[data-niveau="case"]');
      await T.bouton('.bd-tiroir .bd-patron[data-patron="deux-qui-parlent"]');
      await T.toucher(await T.caseEcran(0));
      apres = await T.pg();
      const g = apres.cases[0];
      const bulles = apres.elements.filter((e) => e.type === 'bulle');
      const slotsP = (apres.emplacements || []).filter((e) => e.type === 'personnage');
      ok(bulles.length === 2 && bulles.every((e) => dans(e, g)) && bulles[0].w > g.w * 0.2, 'les bulles s\'étirent avec la grande case');
      ok(slotsP.length === 2 && slotsP.every((s) => Math.abs(s.w / s.h - slotsP[0].w / slotsP[0].h) < 0.01 && s.h > s.w), 'les emplacements des héros gardent leurs proportions');
      // Scénario : remplir un emplacement « ici, un personnage qui parle »
      await T.p.evaluate(async () => { const S = await import('./rayons/creer/bd/stockage.js'); await S.ecrire('persos', 'p-mon-heros', { id: 'p-mon-heros', nom: 'Mon héros' }); });
      await T.p.evaluate(() => window.livre.app.rechargerPersos());
      const slot = slotsP[0];
      await T.bouton(`.bd-feuille .bd-emplacement[data-emplacement="${slot.id}"]`);
      ok(await T.presse('.bd-outil[data-outil="personnage"]'), 'toucher l\'emplacement choisit l\'outil « Héros »');
      await T.bouton('.bd-perso[data-perso="p-mon-heros"]');
      apres = await T.pg();
      const h = apres.elements.find((e) => e.type === 'personnage');
      ok(h && Math.abs(h.x - slot.x) < 0.5 && Math.abs(h.w - slot.w) < 0.5, `le héros est posé dans le rectangle de l'emplacement ${h && geo(h)} / ${geo(slot)}`);
      ok(!(apres.emplacements || []).some((e) => e.id === slot.id), 'l\'emplacement a disparu');
      // remplir « ici, ce qu'il dit » : la bulle est choisie, le texte s'écrit
      const slotT = (apres.emplacements || []).find((e) => e.type === 'texte');
      ok(!!slotT, 'il reste un emplacement « ce qu\'il dit »');
      if (slotT) {
        await T.bouton(`.bd-feuille .bd-emplacement[data-emplacement="${slotT.id}"]`);
        ok(await T.p.locator('.bd-texte').isVisible(), 'toucher « ce qu\'il dit » ouvre le texte de la bulle');
        await T.p.keyboard.type('Bonjour');
        apres = await T.pg();
        ok(!(apres.emplacements || []).some((e) => e.id === slotT.id) && apres.elements.some((e) => e.type === 'bulle' && /Bonjour/.test(e.texte)), 'la bulle est écrite et l\'emplacement a disparu');
      }
      // Scénario : les emplacements ne s'impriment pas
      ok(await T.p.evaluate(async () => { const F = await import('./rayons/creer/bd/format.js'); const s = F.svgPage(window.livre.app.doc, { page: window.livre.app.page }); return !/emplacement|ici, /.test(s); }), 'les emplacements ne sont pas dans le dessin de la page (PNG, impression)');
      // Scénario : poser un patron de page ajoute une page sans en écraser
      await T.nouvelle(4);
      await T.p.evaluate(() => window.livre.app.ajouterPage());
      await T.p.evaluate(() => window.livre.app.allerPage(0));
      const ancienne2 = (await T.doc()).pages[1];
      await T.bouton('.bd-patrons');
      await T.bouton('.bd-tiroir .bd-onglet[data-niveau="page"]');
      await T.bouton('.bd-tiroir .bd-patron[data-patron="cinq-etapes"]');
      await T.bouton('.bd-vignette-page:nth-child(1)');
      let d = await T.doc();
      ok(d.pages.length === 3, `poser une page : la BD a 3 pages (${d.pages.length})`);
      const textes = d.pages[1].elements.filter((e) => e.type === 'recitatif').map((e) => e.texte);
      ok(d.pages[1].cases.length === 5 && textes[0] === 'Il était une fois…' && textes.at(-1) === 'Finalement…', `la page 2 a 5 cases, de « Il était une fois… » à « Finalement… » (${textes.join(' / ')})`);
      ok(JSON.stringify(d.pages[2]) === JSON.stringify(ancienne2), 'la page qui était la 2 est maintenant la 3, sans changement');
      // Scénario : poser une bande remplace une rangée de cases, et Annuler la remet
      await T.nouvelle(6);
      const avant6 = await T.pg();
      await T.bouton('.bd-patrons');
      await T.bouton('.bd-tiroir .bd-onglet[data-niveau="bande"]');
      await T.bouton('.bd-tiroir .bd-patron[data-patron="la-surprise"]');
      await T.toucher(await T.caseEcran(2));
      apres = await T.pg();
      const y2 = avant6.cases[2].y;
      const rangee = apres.cases.filter((c) => Math.abs(c.y - y2) < 1).sort((a, b) => a.x - b.x);
      ok(apres.cases.length === 7 && rangee.length === 3 && rangee[0].w < rangee[2].w && Math.abs(rangee[0].w - rangee[1].w) < 0.5, `la 2e rangée a 3 cases : petite, petite, grande (${rangee.map((c) => Math.round(c.w)).join(', ')})`);
      await T.bouton('.bd-annuler');
      ok(JSON.stringify(await T.pg()) === JSON.stringify(avant6), 'Annuler : la page est comme avant');
      // Scénario : poser un patron d'histoire ajoute ses pages à la fin
      await T.nouvelle(4);
      await T.bouton('.bd-patrons');
      await T.bouton('.bd-tiroir .bd-onglet[data-niveau="histoire"]');
      await T.bouton('.bd-tiroir .bd-patron[data-patron="trois-pages"]');
      await T.bouton('.bd-poser-fin');
      ok((await T.doc()).pages.length === 4, `histoire : la BD a 4 pages (${(await T.doc()).pages.length})`);
      // Scénario : un patron tout prêt dit de quel livre il vient
      await T.bouton('.bd-tiroir .bd-onglet[data-niveau="page"]');
      await T.bouton('.bd-tiroir .bd-patron[data-patron="cinq-etapes"]');
      ok(/Le chemin d'une histoire/.test(await T.p.textContent('.bd-tiroir')), 'le tiroir dit « Le chemin d\'une histoire »');
      await T.bouton('.bd-patron-livre');
      await T.p.waitForFunction(() => /histoire-chemin/.test(location.search) && window.livre && window.livre.pages, null, { timeout: 8000 }).catch(() => {});
      ok(/l=creer\/histoire-chemin/.test(T.p.url()) && /#p1$/.test(T.p.url()), `📖 ouvre « Les cinq étapes » du livre (${T.p.url()})`);
      ok(T.erreurs.length === 0, `aucune erreur console ${T.erreurs.join(' | ')}`);
      await T.ctx.close();
    }

    // ------------------------------------------------------------------ Un livre ouvre l'atelier avec un patron prêt à poser
    console.log('Les livres');
    {
      const T = await tablette(b);
      await T.p.goto(`${base}/livre.html?l=creer/raconter-images#p9`, { waitUntil: 'networkidle' });
      await T.p.waitForFunction(() => window.livre && window.livre.app);
      ok(await T.bouton('.bd-lien-patron'), 'la page « Une grande case pour le grand moment » a « Montre-moi ce patron dans l\'atelier »');
      await T.p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.etat && window.livre.app.etat.pose, null, { timeout: 10000 }).catch(() => {});
      ok(/atelier-bd/.test(T.p.url()) && !/patron=/.test(T.p.url()), `l'atelier BD est ouvert (adresse nettoyée) ${T.p.url()}`);
      ok(await T.presse('.bd-tiroir .bd-onglet[data-niveau="page"]') && await T.presse('.bd-tiroir .bd-patron[data-patron="grande-case"]'), 'le tiroir est sur « Page » avec « La grande case du grand moment » choisi');
      await T.p.goto(`${base}/livre.html?l=creer/histoire-chemin#p1`, { waitUntil: 'networkidle' });
      ok(await T.p.locator('.bd-lien-patron').count() === 1, '« Le chemin d\'une histoire » a son lien vers un patron');
      ok(T.erreurs.length === 0, `aucune erreur console ${T.erreurs.join(' | ')}`);
      await T.ctx.close();
    }

    // ------------------------------------------------------------------ Par joueur, Mes projets, jeter, verrou
    console.log('Par joueur et dans Mes projets');
    {
      const T = await tablette(b);
      await T.ouvrir(); await T.nouvelle(4);
      await T.outil('main');
      await T.toucher(await T.caseEcran(0));
      await T.bouton('.bd-garder');
      await T.p.fill('.bd-garder-nom', 'La case du phare');
      await T.bouton('.bd-garder-ok');
      await T.ouvrir();
      ok((await T.patrons()).some((x) => x.nom === 'La case du phare'), 'après rechargement, le patron est toujours là');
      await T.bouton('.bd-patrons');
      ok(await T.p.locator('.bd-tiroir .bd-patron:not([data-tout-pret])').count() === 1, '« 📐 Mes patrons » le montre dans « Les miens »');
      await T.bouton('.projets-bouton');
      await T.p.waitForSelector('.projets-fenetre .projet-carte');
      ok(/Mes patrons/.test(await T.p.textContent('.projets-fenetre')) && await T.p.locator('.projets-fenetre .bd-patron-carte').count() === 1, '« 💾 Mes projets » montre le patron sous « 📐 Mes patrons »');
      // poser ce patron, puis le jeter : la case ne change pas
      await T.bouton('.projets-fermer');
      await T.bouton('.bd-patrons');
      await T.bouton('.bd-tiroir .bd-patron:not([data-tout-pret])');
      await T.toucher(await T.caseEcran(1));
      const pose = await T.pg();
      await T.bouton('.projets-bouton');
      await T.p.waitForSelector('.projets-fenetre .bd-patron-carte');
      await T.bouton('.bd-patron-carte .bd-patron-jeter');
      await T.bouton('.bd-patron-carte .bd-patron-jeter');
      ok((await T.patrons()).length === 0, 'deux touchers sur 🗑 jettent le patron');
      await T.bouton('.projets-fermer');
      ok(JSON.stringify(await T.pg()) === JSON.stringify(pose), 'jeter un patron ne change aucune BD');
      // verrouillé : ne se jette pas
      await T.outil('main');
      await T.toucher(await T.caseEcran(0));
      await T.bouton('.bd-garder'); await T.bouton('.bd-garder-ok');
      await T.bouton('.projets-bouton');
      await T.p.waitForSelector('.projets-fenetre .bd-patron-carte');
      await T.bouton('.bd-patron-carte .bd-patron-verrou');
      ok(await T.p.locator('.bd-patron-carte .bd-patron-jeter').isDisabled(), 'un patron 🔒 ne se jette pas');
      await T.bouton('.projets-fermer');
      // Bob ne voit pas les patrons d'Alice
      const alice = await T.p.evaluate(() => Profils.actif().id);
      await T.p.evaluate(() => { const j = Profils.creer({ nom: 'Bob' }); Profils.choisir(j.id); });
      await T.ouvrir();
      ok((await T.patrons()).length === 0, 'Bob n\'a aucun patron à lui');
      await T.p.evaluate((id) => Profils.choisir(id), alice);
      await T.ouvrir();
      ok((await T.patrons()).length === 1, 'Alice retrouve son patron');
      ok(T.erreurs.length === 0, `aucune erreur console ${T.erreurs.join(' | ')}`);
      await T.ctx.close();
    }

    // ------------------------------------------------------------------ Une BD sans patron est inchangée
    console.log('Compatibilité');
    {
      const T = await tablette(b);
      await T.ouvrir();
      const r = await T.p.evaluate(async () => {
        const F = await import('./rayons/creer/bd/format.js');
        const d = F.nouveauDocument({ titre: 'Avant les patrons', modele: 3 });
        d.pages[0].elements.push({ id: 'b', type: 'bulle', texte: 'Coucou', x: 20, y: 20, w: 40, h: 20 });
        const n = F.normaliserDocument(d);
        return { pareil: JSON.stringify(F.normaliserDocument(n)) === JSON.stringify(n), sansCle: !('emplacements' in n.pages[0]), lien: (await F.encoderDoc(n)) === (await F.encoderDoc(F.normaliserDocument(n))) };
      });
      ok(r.pareil && r.sansCle && r.lien, `une BD d'avant reste identique, octet pour octet, et son adresse #bd= aussi ${JSON.stringify(r)}`);
      await T.ctx.close();
    }
  } catch (x) { echecs++; console.log('ERREUR', x); } finally { await b.close(); }
  console.log(echecs ? `${echecs} échec(s), ${oks} vérifications justes` : `tout est juste (${oks} vérifications)`);
  process.exit(echecs ? 1 : 0);
})();
