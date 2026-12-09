// Prouve le juge de « À toi de jouer » pour les méthodes de la partie 2 du rayon Labyrinthes
// (prim, kruskal, wilson, eller, division), en cliquant comme un enfant :
//  (0) la méthode de référence fait toujours un labyrinthe parfait (beaucoup de graines, plusieurs tailles) ;
//  (a) une partie juste est validée ;
//  (b) une erreur défaite tout de suite (↶ Annuler, ou re-toucher le mur) n'est pas signalée ;
//  (c) une erreur sur laquelle on continue est signalée à la bonne étape, avec le bon geste attendu ;
//  (d) agir sans lancer le dé demandé est signalé.
// usage : node tests/lab-juge-2.cjs http://127.0.0.1:8796 [méthodes séparées par des virgules]
const { chromium } = require('playwright');

const base = process.argv[2] || 'http://127.0.0.1:8796';
const methodes = (process.argv[3] || 'prim,kruskal,wilson,eller,division').split(',');
const FICHIER = { kruskal: 'familles' }; // le livre kruskal reprend la méthode « familles »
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
const attendue = (p, id) => p.evaluate(async (f) => {
  const { prochaineEtape } = await import('./rayons/labyrinthes/boite/juge.js');
  const m = (await import(`./rayons/labyrinthes/boite/methodes/${f}.js`)).default;
  const j = window.livre.app.jeu;
  return prochaineEtape(m, j.colonnes, j.lignes, j.journal.entrees);
}, FICHIER[id] || id);

const cleMur = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
async function toucherMur(p, a, b) { await p.click(`.vue-jeu [data-mur="${cleMur(a, b)}"]`); }
async function lancer(p, e) {
  // le bon widget : par sa clé (deux dés « nombre » dans la division)
  const k = await p.evaluate((cle) => Object.keys(window.livre.app.jeu.etabli.des).indexOf(cle), e.cle || e.de);
  await p.click(`.vue-jeu .etabli-cote .de >> nth=${k} >> .de-lancer`);
}
async function faire(p, e) {
  if (e.type === 'de') await lancer(p, e);
  else if (e.type === 'garder') await p.click('.vue-jeu button.garder');
  else await toucherMur(p, e.a, e.b);
}
async function jouerJuste(p, id, max = 600) {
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
/**
 * Un mur FERMÉ à toucher pour faire une faute : pas celui de l'attendu, pas celui du dernier geste,
 * pas autour de la case courante (re-toucher le défait alors toujours) et pas dans « sauf ».
 */
const mauvaisMur = (p, attendu, sauf = []) => p.evaluate(({ at, sauf }) => {
  const j = window.livre.app.jeu; const pl = j.plateau; const lab = pl.lab;
  const eff = j.journal.effectif().filter((e) => e.type !== 'de');
  const der = eff[eff.length - 1];
  const cle = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const interdits = new Set(sauf);
  if (at && 'a' in at) interdits.add(cle(at.a, at.b));
  if (der && 'a' in der) interdits.add(cle(der.a, der.b));
  const murs = lab.murs().filter(([a, b]) => !lab.ouvert(a, b) && !interdits.has(cle(a, b)));
  const loin = murs.filter(([a, b]) => a !== pl.courante && b !== pl.courante);
  const m = loin[Math.floor(loin.length / 2)] || murs[0];
  return m ? { a: m[0], b: m[1] } : null;
}, { at: attendu, sauf });
/** Continue sur l'état faux : un lancer, puis un mur fermé quelconque */
async function continuer(p, n, erreur) {
  for (let k = 0; k < n; k++) {
    const des = await p.$$('.vue-jeu .de-lancer');
    if (des.length) await des[0].click();
    const m = await mauvaisMur(p, null, [cleMur(erreur.a, erreur.b)]);
    if (m) await toucherMur(p, m.a, m.b);
  }
}
/** Joue juste jusqu'à ce que la méthode attende un geste sur un mur (après au moins n étapes) */
async function avancerJusquAuMur(p, id, n) {
  for (let k = 0; k < 600; k++) {
    const e = await attendue(p, id);
    if (k >= n && e && 'a' in e) {
      const m = await mauvaisMur(p, e);
      if (m) return e;
    }
    await faire(p, e);
  }
  throw new Error('pas trouvé de geste sur un mur');
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  try {
    for (const id of methodes) {
      console.log(`— ${id}`);
      const erreurs = [];
      // (0) la méthode de référence donne toujours un labyrinthe parfait
      {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        const r = await p.evaluate(async (f) => {
          const { derouler } = await import('./rayons/labyrinthes/boite/methode.js');
          const { analyser } = await import('./rayons/labyrinthes/boite/modele.js');
          const { hasardGraine } = await import('./commun/outils.js');
          const m = (await import(`./rayons/labyrinthes/boite/methodes/${f}.js`)).default;
          let rates = 0; let essais = 0;
          for (const [w, h] of [[1, 1], [1, 4], [4, 1], [2, 2], [2, 5], [3, 5], [5, 3], [5, 5], [8, 6], [6, 8]]) {
            for (let g = 1; g <= 40; g++) { essais++; if (!analyser(derouler(m, w, h, hasardGraine(g), 20000).plateau.lab).parfait) rates++; }
          }
          return { rates, essais };
        }, FICHIER[id] || id);
        ok(r.rates === 0, `la référence fait ${r.essais} labyrinthes parfaits (${r.rates} ratés)`);
        await ctx.close();
      }
      // (a) partie juste
      {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        await jouerJuste(p, id);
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
        await continuer(p, 3, m);
        const r = await valider(p);
        ok(r.verdict === 'erreur', `(c) erreur utilisée : signalée (${r.verdict})`);
        ok(r.v.erreur && r.v.erreur.indice === indice, `(c) à la bonne étape (indice ${r.v.erreur && r.v.erreur.indice}, attendu ${indice})`);
        const at = r.v.erreur && r.v.erreur.attendu;
        ok(at && at.type === e.type && cleMur(at.a, at.b) === cleMur(e.a, e.b), `(c) avec le bon geste attendu (${at && at.type} ${at && cleMur(at.a, at.b)}, attendu ${e.type} ${cleMur(e.a, e.b)})`);
        ok(r.v.erreur && r.v.erreur.ensuite >= 1, `(c) le juge sait qu'on a continué (${r.v.erreur && r.v.erreur.ensuite} gestes ensuite)`);
        ok(/Il fallait/.test(r.bulle) && /continué/.test(r.bulle), '(c) la bulle explique ce qu\'il fallait faire');
        ok(r.rouge >= 1 && r.vert >= 1, `(c) le mur fautif en rouge, le bon en vert pointillé (${r.rouge}, ${r.vert})`);
        if (process.env.CAPTURES) await p.screenshot({ path: `${process.env.CAPTURES}/juge-${id}-erreur.png` });
        await p.click('.vue-jeu button:has-text("Reprendre juste avant")');
        await jouerJuste(p, id);
        const r2 = await valider(p);
        ok(r2.verdict === 'ok', `(c) après « Reprendre juste avant l'erreur » et une fin juste : validé (${r2.verdict})`);
        await ctx.close();
      }
      // (d) agir sans lancer le dé demandé est signalé
      {
        const { p, ctx } = await ouvrir(b, id, erreurs);
        let e;
        for (let k = 0; k < 600; k++) { e = await attendue(p, id); if (k >= 4 && e.type === 'de') break; await faire(p, e); }
        const m = await mauvaisMur(p, null);
        await toucherMur(p, m.a, m.b);
        await continuer(p, 2, m);
        const r = await valider(p);
        ok(r.verdict === 'erreur' && r.v.erreur.sorte === 'de-oublie', `(d) agir sans lancer le dé est signalé (${r.v.erreur && r.v.erreur.sorte})`);
        await ctx.close();
      }
      ok(!erreurs.length, `aucune erreur console ${erreurs.join(' | ')}`);
    }
  } finally { await b.close(); }
  console.log(echecs ? `${echecs} échec(s)` : 'tout est bon');
  process.exit(echecs ? 1 : 0);
})();
