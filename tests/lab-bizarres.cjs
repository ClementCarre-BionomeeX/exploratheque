// SPDX-License-Identifier: LGPL-3.0-or-later
// Les « labyrinthes bizarres » : automate, hilbert, fractal, tresse, unicursal.
//  (1) chaque page, chaque « Montre-moi », aux 3 tailles : aucune erreur console ; « hypothèse d'abord » (19/12) :
//      sur chaque page, les « Montre-moi » rangés sous une hypothèse sont cachés avant le verrou ; on verrouille
//      chaque hypothèse (1re carte ou nombre proposé), puis on touche tous les « Montre-moi » ;
//  (2) les fabrications ont bien les propriétés annoncées, sur plusieurs tailles et graines ;
//  (3) les 4 réparations de l'automate finissent toujours tout relié, avec un chemin entrée → sortie.
// usage : node tests/lab-bizarres.cjs http://127.0.0.1:8797 [dossier captures]
const { chromium } = require('playwright');
const fs = require('fs');

const base = process.argv[2] || 'http://127.0.0.1:8797';
const dossier = process.argv[3] || null;
const IDS = ['automate', 'hilbert', 'fractal', 'tresse', 'unicursal', 'secret'];
const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
let echecs = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); if (!cond) echecs++; };

(async () => {
  if (dossier) fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  try {
    // (1) pages, boutons « Montre-moi », quelques « Suivant ▶ » des lecteurs
    for (const id of IDS) {
      for (const [w, h] of TAILLES) {
        const ctx = await b.newContext({ viewport: { width: w, height: h } });
        const p = await ctx.newPage();
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
        p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
        await p.goto(`${base}/livre.html?l=labyrinthes/${id}`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(100);
          // hypothèse d'abord : les « Montre-moi » de la réponse sont cachés, puis on verrouille chaque hypothèse
          for (const bt of await p.$$('.texte [data-quand^="hypothese-"] button.montre')) {
            if (await bt.isVisible() && !(await p.$('.texte [data-hypothese] .hyp-comparaison'))) errs.push(`p${i + 1} : un « Montre-moi » de la réponse est visible avant le verrou`);
          }
          for (const boite of await p.$$('.texte .hypothese')) {
            if (await boite.$('.hyp-comparaison')) continue;
            const carte = await boite.$('.hyp-carte:not([disabled])');
            if (carte) await carte.click();
            const verrou = await boite.$('.hyp-verrou');
            if (verrou) await verrou.click();
            try { await boite.waitForSelector('.hyp-comparaison', { timeout: 10000 }); } catch { errs.push(`p${i + 1} : pas de comparaison après le verrou`); }
          }
          for (const bt of await p.$$('.texte button.montre')) { if (!(await bt.isVisible())) continue; await bt.click(); await p.waitForTimeout(200); }
          for (let k = 0; k < 3; k++) {
            const s = await p.$('.page-droite .etabli-barre button.principal:not([disabled])');
            if (s && await s.isVisible()) await s.click();
          }
          await p.waitForTimeout(150);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-${w}x${h}-p${i + 1}.png` });
        }
        ok(!errs.length, `${id} ${w}×${h} : ${n} pages, ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        await ctx.close();
      }
    }

    // (2) et (3) : les propriétés, calculées dans la page avec les modules du rayon
    const ctx = await b.newContext();
    const p = await ctx.newPage();
    await p.goto(`${base}/livre.html?l=labyrinthes/automate`, { waitUntil: 'networkidle' });
    const r = await p.evaluate(async () => {
      const R = './rayons/labyrinthes/boite/';
      const { analyser } = await import(`${R}modele.js`);
      const { hasardGraine } = await import('./commun/outils.js');
      const B = await import(`${R}bizarres.js`);
      const H = await import(`${R}methodes/hilbert.js`);
      const F = await import(`${R}methodes/fractal.js`);
      const U = await import(`${R}methodes/unicursal.js`);
      const T = await import(`${R}methodes/tresse.js`);
      const C = await import(`${R}cellules.js`);
      const { derouler } = await import(`${R}methode.js`);
      const res = [];
      // Hilbert : un seul couloir de A1 au coin en haut à droite, chaque case une fois
      for (let n = 1; n <= 5; n++) {
        const lab = H.labHilbert(n); const o = H.ordreHilbert(n); const t = 2 ** n;
        res.push([`hilbert niveau ${n} : un seul couloir, ${lab.n} cases une fois chacune`, B.jugerCouloir(lab, 0, t - 1).ok && new Set(o.map(String)).size === lab.n]);
      }
      // Fractal : parfait, côté k^niveau ; au niveau 2 le juge reconnaît un vrai fractal
      for (const k of [2, 3]) for (const niveau of [1, 2, 3]) for (const g of [1, 2, 3, 4]) {
        const lab = F.fractale(B.labyrintheParfait(k, k, g), niveau, hasardGraine(g));
        const a = analyser(lab, 0);
        let bon = a.parfait && lab.colonnes === k ** niveau && a.passages === lab.n - 1;
        if (niveau === 2) bon = bon && F.jugerFractal(lab).ok;
        res.push([`fractal ${k}×${k} niveau ${niveau} graine ${g} : parfait`, bon]);
      }
      // Unicursal : doublé = chaque case 2 sorties et un seul morceau (une boucle) ; coupé = un seul chemin qui passe partout
      for (const [w, h] of [[2, 2], [3, 3], [4, 3], [6, 6], [8, 5]]) for (const g of [1, 2, 3]) {
        const m = B.labyrintheParfait(w, h, g); const d = U.doubler(m);
        const boucle = B.degres(d).every((x) => x === 2) && analyser(d, 0).relie;
        const u = U.unicursal(m); const o = B.ordreCouloir(u.lab, u.entree);
        res.push([`unicursal ${w}×${h} graine ${g} : une boucle, puis un seul chemin`, boucle && B.jugerCouloir(u.lab, u.entree, u.sortie).ok && o && o.length === u.lab.n]);
      }
      // Tressé : plus de cul-de-sac, tout relié, autant de boucles que de murs ouverts
      for (const [w, h] of [[4, 4], [6, 6], [8, 5], [10, 10]]) for (const g of [1, 2, 3]) {
        const t = T.tresser(B.labyrintheParfait(w, h, g), hasardGraine(g)); const a = analyser(t.lab, 0);
        res.push([`tresse ${w}×${h} graine ${g} : relié, sans cul-de-sac`, a.relie && !B.culsDeSac(t.lab).length && a.nbBoucles === t.ouverts.length]);
      }
      // Les films finissent comme annoncé
      for (const g of [1, 7, 42]) {
        res.push([`film hilbert graine ${g}`, B.jugerCouloir(derouler(H.default, 4, 4, hasardGraine(g)).plateau.lab, 0, 3).ok]);
        res.push([`film fractal graine ${g}`, F.jugerFractal(derouler(F.default, 9, 9, hasardGraine(g)).plateau.lab).ok]);
        res.push([`film unicursal graine ${g}`, B.jugerCouloir(derouler(U.default, 6, 6, hasardGraine(g)).plateau.lab, 0, 6).ok]);
        const ft = derouler(T.default, 6, 6, hasardGraine(g)).plateau.lab;
        res.push([`film tresse graine ${g}`, analyser(ft, 0).relie && !B.culsDeSac(ft).length]);
      }
      // Automate : les 4 réparations finissent tout relié, avec un chemin, et seulement 2 portes dans le cadre
      for (const [nom, regle] of Object.entries(C.REGLES)) for (const forme of ['carre', 'points', 'croix']) for (const g of [1, 2, 3, 7]) for (const taille of [21, 31]) {
        const pousse = C.pousser(C.semer(taille, taille, g, forme), regle, 120);
        const fin = pousse.images[pousse.images.length - 1].grille;
        for (const choix of ['tresse', 'couper']) {
          const rep = C.toutReparer(fin, choix); const g4 = rep.etapes[4]; const m = C.mesurer(g4);
          let portes = 0; for (let i = 0; i < g4.n; i++) if (g4.bord(i) && !g4.mur[i]) portes++;
          res.push([`automate ${nom} ${forme} ${taille} graine ${g} ${choix} : relié + chemin`, m.relie && !!m.chemin && portes === 2]);
        }
        res.push([`automate ${nom} ${forme} ${taille} graine ${g} : après l'étape 2, un seul morceau`, C.regions(C.toutReparer(fin).etapes[2]).tailles.length <= 1]);
      }
      // Hypothèse d'abord : les réponses annoncées dans les livres (films et exemples fixes)
      const S = await import(`${R}methodes/familles.js`);
      for (const g of [1, 3, 7, 42]) {
        const fam = derouler(S.default, 4, 3, hasardGraine(g)).plateau.lab;
        res.push([`secret, film graine ${g} : 17 murs, 11 passages, 6 debout`, fam.murs().length === 17 && analyser(fam).passages === 11]);
        res.push([`fractal, film graine ${g} : 80 passages`, analyser(derouler(F.default, 9, 9, hasardGraine(g)).plateau.lab).passages === 80]);
        res.push([`unicursal, film graine ${g} : 35 passages`, analyser(derouler(U.default, 6, 6, hasardGraine(g)).plateau.lab).passages === 35]);
        const fh = derouler(H.default, 4, 4, hasardGraine(g)).plateau.lab;
        res.push([`hilbert, film graine ${g} : 3 portes entre quarts`, [...fh.passages].filter((k) => { const [a, b] = k.split('-').map(Number); return H.quart(fh, a) !== H.quart(fh, b); }).length === 3]);
      }
      res.push(['automate : 4 cases → 9 cellules de côté', C.versCellules(B.labyrintheParfait(4, 4, 6)).colonnes === 9]);
      res.push(['fractal : modèle 2 × 2, niveau 4 → 256 cases', F.fractale(B.labyrintheParfait(2, 2, 5), 4, hasardGraine(5)).n === 256]);
      res.push(['unicursal : modèle tressé doublé → plusieurs boucles', analyser(U.doubler(T.tresser(B.labyrintheParfait(4, 4, 3), hasardGraine(3)).lab)).nbFamilles > 1]);
      res.push(['labyrinthe parfait : remettre un mur coupe, en casser un de plus fait une boucle', (() => {
        const lab = B.labyrintheParfait(6, 6, 6); const [a, b] = [...lab.passages][0].split('-').map(Number);
        lab.fermer(a, b); const coupe = !analyser(lab, 0).relie; lab.casser(a, b);
        const m = lab.murs().find(([x, y]) => !lab.ouvert(x, y)); lab.casser(m[0], m[1]);
        return coupe && analyser(lab, 0).nbBoucles > 0;
      })()]);
      // Sans réparation, aucune garantie : l'exemple du livre n'est pas relié
      const brut = C.pousser(C.semer(31, 31, 7, 'carre'), C.REGLES.mazectric);
      res.push(['automate brut (exemple du livre) : pas relié', !C.mesurer(brut.images[brut.images.length - 1].grille).relie]);
      return res;
    });
    const rates = r.filter(([, v]) => !v);
    for (const [m] of rates) ok(false, m);
    ok(!rates.length, `${r.length - rates.length} / ${r.length} propriétés vérifiées`);
    await ctx.close();
  } finally { await b.close(); }
  console.log(echecs ? `${echecs} échec(s)` : 'tout est bon');
  process.exit(echecs ? 1 : 0);
})();
