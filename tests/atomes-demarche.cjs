// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord, réponse ensuite » dans le rayon Atomes (règle de Clément du 19/12) :
//   - Qui suis-je ? : une seule réponse par élément, l'indice qui contredit une mauvaise hypothèse est dit ;
//   - fiche d'un élément : solide/liquide/gaz et flotte/coule prédits AVANT de voir (la carte est floutée) ;
//   - tableau : combien de liquides, où fondent les plus chauds, où sont les plus lourds.
// Trois tailles d'écran, aucune erreur console.
// usage : node tests/atomes-demarche.cjs http://127.0.0.1:8872 [largeur hauteur] [dossier-captures]
const { chromium } = require('playwright');

async function gestes(p, base) {
  const e = [];
  const ouvrir = async (adresse) => { await p.goto(`${base}/${adresse}`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app); await p.waitForTimeout(200); };
  // --- Qui suis-je ? ---
  await ouvrir('livre.html?l=atomes/qui-suis-je#p1');
  await p.evaluate(() => localStorage.clear());
  await ouvrir('livre.html?l=atomes/qui-suis-je#p1');
  const faux = await p.evaluate(() => { const a = window.livre.app; return a.choix.find((x) => x.z !== a.cible.z).z; });
  await p.click(`.at-quiz .hyp-carte[data-v="${faux}"]`);
  await p.click('.at-quiz .hyp-raison >> nth=0');
  await p.click('.at-quiz .hyp-verrou');
  await p.waitForSelector('.at-quiz .hyp-comparaison');
  const c = await p.textContent('.at-quiz .hyp-comparaison');
  if (!/C'était/.test(c) || !/(ne collait pas|départager)/.test(c)) e.push(`qui-suis-je : la comparaison n'explique pas l'écart (${c.slice(0, 120)})`);
  if (/essaie encore|réessaie/i.test(c)) e.push('qui-suis-je : « essaie encore »');
  if (!(await p.locator('.at-quiz .hyp-carte').nth(0).isDisabled()) && !(await p.locator('.at-quiz .hyp-carte').nth(1).isDisabled())) e.push('qui-suis-je : on peut répondre une 2e fois');
  if (!(await p.locator('.at-quiz button:has-text("Un indice de plus")').isDisabled())) e.push('qui-suis-je : on peut demander un indice après la réponse');
  if (await p.isHidden('.at-fiche-cible')) e.push('qui-suis-je : le lien vers la fiche n\'apparaît pas');
  // contradiction : un gaz annoncé, un solide proposé → l'indice de l'état est cité
  const contre = await p.evaluate(async () => {
    const a = window.livre.app;
    for (let k = 0; k < 40; k++) {
      a.nouvelle();
      const autre = a.choix.find((x) => x.z !== a.cible.z && x.etat && a.cible.etat && x.etat !== a.cible.etat);
      if (autre && /20 °C/.test(a.indices[0].t)) { await a.repondre(autre); return document.querySelector('.at-quiz .hyp-comparaison').textContent; }
    }
    return 'introuvable';
  });
  if (!/ne collait pas/.test(contre) || !/20 °C/.test(contre)) e.push(`qui-suis-je : l'indice contradictoire n'est pas cité (${contre.slice(0, 160)})`);
  await p.click('.at-quiz .hyp-refaire');
  if (await p.locator('.at-quiz .hyp-comparaison').count()) e.push('qui-suis-je : « Élément suivant » ne relance pas');
  // bonne réponse : des points
  await p.evaluate(() => { const a = window.livre.app; return a.repondre(a.cible); });
  if (!/\+\d+ point/.test(await p.textContent('.at-quiz .hyp-comparaison'))) e.push('qui-suis-je : la bonne réponse ne donne pas de points');
  // --- fiche du mercure : solide, liquide ou gaz ? ---
  await ouvrir('livre.html?l=atomes/element&z=80&cle=atomes/element-80#p3');
  if (!(await p.$('[data-carte=thermo].at-masque'))) e.push('fiche : le thermomètre n\'est pas caché avant l\'hypothèse');
  if (await p.isVisible('.texte [data-quand="hypothese-etat"]')) e.push('fiche : la réponse écrite est visible avant l\'hypothèse');
  await p.click('[data-hypothese-id=etat] .hyp-carte[data-v=solide]');
  await p.click('[data-hypothese-id=etat] .hyp-raison:has-text("métaux")');
  await p.click('[data-hypothese-id=etat] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=etat] .hyp-comparaison');
  if (!/Liquide/.test(await p.textContent('[data-hypothese-id=etat] .hyp-comparaison'))) e.push('fiche : le mercure n\'est pas dit liquide');
  if (!/températures/.test(await p.textContent('[data-hypothese-id=etat] .hyp-regle'))) e.push('fiche : la règle des températures n\'est pas rappelée');
  if (await p.$('[data-carte=thermo].at-masque')) e.push('fiche : le thermomètre reste caché après l\'hypothèse');
  // --- fiche du potassium : flotte ou coule ? ---
  await ouvrir('livre.html?l=atomes/element&z=19&cle=atomes/element-19#p4');
  if (!(await p.$('[data-carte=densite].at-masque'))) e.push('fiche : la carte « lourd ou léger » n\'est pas cachée');
  await p.click('[data-hypothese-id=flotte] .hyp-carte[data-v=coule]');
  await p.click('[data-hypothese-id=flotte] .hyp-raison:has-text("métal")');
  await p.click('[data-hypothese-id=flotte] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=flotte] .hyp-comparaison', { timeout: 5000 });
  if (!/0,8\d kg/.test(await p.textContent('[data-hypothese-id=flotte] .hyp-comparaison'))) e.push(`fiche : la masse d'un litre de potassium manque (${await p.textContent('[data-hypothese-id=flotte] .hyp-comparaison')})`);
  if (!/Surprise/.test(await p.textContent('[data-hypothese-id=flotte] .hyp-regle'))) e.push('fiche : la surprise du métal léger n\'est pas dite');
  // revenir sur la page : remontré, pas re-demandé
  await p.evaluate(() => { window.livre.allerA(2); window.livre.allerA(3); });
  await p.waitForTimeout(1700);
  if (!(await p.$('[data-hypothese-id=flotte] .hyp-comparaison'))) e.push('fiche : en revenant, l\'hypothèse n\'est pas remontrée');
  // --- tableau ---
  await ouvrir('livre.html?l=atomes/tableau#p6');
  await p.fill('[data-hypothese-id=liquides] .hyp-champ', '10'); await p.press('[data-hypothese-id=liquides] .hyp-champ', 'Enter');
  await p.click('[data-hypothese-id=liquides] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=liquides] .hyp-comparaison');
  const t = await p.textContent('[data-hypothese-id=liquides] .hyp-comparaison');
  if (!/8 liquides d'écart/.test(t) || !/brome/.test(t)) e.push(`tableau : comparaison des liquides (${t})`);
  if (!(await p.$('.texte [data-quand="hypothese-liquides"]:not(.cache)'))) e.push('tableau : la réponse écrite n\'apparaît pas');
  if ((await p.$$('.at-case.marque, .marque')).length < 2) e.push('tableau : les deux liquides ne sont pas marqués');
  await p.evaluate(() => window.livre.allerA(6)); await p.waitForTimeout(250);
  await p.click('[data-hypothese-id=fonte] .hyp-carte[data-v=gauche]'); await p.click('[data-hypothese-id=fonte] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=fonte] .hyp-comparaison');
  if (!/tungstène/.test(await p.textContent('[data-hypothese-id=fonte] .hyp-comparaison'))) e.push('tableau : la fonte n\'est pas expliquée');
  if (!(await p.isVisible('[data-hypothese-id=lourd]'))) e.push('tableau : la 2e hypothèse (lourdeur) n\'apparaît pas après la 1re');
  await p.click('[data-hypothese-id=lourd] .hyp-carte[data-v=bas-milieu]'); await p.click('[data-hypothese-id=lourd] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=lourd] .hyp-comparaison');
  if (!(await p.$('[data-hypothese-id=lourd] .hyp-comparaison.proche'))) e.push('tableau : la bonne hypothèse de lourdeur n\'est pas « proche »');
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const tout = [];
  for (const [L, H] of tailles) {
    const p = await b.newPage({ viewport: { width: L, height: H }, hasTouch: L === 1024 });
    const errs = [];
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`console : ${m.text()}`); });
    p.on('pageerror', (x) => errs.push(`pageerror : ${x.message}`));
    try { errs.push(...await gestes(p, base)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push('déborde en largeur');
    if (dossier) await p.screenshot({ path: `${dossier}/atomes-demarche-${L}x${H}.png` });
    for (const x of errs) tout.push(`[${L}×${H}] ${x}`);
    await p.close();
  }
  await b.close();
  console.log(tout.length ? tout.join('\n') : 'aucune erreur');
  process.exit(tout.length ? 1 : 0);
})();
