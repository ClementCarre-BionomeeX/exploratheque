// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page de chaque livre de la planche Insectes : clique chaque « Montre-moi », les boutons de l'appli,
// les parties du schéma, les cases des clés, répond aux questions, et relève les erreurs de la console.
// usage : node tests/vivant-insectes.cjs http://127.0.0.1:8813 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = ['cle-determination', 'scarabee-loupe', 'metamorphose', 'records-insectes', 'compter-insectes', 'pas-de-geant', 'couleurs-insectes', 'bousier-etoiles', 'bombardier'];
const A_EVITER = ['Recommencer'];
// « Hypothèse d'abord » (règle du 19/12) : sur chaque page, la réponse écrite (data-quand="hypothese-…") est cachée et
// l'appli floue tant que l'hypothèse n'est pas verrouillée ; une seule réponse ; puis la comparaison s'affiche.
async function hypotheses(p, i) {
  const e = [];
  const avant = await p.evaluate(() => [...document.querySelectorAll('.texte [data-quand^="hypothese-"]')].filter((x) => !x.classList.contains('cache')).length);
  if (avant) e.push(`page ${i + 1} : réponse écrite visible avant l'hypothèse`);
  const boites = await p.$$('.hypothese');
  for (const h of boites) {
    const c = await h.$('.hyp-carte:not([disabled])'); if (c) await c.click();
    const v = await h.$('.hyp-verrou'); if (v && await v.isEnabled()) await v.click();
  }
  if (!boites.length) return { n: 0, e };
  await p.waitForTimeout(500);
  const etat = await p.evaluate(() => [...document.querySelectorAll('.hypothese')].map((h) => ({
    id: h.dataset.hypotheseId, comp: !!h.querySelector('.hyp-comparaison'), attente: !!h.querySelector('.hyp-attente'),
    verrou: !!h.querySelector('.hyp-verrou'), libres: h.querySelectorAll('.hyp-carte:not([disabled])').length, cartes: h.querySelectorAll('.hyp-carte').length,
    quand: [...document.querySelectorAll(`.texte [data-quand="hypothese-${h.dataset.hypotheseId}"]`)].every((x) => !x.classList.contains('cache')),
  })));
  for (const x of etat) {
    if (x.verrou) e.push(`page ${i + 1} : ${x.id} pas verrouillée`);
    if (x.cartes && x.libres > 1) e.push(`page ${i + 1} : ${x.id} : on peut encore changer de carte`);
    if (!x.comp && !x.attente) e.push(`page ${i + 1} : ${x.id} : ni comparaison ni attente`);
    if (x.comp && !x.quand) e.push(`page ${i + 1} : ${x.id} : réponse écrite pas montrée après la comparaison`);
  }
  // l'appli n'est plus floue (sauf une hypothèse qui attend la fin d'une construction : la clé)
  if (!etat.some((x) => x.attente) && await p.$('.appli .ins-masque')) e.push(`page ${i + 1} : l'appli reste floue après l'hypothèse`);
  return { n: etat.length, e };
}

// La clé : la bête mystère (hypothèse puis chemin), puis les trois défis (hypothèse puis clé construite)
async function verifierCle(p) {
  const e = [];
  await p.evaluate(() => window.livre.allerA(1)); await p.waitForTimeout(200);
  if ((await p.$$('.question-ins button')).length) e.push('bête mystère : les questions de la clé avant l\'hypothèse');
  await p.click('.appli .hyp-carte');
  for (let i = 0; i < 10; i++) { const r = await p.$$('.question-ins button'); if (!r.length) break; await r[0].click(); await p.waitForTimeout(60); }
  await p.waitForTimeout(200);
  if (!await p.$('.appli .hyp-comparaison')) e.push('bête mystère : pas de comparaison au bout du chemin');
  for (const page of [5, 6, 7]) {
    await p.evaluate((k) => window.livre.allerA(k), page - 1); await p.waitForTimeout(250);
    if ((await p.$$('.choix-questions button')).length) e.push(`défi p${page} : on peut construire avant l'hypothèse`);
    const carte = await p.$('.texte .hyp-carte'); if (carte) await carte.click();
    const v = await p.$('.texte .hyp-verrou'); if (v) await v.click();
    await p.waitForTimeout(150);
    for (let g = 0; g < 40; g++) {
      if (await p.evaluate(() => /Ta clé marche/.test(document.querySelector('.question-ins').textContent))) break;
      let ok = false;
      for (const q of await p.$$('.choix-questions button')) {
        const avant = await p.evaluate(() => document.querySelector('.arbre-ins').innerHTML.length);
        await q.click(); await p.waitForTimeout(30);
        if (await p.evaluate((a) => document.querySelector('.arbre-ins').innerHTML.length !== a, avant)) { ok = true; break; }
      }
      if (!ok) for (const x of await p.$$('.arbre-ins .feuille')) await x.click({ force: true }).catch(() => {});
    }
    await p.waitForTimeout(250);
    const comp = await p.$eval('.texte .hyp-comparaison', (x) => x.textContent).catch(() => '');
    if (!comp) e.push(`défi p${page} : pas de comparaison une fois la clé finie`);
    else if (page !== 6 && !/questions dans l'arbre/.test(comp)) e.push(`défi p${page} : la comparaison ne parle pas de la clé construite`);
  }
  return e;
}

// La prairie : on estime soi-même avant de voir le vrai nombre
async function verifierPrairie(p) {
  const e = [];
  await p.evaluate(() => window.livre.allerA(2)); await p.waitForTimeout(200);
  for (let i = 0; i < 3; i++) { await p.click('.appli .rangee > button.principal'); await p.waitForTimeout(100); }
  if (await p.evaluate(() => /En vrai/.test(document.querySelector('.appli').textContent))) e.push('prairie : vrai nombre visible avant l\'estimation');
  if (!await p.$('.appli .hypothese .hyp-verrou')) e.push('prairie : pas d\'estimation à verrouiller');
  else {
    await p.fill('.appli .hyp-champ', '150'); await p.press('.appli .hyp-champ', 'Enter'); await p.click('.appli .hyp-verrou'); await p.waitForTimeout(300);
    const t = await p.$eval('.appli .hyp-comparaison', (x) => x.textContent).catch(() => '');
    if (!/150 scarabées/.test(t) || !/règle/.test(t)) e.push(`prairie : comparaison inattendue « ${t} »`);
    if (!await p.evaluate(() => /En vrai/.test(document.querySelector('.appli').textContent))) e.push('prairie : vrai nombre pas montré après l\'estimation');
  }
  return e;
}
// La métamorphose : chaque stade a sa vraie photo (chargée, créditée) ; « Faire passer le temps » allume la carte du stade
// atteint ; toucher une case de la frise allume la carte de ce stade.
async function verifierStades(p) {
  const e = [];
  for (let page = 0; page < 7; page++) {
    await p.evaluate((k) => window.livre.allerA(k), page);
    await p.waitForTimeout(150);
    for (const c of await p.$$('.carte-stade')) {
      await c.scrollIntoViewIfNeeded();
      const ok = await c.evaluate(async (x) => { const i = x.querySelector('img'); if (!i.complete) await new Promise((r) => { i.onload = r; i.onerror = r; }); return i.naturalWidth > 0 && !!x.querySelector('figcaption small a'); });
      if (!ok) e.push(`page ${page + 1} : carte de stade sans photo ou sans crédit`);
    }
  }
  await p.evaluate(() => window.livre.allerA(1)); // le hanneton
  await p.waitForTimeout(150);
  if ((await p.$$('.carte-stade')).length !== 4) e.push('hanneton : il faut 4 cartes de stade');
  await p.click('.texte button[data-action=temps]');
  await p.waitForTimeout(1500);
  const allume = await p.$$eval('.carte-stade.allumee', (xs) => xs.map((x) => x.dataset.stade));
  if (allume.length !== 1) e.push(`temps qui passe : ${allume.length} carte(s) allumée(s) au lieu d'une`);
  await p.waitForTimeout(6500);
  await p.click('.frise-ins .case-stade[data-stade=nymphe]');
  const apres = await p.$$eval('.carte-stade.allumee', (xs) => xs.map((x) => x.dataset.stade));
  if (apres.join() !== 'nymphe') e.push(`case « nymphe » touchée : cartes allumées = ${apres.join() || 'aucune'}`);
  await p.evaluate(() => window.livre.allerA(4)); // les trois : toucher la coccinelle change d'espèce
  await p.waitForTimeout(150);
  await p.click('.frise-ins .case-stade[data-espece=coccinelle][data-stade=larve]', { force: true });
  const esp = await p.$eval('.stades-photos', (x) => x.dataset.espece);
  if (esp !== 'coccinelle') e.push(`frise des trois : toucher la coccinelle montre ${esp}`);
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0, nbHyp = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(120);
          // la page ne doit pas déborder en largeur
          const deborde = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          if (deborde) errs.push(`page ${i + 1} : déborde en largeur`);
          // d'abord l'hypothèse (la réponse cachée avant, une seule réponse, la comparaison après)
          const hy = await hypotheses(p, i); errs.push(...hy.e); nbHyp += hy.n;
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          // répondre aux questions des clés (oui, non, oui…)
          for (let k = 0; k < 6; k++) { const r = await p.$$('.question-ins button'); if (!r.length) break; await toucher(r[k % Math.min(2, r.length)]); await p.waitForTimeout(60); }
          // cases des arbres, parties du schéma
          for (const sel of ['.arbre-ins .feuille', '.schema-scarabee .partie', '.frise-ins .case-stade']) { const xs = await p.$$(sel); for (const x of xs.slice(0, 4)) await toucher(x); }
          // boutons de l'appli
          for (const x of (await p.$$('.appli button')).slice(0, 12)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          // curseurs : au bout
          for (const r of await p.$$('.appli input[type=range]')) { try { await r.fill(await r.getAttribute('max')); } catch (e) { /* */ } }
          await p.waitForTimeout(350);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (id === 'metamorphose') errs.push(...await verifierStades(p));
        if (id === 'cle-determination' || id === 'compter-insectes') {
          // parcours propre (stockage vidé) pour les démarches qui finissent par une construction ou une expérience
          await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
          errs.push(...await (id === 'cle-determination' ? verifierCle(p) : verifierPrairie(p)));
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(`${nbHyp} hypothèses verrouillées et comparées (ou en attente de la clé construite)`);
  if (nbHyp < 20 * tailles.length) { console.log('trop peu d\'hypothèses trouvées'); total++; }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
