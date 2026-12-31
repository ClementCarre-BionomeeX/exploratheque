// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres des planches « Faire bouger » et « À fabriquer » (rayon Les robots) :
// clique chaque « Montre-moi », chaque pari, les boutons de l'appli, relève les erreurs de la console et ce qui déborde.
// Hypothèse d'abord (19/12) : sur chaque page qui a un « 🔬 Mon hypothèse », vérifie que la réponse écrite est cachée,
// qu'on répond une seule fois (verrou), puis que la comparaison apparaît et que la réponse se montre.
// Puis joue quelques vrais gestes (grue, pont en H, défi des engrenages…), hypothèse d'abord.
// usage : node tests/robots-moteurs.cjs http://127.0.0.1:8832 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const TOUS = ['electroaimant', 'piezo-cristal', 'piezo-inverse', 'piezo-moteurs', 'moteur', 'vitesse-sens', 'actionneurs', 'engrenages', 'securite', 'fabriquer-led', 'fabriquer-electroaimant', 'moteur-simple', 'aller-plus-loin'];
const A_EVITER = ['Imprimer', 'Appuie et garde']; // gestes testés à part (window.print bloquerait)

// seuls les livres publiés (sans « bientot ») sont testés
const catalogue = fs.readFileSync(path.join(__dirname, '../rayons/robots/catalogue.js'), 'utf8');
const LIVRES = TOUS.filter((id) => new RegExp(`id: '${id}'[^}]*}`).test(catalogue) && !new RegExp(`id: '${id}'[^}]*bientot: true`).test(catalogue));

/** Chaque « Mon hypothèse » de la page : réponse cachée avant, une seule réponse, comparaison après */
async function hypotheses(p) {
  const e = [];
  const ids = await p.$$eval('.texte [data-hypothese-id]', (l) => l.map((x) => x.dataset.hypotheseId));
  for (const hid of ids) {
    const s = `.texte [data-hypothese-id="${hid}"]`;
    const cachee = await p.$$eval(`.texte [data-quand="hypothese-${hid}"]`, (l) => l.every((x) => x.classList.contains('cache')));
    if (!cachee) e.push(`hypothèse ${hid} : la réponse écrite se voit avant le verrou`);
    if (await p.$(`${s} .hyp-comparaison`)) { e.push(`hypothèse ${hid} : déjà répondue en arrivant`); continue; }
    const carte = await p.$(`${s} .hyp-carte`);
    if (carte) await carte.click();
    const verrou = await p.$(`${s} .hyp-verrou`);
    if (verrou) await verrou.click();
    await p.waitForSelector(`${s} .hyp-comparaison`, { timeout: 5000 }).catch(() => e.push(`hypothèse ${hid} : pas de comparaison après le verrou`));
    if (await p.$(`${s} .hyp-verrou`)) e.push(`hypothèse ${hid} : encore un bouton de verrou après la réponse`);
    const libres = await p.$$eval(`${s} .hyp-carte:not([disabled])`, (l) => l.length);
    if (libres > 1) e.push(`hypothèse ${hid} : on peut encore choisir une autre carte`);
    const montree = await p.$$eval(`.texte [data-quand="hypothese-${hid}"]`, (l) => l.every((x) => !x.classList.contains('cache')));
    if (!montree) e.push(`hypothèse ${hid} : la réponse écrite ne se montre pas après le verrou`);
    if (await p.$('.appli .attend-hyp-rob, .appli .flou-hyp-rob')) e.push(`hypothèse ${hid} : l'appli reste bloquée après le verrou`);
  }
  return e;
}

async function gestes(p, id) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
  const reussi = (cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
  await p.evaluate(() => localStorage.clear());
  const parier = (v) => p.evaluate((x) => window.livre.app.hyp.parier(x), v);
  const bloque = (sel) => p.$eval(sel, (b) => b.disabled).catch(() => false);
  if (id === 'electroaimant') {
    await aller(0);
    if (!(await bloque('.appli button:has-text("Allumer")'))) e.push('grue : le bouton « Allumer » marche avant l\'hypothèse');
    await parier(4); await p.waitForTimeout(900);
    const hauts = await p.evaluate(() => [...document.querySelectorAll('.objet-grue')].map((g) => g.getAttribute('transform')));
    const leves = hauts.filter((t) => /translate\(\d+ (\d+(\.\d+)?)\)/.exec(t)[1] < 200).length;
    if (leves !== 4) e.push(`grue : ${leves} objets levés au lieu des 4 en fer`);
    await aller(3);
    if (!(await bloque('.appli button:has-text("clou")'))) e.push('clou : on peut enlever le clou avant l\'hypothèse');
    await p.click('.texte [data-hypothese-id=clou] .hyp-carte[data-v=moins]');
    await p.click('.texte [data-hypothese-id=clou] .hyp-verrou'); await p.waitForTimeout(300);
    if (!(await reussi('clou'))) e.push('clou : parier « moins » devrait réussir');
    if (!/Sans le clou/.test(await p.$eval('.texte [data-hypothese-id=clou] .hyp-comparaison', (x) => x.textContent).catch(() => ''))) e.push('clou : la comparaison ne dit pas ce qui se passe sans le clou');
    await aller(6);
    await p.click('.texte button[data-action=sonner]'); await p.waitForTimeout(800);
    if (!(await p.evaluate(() => window.livre.app.sonnette.etat.coups > 0))) e.push('sonnette : aucun coup');
  }
  if (id === 'moteur') {
    await aller(2);
    await p.waitForTimeout(800);
    if (Math.abs(await p.evaluate(() => window.livre.app.rotor.tours())) > 1e-6) e.push('bobine qui s\'arrête : elle tourne avant l\'hypothèse');
    await parier('face'); await p.waitForTimeout(3000);
    const t = await p.evaluate(() => window.livre.app.rotor.tours());
    if (Math.abs(t) >= 1) e.push(`moteur sans collecteur : ${t} tours (il devrait s'arrêter avant un tour)`);
    await aller(3);
    await p.click('.texte button[data-action=avec]'); await p.waitForTimeout(3000);
    const t2 = await p.evaluate(() => window.livre.app.rotor.tours());
    if (t2 < 2) e.push(`moteur avec collecteur : seulement ${t2} tours`);
  }
  if (id === 'vitesse-sens') {
    const i = await p.evaluate(() => window.livre.pages.findIndex((x) => /pont en H/i.test(x.titre)));
    await aller(i);
    await p.click('.inter-pont[data-s=S1]');
    if ((await p.evaluate(() => window.livre.app.pont.resultat())) !== 'libre') e.push('pont en H : les interrupteurs marchent avant l\'hypothèse');
    await parier('S1S2'); // une hypothèse fausse : le livre montre quand même S1 + S4
    if ((await p.evaluate(() => window.livre.app.pont.resultat())) !== 'avant') e.push('pont en H : après l\'hypothèse, S1 + S4 devrait faire tourner en avant');
    for (const sw of ['S1', 'S4']) await p.click(`.inter-pont[data-s=${sw}]`);
    for (const sw of ['S1', 'S4']) await p.click(`.inter-pont[data-s=${sw}]`);
    if ((await p.evaluate(() => window.livre.app.pont.resultat())) !== 'avant') e.push('pont en H : S1 + S4 devrait faire tourner en avant');
    await p.click('.inter-pont[data-s=S2]');
    if ((await p.evaluate(() => window.livre.app.pont.resultat())) !== 'court-circuit') e.push('pont en H : S1 + S2 devrait être un court-circuit');
    // le défi de la MLI : une seule vérification, puis le calcul
    const j = await p.evaluate(() => window.livre.pages.findIndex((x) => /Défi/.test(x.titre)));
    await aller(j);
    const r1 = await p.evaluate(() => { const d = window.livre.app.defi; d.regler(80); return [d.verifier(), d.verifier()]; });
    if (r1[0] !== false || r1[1] !== false) e.push('défi MLI : 80 % ne devrait pas être juste, ni revérifiable');
    if (!/Le calcul/.test(await p.$eval('.appli .verdict-rob', (x) => x.textContent).catch(() => ''))) e.push('défi MLI : pas de calcul expliqué après la vérification');
    const r2 = await p.evaluate(() => { const d = window.livre.app.defi; d.suivant(); d.regler(d.reponse()); return d.verifier(); });
    if (!r2) e.push('défi MLI : la bonne réponse n\'est pas acceptée');
  }
  if (id === 'engrenages') {
    const i = await p.evaluate(() => window.livre.pages.findIndex((x) => /défi/i.test(x.titre)));
    await aller(i);
    const ok = await p.evaluate(() => { const d = window.livre.app.defi; d.choisir(...d.solution()); return [d.verifier(), d.verifier()]; });
    if (!ok[0] || !(await reussi('defi-1'))) e.push('défi des engrenages : la solution n\'est pas acceptée');
    if (ok[1]) e.push('défi des engrenages : on peut vérifier deux fois');
  }
  return e;
}

(async () => {
  const [base = 'http://127.0.0.1:8832', w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  let clics = 0;
  for (const [lw, lh] of tailles) {
    for (const id of LIVRES) {
      const p = await b.newPage({ viewport: { width: lw, height: lh } });
      await p.addInitScript(() => { window.print = () => {}; });
      const errs = [];
      p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
      p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      await p.goto(`${base}/livre.html?l=robots/${id}`, { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear());
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let k = 0; k < n; k++) {
        await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200);
        const deborde = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        if (deborde) errs.push(`page ${k + 1} : la page déborde en largeur`);
        if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${k + 1}-${lw}.png` });
        for (const x of await hypotheses(p)) errs.push(`page ${k + 1} : ${x}`);
        const nb = await p.$$eval('.texte button[data-action]', (l) => l.length);
        for (let j = 0; j < nb; j++) { const bt = (await p.$$('.texte button[data-action]'))[j]; if (bt && await bt.isVisible()) { await bt.click(); clics++; await p.waitForTimeout(120); } }
        const paris = await p.$$('.boite-pari-sci button:not([disabled])');
        if (paris.length) { await paris[0].click(); clics++; await p.waitForTimeout(150); }
        const boutons = await p.$$('.appli button:not([disabled])');
        for (const bt of boutons.slice(0, 12)) {
          const t = (await bt.textContent()) || '';
          if (A_EVITER.some((a) => t.includes(a))) continue;
          if (await bt.isVisible()) { await bt.click({ timeout: 2000 }).catch(() => {}); clics++; await p.waitForTimeout(80); }
        }
        const deborde2 = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        if (deborde2) errs.push(`page ${k + 1} (après les clics) : la page déborde en largeur`);
      }
      if (lw === 1280) for (const x of await gestes(p, id)) errs.push(x);
      for (const x of errs) erreurs.push(`${id} ${lw}×${lh} : ${x}`);
      await p.close();
    }
  }
  await b.close();
  console.log(`${LIVRES.length} livres (${LIVRES.join(', ')}), ${clics} clics`);
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
