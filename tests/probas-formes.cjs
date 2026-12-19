// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La forme des dés » (rayon Probabilités) dans Chromium : chaque page, chaque « Montre-moi »,
// la vue 3D qu'on tourne au doigt (glissé), le pliage autour d'un coin, le lancer du dé long et la simulation.
// usage : node tests/probas-formes.cjs http://127.0.0.1:8851 [largeur hauteur] [dossier-captures]
//         sans largeur : essaie 1280×800, 1024×768 et 800×1200.
const { chromium } = require('playwright');
(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const verifier = (cond, msg, errs) => { if (!cond) errs.push('échec : ' + msg); };
  try {
    for (const [L, H] of tailles) {
      const p = await b.newPage({ viewport: { width: L, height: H } });
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      await p.goto(`${base}/livre.html?l=probabilites/forme-des#p1`, { waitUntil: 'networkidle' });
      const n = await p.evaluate(() => window.livre.pages.length);
      verifier(n >= 12, `au moins 12 pages (${n})`, errs);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(150);
        // la vue 3D est là, avec une taille, et un dessin (pixels non vides)
        const vue = await p.evaluate(() => { const c = document.querySelector('.appli canvas.vue3d'); if (!c) return null; const r = c.getBoundingClientRect(); const copie = document.createElement('canvas'); copie.width = c.width; copie.height = c.height; const cc = copie.getContext('2d', { willReadFrequently: true }); cc.drawImage(c, 0, 0); const d = cc.getImageData(0, 0, c.width, c.height).data; let plein = 0; for (let k = 3; k < d.length; k += 16) if (d[k] > 0) plein++; return { l: r.width, h: r.height, plein }; });
        verifier(vue && vue.l > 150 && vue.h > 150, `page ${i + 1} : vue 3D visible (${JSON.stringify(vue)})`, errs);
        verifier(vue && vue.plein > 100, `page ${i + 1} : la vue 3D dessine quelque chose`, errs);
        // la page ne déborde pas en largeur
        const deborde = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        verifier(!deborde, `page ${i + 1} : pas de défilement horizontal`, errs);
        // hypothèse d'abord (19/12) : on répond d'abord à « 🔬 Mon hypothèse », les « Montre-moi » de la réponse s'ouvrent ensuite
        await p.evaluate(async () => { for (const x of document.querySelectorAll('.texte .hypothese')) { const h = x.hypothese; if (h && h.etat === 'question') { const o = h.options; await h.parier(o.nombre ? o.nombre.depart : o.choix[0].v, null); } } });
        for (const bt of await p.$$('.texte button[data-action]')) {
          if (await bt.isVisible() && await bt.isEnabled()) { await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(250); }
        }
        await p.waitForTimeout(400);
        if (dossier) await p.screenshot({ path: `${dossier}/forme-des-p${i + 1}-${L}x${H}.png` });
      }
      // tourner au doigt : un glissé sur la vue change l'orientation
      await p.evaluate(() => window.livre.allerA(0));
      await p.waitForTimeout(200);
      const c = await p.$('.appli canvas.vue3d');
      await c.scrollIntoViewIfNeeded();
      const r = await c.boundingBox();
      const avant = await p.evaluate(() => window.livre.app.vue.etat());
      await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await p.mouse.down();
      for (let k = 1; k <= 12; k++) await p.mouse.move(r.x + r.width / 2 + k * 8, r.y + r.height / 2 + k * 3);
      await p.mouse.up();
      const apres = await p.evaluate(() => window.livre.app.vue.etat());
      verifier(apres.tours >= 10 && apres.orientation.some((x, k) => Math.abs(x - avant.orientation[k]) > 0.05), 'le glissé fait tourner le solide', errs);
      verifier(await p.evaluate(() => !document.querySelector('[data-quand="tourne"]').classList.contains('cache')), 'le texte réagit quand on a tourné le dé', errs);
      // plier 3 pentagones : le coin se referme ; 6 triangles : impossible
      await p.evaluate(() => window.livre.allerA(3));
      await p.evaluate(() => { window.livre.app.sommet(5, 3); return window.livre.app.plier(); });
      const plie = await p.evaluate(() => ({ t: window.livre.app.t, s: window.livre.app.etatSommet.theta }));
      verifier(plie.t === 1 && Math.abs(plie.s * 180 / Math.PI - 69.09) < 0.1, `3 pentagones pliés (${JSON.stringify(plie)})`, errs);
      await p.evaluate(() => window.livre.app.sommet(3, 6));
      verifier(await p.evaluate(() => window.livre.app.btnPlier.disabled), '6 triangles : « Plier » désactivé', errs);
      // familles : le curseur n change le nombre de faces
      await p.evaluate(() => window.livre.allerA(6));
      const curseur = await p.$('.appli input[type="range"]');
      await curseur.fill('9');
      verifier(await p.evaluate(() => window.livre.app.forme.faces.length === 18), 'curseur n = 9 → 18 faces', errs);
      // dé long : un lancer donne un résultat entre 1 et n, et la simulation compte
      await p.evaluate(() => window.livre.allerA(14));
      await p.evaluate(() => window.livre.app.lancerLong());
      const res = await p.evaluate(() => ({ v: window.livre.app.dernier, n: window.livre.app.n, total: window.livre.app.sim.etat().lancers ?? null }));
      verifier(res.v >= 1 && res.v <= res.n, `lancer du dé long : ${JSON.stringify(res)}`, errs);
      console.log(`${L}×${H} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
