// SPDX-License-Identifier: LGPL-3.0-or-later
// Prouve le juge de « À toi de jouer » (rayon Labyrinthes), en cliquant comme un enfant :
//  (a) une partie juste est validée ;
//  (b) une erreur défaite tout de suite (↶ Annuler, ou re-toucher le mur) n'est pas signalée ;
//  (c) une erreur sur laquelle on continue est signalée à la bonne étape, avec le bon geste attendu.
// usage : node tests/lab-juge.cjs http://127.0.0.1:8792 [méthodes séparées par des virgules]
const { chromium } = require('playwright');

const base = process.argv[2] || 'http://127.0.0.1:8792';
const methodes = (process.argv[3] || 'arbre-binaire,sidewinder,backtracker,aldous-broder,chasse-et-tue,libre').split(',');
let echecs = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); if (!cond) echecs++; };

async function ouvrir(b, id, erreurs) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erreurs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  await p.goto(`${base}/livre.html?l=labyrinthes/${id}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.vue === 'jeu')));
  await p.waitForSelector('.vue-jeu:not(.cache) .lab-svg');
  return { p, ctx };
}

/** La prochaine étape attendue d'après la méthode de référence (null si fini ou erreur) */
const attendue = (p, id) => p.evaluate(async (id) => {
  const { prochaineEtape } = await import('./rayons/labyrinthes/boite/juge.js');
  const m = (await import(`./rayons/labyrinthes/boite/methodes/${id}.js`)).default;
  const j = window.livre.app.jeu;
  return prochaineEtape(m, j.colonnes, j.lignes, j.journal.entrees);
}, id);

const cleMur = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
async function toucherMur(p, a, b) { await p.click(`.vue-jeu [data-mur="${cleMur(a, b)}"]`); }
async function faire(p, e) {
  if (e.type === 'de') await p.click(`.vue-jeu .de-${e.de} .de-lancer`);
  else if (e.type === 'reculer') await p.click('.vue-jeu button.reculer');
  else if (e.type === 'aller') await p.click('.vue-jeu button.aller');
  else await toucherMur(p, e.a, e.b);
}
async function jouerJuste(p, id, max = 5000) {
  for (let k = 0; k < max; k++) {
    const e = await attendue(p, id);
    if (!e) return;
    await faire(p, e);
  }
}
async function valider(p) {
  await p.click('.vue-jeu button.valider');
  await p.click('.vue-jeu .barre-verdict button:has-text("Passer")');
  await p.waitForSelector('.vue-jeu .etabli[data-etat="verdict"]');
  return p.evaluate(() => ({
    verdict: document.querySelector('.vue-jeu .etabli').dataset.verdict,
    bulle: document.querySelector('.bulle').textContent,
    v: (({ ok, erreur, manque }) => ({ ok, erreur: erreur && { indice: erreur.indice, fait: erreur.fait, attendu: erreur.attendu, sorte: erreur.sorte, ensuite: erreur.ensuite }, manque: !!manque }))(window.livre.app.jeu.verdict),
    rouge: document.querySelectorAll('.vue-jeu .mur-surb.surb-erreur').length,
    vert: document.querySelectorAll('.vue-jeu .mur-surb.attendu').length,
  }));
}
/** Un mur fermé autour de la case courante, différent de l'attendu */
const mauvaisMur = (p, attendu) => p.evaluate((at) => {
  const pl = window.livre.app.jeu.plateau; const lab = pl.lab; const c = at.a ?? pl.courante;
  const v = lab.voisins(c).find((x) => !lab.ouvert(c, x.c) && !(x.c === at.b || (x.c === at.a && c === at.b)));
  return v ? { a: c, b: v.c } : null;
}, attendu);
/** Fait quelques gestes « plausibles » après l'erreur (on continue sur l'état faux) */
async function continuer(p, n = 3) {
  for (let k = 0; k < n; k++) {
    const mur = await p.evaluate(() => {
      const pl = window.livre.app.jeu.plateau; const lab = pl.lab; const c = pl.courante;
      if (c === null) return null;
      const v = lab.voisins(c).find((x) => !lab.ouvert(c, x.c) && !pl.visitees.has(x.c)) || lab.voisins(c).find((x) => !lab.ouvert(c, x.c));
      return v ? { a: c, b: v.c } : null;
    });
    const des = await p.$$('.vue-jeu .de-lancer');
    if (des.length) await des[0].click();
    if (mur) await toucherMur(p, mur.a, mur.b);
    else if (await p.$('.vue-jeu button.reculer')) await p.click('.vue-jeu button.reculer');
  }
}
/** Joue juste jusqu'à ce que la méthode attende un geste sur un mur (après au moins n étapes) */
async function avancerJusquAuMur(p, id, n) {
  for (let k = 0; k < 400; k++) {
    const e = await attendue(p, id);
    if (k >= n && e && 'a' in e && e.type !== 'reculer') {
      const m = await mauvaisMur(p, e);
      if (m) return e;
    }
    await faire(p, e);
  }
  throw new Error('pas trouvé de geste sur un mur');
}

// Atelier libre : le juge « libre » (relié ? boucle ? cases pas atteintes ?)
async function testerLibre(b) {
  const erreurs = [];
  const ctx = await b.newContext({ viewport: { width: 1024, height: 768 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erreurs.push(e.message));
  await p.goto(`${base}/livre.html?l=labyrinthes/atelier-libre`, { waitUntil: 'networkidle' });
  await p.selectOption('.etabli select[aria-label="Taille de la grille"]', '4x4');
  // un labyrinthe parfait fabriqué par le fil d'Ariane, recopié mur par mur en touchant
  const passages = await p.evaluate(async () => {
    const { derouler } = await import('./rayons/labyrinthes/boite/methode.js');
    const { hasardGraine } = await import('./commun/outils.js');
    const m = (await import('./rayons/labyrinthes/boite/methodes/backtracker.js')).default;
    return [...derouler(m, 4, 4, hasardGraine(3)).plateau.lab.passages];
  });
  for (const k of passages) await p.click(`[data-mur="${k}"]`);
  const valider = async () => { await p.click('button.valider'); return p.evaluate(() => ({ verdict: document.querySelector('.atelier').dataset.verdict, bulle: document.querySelector('.bulle').textContent, boucle: document.querySelectorAll('.surb-boucle').length, loin: document.querySelectorAll('.surb-loin').length })); };
  let r = await valider();
  ok(r.verdict === 'ok' && /parfait/.test(r.bulle), `(libre) un labyrinthe parfait est validé (${r.verdict})`);
  // un mur de plus : boucle
  const mur = await p.evaluate(() => { const lab = window.livre.app.atelier.plateau.lab; const m = lab.murs().find(([a, b]) => !lab.ouvert(a, b)); return `${m[0]}-${m[1]}`; });
  await p.click(`[data-mur="${mur}"]`);
  r = await valider();
  ok(r.verdict === 'erreur' && r.boucle >= 4 && /boucle/i.test(r.bulle), `(libre) un mur cassé de trop : boucle signalée en rouge (${r.boucle} cases)`);
  await p.click('button:has-text("Annuler")');
  // un passage de moins : cases pas atteintes
  await p.click(`[data-mur="${passages[passages.length - 1]}"]`);
  r = await valider();
  ok(r.verdict === 'erreur' && r.loin >= 1 && /Pas tout relié/.test(r.bulle), `(libre) un passage remis : cases pas atteintes en violet (${r.loin})`);
  ok(!erreurs.length, `(libre) aucune erreur console ${erreurs.join(' | ')}`);
  await ctx.close();
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  try {
    for (const id of methodes) {
      console.log(`— ${id}`);
      if (id === 'libre') { await testerLibre(b); continue; }
      const erreurs = [];
      // la méthode de référence donne toujours un labyrinthe parfait (beaucoup de tirages, plusieurs tailles)
      {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        const r = await p.evaluate(async (id) => {
          const { derouler } = await import('./rayons/labyrinthes/boite/methode.js');
          const { analyser } = await import('./rayons/labyrinthes/boite/modele.js');
          const { hasardGraine } = await import('./commun/outils.js');
          const m = (await import(`./rayons/labyrinthes/boite/methodes/${id}.js`)).default;
          let rates = 0; let essais = 0;
          for (const [w, h] of [[1, 1], [1, 4], [4, 1], [2, 2], [3, 5], [5, 5], [8, 6]]) {
            for (let g = 1; g <= 40; g++) { essais++; if (!analyser(derouler(m, w, h, hasardGraine(g)).plateau.lab).parfait) rates++; }
          }
          return { rates, essais };
        }, id);
        ok(r.rates === 0, `la référence fait ${r.essais} labyrinthes parfaits (${r.rates} ratés)`);
        await ctx.close();
      }
      // (a) partie juste
      {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        if (id === 'arbre-binaire') {
          // logique écrite à la main (indépendante de la référence) : pile = nord, face = est
          for (let k = 0; k < 30; k++) {
            const c = await p.evaluate(() => window.livre.app.jeu.plateau.courante);
            if (c === null) break;
            const x = c % 5; const y = Math.floor(c / 5);
            let cible;
            if (y === 0) cible = c + 1; else if (x === 4) cible = c - 5;
            else {
              await p.click('.vue-jeu .de-piece .de-lancer');
              const v = await p.getAttribute('.vue-jeu .de-piece', 'data-valeur');
              cible = v === 'pile' ? c - 5 : c + 1;
            }
            await toucherMur(p, c, cible);
          }
        } else await jouerJuste(p, id);
        const r = await valider(p);
        ok(r.verdict === 'ok' && r.v.ok, `(a) une partie juste est validée (${r.verdict})`);
        ok(/Bravo/.test(r.bulle), '(a) la bulle dit « Bravo »');
        await ctx.close();
      }
      // (b) erreur défaite avec ↶ Annuler, puis erreur défaite en re-touchant le mur
      for (const facon of ['annuler', 'retoucher']) {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        const e = await avancerJusquAuMur(p, id, 6);
        const m = await mauvaisMur(p, e);
        await toucherMur(p, m.a, m.b);
        if (facon === 'annuler') await p.click('.vue-jeu button:has-text("Annuler")');
        else await toucherMur(p, m.a, m.b);
        await jouerJuste(p, id);
        const r = await valider(p);
        ok(r.verdict === 'ok', `(b) erreur défaite (${facon}) puis on continue juste : pas signalée (${r.verdict}${r.v.erreur ? ' ' + JSON.stringify(r.v.erreur) : ''})`);
        await ctx.close();
      }
      // (c) erreur puis on continue dessus
      {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        const e = await avancerJusquAuMur(p, id, 8);
        const indice = await p.evaluate(() => window.livre.app.jeu.journal.effectif().length);
        const m = await mauvaisMur(p, e);
        await toucherMur(p, m.a, m.b);
        await continuer(p, 3);
        const r = await valider(p);
        ok(r.verdict === 'erreur', `(c) erreur utilisée : signalée (${r.verdict})`);
        ok(r.v.erreur && r.v.erreur.indice === indice, `(c) à la bonne étape (indice ${r.v.erreur && r.v.erreur.indice}, attendu ${indice})`);
        const at = r.v.erreur && r.v.erreur.attendu;
        ok(at && at.type === e.type && cleMur(at.a, at.b) === cleMur(e.a, e.b), `(c) avec le bon geste attendu (${at && at.type} ${at && cleMur(at.a, at.b)})`);
        ok(r.v.erreur && r.v.erreur.ensuite >= 1, `(c) le juge sait qu'on a continué (${r.v.erreur && r.v.erreur.ensuite} gestes ensuite)`);
        ok(/Il fallait/.test(r.bulle) && /continué/.test(r.bulle), '(c) la bulle explique ce qu\'il fallait faire');
        ok(r.rouge >= 1 && r.vert >= 1, '(c) le mur fautif en rouge, le bon en vert pointillé');
        if (process.env.CAPTURES) await p.screenshot({ path: `${process.env.CAPTURES}/juge-${id}-erreur.png` });
        // ✂ Reprendre juste avant l'erreur, puis finir juste → validé
        await p.click('.vue-jeu button:has-text("Reprendre juste avant")');
        await jouerJuste(p, id);
        const r2 = await valider(p);
        ok(r2.verdict === 'ok', `(c) après « Reprendre juste avant l'erreur » et une fin juste : validé (${r2.verdict})`);
        await ctx.close();
      }
      // (d) oublier de lancer le dé est signalé
      if (id !== 'backtracker') {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        let e;
        for (let k = 0; k < 400; k++) { e = await attendue(p, id); if (k >= 6 && e.type === 'de') break; await faire(p, e); }
        const pl = await p.evaluate(() => window.livre.app.jeu.plateau.courante);
        const voisin = await p.evaluate((c) => { const lab = window.livre.app.jeu.plateau.lab; return lab.voisins(c).find((x) => !lab.ouvert(c, x.c)).c; }, pl);
        await toucherMur(p, pl, voisin);
        await continuer(p, 2);
        const r = await valider(p);
        ok(r.verdict === 'erreur' && r.v.erreur.sorte === 'de-oublie', `(d) casser sans lancer le dé est signalé (${r.v.erreur && r.v.erreur.sorte})`);
        await ctx.close();
      }
      ok(!erreurs.length, `aucune erreur console ${erreurs.join(' | ')}`);
    }
  } finally { await b.close(); }
  console.log(echecs ? `${echecs} échec(s)` : 'tout est bon');
  process.exit(echecs ? 1 : 0);
})();
