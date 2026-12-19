// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils communs des tests « Hypothèse d'abord » du rayon Labyrinthes (tests/lab-demarche*.cjs).
//
//   const { lancer, ouvrir, hypothese } = require('./lab-demarche-outils.cjs');
//   lancer('lab-demarche', async (p, base, e) => {
//     await ouvrir(p, base, 'labyrinthes/arbre-binaire', 3);          // page 3 (comptée à partir de 1), stockage vidé
//     await hypothese(p, e, 'lancers', { nombre: 12, cache: ['[data-quand="hypothese-lancers"]'], filmBloque: true,
//                                         apres: async () => { … } });
//   });
//
// hypothese(p, e, id, { nombre | choix, raison, cache, filmBloque, comparaison: /regex/, bloques: ['sélecteur'] }) :
//   - avant : la réponse écrite (data-quand="hypothese-<id>") et les sélecteurs `cache` sont invisibles ; les boutons
//     `bloques` sont invisibles ou éteints ; le film est bloqué si filmBloque ;
//   - parie (nombre tapé ou carte), choisit la raison (index ou texte), verrouille ;
//   - après : une comparaison, pas de « réessaie », plus de bouton de verrou ni de carte active (verrou unique),
//     la réponse écrite apparaît, le film est débloqué.
const { chromium } = require('playwright');

async function ouvrir(p, base, livre, page, { vider = true } = {}) {
  const adresse = `${base}/livre.html?l=${livre}#p${page}`;
  await p.goto('about:blank');
  await p.goto(adresse, { waitUntil: 'networkidle' });
  if (vider) { await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' }); }
  await p.waitForFunction(() => window.livre && window.livre.app);
  await p.waitForTimeout(250);
}

async function hypothese(p, e, id, o = {}) {
  const boite = `[data-hypothese-id="${id}"]`;
  const nom = `${await p.evaluate(() => window.livre.cle)} p${await p.evaluate(() => window.livre.page + 1)} ${id}`;
  if (!(await p.$(boite))) { e.push(`${nom} : pas de boîte « Mon hypothèse »`); return null; }
  const reponseEcrite = `.texte [data-quand="hypothese-${id}"]`;
  for (const s of [reponseEcrite, ...(o.cache || [])]) {
    for (const n of await p.$$(s)) if (await n.isVisible()) { e.push(`${nom} : « ${s} » visible avant le verrou`); break; }
  }
  for (const s of o.bloques || []) {
    for (const n of await p.$$(s)) if ((await n.isVisible()) && (await n.isEnabled())) { e.push(`${nom} : « ${s} » utilisable avant le verrou`); break; }
  }
  if (o.filmBloque) {
    if (!(await p.$('.vue-film:not(.cache) .etabli.film-bloque'))) e.push(`${nom} : le film n'est pas bloqué avant le verrou`);
    const suiv = p.locator('.vue-film:not(.cache) button:has-text("Étape ▶")');
    if (await suiv.count() && await suiv.first().isEnabled()) e.push(`${nom} : « Étape ▶ » marche avant le verrou`);
  }
  if (o.nombre !== undefined) {
    await p.fill(`${boite} .hyp-champ`, String(o.nombre));
    await p.press(`${boite} .hyp-champ`, 'Enter');
  } else if (o.choix !== undefined) {
    await p.click(`${boite} .hyp-carte[data-v="${o.choix}"]`);
  }
  if (o.raison !== undefined && await p.$(`${boite} .hyp-raison`)) {
    if (typeof o.raison === 'number') await p.click(`${boite} .hyp-raison >> nth=${o.raison}`);
    else await p.click(`${boite} .hyp-raison:has-text("${o.raison}")`);
  }
  if (await p.$(`${boite} .hyp-verrou`)) await p.click(`${boite} .hyp-verrou`);
  try { await p.waitForSelector(`${boite} .hyp-comparaison`, { timeout: 8000 }); } catch { e.push(`${nom} : pas de comparaison après le verrou`); return null; }
  const c = await p.textContent(`${boite} .hyp-comparaison`);
  if (/réessaie|essaie encore/i.test(c)) e.push(`${nom} : la comparaison juge (« ${c.slice(0, 80)} »)`);
  if (o.comparaison && !o.comparaison.test(c)) e.push(`${nom} : comparaison inattendue (« ${c.slice(0, 160)} »)`);
  if (await p.$(`${boite} .hyp-verrou`)) e.push(`${nom} : on peut verrouiller une 2e fois`);
  for (const b of await p.$$(`${boite} .hyp-carte`)) if (!(await b.isDisabled()) && !(await b.evaluate((x) => x.classList.contains('choisie')))) { e.push(`${nom} : une autre carte reste active après le verrou`); break; }
  if (await p.$(`${boite} .hyp-champ:not([disabled])`)) e.push(`${nom} : le nombre reste modifiable après le verrou`);
  if ((await p.$$(reponseEcrite)).length && !(await p.$(`${reponseEcrite}:not(.cache)`))) e.push(`${nom} : la réponse écrite n'apparaît pas après le verrou`);
  if (o.filmBloque && await p.$('.vue-film:not(.cache) .etabli.film-bloque')) e.push(`${nom} : le film reste bloqué après le verrou`);
  return c;
}

/** Lance le scénario aux 3 tailles (ou celle donnée), relève console et débordement, écrit des captures */
function lancer(nomTest, scenario) {
  (async () => {
    const [base, w, h, dossier] = process.argv.slice(2);
    const tailles = w && w !== '-' ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
    const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
    const tout = [];
    try {
      for (const [L, H] of tailles) {
        const p = await b.newPage({ viewport: { width: L, height: H }, hasTouch: L === 1024 });
        const errs = [];
        p.on('console', (m) => { if (m.type() === 'error') errs.push(`console : ${m.text()}`); });
        p.on('pageerror', (x) => errs.push(`pageerror : ${x.message}`));
        const capture = async (nom) => { if (dossier) await p.screenshot({ path: `${dossier}/${nomTest}-${nom}-${L}x${H}.png` }); };
        try { await scenario(p, base.replace(/\/$/, ''), errs, capture); } catch (x) { errs.push(`scénario : ${x.message.split('\n')[0]}`); }
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push('déborde en largeur');
        for (const x of errs) tout.push(`[${L}×${H}] ${x}`);
        await p.close();
      }
    } finally { await b.close(); }
    console.log(tout.length ? tout.join('\n') : 'aucune erreur');
    process.exit(tout.length ? 1 : 0);
  })();
}

module.exports = { lancer, ouvrir, hypothese };
