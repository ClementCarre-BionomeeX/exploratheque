// SPDX-License-Identifier: LGPL-3.0-or-later
// Téléphone : une page atteinte en feuilletant (▶ depuis la page 1) est réglée exactement comme la même page ouverte seule.
// Bug vu au relevé du 22/12 (unités SI p. 6 en 915×412, vrai ou utile p. 9 en 740×360) : bandeau « tablette » en
// feuilletant, pas en ouvrant la page seule. Causes : la galerie de la page d'avant restait feuilletée en douce (ses
// cartes cachées, ses boutons ◀ ▶ visibles) et le panneau ouvert à la page d'avant restait ouvert (commun/telephone.js).
// usage : node tests/telephone-feuilleter.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8790';
const CAS = [['science/unites-si', 6, 915, 412], ['science/vrai-ou-utile', 9, 740, 360], ['science/unites-si', 6, 360, 740], ['robots/memoire', 4, 740, 360]];
const ETAT = () => {
  const d = document.querySelector('.page-droite'), a = document.querySelector('.appli');
  const bd = document.querySelector('[data-tel="bandeau-tablette"]');
  return {
    defile: Math.max(0, d.scrollHeight - d.clientHeight - 1),
    bandeau: !!bd && !bd.hidden,
    echelle: a.style.zoom || '1',
    panneaux: [...document.querySelectorAll('.tel-panneaux:not([hidden]) [role="tab"]:not([hidden])')].map((t) => t.textContent + (t.getAttribute('aria-selected') === 'true' ? '*' : '')).join(' / '),
    galerie: (document.querySelector('.tel-galerie-pages:not([hidden]) .tel-galerie-num') || {}).textContent || '',
  };
};
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  const erreurs = [];
  for (const [livre, page, w, h] of CAS) {
    const etats = {};
    for (const mode of ['feuilletée', 'seule']) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => erreurs.push(`${livre} ${mode} : ${e.message}`));
      await p.goto(`${base}/livre.html?l=${livre}#p${mode === 'seule' ? page : 1}`, { waitUntil: 'networkidle' });
      await p.waitForTimeout(400);
      await p.click('[data-tel="onglet-faire"]');
      if (mode === 'feuilletée') for (let n = 0; n < 200 && (await p.evaluate(() => window.livre.page)) < page - 1; n++) { await p.click('[data-tel="suivant"]'); await p.waitForTimeout(500); }
      await p.waitForTimeout(1500);
      etats[mode] = await p.evaluate(ETAT);
      await ctx.close();
    }
    const ou = `${livre} p${page} ${w}×${h}`;
    const [f, s] = [etats['feuilletée'], etats.seule];
    console.log(`${ou} : feuilletée ${JSON.stringify(f)} — seule ${JSON.stringify(s)}`);
    if (JSON.stringify(f) !== JSON.stringify(s)) erreurs.push(`${ou} : pas réglée pareil en feuilletant et ouverte seule`);
    if (f.bandeau || f.defile) erreurs.push(`${ou} : en feuilletant, ${f.bandeau ? 'bandeau « tablette »' : `« Faire » défile de ${f.defile} px`}`);
  }
  await b.close();
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
