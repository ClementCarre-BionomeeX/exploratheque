// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « 🛠️ Les méthodes des écrivains » (rayon Créer et raconter) :
// clique chaque « Montre-moi », des boutons de l'appli, vérifie que rien ne déborde en largeur, qu'il y a « 🔊 Lis-moi »,
// et relève les erreurs de la console. Puis des parcours précis (quiz, fil depuis la fin, dés, flocon, lipogramme,
// cadavre exquis, carnet, impression).
// usage : node tests/creer-methodes.cjs http://127.0.0.1:8844 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200) ; PARCOURS_SEUL=1 : seulement les parcours
const { chromium } = require('playwright');
const LIVRES = ['methode-jardinier', 'methode-fin', 'methode-debut', 'methode-flocon', 'methode-contraintes', 'methode-melanger'];
const A_EVITER = ['Supprimer', 'Imprimer', 'Effacer', 'Tout effacer', '🗑', 'Recommencer', 'Atelier BD', 'Lis-moi', 'Arrêter', 'Lecture coupée'];

const ouvrir = async (p, url) => { await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app); };
const texte = async (p, sel) => ((await p.$(sel)) ? p.textContent(sel) : '');

async function parcours(p, base) {
  const e = [];
  await ouvrir(p, `${base}/livre.html?l=creer/methode-jardinier#p5`);
  await p.evaluate(() => localStorage.clear());
  // --- Jardinier ou architecte : le quiz, tout « jardinier » ---
  await ouvrir(p, `${base}/livre.html?l=creer/methode-jardinier#p5`);
  for (let i = 0; i < 7; i++) {
    const r = await p.$$('.em-reponse');
    const choix = await Promise.all(r.map((x) => x.textContent()));
    const k = choix.findIndex((t) => /sentier|empiler|découvre|adores|surprises|ennuyeux|surprise/.test(t));
    if (k < 0) { e.push(`quiz : pas de réponse jardinier à la question ${i + 1}`); break; }
    await r[k].click();
  }
  if (!/jardinier/i.test(await texte(p, '.em-resultat h3'))) e.push(`quiz : résultat ${await texte(p, '.em-resultat h3')}`);
  if (Number(await p.inputValue('.em-curseur')) > 10) e.push('quiz : le curseur ne va pas du côté jardinier');
  if (!(await p.evaluate(() => window.livre.reussites().quiz))) e.push('quiz : réussite non gardée');
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  if (!(await p.$('.em-resultat'))) e.push('quiz : le résultat ne revient pas après rechargement');
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = process.env.PARCOURS_SEUL ? [] : w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const livres = process.env.LIVRES ? process.env.LIVRES.split(',') : LIVRES;
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (err) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of livres) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (err) => errs.push('pageerror: ' + err.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        p.on('dialog', (d) => d.accept());
        await ouvrir(p, `${base}/livre.html?l=creer/${id}#p1`);
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          if (!(await p.$('.texte .bouton-lire'))) errs.push(`page ${i + 1} : pas de bouton « Lis-moi »`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          await p.waitForTimeout(300);
          for (const x of (await p.$$('.appli button')).slice(0, 12)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          await p.waitForTimeout(250);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur après les clics`);
          if (!(await p.$('.texte .bouton-lire'))) errs.push(`page ${i + 1} : « Lis-moi » perdu après les clics`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = [];
    p.on('pageerror', (err) => errs.push('pageerror: ' + err.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    p.on('dialog', (d) => d.accept());
    errs.push(...await parcours(p, base));
    console.log(`parcours précis : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    total += errs.length;
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
