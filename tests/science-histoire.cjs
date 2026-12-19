// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche Histoire (rayon « Faire de la science ») : clique chaque « Montre-moi »,
// les boutons de l'appli, les cartes, et relève les erreurs de la console et les débordements en largeur.
// Vérifie aussi que chaque « Montre-moi » fait réagir le texte (un bloc data-quand apparaît, ou l'appli change).
// usage : node tests/science-histoire.cjs http://127.0.0.1:8823 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = process.env.LIVRES ? process.env.LIVRES.split(',') : ['remise-en-question', 'etre-sur'];
const A_EVITER = ['Recommencer', '📚', 'Relire'];

// « Hypothèse d'abord » (règle de Clément du 19/12) : chaque pari / question se verrouille après UNE réponse,
// avec son « parce que », et le retour compare sans juger. Gestes précis, avant le parcours de toutes les pages.
async function gestes(p, id) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  const desactive = (sel) => p.locator(sel).first().isDisabled();
  const texte = async (sel) => (await p.textContent(sel)) || '';
  if (id === 'remise-en-question') {
    // enquête 1 : pari verrouillé avec l'indice qui décide
    await aller(2);
    if (!(await desactive('.hi-verrou'))) e.push('enquête : on peut verrouiller sans avoir choisi');
    await p.click('.hi-option[data-option="volcan"]');
    await p.click('.hi-raison-pari[data-raison="i3"]');
    await p.click('.hi-verrou');
    if (!(await desactive('.hi-option[data-option="espace"]'))) e.push('enquête : on peut changer de pari après le verrou');
    if (!/volcan/i.test(await texte('.hi-question .hi-pourquoi'))) e.push('enquête : le pari verrouillé n\'est pas rappelé');
    await aller(1); await aller(2);
    if (!(await desactive('.hi-option[data-option="espace"]'))) e.push('enquête : en revenant, le pari n\'est plus verrouillé');
    // ce qui s'est passé : comparaison sans jugement, qui cite l'indice choisi
    await aller(3);
    const v = await texte('.hi-verdict');
    if (!/volcan/i.test(v) || !/indice 4/.test(v) || !/espace/i.test(v)) e.push(`résultat : la comparaison ne reprend pas pari + indice + réponse (${v.slice(0, 140)})`);
    if (/faux|raté|réessaie/i.test(v)) e.push('résultat : la comparaison juge');
    // la raison de changer d'avis : une seule réponse, la bonne est montrée
    await p.click('.hi-raisons .hi-option[data-option="mesure"]');
    if (!(await desactive('.hi-raisons .hi-option[data-option="calcul"]'))) e.push('raison : on peut répondre deux fois');
    if (!/De nouvelles preuves/.test(await texte('.hi-raisons .hi-pourquoi'))) e.push('raison : la bonne raison n\'est pas montrée après une surprise');
    if (!(await p.evaluate(() => 'meteorites' in window.livre.reussites()))) e.push('raison : l\'enquête n\'est pas marquée faite');
    // la balance : hypothèse verrouillée avant la pesée
    await aller(9);
    await p.click('.hi-atelier .hyp-carte[data-v="leger"]');
    await p.click('.hi-atelier .hyp-raison >> nth=0');
    await p.click('.hi-atelier .hyp-verrou');
    await p.waitForSelector('.hi-atelier .hyp-comparaison');
    if (!/plus lourd/.test(await texte('.hi-atelier .hyp-comparaison'))) e.push('balance : la comparaison ne dit pas « plus lourd »');
    await p.click('.hi-atelier button:has-text("Pesée suivante")');
    if (await p.locator('.hi-atelier .hyp-comparaison').count()) e.push('balance : la 2e pesée montre le résultat avant l\'hypothèse');
    // les ballons : trois prévisions obligatoires, puis verrouillées
    await aller(11);
    if (!(await desactive('[data-role="attendre"]'))) e.push('ballons : on peut attendre sans prévoir');
    for (const [b, x] of [['droit', 'trouble'], ['cygne', 'trouble'], ['penche', 'trouble']]) await p.click(`.hi-paris-ballons [data-ballon="${b}"][data-pari="${x}"]`);
    await p.click('.hi-paris-ballons [data-raison="air"]');
    await p.click('[data-role="attendre"]');
    await p.waitForTimeout(1700);
    const m = await texte('.hi-atelier .hi-lecture');
    if (!/2 sur 3/.test(m) || !/poussières/.test(m)) e.push(`ballons : comparaison attendue « 2 sur 3 » + poussières (${m.slice(-200)})`);
    if (!(await desactive('.hi-paris-ballons [data-ballon="cygne"][data-pari="clair"]'))) e.push('ballons : prévision modifiable après coup');
    // la boîte oubliée : estimation avant le curseur
    await aller(15);
    if (!(await desactive('.hi-petri-boite input[type=range]'))) e.push('boîte : le curseur est libre avant l\'estimation');
    await p.fill('.hi-atelier .hyp-champ', '2'); await p.press('.hi-atelier .hyp-champ', 'Enter');
    await p.click('.hi-atelier .hyp-verrou');
    await p.waitForSelector('.hi-atelier .hyp-comparaison');
    if (!/4 jours/.test(await texte('.hi-atelier .hyp-comparaison'))) e.push('boîte : la comparaison ne donne pas 4 jours');
    if (await desactive('.hi-petri-boite input[type=range]')) e.push('boîte : le curseur reste bloqué après l\'estimation');
    // la frise : tout ranger, vérifier une fois
    await aller(16);
    if (!(await desactive('.appli button:has-text("Je vérifie")'))) e.push('frise : on peut vérifier avant d\'avoir tout rangé');
    const ordre = await p.evaluate(async () => (await import('/rayons/science/livres/remise-en-question.js')).CARTES_FRISE.slice().sort((a, b) => a.annee - b.annee).map((c) => c.id));
    for (const c of ordre) await p.click(`.hi-carte[data-frise="${c}"]`);
    await p.click('.appli button:has-text("Je vérifie")');
    if (!(await p.evaluate(() => 'frise' in window.livre.reussites()))) e.push('frise : le bon ordre ne fait pas réussir');
    if (!(await desactive(`.hi-carte[data-frise="${ordre[0]}"]`))) e.push('frise : les cartes restent actives après la vérification');
  } else {
    // le dé : estimation avant le grand labo
    await aller(1);
    if (!(await desactive('[data-role="grand"]'))) e.push('dé : le grand labo est ouvert avant l\'estimation');
    await p.fill('.hyp-champ', '300'); await p.press('.hyp-champ', 'Enter');
    await p.click('.hyp-verrou');
    await p.waitForSelector('.hyp-comparaison');
    if (!/100/.test(await texte('.hyp-comparaison'))) e.push('dé : la comparaison ne parle pas du sixième (100)');
    for (let i = 0; i < 3; i++) await p.click('[data-role="petit"]');
    await p.click('.hi-question .hi-option[data-option="truque"]');
    if (!(await desactive('.hi-question .hi-option[data-option="savoir"]'))) e.push('dé : le verdict peut être changé');
    // l'éclipse : pari + raison verrouillés, comparaison à la fin des mesures
    await aller(2);
    await p.click('.hi-option[data-option="newton"]');
    await p.click('.hi-raison-pari[data-raison="ancien"]');
    await p.click('.hi-verrou');
    while (!(await desactive('.appli .rangee button.principal'))) await p.click('.appli .rangee button.principal');
    const m = await texte('.appli .hi-lecture');
    if (!/Ton pari : Newton/.test(m) || !/dépassée/.test(m)) e.push(`éclipse : la comparaison finale manque (${m.slice(-200)})`);
    // les relecteurs : marquer, puis rendre l'avis une fois
    await aller(3);
    for (const ph of ['une', 'sans']) await p.click(`.hi-phrase[data-phrase="${ph}"]`);
    await p.click('.appli button:has-text("Je rends mon avis")');
    const r = await texte('.appli .hi-lecture');
    if (!/1 problème sur 3/.test(r) || !/1 phrase qui ne pose pas/.test(r)) e.push(`relecture : bilan (${r.slice(0, 160)})`);
    if (!(await desactive('.hi-phrase[data-phrase="compare"]'))) e.push('relecture : on peut encore marquer après l\'avis');
    // je ne sais pas encore : une réponse par question
    await aller(4);
    await p.click('.hi-question >> nth=0 >> .hi-option[data-option="sur"]');
    if (!(await desactive('.hi-question >> nth=0 >> .hi-option[data-option="honnete"]'))) e.push('pas encore : on peut changer de réponse');
    // sûr à combien : une estimation par phrase
    await aller(5);
    await p.click('[data-confiance="ronde"] [data-role="valider"]');
    if (!(await desactive('[data-confiance="ronde"] input'))) e.push('confiance : on peut réestimer après validation');
    if (!/50 %/.test(await texte('[data-confiance="ronde"] .hi-pourquoi'))) e.push('confiance : l\'estimation n\'est pas rappelée');
  }
  const h = await p.evaluate(() => window.livre.lire('hypotheses', []).length);
  if (h < 3) e.push(`historique : seulement ${h} hypothèse(s) gardée(s)`);
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('popup', async (np) => { await np.close(); await p.bringToFront(); }); // un lien de source ouvert par un clic : on le referme
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => { if (!/^https?:\/\/(?!127\.0\.0\.1)/.test(r.url())) errs.push('requête ratée: ' + r.url()); });
        await p.goto(`${base}/livre.html?l=science/${id}#p1`, { waitUntil: 'networkidle' });
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' });
        try { errs.push(...(await gestes(p, id)).map((x) => `gestes : ${x}`)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur (avant)`);
          // chaque Montre-moi : l'appli ou le texte doit changer
          for (const x of await p.$$('.texte button[data-action]')) {
            const etat = () => p.evaluate(() => document.querySelector('.appli').innerHTML + '|' + document.querySelectorAll('.texte [data-quand]:not(.cache)').length);
            const avant = await etat();
            await toucher(x);
            await p.waitForTimeout(2600);
            const apres = await etat();
            const nom = await x.getAttribute('data-action');
            if (apres === avant && !['sommaire'].includes(nom)) errs.push(`page ${i + 1} : « ${nom} » ne change rien`);
          }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-montre-${W}x${H}.png` });
          // boutons de l'appli (sans quitter la page)
          for (const x of (await p.$$('.appli button:not([data-histoire])')).slice(0, 40)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(40);
          }
          for (const r of await p.$$('.appli input[type=range]')) { try { await r.fill(await r.getAttribute('max')); } catch (e) { /* */ } }
          await p.waitForTimeout(300);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur (après)`);
          // les images chargées et créditées
          const imgs = await p.$$eval('.appli img, .texte img', (xs) => xs.map((x) => ({ ok: x.complete ? x.naturalWidth > 0 : true, credit: !!x.closest('figure')?.querySelector('figcaption small a'), src: x.src })));
          for (const im of imgs) { if (!im.ok) errs.push(`page ${i + 1} : image non chargée ${im.src}`); if (!im.credit) errs.push(`page ${i + 1} : image sans crédit ${im.src}`); }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
          if (await p.evaluate(() => window.livre.page) !== i) errs.push(`page ${i + 1} : un bouton a fait changer de page`);
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
