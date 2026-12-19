// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord, réponse ensuite » dans le rayon Villes (règle de Clément du 19/12).
// Pour chaque page convertie :
//   - AVANT le verrou : la réponse écrite (data-quand="hypothese-…") est cachée, et l'appli attend
//     (pas de fil à poser, pas de carrefour à faire glisser, pas de tracé, pas de « 💡 Le meilleur ») ;
//   - on répond UNE fois (une carte, ou le nombre proposé) et on verrouille ; si le résultat sort d'un essai
//     (relier, tracer un chemin, se faire coincer à Königsberg…), on fait l'essai dans l'appli ;
//   - APRÈS : la comparaison est là, sans « réessaie » ni « raté », plus de bouton de verrou, les autres cartes
//     sont bloquées, la réponse écrite apparaît, l'appli est ouverte.
// Trois tailles d'écran, aucune erreur console.
// usage : node tests/villes-demarche.cjs http://127.0.0.1:8872 [largeur hauteur] [dossier-captures]
const { chromium } = require('playwright');

const ATTEND = /D'abord ton hypothèse/;
// [livre, page (à partir de 1), id de l'hypothèse, appli bloquée avant ?, essai à faire après le verrou]
const PAGES = [
  ['relier', 2, 'morceaux', 'info'], ['relier', 3, 'boucle', 'info'], ['relier', 4, 'sept', 'info', 'relier'], ['relier', 5, 'dix'],
  ['moins-de-fil', 1, 'diagonale', 'info'], ['moins-de-fil', 2, 'carres', 'info'], ['moins-de-fil', 3, 'idee', 'info', 'plusCourt'],
  ['moins-de-fil', 6, 'deux'], ['moins-de-fil', 7, 'echanges'],
  ['panne', 1, 'saboteur', 'info'], ['panne', 2, 'secours'], ['panne', 3, 'villes', 'info'], ['panne', 4, 'combien', 'info'],
  ['panne', 6, 'parfaite'], ['panne', 7, 'ville-fil', 'info'],
  ['chemin-court', 1, 'court', 'info', 'chemin'], ['chemin-court', 2, 'chemins'],
  ['grand-tour', 1, 'tour6', 'meilleur', 'tour'], ['grand-tour', 2, 'nb5'], ['grand-tour', 3, 'voisin'], ['grand-tour', 4, 'piege'],
  ['grand-tour', 5, 'defi', 'meilleur', 'tour'], ['grand-tour', 6, 'vingt-cinq'], ['grand-tour', 7, 'decroiser'],
  ['carrefour', 2, 'plus-court', 'glisser'], ['carrefour', 3, 'angles', 'glisser'], ['carrefour', 5, 'croix', 'glisser'], ['carrefour', 6, 'plat', 'glisser'],
  ['sans-lever', 1, 'ponts', 'info', 'coince'], ['sans-lever', 3, 'maison', 'info'], ['sans-lever', 4, 'euler-maison', 'info'], ['sans-lever', 6, 'un-impair'],
];
const JUGE = /réessaie|essaie encore|raté|c'est faux|perdu/i;

/** Les essais faits dans l'appli après le verrou (le résultat de l'hypothèse en sort) */
const ESSAIS = {
  // une chaîne A–B–C–D–E–F–G : tout relié, sans boucle
  async relier(p) { for (let i = 0; i < 6; i++) { await p.click(`.carte-svg [data-ville="${i}"]`); await p.click(`.carte-svg [data-ville="${i + 1}"]`); } await p.click('.outils-villes button:has-text("J\'ai fini")'); },
  async plusCourt(p) { for (let i = 0; i < 6; i++) { await p.click(`.carte-svg [data-ville="${i}"]`); await p.click(`.carte-svg [data-ville="${i + 1}"]`); } await p.click('.outils-villes button:has-text("Est-ce le plus court")'); },
  async chemin(p) {
    const suite = await p.evaluate(async () => {
      const D = await import('./rayons/villes/donnees.js'); const G = await import('./rayons/villes/geo.js');
      const d = G.dijkstra(D.ROUTES_VILLES, D.ROUTES, 0); return G.cheminDijkstra(d.prec, 8).villes;
    });
    for (const v of suite.slice(1)) await p.click(`.carte-svg [data-ville="${v}"]`);
  },
  async tour(p) { const n = await p.$$eval('.carte-svg .ville', (v) => v.length); for (let i = 1; i < n; i++) await p.click(`.carte-svg [data-ville="${i}"]`); },
  async coince(p) {
    // on marche au hasard (toujours la 1re route libre) jusqu'à être coincé
    const suite = await p.evaluate(async () => {
      const D = await import('./rayons/villes/donnees.js'); const R = D.EULER.konigsberg.routes;
      const u = []; let pos = 0; const s = [0];
      for (;;) { const k = R.findIndex((r, j) => !u.includes(j) && (r.a === pos || r.b === pos)); if (k < 0) return s; u.push(k); pos = R[k].a === pos ? R[k].b : R[k].a; s.push(pos); }
    });
    for (const v of suite) await p.click(`.carte-svg [data-ville="${v}"]`);
  },
};

async function unePage(p, base, [livre, page, id, bloque, essai]) {
  const e = []; const ici = `${livre} p${page}`;
  await p.goto(`${base}/livre.html?l=villes/${livre}&neuf=${Date.now()}`, { waitUntil: 'networkidle' }); // chargement neuf
  await p.evaluate((k) => window.livre.allerA(k), page - 1);
  await p.waitForTimeout(150);
  const boite = `.texte [data-hypothese-id="${id}"]`;
  if (!(await p.$(boite))) return [`${ici} : pas d'hypothèse « ${id} »`];
  // --- avant le verrou ---
  for (const n of await p.$$(`.texte [data-quand="hypothese-${id}"]`)) if (await n.isVisible()) e.push(`${ici} : la réponse écrite est visible avant l'hypothèse`);
  if (await p.$(`${boite} .hyp-comparaison`)) e.push(`${ici} : déjà une comparaison avant l'hypothèse`);
  if (bloque === 'info' && !ATTEND.test(await p.textContent('.info-villes'))) e.push(`${ici} : l'appli n'attend pas l'hypothèse`);
  if (bloque === 'glisser' && (await p.$$('.carte-svg .ville.deplacable')).length) e.push(`${ici} : le carrefour glisse avant l'hypothèse`);
  if (bloque === 'meilleur' && await p.$('.outils-villes button:has-text("Le meilleur")')) e.push(`${ici} : « 💡 Le meilleur tour » avant l'hypothèse`);
  if (bloque === 'info') {
    // toucher la carte ne doit rien faire
    const v = await p.$('.carte-svg [data-ville="1"]'); if (v) await v.click();
    if (!ATTEND.test(await p.textContent('.info-villes'))) e.push(`${ici} : toucher la carte marche avant l'hypothèse`);
  }
  // --- une seule réponse ---
  const cartes = await p.$$(`${boite} .hyp-carte`);
  if (cartes.length) await cartes[cartes.length - 1].click();
  if (essai === 'tour') {
    // pas de verrou tant que le tour n'est pas tracé
    await p.click(`${boite} .hyp-verrou`); await p.waitForTimeout(100);
    if (await p.$(`${boite} .hyp-comparaison`)) e.push(`${ici} : verrouillé sans tour tracé`);
    if (!/Trace d'abord/.test(await p.textContent('.bulle'))) e.push(`${ici} : le message « trace d'abord ton tour » manque`);
    await ESSAIS.tour(p);
  }
  await p.click(`${boite} .hyp-verrou`);
  await p.waitForTimeout(200);
  if (await p.$(`${boite} .hyp-verrou`)) e.push(`${ici} : le bouton de verrou est encore là`);
  const apres = await p.$$(`${boite} .hyp-carte`);
  if (apres.length > 1 && !(await apres[0].isDisabled())) e.push(`${ici} : on peut encore choisir une autre carte`);
  if (essai && essai !== 'tour') {
    if (await p.$(`${boite} .hyp-comparaison`)) e.push(`${ici} : la comparaison arrive avant l'essai`);
    if (ATTEND.test(await p.textContent('.info-villes'))) e.push(`${ici} : l'appli reste bloquée après le verrou`);
    await ESSAIS[essai](p);
  }
  try { await p.waitForSelector(`${boite} .hyp-comparaison`, { timeout: 6000 }); } catch (x) { e.push(`${ici} : pas de comparaison`); return e; }
  const c = await p.textContent(`${boite} .hyp-comparaison`);
  if (!/Ton hypothèse/.test(c)) e.push(`${ici} : la comparaison ne rappelle pas l'hypothèse (${c.slice(0, 80)})`);
  if (JUGE.test(c)) e.push(`${ici} : la comparaison juge (${c.slice(0, 80)})`);
  for (const n of await p.$$(`.texte [data-quand="hypothese-${id}"]`)) if (await n.isHidden()) e.push(`${ici} : la réponse écrite n'apparaît pas`);
  if (bloque === 'info' && ATTEND.test(await p.textContent('.info-villes'))) e.push(`${ici} : l'appli reste bloquée`);
  if (bloque === 'glisser' && !(await p.$$('.carte-svg .ville.deplacable')).length) e.push(`${ici} : le carrefour ne glisse pas après l'hypothèse`);
  if (bloque === 'meilleur' && !(await p.$('.outils-villes button:has-text("Le meilleur")'))) e.push(`${ici} : « 💡 Le meilleur tour » n'apparaît pas`);
  // revenir sur la page : remontrée (sauf les tours, une hypothèse par tour), pas redemandée
  if (essai !== 'tour') {
    await p.evaluate((k) => { window.livre.allerA(k === 0 ? 1 : k - 1); window.livre.allerA(k); }, page - 1);
    await p.waitForTimeout(300);
    if (!(await p.$(`${boite} .hyp-comparaison`))) e.push(`${ici} : en revenant, l'hypothèse n'est pas remontrée`);
    if (bloque === 'info' && ATTEND.test(await p.textContent('.info-villes'))) e.push(`${ici} : en revenant, l'appli est encore bloquée`);
  }
  return e;
}

async function gestes(p, base) {
  await p.goto(`${base}/livre.html?l=villes/relier`, { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear());
  const e = [];
  for (const x of PAGES) {
    try { e.push(...await unePage(p, base, x)); } catch (err) { e.push(`${x[0]} p${x[1]} : ${err.message.split('\n')[0]}`); }
  }
  // l'onde : une seule réponse par étape (un mauvais choix est expliqué, et l'onde avance quand même)
  await p.goto(`${base}/livre.html?l=villes/chemin-court&neuf=${Date.now()}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => window.livre.allerA(3));
  await p.click('.carte-svg [data-ville="0"]');
  // on touche les villes dans l'ordre jusqu'au premier mauvais choix (« Ton choix… »)
  let mauvais = false;
  for (let i = 1; i < 9 && !mauvais; i++) {
    const info = await p.textContent('.info-villes');
    await p.click(`.carte-svg [data-ville="${i}"]`);
    const b = await p.textContent('.bulle');
    if (/^Ton choix/.test(b)) {
      mauvais = true;
      if ((await p.textContent('.info-villes')) === info) e.push('onde : un mauvais choix ne fait pas avancer l\'onde (on pourrait recliquer)');
      if (JUGE.test(b)) e.push('onde : le message juge');
    }
  }
  if (!mauvais) e.push('onde : aucun mauvais choix testé');
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const tout = [];
  try {
    for (const [L, H] of tailles) {
      const p = await b.newPage({ viewport: { width: L, height: H }, hasTouch: L === 1024 });
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`console : ${m.text()}`); });
      p.on('pageerror', (x) => errs.push(`pageerror : ${x.message}`));
      try { errs.push(...await gestes(p, base)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
      if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push('déborde en largeur');
      if (dossier) await p.screenshot({ path: `${dossier}/villes-demarche-${L}x${H}.png` });
      for (const x of errs) tout.push(`[${L}×${H}] ${x}`);
      await p.close();
    }
  } finally { await b.close(); }
  console.log(tout.length ? tout.join('\n') : `aucune erreur (${PAGES.length} hypothèses × 3 tailles)`);
  process.exit(tout.length ? 1 : 0);
})();
